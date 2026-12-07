/* VERY BAD AWARDS 2027 — geometric orange holographic cursor trail
   Adds a lightweight 1.5-second trail for mouse pointers only. */
(() => {
  "use strict";

  // Keep touch devices and reduced-motion users free of pointer effects.
  const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (!finePointer?.matches || reducedMotion?.matches) return;

  const canvas = document.createElement("canvas");
  canvas.id = "vba-cursor-trail";
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    pointerEvents: "none",
    zIndex: "40",
    mixBlendMode: "screen"
  });

  // Append after the page exists. The canvas never intercepts clicks or scrolling.
  (document.body || document.documentElement).appendChild(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) {
    canvas.remove();
    return;
  }

  const LIFE_MS = 1500;
  const MAX_POINTS = 190;
  const POINT_SPACING = 7;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;
  let lastPointer = null;
  let points = [];

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function requestDraw() {
    if (!rafId) rafId = window.requestAnimationFrame(draw);
  }

  function addPoint(x, y, now, speed = 0) {
    points.push({ x, y, t: now, speed });
    if (points.length > MAX_POINTS) points.splice(0, points.length - MAX_POINTS);
  }

  function onPointerMove(event) {
    if (event.pointerType && event.pointerType !== "mouse") return;

    const x = event.clientX;
    const y = event.clientY;
    const now = performance.now();

    if (!lastPointer) {
      lastPointer = { x, y, t: now };
      addPoint(x, y, now, 0);
      requestDraw();
      return;
    }

    const dx = x - lastPointer.x;
    const dy = y - lastPointer.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 1.2) return;

    const elapsed = Math.max(8, now - lastPointer.t);
    const speed = distance / elapsed;
    const steps = Math.max(1, Math.ceil(distance / POINT_SPACING));

    // Interpolate between mouse events so fast movements leave a continuous ribbon.
    for (let step = 1; step <= steps; step += 1) {
      const p = step / steps;
      addPoint(
        lastPointer.x + dx * p,
        lastPointer.y + dy * p,
        now - (steps - step) * 2,
        speed
      );
    }

    lastPointer = { x, y, t: now };
    requestDraw();
  }

  function drawDiamond(x, y, radius, alpha, rotation = Math.PI / 4) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#ffd7ad";
    ctx.lineWidth = 0.9;
    ctx.shadowColor = "rgba(255, 125, 43, 0.95)";
    ctx.shadowBlur = 10;
    ctx.strokeRect(-radius, -radius, radius * 2, radius * 2);
    ctx.restore();
  }

  function draw(now) {
    rafId = 0;
    ctx.clearRect(0, 0, width, height);
    points = points.filter((point) => now - point.t < LIFE_MS);

    if (points.length < 2) {
      if (points.length === 0) lastPointer = null;
      return;
    }

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Outer soft glow: restrained amber, not a solid neon tube.
    for (let i = 1; i < points.length; i += 1) {
      const a = points[i - 1];
      const b = points[i];
      const age = Math.max((now - a.t) / LIFE_MS, (now - b.t) / LIFE_MS);
      const fade = Math.pow(Math.max(0, 1 - age), 1.55);
      if (fade <= 0.01) continue;

      const thickness = Math.min(4.2, 1.4 + b.speed * 0.24);
      ctx.globalAlpha = fade * 0.58;
      ctx.strokeStyle = "#ff7b2e";
      ctx.lineWidth = thickness + 3.2;
      ctx.shadowColor = "rgba(255, 101, 28, 0.95)";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Thin bright core creates the holographic/electronic look.
      ctx.globalAlpha = fade * 0.82;
      ctx.strokeStyle = "#ffb16f";
      ctx.lineWidth = Math.max(0.75, thickness * 0.48);
      ctx.shadowColor = "rgba(255, 190, 130, 0.9)";
      ctx.shadowBlur = 7;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Small geometric nodes and diamond glints along the trail.
    ctx.shadowBlur = 0;
    for (let i = 3; i < points.length; i += 6) {
      const point = points[i];
      const age = (now - point.t) / LIFE_MS;
      const fade = Math.pow(Math.max(0, 1 - age), 1.7);
      if (fade <= 0.03) continue;

      ctx.globalAlpha = fade * 0.72;
      ctx.fillStyle = "#ffb16f";
      ctx.beginPath();
      ctx.arc(point.x, point.y, 1.15 + point.speed * 0.09, 0, Math.PI * 2);
      ctx.fill();

      if (i % 12 === 3) {
        drawDiamond(point.x, point.y, 2.1 + point.speed * 0.12, fade * 0.7);
      }
    }

    // A small luminous tip follows the cursor while it is moving.
    const tip = points[points.length - 1];
    const tipAge = (now - tip.t) / LIFE_MS;
    const tipFade = Math.max(0, 1 - tipAge);
    ctx.globalAlpha = tipFade * 0.9;
    ctx.fillStyle = "#fff0df";
    ctx.shadowColor = "#ff7b2e";
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    if (points.length > 0) rafId = window.requestAnimationFrame(draw);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas, { passive: true });
  document.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("blur", () => {
    points = [];
    lastPointer = null;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
    ctx.clearRect(0, 0, width, height);
  });
})();
