// Only loaded after the player opens account settings or resumes a linked game.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { collection, doc, getDocs, getFirestore, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore-lite.js";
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
  const docs = await getDocs(devices(uid));
  return docs.docs.map(d => {
    const { name, raw, revision, savedAt } = d.data();
    return { id: d.id, name, raw, revision, synced: savedAt.toMillis() };
  });
}

// The expected revision is fixed for all retries. Never turn a stale write into
// a successful overwrite. A repeated request after a lost reply is idempotent.
export function upload(slot) {
  const { id, uid, name, raw, revision } = slot;
  const ref = doc(devices(uid), id);
  return runTransaction(database, async transaction => {
    const snapshot = await transaction.get(ref);
    const old = snapshot.data();
    if (user()?.uid !== uid) throw Error("account");
    if (old && old.name === name && old.raw === raw) return old.revision;
    if ((old?.revision ?? 0) !== revision) throw Error("conflict");
    transaction.set(ref, { name, raw, revision: revision + 1, savedAt: serverTimestamp() });
    return revision + 1;
  });
}
