"use strict";

// The board and HUD are siblings of the scene. Only the painted layer moves.
const sceneCamera = (() => {
  const scene = document.getElementById("scene");
  const world = document.getElementById("world");
  const resetButton = document.getElementById("sceneReset");
  const fingers = new Map();
  let layer, room, estate, start, frame = 0, moved = false;
  let zoom = 1, dx = 0, dy = 0;
  const clamp = (n, min, max) => Math.max(min, Math.min(max,n));
  const enabled = () => layer && !benchOpen && !document.getElementById("popup").open;

  function paintRoom() {
    layer.style.transform = zoom === 1 ? "" : `translate3d(${dx}px,${dy}px,0) scale(${zoom})`;
    resetButton.hidden = zoom === 1;
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    fingers.clear();
    scene.classList.remove("panning");
  }
  function reset() {
    stop();
    zoom = 1;
    dx = dy = 0;
    resetButton.hidden = true;
    if (layer && !estate) paintRoom();
  }
  function sync() {
    stop();
    if (layer === world && room !== state.room) world.style.transform = "";
    estate = isEstateMode();
    layer = estate ? world.querySelector(".estate-stage") : world.querySelector(".hill-set") || world;
    if (room !== state.room || estate) reset();
    else paintRoom();
    room = state.room;
  }

  function point() {
    const [a,b] = fingers.values();
    if (!b) return {x:a.x,y:a.y,gap:1};
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  // Measure only on a change of pointers. Reading the actual rectangle also
  // lets a pinch take over a preset camera glide without snapping to its end.
  function anchor(p) {
    const box = layer.getBoundingClientRect();
    const z = estate ? box.width/(ESTATE_W*getBaseScale()) : zoom;
    return {
      ...p, z, width:box.width/z, height:box.height/z,
      left:box.left-dx, top:box.top-dy,
      u:(p.x-box.left)/box.width, v:(p.y-box.top)/box.height
    };
  }
  function transform(base, p, requested) {
    if (estate) {
      cam.zoom = estateZoom(requested);
      const scale = cam.zoom*getBaseScale();
      cam.x = base.u+(window.innerWidth/2-p.x)/(ESTATE_W*scale);
      cam.y = base.v+(cameraHeight()/2-p.y)/(ESTATE_H*scale);
      applyCamera();
    } else {
      zoom = clamp(requested,1,3);
      dx = clamp(p.x-base.left-base.u*base.width*zoom,base.width*(1-zoom),0);
      dy = clamp(p.y-base.top-base.v*base.height*zoom,base.height*(1-zoom),0);
      paintRoom();
    }
  }
  function flush() {
    frame = 0;
    if (!enabled() || !fingers.size) return stop();
    const p = point();
    transform(start,p,start.z*p.gap/start.gap);
  }
  function finish(event) {
    if (!fingers.has(event.pointerId)) return;
    if (frame) {
      cancelAnimationFrame(frame);
      flush();
    }
    fingers.delete(event.pointerId);
    if (fingers.size) start = anchor(point());
    else stop();
  }
  scene.addEventListener("pointerdown",event=>{
    if (!fingers.size) moved = false;
    if (!enabled() || event.button !== 0 || event.target.closest(".hill-actions")) return;
    if (fingers.size >= 2 || (event.pointerType==="mouse" && event.target.closest("button"))) return;
    if (frame) {
      cancelAnimationFrame(frame);
      flush();
    }
    if (fingers.size) moved = true;
    fingers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    // Keep a stationary tap on the original chair, marker or souvenir.
    event.target.setPointerCapture(event.pointerId);
    start = anchor(point());
  });
  scene.addEventListener("pointermove",event=>{
    if (!fingers.has(event.pointerId)) return;
    fingers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if (!moved && Math.hypot(event.clientX-start.x,event.clientY-start.y)<5) return;
    moved = true;
    if (fingers.size===1 && !estate && zoom===1) return;
    scene.classList.add("panning");
    if (!frame) frame = requestAnimationFrame(flush);
  });
  for (const event of ["pointerup","pointercancel","lostpointercapture"]) scene.addEventListener(event,finish);
  scene.addEventListener("click",event=>{
    if (!moved || event.detail===0) return;
    event.preventDefault();
    event.stopPropagation();
  },true);
  scene.addEventListener("wheel",event=>{
    if (!enabled() || fingers.size || !event.deltaY || event.target.closest(".hill-actions")) return;
    event.preventDefault();
    const p = {x:event.clientX,y:event.clientY};
    const origin = anchor(p);
    const delta = event.deltaMode ? event.deltaY*32 : event.deltaY;
    transform(origin,p,origin.z*Math.exp(-clamp(delta,-120,120)*(event.ctrlKey ? .008 : .0014)));
  },{passive:false});

  window.addEventListener("blur", stop);
  window.addEventListener("resize",()=>{
    if (!layer) return;
    reset();
    if (liveDecorKey) focusDecorTarget();
    else if (estate) applyCamera();
  });
  return {sync,reset,stop};
})();
