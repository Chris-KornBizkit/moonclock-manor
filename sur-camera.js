"use strict";

// Clamp to the picture edges and keep the point between the fingers stationary.
function surCamera(port) {
  const world = port.querySelector(".s-world");
  const touches = new Map();
  const w = Number(port.dataset.width) || 720,
    h = Number(port.dataset.height) || 720;
  let scale = 1,
    x = 0,
    y = 0,
    min = 1,
    max = 3,
    initial = 1,
    start,
    frame = 0,
    dragged = false;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pins = [...world.querySelectorAll(".s-pin")];
  // Keep neighboring landing stages individually tappable at low zoom.
  let pinScale = 0;
  function positionPins() {
    if (pinScale === scale) return;
    pinScale = scale;
    const centers = pins.map((el) => ({ x: Number(el.dataset.x) * scale, y: Number(el.dataset.y) * scale }));
    const xPad = 16 - Math.max(0, (port.clientWidth - w * scale) / 2);
    const yPad = 16 - Math.max(0, (port.clientHeight - h * scale) / 2);
    for (let pass = 0; pass < 32; pass++) {
      let settled = true;
      for (const p of centers) {
        p.x = clamp(p.x, xPad, w * scale - xPad);
        p.y = clamp(p.y, yPad, h * scale - yPad);
      }
      for (let i = 0; i < centers.length; i++) {
        const a = centers[i];
        for (let j = i + 1; j < centers.length; j++) {
          const b = centers[j];
          const dx = b.x - a.x || 0.01,
            dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist >= 33.9) continue;
          settled = false;
          const k = ((34 - dist) / dist) * 0.5;
          a.x -= dx * k;
          a.y -= dy * k;
          b.x += dx * k;
          b.y += dy * k;
        }
      }
      if (settled) break;
    }
    centers.forEach((p, i) => {
      pins[i].style.left = p.x / scale + "px";
      pins[i].style.top = p.y / scale + "px";
    });
  }
  function paint() {
    frame = 0;
    const dx = Math.max(0, (w * scale - port.clientWidth) / 2),
      dy = Math.max(0, (h * scale - port.clientHeight) / 2);
    x = clamp(x, -dx, dx);
    y = clamp(y, -dy, dy);
    world.style.transform = `translate(${port.clientWidth / 2 + x - (w * scale) / 2}px,${port.clientHeight / 2 + y - (h * scale) / 2}px) scale(${scale})`;
    world.style.setProperty("--pin-scale", 1 / scale);
    if (pins.length) positionPins();
  }
  function resize() {
    pinScale = 0;
    const horizontal = port.clientWidth / w,
      vertical = port.clientHeight / h;
    min = Math.min(horizontal, vertical) || 1;
    initial = port.dataset.fit === "contain" ? min : Math.max(horizontal, vertical) || 1;
    max = initial * 4;
    scale = initial;
    x = y = 0;
    paint();
  }
  function reset() {
    scale = Math.abs(scale - initial) < 0.001 ? min : initial;
    x = y = 0;
    paint();
  }
  function point() {
    const [a, b] = touches.values();
    return b
      ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) }
      : { ...a, d: 1 };
  }
  function anchor() {
    if (!touches.size) return;
    start = { p: point(), x, y, s: scale, rect: port.getBoundingClientRect() };
  }
  function transform(z, p, base) {
    scale = clamp(z, min, max);
    const k = scale / base.s;
    x = p.x - base.p.x + base.x * k + (1 - k) * (base.p.x - base.rect.left - port.clientWidth / 2);
    y = p.y - base.p.y + base.y * k + (1 - k) * (base.p.y - base.rect.top - port.clientHeight / 2);
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function down(e) {
    if ((!e.isPrimary && e.pointerType === "mouse") || e.button !== 0) return;
    if (!touches.size) dragged = false;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size > 1) dragged = true;
    e.target.setPointerCapture(e.pointerId);
    anchor();
  }
  function move(e) {
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = point();
    if (Math.hypot(p.x - start.p.x, p.y - start.p.y) > 5) dragged = true;
    transform((start.s * p.d) / start.p.d, p, start);
  }
  function up(e) {
    touches.delete(e.pointerId);
    anchor();
  }
  function click(e) {
    if (dragged) {
      e.preventDefault();
      e.stopPropagation();
      dragged = false;
    }
  }
  function zoom(factor, p) {
    const rect = port.getBoundingClientRect();
    p = p || { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    transform(scale * factor, p, { p, rect, x, y, s: scale });
  }
  function wheel(e) {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.18 : 1 / 1.18, { x: e.clientX, y: e.clientY });
  }
  world.style.width = w + "px";
  world.style.height = h + "px";
  port.addEventListener("pointerdown", down);
  port.addEventListener("pointermove", move);
  port.addEventListener("pointerup", up);
  port.addEventListener("pointercancel", up);
  port.addEventListener("click", click, true);
  port.addEventListener("wheel", wheel, { passive: false });
  const observer = new ResizeObserver(resize);
  observer.observe(port);
  resize();
  return {
    reset,
    zoom,
    destroy() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      touches.clear();
    },
  };
}
