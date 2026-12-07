/* VERY BAD AWARDS 2027 — background holographic trail + optional soft ASMR sound
   This effect is drawn on a fixed canvas BEHIND the page content.
   No dots, diamonds or cursor decorations: only a smooth fading orange light ribbon.
*/
(() => {
  'use strict';

  if (window.__vbaBackgroundTrailInstalled) return;
  window.__vbaBackgroundTrailInstalled = true;

  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if ((finePointer && !finePointer.matches) || (reducedMotion && reducedMotion.matches)) return;

  const init = () => {
    if (!document.body || document.getElementById('vba-live-wallpaper')) return;

    const style = document.createElement('style');
    style.id = 'vba-live-wallpaper-style';
    style.textContent = `
      body { isolation: isolate !important; }
      #vba-live-wallpaper {
        position: fixed !important;
        inset: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        display: block !important;
        pointer-events: none !important;
        z-index: 0 !important;
        opacity: .96;
        mix-blend-mode: screen;
      }
      body > header { position: sticky !important; z-index: 30 !important; }
      body > .hero,
      body > .nominations,
      body > .voting-info,
      body > footer { position: relative; z-index: 1; }
      body > .auth-overlay,
      body > .modal,
      body > .awards-modal { z-index: 1000 !important; }
      #vba-trail-sound-toggle {
        position: fixed;
        right: 18px;
        bottom: 18px;
        z-index: 1001;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 10px 13px;
        border: 1px solid rgba(255, 151, 77, .35);
        border-radius: 999px;
        color: rgba(255, 238, 224, .88);
        background: rgba(13, 12, 14, .72);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        font: 700 10px/1 Inter, Arial, sans-serif;
        letter-spacing: 1.1px;
        text-transform: uppercase;
        cursor: pointer;
        box-shadow: 0 5px 24px rgba(0,0,0,.24), inset 0 0 18px rgba(255, 126, 48, .035);
        transition: border-color .2s ease, background .2s ease, transform .2s ease;
      }
      #vba-trail-sound-toggle:hover {
        border-color: rgba(255, 151, 77, .72);
        background: rgba(30, 18, 13, .86);
        transform: translateY(-2px);
      }
      #vba-trail-sound-toggle .vba-sound-dot {
        width: 7px;
        height: 7px;
        flex: 0 0 7px;
        border-radius: 50%;
        background: #777;
        box-shadow: 0 0 0 transparent;
        transition: background .2s ease, box-shadow .2s ease;
      }
      #vba-trail-sound-toggle[aria-pressed="true"] .vba-sound-dot {
        background: #ff9a4f;
        box-shadow: 0 0 10px rgba(255, 132, 61, .9);
      }
      @media (max-width: 700px), (pointer: coarse) {
        #vba-live-wallpaper { display: none !important; }
        #vba-trail-sound-toggle { display: none !important; }
      }
    `;
    document.head.appendChild(style);

    const canvas = document.createElement('canvas');
    canvas.id = 'vba-live-wallpaper';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) {
      canvas.remove();
      return;
    }

    const LIFE_MS = 1500;
    const MAX_POINTS = 220;
    const SPACING = 4.5;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let points = [];
    let last = null;
    let raf = 0;
    let isMoving = false;
    let lastMoveAt = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function scheduleDraw() {
      if (!raf) raf = requestAnimationFrame(draw);
    }

    function appendPoint(x, y, t, speed) {
      points.push({ x, y, t, speed });
      if (points.length > MAX_POINTS) points.splice(0, points.length - MAX_POINTS);
    }

    function pointerMove(event) {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      const x = event.clientX;
      const y = event.clientY;
      const now = performance.now();
      if (!last) {
        last = { x, y, t: now };
        appendPoint(x, y, now, 0);
        lastMoveAt = now;
        scheduleDraw();
        return;
      }
      const dx = x - last.x;
      const dy = y - last.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 1.2) return;
      const elapsed = Math.max(8, now - last.t);
      const speed = distance / elapsed;
      const steps = Math.max(1, Math.ceil(distance / SPACING));
      for (let i = 1; i <= steps; i += 1) {
        const p = i / steps;
        appendPoint(last.x + dx * p, last.y + dy * p, now - (steps - i) * 1.3, speed);
      }
      last = { x, y, t: now };
      lastMoveAt = now;
      isMoving = true;
      soundMotion(speed, x / Math.max(1, width));
      scheduleDraw();
    }

    function draw(now) {
      raf = 0;
      ctx.clearRect(0, 0, width, height);
      points = points.filter(p => now - p.t < LIFE_MS);
      if (!points.length) {
        last = null;
        isMoving = false;
        soundMotion(0, .5);
        return;
      }

      // Smooth organic ribbon. Only continuous strokes are rendered — no particles or geometric markers.
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let pass = 0; pass < 3; pass += 1) {
        for (let i = 1; i < points.length; i += 1) {
          const a = points[i - 1];
          const b = points[i];
          const age = Math.max((now - a.t) / LIFE_MS, (now - b.t) / LIFE_MS);
          const fade = Math.pow(Math.max(0, 1 - age), 1.7);
          if (fade < .012) continue;
          const velocity = Math.min(1, b.speed / .9);
          const lineWidth = 2.2 + velocity * 2.1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          // Quadratic midpoint softens the small interpolated segments.
          const mx = (a.x + b.x) * .5;
          const my = (a.y + b.y) * .5;
          ctx.quadraticCurveTo(a.x, a.y, mx, my);
          if (pass === 0) {
            ctx.globalAlpha = fade * .20;
            ctx.strokeStyle = '#ff6b25';
            ctx.lineWidth = lineWidth + 18;
            ctx.shadowColor = 'rgba(255, 91, 28, .75)';
            ctx.shadowBlur = 28;
          } else if (pass === 1) {
            ctx.globalAlpha = fade * .34;
            ctx.strokeStyle = '#ff782d';
            ctx.lineWidth = lineWidth + 6;
            ctx.shadowColor = 'rgba(255, 119, 48, .85)';
            ctx.shadowBlur = 13;
          } else {
            ctx.globalAlpha = fade * .55;
            ctx.strokeStyle = '#ffbd83';
            ctx.lineWidth = Math.max(1, lineWidth * .42);
            ctx.shadowColor = 'rgba(255, 188, 135, .7)';
            ctx.shadowBlur = 5;
          }
          ctx.stroke();
        }
      }
      ctx.restore();

      if (now - lastMoveAt > 120) {
        isMoving = false;
        soundMotion(0, .5);
      }
      if (points.length) scheduleDraw();
    }

    // Gentle optional ASMR-like sound, only after the visitor explicitly enables it.
    let audioContext = null;
    let noiseGain = null;
    let filter = null;
    let soundEnabled = false;
    let lastAudioUpdate = 0;

    function setupAudio() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        audioContext = new AudioCtx();
        const bufferSize = audioContext.sampleRate * 2;
        const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
        const channel = noiseBuffer.getChannelData(0);
        // Soft pink-ish noise: a low-pass filtered random signal, not harsh white noise.
        let lastValue = 0;
        for (let i = 0; i < bufferSize; i += 1) {
          const white = Math.random() * 2 - 1;
          lastValue = lastValue * .86 + white * .14;
          channel[i] = lastValue;
        }
        const noise = audioContext.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;
        filter = audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 950;
        filter.Q.value = .55;
        noiseGain = audioContext.createGain();
        noiseGain.gain.value = 0;
        const master = audioContext.createGain();
        master.gain.value = .17;
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(master);
        master.connect(audioContext.destination);
        noise.start();
        return true;
      } catch (error) {
        console.warn('[VBA trail] Audio could not start:', error);
        return false;
      }
    }

    function soundMotion(speed, horizontalRatio) {
      if (!soundEnabled || !audioContext || !noiseGain || !filter) return;
      const now = performance.now();
      if (now - lastAudioUpdate < 38 && speed > 0) return;
      lastAudioUpdate = now;
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      const moving = speed > .025;
      const intensity = moving ? Math.min(.13, .018 + speed * .065) : 0;
      const frequency = 620 + Math.max(0, Math.min(1, horizontalRatio)) * 720;
      const t = audioContext.currentTime;
      noiseGain.gain.cancelScheduledValues(t);
      noiseGain.gain.setTargetAtTime(intensity, t, moving ? .055 : .22);
      filter.frequency.cancelScheduledValues(t);
      filter.frequency.setTargetAtTime(frequency, t, .12);
    }

    const soundButton = document.createElement('button');
    soundButton.id = 'vba-trail-sound-toggle';
    soundButton.type = 'button';
    soundButton.setAttribute('aria-pressed', 'false');
    soundButton.innerHTML = '<span class="vba-sound-dot"></span><span class="vba-sound-label">ASMR SOUND: OFF</span>';
    soundButton.addEventListener('click', async () => {
      if (!soundEnabled) {
        if (!audioContext && !setupAudio()) {
          soundButton.querySelector('.vba-sound-label').textContent = 'AUDIO UNAVAILABLE';
          return;
        }
        try {
          await audioContext.resume();
          soundEnabled = true;
          soundButton.setAttribute('aria-pressed', 'true');
          soundButton.querySelector('.vba-sound-label').textContent = 'ASMR SOUND: ON';
        } catch (error) {
          soundButton.querySelector('.vba-sound-label').textContent = 'CLICK TO ENABLE';
        }
      } else {
        soundEnabled = false;
        soundButton.setAttribute('aria-pressed', 'false');
        soundButton.querySelector('.vba-sound-label').textContent = 'ASMR SOUND: OFF';
        soundMotion(0, .5);
      }
    });
    document.body.appendChild(soundButton);

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('pointermove', pointerMove, { passive: true });
    window.addEventListener('blur', () => {
      points = [];
      last = null;
      isMoving = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ctx.clearRect(0, 0, width, height);
      soundMotion(0, .5);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) soundMotion(0, .5);
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
