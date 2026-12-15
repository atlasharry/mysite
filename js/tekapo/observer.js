/* One pair of eyes, not a pan/zoom control. Coordinates returned to
   camera.js are millimetres across the plane of relief and along its
   normal. Pointer coordinates never become texture coordinates. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { smooth, clamp } = T.math;

  T.observer = function (stage, listen, wake, approach) {
    const aperture = stage.querySelector('.eye-motion');
    const field = stage.querySelector('.eyepiece');
    const intent = [0, 0, 0],
      current = [0, 0, 0],
      velocity = [0, 0, 0];
    let hold = null,
      active = false,
      pointing = false,
      keys = false,
      seated = false;
    let resting = 0,
      anchor = null,
      depth = 16.26559,
      album = 0;
    let lastX,
      lastY,
      muteClick = false;
    function set(x, y, z) {
      const d = Math.hypot(x, y);
      const u = d > 4.2 ? 4.2 / d : 1;
      intent[0] = x * u;
      intent[1] = y * u;
      intent[2] = clamp(z, Math.max(-29, 10.046 - depth), 56.4);
      wake();
    }
    function unlean() {
      pointing = keys = false;
      anchor = null;
      stage.classList.remove('leaning');
      set(0, 0, resting);
    }
    function idle() {
      resting = 0;
      stage.classList.remove('eye-set');
      unlean();
    }
    function stop(clear = false) {
      const pointer = hold?.id;
      hold = null;
      if (pointer != null && stage.hasPointerCapture(pointer)) stage.releasePointerCapture(pointer);
      stage.classList.remove('eye-down');
      idle();
      if (clear) {
        current.fill(0);
        velocity.fill(0);
        lastX = lastY = null;
      }
    }
    function coords(e) {
      const b = field.getBoundingClientRect();
      const r = Math.max(b.width * 0.5, 1);
      const x = (e.clientX - b.left) / r - 1;
      const y = 1 - (e.clientY - b.top) / r;
      return { x, y, r, d: Math.hypot(x, y) };
    }
    function hover(e) {
      if (!active || hold || e.pointerType !== 'mouse' || e.buttons) return;
      if (e.clientX === lastX && e.clientY === lastY) return;
      lastX = e.clientX;
      lastY = e.clientY;
      const at = coords(e);
      if (at.d > 1.34 || e.target.closest('a,button:not(.eye-motion,.star-image)')) {
        if (pointing || anchor) unlean();
        return;
      }
      keys = false;
      pointing = true;
      // A small axial retreat goes with the lateral motion of the head.
      // Leave a generous, quiet area over the middle of the field.
      const reach = (1 - smooth(1, 1.34, at.d)) * (0.78 + 0.22 * smooth(0.02, 0.78, at.d));
      const amplitude = reach * (1 - 0.22 * album);
      const u = at.x * amplitude,
        v = at.y * amplitude;
      const x = 3.29 * u,
        y = 2.96 * v,
        z = 8.78 * Math.pow(Math.hypot(u, v), 1.34) - 1.1 * v;
      if (anchor) {
        const w = 1 - smooth(0.04, 0.91, Math.hypot(at.x - anchor.x, at.y - anchor.y));
        const h = w * (1 - smooth(0.98, 1.32, at.d));
        set(x + h * anchor.dx, y + h * anchor.dy, resting + z - h * anchor.dz);
        if (h <= 0) anchor = null;
      } else set(x, y, resting + z);
    }
    function down(e) {
      if (!hold) muteClick = false;
      if (!active || !e.isPrimary || hold || e.button !== 0 || e.target.closest('a,button:not(.eye-motion)'))
        return;
      const at = coords(e);
      if (at.d > 1.05) return;
      const touch = e.pointerType !== 'mouse';
      hold = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        r: Math.max(109, at.r),
        touch,
        base: current.slice(),
        changed: false
      };
      keys = false;
      pointing = false;
      muteClick = false;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('eye-down', 'leaning');
      wake();
    }
    function follow(e) {
      if (!hold) {
        hover(e);
        return;
      }
      if (hold.id !== e.pointerId) return;
      const dx = e.clientX - hold.x,
        dy = e.clientY - hold.y;
      if (!hold.changed && Math.hypot(dx, dy) < (hold.touch ? 5 : 2)) return;
      hold.changed = true;
      const u = clamp(dx / hold.r, -1.4, 1.4),
        v = clamp(dy / hold.r, -1.2, 1.85);
      const [x, y, z] = hold.base;
      if (hold.touch) {
        // One-finger horizontal movement combines lean and distance.
        // The browser keeps vertical scrolling and two-finger zoom.
        set(x + u * 4.64, y - clamp(v, -0.46, 0.46), z + Math.abs(u) * 14.96 + v * 7.4);
      } else {
        const range = Math.max(17.3, (depth - 10) * 1.85);
        set(x + u * 4.25, y - v * 0.374, z + (v > 0 ? 35.6 : range) * v);
      }
    }
    function release(e) {
      if (!hold || e.pointerId !== hold.id) return;
      const lifted = e.type === 'pointerup';
      if (lifted) follow(e);
      muteClick = hold.changed;
      if (hold.changed && !hold.touch && lifted && seated) {
        // A deliberate desktop drag sets a new working distance. Anchor
        // the next hover to this exact release so it cannot snap sideways.
        const at = coords(e);
        const gain = (1 - smooth(1, 1.34, at.d)) * (0.78 + 0.22 * smooth(0.02, 0.78, at.d));
        const x = at.x * gain,
          y = at.y * gain;
        resting = intent[2];
        anchor = {
          x: at.x,
          y: at.y,
          dx: intent[0] - 3.29 * x,
          dy: intent[1] - 2.96 * y,
          dz: 8.78 * Math.pow(Math.hypot(x, y), 1.34) - 1.1 * y
        };
        hold = null;
        stage.classList.remove('eye-down', 'leaning');
        stage.classList.add('eye-set');
        wake();
        return;
      }
      const walk = lifted && !hold.changed;
      stop();
      if (walk) approach();
    }
    listen(stage, 'pointerdown', down);
    listen(stage, 'pointermove', follow);
    for (const event of ['pointerup', 'lostpointercapture', 'pointercancel']) listen(stage, event, release);
    listen(stage, 'pointerleave', () => {
      if (!hold && (pointing || anchor)) unlean();
    });
    listen(aperture, 'click', (e) => {
      if (e.detail && muteClick) {
        muteClick = false;
        return;
      }
      if (!hold) idle();
    });
    listen(aperture, 'keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || hold || !active) return;
      const [x, y, z] = intent;
      resting = 0;
      anchor = null;
      stage.classList.remove('eye-set');
      switch (e.key) {
        case 'ArrowLeft':
        case 'ArrowRight': {
          const next = clamp(x + (e.key === 'ArrowLeft' ? -0.72 : 0.72), -3.6, 3.6);
          set(next, y, Math.max(-5.94, z + (Math.abs(next) - Math.abs(x)) * 2.43));
          break;
        }
        case 'ArrowUp':
          set(x, y, z - 3.5);
          break;
        case 'ArrowDown':
          set(x, y, z + 3.5);
          break;
        case 'Escape':
        case 'Home':
          idle();
          break;
        default:
          return;
      }
      e.preventDefault();
      keys = true;
      pointing = false;
    });
    listen(aperture, 'blur', () => {
      if (keys) idle();
    });
    listen(window, 'blur', () => stop());
    listen(window, 'pagehide', () => stop(true));
    function step(dt, enabled, arrived, exposure) {
      album = exposure;
      if (seated && !arrived && !hold && (resting || anchor)) idle();
      seated = arrived;
      if (enabled !== active) {
        active = enabled;
        if (!enabled) stop(true);
      }
      const rate = hold ? 38 : pointing ? 26 : keys ? 19 : 12.5;
      const decay = Math.exp(-dt * rate);
      let changing = false;
      for (let j = 0; j < 3; j++) {
        const d = current[j] - intent[j],
          s = velocity[j] + rate * d;
        if (Math.abs(d) + Math.abs(velocity[j]) * 0.02 < 0.0011) {
          current[j] = intent[j];
          velocity[j] = 0;
        } else {
          current[j] = intent[j] + (d + dt * s) * decay;
          velocity[j] = (velocity[j] - dt * rate * s) * decay;
          changing = true;
        }
      }
      if (changing) wake();
      return current;
    }
    return {
      step,
      stop,
      setDepth: (mm) => {
        depth = mm;
      },
      dragging: () => !!hold,
      suppress: () => muteClick
    };
  };
})();
