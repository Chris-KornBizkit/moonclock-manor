// Only loaded after the player opens account settings or resumes a linked game.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { collection, doc, getDocsFromServer, getDocFromServer, getFirestore, onSnapshot, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { config } from "./firebase-config.mjs?v=30";

const app = initializeApp(config, "moonclock");
const auth = getAuth(app);
auth.languageCode = "ko";
const database = getFirestore(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });
export const ready = () => auth.authStateReady();
export const user = () => auth.currentUser;
export const login = () => signInWithPopup(auth, provider);
export const logout = () => signOut(auth);

function devices(uid) {
  if (!uid || user()?.uid !== uid) throw Error("account");
  return collection(database, "players", uid, "devices");
}

export async function list(uid) {
  const docs = await getDocsFromServer(devices(uid));
  return docs.docs.map(d => {
    const { name, raw, revision, savedAt } = d.data();
    return { id: d.id, name, raw, revision, synced: savedAt.toMillis() };
  });
}

function current(uid) {
  if (!uid || user()?.uid !== uid) throw Error("account");
  return doc(database, "players", uid, "sync", "current");
}

function unpack(snapshot) {
  if (!snapshot.exists()) return null;
  const { name, raw, revision, savedAt } = snapshot.data();
  return { name, raw, revision, synced: savedAt.toMillis() };
}

export async function latest(uid) {
  return unpack(await getDocFromServer(current(uid)));
}

// Ignore a local echo and wait for the server to confirm the revision.
export function watch(uid, accept, fail) {
  return onSnapshot(current(uid), { includeMetadataChanges: true }, snapshot => {
    if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites && user()?.uid === uid) {
      accept(unpack(snapshot));
    }
  }, fail);
}

// The first signed-in device seeds the common game. A simultaneous login
// always takes the winner's document, never the second device's older copy.
export function initialize(uid, name, raw) {
  const ref = current(uid);
  return runTransaction(database, async tx => {
    const snapshot = await tx.get(ref);
    if (user()?.uid !== uid) throw Error("account");
    if (snapshot.exists()) return unpack(snapshot);
    tx.set(ref, { raw, name, revision: 1, savedAt: serverTimestamp() });
    return { raw, name, revision: 1, synced: Date.now() };
  });
}

// Compare the revision the player actually played, including on transaction
// retries. A stale offline branch gets a backup instead of winning by arrival time.
export function publish(slot) {
  const { uid, name, raw, revision, draft, replace } = slot;
  const ref = current(uid);
  const archive = doc(devices(uid), draft);
  return runTransaction(database, async tx => {
    const snapshot = await tx.get(ref);
    const remote = unpack(snapshot);
    if (!remote || !Number.isSafeInteger(remote.revision)) throw Error("invalid");
    if (user()?.uid !== uid) throw Error("account");
    if (remote.raw === raw) return remote;
    const conflict = remote.revision !== revision;
    if (conflict || replace) {
      const old = await tx.get(archive);
      const prior = conflict ? raw : remote.raw;
      if (old.exists() && old.data().raw !== prior) throw Error("conflict");
      if (!old.exists()) tx.set(archive, {
        name: conflict ? "동시 진행 · " + name.slice(0, 18) : "복원 전 계정 기록",
        raw: prior, revision: 1, savedAt: serverTimestamp()
      });
    }
    if (conflict) return { ...remote, conflict: true };
    tx.set(ref, { name, raw, revision: revision + 1, savedAt: serverTimestamp() });
    return { raw, name, revision: revision + 1, synced: Date.now() };
  });
}
