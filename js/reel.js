/* A pull advances the roll by the distance travelled along the emulsion.
   The page keeps the vertical gesture. The shutter is still when idle. */
(() => {
  'use strict';
  const { min, max, abs, round, sign, exp } = Math;
  const clamp = (x, a, b) => min(b, max(a, x));
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  const reduced = Print.prefers;
  const { reel, at, initial } = Book;
  const local = location.protocol === 'file:' && !window.personalAssets;
  const originalFirst = [0, initial, initial - 1];
  function localImages() {
    return new Promise((resolve) => {
      if (!local || window.localFilm) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = 'art/film-local.js';
      script.onload = script.onerror = resolve;
      document.head.append(script);
    });
  }

  function mount(stage, callbacks) {
    let canvas = stage.querySelector('.ribbon'),
      surface = null;
    const title = stage.querySelector('.frame-link'),
      arrows = stage.querySelectorAll('[data-turn]');
    const state = { frame: initial, bend: 0, mouseX: 0, mouseY: 0, draw: 0, scroll: 0, flatness: 0 };
    let destination = initial,
      velocity = 0,
      drag = null,
      pointerX = 0,
      pointerY = 0;
    let current = initial,
      pointer = null,
      raf = 0,
      previous = 0,
      shown = false,
      live = initial,
      visible = true,
      blocked = false;
    let dwell = 0,
      held = null,
      showing = null;
    let pending = null,
      transition = null,
      wheel = 0,
      grip = 0,
      invalidate = true,
      afterView = false;
    let booted = false,
      usable = false,
      ready = null;
    let atRest = true,
      exposureTap = null,
      dial = null,
      notch = -1000;
    const textures = new Map(),
      requests = new Map();
    const smallViewport = matchMedia('(max-width:700px)');
    const controls = stage.querySelector('.roll-controls');
    const instruction = controls.querySelector('.drag-cue');

    function caption(n, force = false) {
      const next = at(n).index;
      if (!force && current === next) return;
      current = next;
      const entry = reel[current];
      stage.dataset.frame = entry.no;
      callbacks.caption(title, entry);
    }
    caption(initial, true);

    // The high-resolution version of the photograph in the gate is the
    // only upgrade on slow connections. A bounded cache limits GPU memory.
    const lowData = navigator.connection?.saveData;
    const useSmall = lowData || smallViewport.matches;
    const pendingTextures = new Set();
    function put(i, image, big) {
      const old = textures.get(i);
      if (old?.big && !big) return;
      const maxWidth = big ? (i === 0 ? 2000 : useSmall ? 828 : 1350) : useSmall ? 402 : 576;
      const ratio = min(1, maxWidth / image.naturalWidth, (big ? 966 : 610) / image.naturalHeight);
      let source = image;
      if (ratio < 0.92) {
        const copy = document.createElement('canvas');
        copy.width = round(image.naturalWidth * ratio);
        copy.height = round(image.naturalHeight * ratio);
        const ctx = copy.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(image, 0, 0, copy.width, copy.height);
        source = copy;
      }
      textures.set(i, { source, big, last: performance.now() });
      if (!surface || !booted) return;
      try {
        surface.upload(i, source);
        if (booted) wake();
      } catch {
        if (!surface.flat) fallback();
        else unavailable();
      }
    }
    async function load(n, big = false) {
      const it = at(n),
        i = it.index;
      const localSrc = local && window.localFilm?.[i];
      if (localSrc) big = originalFirst.includes(i);
      const existing = textures.get(i);
      if (existing && (!big || existing.big)) {
        existing.last = performance.now();
        return true;
      }
      const key = i + (big ? 'H' : 'S');
      if (requests.has(key)) return requests.get(key);
      const task = (async () => {
        const img = new Image();
        img.decoding = 'async';
        img.fetchPriority = big && originalFirst.includes(i) ? 'high' : 'low';
        const file = it.picture.src + (big ? '.webp' : '-thumb.webp');
        if (localSrc) img.src = 'data:image/webp;base64,' + localSrc;
        else img.src = callbacks.asset(file);
        try {
          await img.decode();
        } catch {
          if (big && !localSrc && !textures.has(i)) return load(i, false);
          return false;
        }
        if (!img.naturalWidth) return false;
        put(i, img, big);
        return true;
      })();
      requests.set(key, task);
      try {
        return await task;
      } finally {
        requests.delete(key);
      }
    }
    function warm(n) {
      const extra = canvas.width > 2.23 * canvas.height ? 3 : 0;
      for (let i = -5 - extra; i <= 8 + extra; i++) load(n + i);
    }
    function sharpen(index) {
      if (local || lowData || !booted) return;
      if (index === initial) load(0, true);
      load(index, true).then(() => {
        const sharp = [...textures].filter(([, t]) => t.big).sort((a, b) => b[1].last - a[1].last);
        const keep = useSmall ? 3 : 5;
        sharp.slice(keep).forEach(([i, old]) => {
          if (pendingTextures.has(i) || i === current || (i === 0 && current === initial)) return;
          pendingTextures.add(i);
          const img = new Image();
          img.src = callbacks.asset(reel[i].picture.src + '-thumb.webp');
          img
            .decode()
            .then(() => {
              if (textures.get(i) === old && current !== i) {
                old.big = false;
                put(i, img, false);
              }
            })
            .catch(() => {})
            .finally(() => pendingTextures.delete(i));
        });
      });
    }
    function unavailable() {
      returnStrip();
      surface = null;
      stage.classList.add('without-surface');
      stage.classList.remove('has-surface', 'resting');
      usable = false;
      booted = true;
    }
    function replaceCanvas() {
      const next = canvas.cloneNode(false);
      canvas.replaceWith(next);
      canvas = next;
      bindCanvas();
    }
    function fallback() {
      returnStrip();
      if (surface?.flat) return unavailable();
      try {
        surface?.release();
        replaceCanvas();
        surface = Projection.create(canvas, reel, true);
        atRest = false;
        stage.classList.remove('resting');
        if (!surface) return unavailable();
        for (const [i, it] of textures) surface.upload(i, it.source);
        surface.resize();
        stage.dataset.renderer = 'canvas';
        wake();
      } catch {
        unavailable();
      }
    }
    function wake() {
      if (!raf && booted && visible && !blocked && !document.hidden) raf = requestAnimationFrame(tick);
    }
    // Follow the photograph of Iceland, not a different still. Only its
    // own gate can become the small transparency beside the portrait.
    // A reader who turned the roll can scroll on without losing a frame.
    const frameHost = stage.querySelector('.screen');
    const gate = stage.querySelector('.gate');
    const credit = stage.querySelector('.credit');
    const portrait = document.getElementById('about');
    let passage = null,
      allowPassage = false;
    function easeBetween(t, a, b) {
      const f = clamp((t - a) / (b - a), 0, 1);
      return f * f * (3 - 2 * f);
    }
    function returnStrip() {
      if (!passage) return;
      stage.classList.remove('carrying', 'unlatched', 'transferring');
      credit.style.removeProperty('transform');
      credit.style.removeProperty('opacity');
      gate.style.removeProperty('transform');
      canvas.style.removeProperty('clip-path');
      gate.style.removeProperty('opacity');
      canvas.style.removeProperty('transform');
      canvas.style.removeProperty('opacity');
      passage.screen.style.removeProperty('opacity');
      passage.holder.style.removeProperty('opacity');
      passage.holder.style.removeProperty('visibility');
      passage.holder.inert = false;
      canvas.style.removeProperty('filter');
      passage = exposureTap = null;
    }
    function projectionState() {
      const t = state.scroll;
      if (t < 0.074 || t >= 0.904) allowPassage = usable && textures.has(initial);
      if ((t < 0.001 && !dial) || t >= 0.904) {
        returnStrip();
        return state;
      }
      const screen = portrait?.querySelector('.slide-film img');
      if (
        !usable ||
        !surface ||
        surface.flat ||
        reduced.matches ||
        transition ||
        state.flatness ||
        !allowPassage ||
        !screen?.naturalWidth ||
        at(round(state.frame)).index !== initial ||
        abs(state.frame - round(state.frame)) > 0.021 ||
        drag ||
        grip ||
        pending ||
        innerHeight < 465 ||
        gate.querySelector(':focus-visible') ||
        portrait.querySelector(':focus-visible')
      ) {
        if (drag || grip || pending || at(round(state.frame)).index !== initial) allowPassage = false;
        returnStrip();
        return state;
      }
      const host = frameHost.getBoundingClientRect();
      const mount = Print.pictureBox(screen);
      if (!host.height || !mount.width || !mount.height) {
        returnStrip();
        return state;
      }
      if (!passage || passage.screen !== screen) {
        returnStrip();
        stage.classList.add('carrying');
        passage = { screen, holder: screen.closest('.sleeve') };
      }
      pointer = null;
      const lean = host.width / host.height < 0.8;
      // Keep a name in the upper margin until the first printed portrait
      // arrives. On a small screen the portrait precedes the biography.
      const heightOnPage = stage.offsetHeight;
      const y = clamp(-stage.getBoundingClientRect().top / heightOnPage, 0, 1);
      const until = innerWidth <= 645 ? 0.623 : lean ? 0.536 : 0.492;
      const drift = lean ? -0.004 : 0.033;
      const stop = until - Math.log1p(Math.exp((until - y) * 39)) / 39;
      const shift = (stop - drift * easeBetween(y, 0, 0.286)) * heightOnPage;
      credit.style.transform = 'translate3d(0,' + shift + 'px,0)';
      credit.style.opacity = String(1 - easeBetween(y, until - 0.104, until + 0.036));
      // The lower controls leave at the same pace as the film, preserving
      // the white gap beneath the last row of perforations.
      gate.style.transform = 'translate3d(0,' + 0.685 * min(0.17, y) * heightOnPage + 'px,0)';
      stage.classList.toggle('transferring', t > 0.627);
      const release = easeBetween(t, 0.079, 0.368);
      const loose = 1 - easeBetween(t, 0.121, 0.318);
      const travel = easeBetween(t, 0.198, 0.634);
      const present = easeBetween(t, 0.575, 0.646);
      const laid = easeBetween(t, 0.647, 0.699);
      const aperture = easeBetween(t, 0.49, 0.638);
      const fade = t >= 0.109 ? 1 : 0;
      const lift = -host.top;
      const localX = mount.left + mount.width * 0.5 - host.left;
      const localY = mount.top + mount.height * 0.5 - host.top - lift;
      const mix = (a, b, n) => a + (b - a) * n;
      const width = mix(
        min(host.width * (lean ? 0.797 : 0.362), host.height * (lean ? 0.521 : 0.49)),
        mount.width,
        travel
      );
      const height = (width * mount.height) / mount.width;
      const left = mix(0.505 * host.width, localX, easeBetween(t, 0.163, 0.628)) - width * 0.5;
      const table = mix(min(localY, 0.719 * host.height), localY, easeBetween(t, 0.455, 0.61));
      const top = mix((lean ? 0.52 : 0.513) * host.height, table, travel) - height * 0.5;
      const hold = release * (1 - present);
      canvas.style.transform = 'translate3d(0,' + lift + 'px,0)';
      canvas.style.opacity = String(1 - laid);
      // Once only the central transparency remains, expose the biography
      // and links around it to pointer input without clipping its shadow.
      if (t >= 0.351 && t < 0.634) {
        const border = 59 + 0.151 * width;
        canvas.style.clipPath =
          'inset(' +
          [
            top - border,
            host.width - left - width - border,
            host.height - top - height - border,
            left - border
          ]
            .map((n) => max(0, n) + 'px')
            .join(' ') +
          ')';
      } else canvas.style.removeProperty('clip-path');
      canvas.style.filter =
        'drop-shadow(' +
        (-4 * hold).toFixed(2) +
        'px ' +
        (12 * hold).toFixed(2) +
        'px ' +
        (11 * hold).toFixed(2) +
        'px rgba(16,20,17,' +
        (0.212 * hold).toFixed(3) +
        '))';
      passage.holder.style.visibility = present > 0 ? 'visible' : 'hidden';
      passage.holder.inert = t <= 0.627;
      passage.holder.style.opacity = String(present);
      screen.style.opacity = String(easeBetween(t, 0.626, 0.652));
      gate.style.opacity = String(1 - fade);
      stage.classList.toggle('unlatched', !!fade);
      return {
        ...state,
        flatness: release,
        passage: {
          index: round(state.frame),
          amount: release,
          alpha: 1,
          loose,
          offset: state.scroll * host.height * (lean ? 0.176 : 0.264),
          advance: 0,
          angle: mix(-0.048, mount.angle, travel),
          aperture,
          left,
          top,
          width,
          height
        }
      };
    }

    function draw() {
      if (surface) {
        if (atRest) {
          atRest = state.frame === initial && !drag && !grip && !state.scroll && !pointerX && !pointerY;
          const interim = surface.flat || !textures.get(initial)?.big;
          stage.classList.toggle('resting', atRest && interim);
        }
        surface.draw(projectionState());
        if (!pointer || transition || blocked || grip || drag || pending || passage) clearNote();
        else if (showing !== null) showNote(showing);
        if (!shown && usable) {
          shown = true;
          stage.classList.add('has-surface');
        }
      }
    }
    function tick(now) {
      raf = 0;
      if (!visible || blocked || document.hidden) return;
      const dt = previous ? clamp((now - previous) / 1000, 1 / 240, 0.05) : 1 / 60;
      previous = now;
      if (invalidate) {
        surface?.resize();
        invalidate = false;
      }
      let moving = advanceDial(dt);
      if (transition) {
        const tr = transition;
        const travel = clamp((now - tr.start) / tr.duration, 0, 1);
        const p = tr.show ? ease(travel) : 1 - ease(travel);
        if (tr.rect) {
          state.cut = { t: p, rect: tr.rect };
          tr.cover(p);
        } else state.flatness = p;
        if (travel >= 1 || reduced.matches) {
          draw();
          endTransition();
          return;
        }
        moving = true;
      }
      const instant = reduced.matches || !surface;
      if (!instant && drag?.pulled) {
        const d = destination - state.frame;
        state.frame += d * (1 - exp(-dt * 89));
        velocity = 0;
        moving = moving || abs(d) > 0.0002;
      } else if (!instant && abs(state.frame - destination) + abs(velocity) > 0.0004) {
        // Analytic critically damped spring; unaffected by the refresh rate.
        const rate = grip ? 33 : pending ? 19 : 14.7;
        const d = state.frame - destination;
        const v = velocity + d * rate;
        const decay = exp(-rate * dt);
        state.frame = destination + (d + v * dt) * decay;
        velocity = (velocity - v * rate * dt) * decay;
        moving = true;
      } else {
        state.frame = destination;
        velocity = 0;
      }
      const push = drag?.pulled ? drag.v * exp(-max(0, now - drag.t - 24) / 77) : velocity;
      const tension = drag ? (drag.pulled ? 0.93 : 0.47) : grip ? 0.29 : 0;
      for (const [key, goal] of [
        ['mouseX', pointerX],
        ['mouseY', pointerY],
        ['draw', tension],
        ['bend', clamp(push * 0.137, -1, 1)]
      ]) {
        if (instant || abs(goal - state[key]) < 0.001) state[key] = instant ? 0 : goal;
        else {
          const rate = key === 'bend' ? 14.4 : key === 'draw' ? 17.5 : 10.9;
          state[key] += (goal - state[key]) * (1 - exp(-dt * rate));
          moving = true;
        }
      }
      if (!transition) {
        const index = at(round(state.frame)).index;
        // The linked title names the frame at the gate. Passing over a
        // neighbour on the way to the title must not change its address.
        caption(index);
        if (live !== index) {
          live = index;
          warm(live);
        }
      }
      draw();
      if (!moving) {
        // A small change in perspective can move the edge out from
        // under a stationary pointer. Recheck it when the film settles.
        if (pointer && !drag && !transition && !pending) cursor(hit(pointer));
        previous = 0;
        if (!drag && !grip && !transition && !state.flatness && !afterView) {
          afterView = true;
          sharpen(at(round(destination)).index);
        }
      } else wake();
      if (pending && abs(state.frame - destination) < 0.021) {
        state.frame = destination;
        velocity = 0;
        const action = pending;
        pending = null;
        draw();
        action();
      }
    }
    function cancelMotion() {
      clearTimeout(wheel);
      grip = 0;
      pointer = null;
      pending = null;
      afterView = false;
    }
    function settle(n, action) {
      cancelMotion();
      destination = n;
      warm(n);
      if (action) pending = action;
      if (!surface || !booted) {
        state.frame = n;
        caption(n);
        if (!surface && booted) {
          const alt = stage.querySelector('.roll-alt') || new Image();
          alt.className = 'roll-alt';
          alt.alt = '';
          alt.src = callbacks.asset(at(n).picture.src + '.webp');
          if (!alt.isConnected) stage.querySelector('.screen').append(alt);
        }
        if (action) {
          pending = null;
          action();
        }
      }
      wake();
    }
    function turn(by) {
      velocity = 0;
      settle(round(destination) + by);
    }
    function choose(n, snap = false) {
      const i = at(n).index,
        delta = modular(i - destination, reel.length);
      if (snap) {
        cancelMotion();
        velocity = 0;
        destination = state.frame = i;
        caption(i);
        warm(i);
        wake();
      } else settle(round(destination + delta));
    }
    function modular(delta, size) {
      return ((((delta + size / 2) % size) + size) % size) - size / 2;
    }
    arrows.forEach((b) => b.addEventListener('click', () => turn(+b.dataset.turn)));
    controls.addEventListener('keydown', (e) => {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        turn(e.key === 'ArrowLeft' ? -1 : 1);
      }
      if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        choose(e.key === 'Home' ? 0 : initial);
      }
    });
    function hit(e) {
      if (!surface || transition || blocked) return null;
      const r = canvas.getBoundingClientRect();
      return surface.hit(e.clientX - r.left, e.clientY - r.top);
    }
    // One fixed link below the centre, one subtitle on a neighbouring
    // exposure only when a mouse actually rests there. Keep the label
    // on the optical surface so a click still lands on the photograph.
    const subtitle = document.createElement('span');
    subtitle.className = 'film-subtitle';
    subtitle.setAttribute('aria-hidden', 'true');
    subtitle.innerHTML =
      '<svg><defs><path id="film-baseline"/></defs>' +
      '<text text-anchor="middle"><textPath href="#film-baseline" startOffset="50%"></textPath></text></svg>';
    const captionPath = subtitle.querySelector('path');
    const captionText = subtitle.querySelector('textPath');
    frameHost.append(subtitle);
    function clearNote() {
      if (dwell) clearTimeout(dwell);
      dwell = 0;
      if (showing !== null) subtitle.classList.remove('exposed');
      held = showing = null;
    }
    function showNote(n) {
      if (!pointer || drag || grip || transition || blocked || pending || abs(velocity) > 0.02) return;
      const line = surface?.subtitle(n);
      if (!line) return clearNote();
      const text = Print.t(at(n).title);
      const fresh = captionText.textContent !== text;
      if (fresh) captionText.textContent = text;
      captionPath.setAttribute('d', line.d);
      if (fresh || showing === null) {
        captionText.style.removeProperty('font-size');
        const available = captionPath.getTotalLength() - 9;
        const length = Math.max(1, captionText.getComputedTextLength());
        const scale = Math.min(1, available / length);
        if (scale < 0.8) return clearNote();
        captionText.style.fontSize = scale.toFixed(3) + 'em';
      }
      showing = n;
      subtitle.classList.add('exposed');
    }
    function cursor(n) {
      if (n !== held) {
        clearNote();
        held = n;
        if (n !== null && abs(n - state.frame) > 0.85 && abs(n - state.frame) < 1.1) {
          dwell = setTimeout(() => {
            dwell = 0;
            showNote(n);
          }, 274);
        }
      }
      canvas.style.cursor = n === null ? '' : passage && state.scroll >= 0.076 ? 'pointer' : 'grab';
    }
    let gestures;
    function bindCanvas() {
      gestures?.abort();
      gestures = new AbortController();
      function onBoth(type, fn, options = {}) {
        for (const node of [canvas, title, instruction])
          node.addEventListener(type, fn, { ...options, signal: gestures.signal });
      }
      // A touch produces a compatibility click after pointerup. If the
      // catalogue mounted on release, the same tap could open whichever
      // print happened to appear under the visitor's finger.
      let activation = null;
      let pulledTitle = false;
      controls.addEventListener(
        'click',
        (e) => {
          if (pulledTitle && e.detail && (instruction.contains(e.target) || title.contains(e.target))) {
            e.preventDefault();
            e.stopImmediatePropagation();
          }
          pulledTitle = false;
        },
        { capture: true, signal: gestures.signal }
      );
      instruction.addEventListener('click', () => turn(1), { signal: gestures.signal });
      canvas.addEventListener('click', (e) => {
        const act = activation;
        activation = null;
        if (!act || e.button !== 0 || blocked || transition) return;
        const item = at(act.n);
        if (act.seat) settle(act.n, () => callbacks.open(item));
        else callbacks.open(item);
      });
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        if (e.target === canvas) fallback();
      });
      onBoth('pointerdown', (e) => {
        if (e.button !== 0 || !e.isPrimary || transition || blocked) return;
        activation = null;
        pulledTitle = false;
        const onTitle = e.currentTarget !== canvas;
        if (onTitle && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) return;
        const waiting = !usable;
        const n = onTitle
          ? current
          : waiting
            ? Projection.pickPrint(frameHost.getBoundingClientRect(), initial, e.clientX, e.clientY)
            : hit(e);
        // A touch may begin in the space beside the emulsion. Carry the
        // roll if it becomes a horizontal swipe. A tap there does nothing.
        if (n === null && (e.pointerType === 'mouse' || waiting || passage)) return;
        if (waiting || (passage && state.scroll >= 0.076)) {
          e.currentTarget.setPointerCapture(e.pointerId);
          exposureTap = { id: e.pointerId, x: e.clientX, y: e.clientY, n, waiting, onTitle };
          return;
        }
        cancelMotion();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          t: e.timeStamp,
          last: e.clientX,
          n,
          start: state.frame,
          onTitle,
          span: onTitle ? min(252, surface.span) : surface.span,
          v: 0,
          pulled: false,
          touch: e.pointerType !== 'mouse'
        };
        velocity = 0;
        destination = state.frame;
        wake();
      });
      onBoth('pointermove', (e) => {
        if (transition || blocked || !surface) return;
        if (drag && drag.id === e.pointerId) {
          const dx = e.clientX - drag.x,
            dy = e.clientY - drag.y;
          if (!drag.pulled && abs(dx) > 5 && (!drag.touch || abs(dx) > abs(dy) * 1.13)) {
            drag.pulled = true;
            stage.classList.add('pulling');
          }
          if (!drag.pulled) return;
          const span = max(155, drag.span);
          const stepTime = clamp(e.timeStamp - drag.t, 3, 64);
          const next = ((drag.last - e.clientX) * 1000) / span / stepTime;
          drag.v += 0.43 * (clamp(next, -12, 12) - drag.v);
          drag.t = e.timeStamp;
          drag.last = e.clientX;
          destination = drag.start - dx / span;
          pointer = null;
          afterView = false;
          wake();
        } else if (e.currentTarget === canvas && e.pointerType === 'mouse') {
          const r = canvas.getBoundingClientRect(),
            n = hit(e);
          pointerX = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
          pointerY = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
          pointer = { clientX: e.clientX, clientY: e.clientY };
          cursor(n);
          wake();
        }
      });
      function release(e) {
        if (exposureTap?.id === e.pointerId) {
          const act = exposureTap;
          exposureTap = null;
          if (e.type === 'pointerup' && (passage || act.waiting)) {
            const dx = e.clientX - act.x,
              dy = e.clientY - act.y;
            if (!act.onTitle && Math.hypot(dx, dy) < 10) activation = { n: act.n, seat: false };
            else if (act.waiting && abs(dx) > max(40, abs(dy) * 1.3)) {
              pulledTitle = act.onTitle;
              stage.classList.add('turned');
              turn(-sign(dx));
            }
          }
          return;
        }
        if (!drag || drag.id !== e.pointerId) return;
        const act = drag;
        drag = null;
        stage.classList.remove('pulling');
        wake();
        if (act.pulled) {
          const speed = e.type === 'pointerup' ? act.v * exp(-max(0, e.timeStamp - act.t - 28) / 60) : 0;
          let target = round(destination + clamp(0.133 * speed, -1.48, 1.48));
          const dx = act.x - e.clientX;
          const origin = round(act.start);
          if (e.type === 'pointerup' && target === origin && abs(dx) > clamp(act.span * 0.207, 32, 81))
            target = origin + sign(dx);
          if (target !== origin) stage.classList.add('turned');
          pulledTitle = act.onTitle;
          velocity = clamp(speed, -6, 6);
          settle(target);
        } else if (
          !act.onTitle &&
          act.n !== null &&
          e.type === 'pointerup' &&
          Math.hypot(e.clientX - act.x, e.clientY - act.y) < 10
        ) {
          activation = { n: act.n, seat: true };
        } else settle(round(state.frame));
      }
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) onBoth(type, release);
      canvas.addEventListener('pointerleave', () => {
        if (!drag) {
          pointerX = pointerY = 0;
          pointer = null;
          canvas.style.cursor = '';
          wake();
        }
      });
      onBoth(
        'wheel',
        (e) => {
          if (
            !surface ||
            transition ||
            blocked ||
            (passage && state.scroll >= 0.076) ||
            e.ctrlKey ||
            e.metaKey
          )
            return;
          const x = e.deltaX || (e.shiftKey ? e.deltaY : 0);
          if (!x || (!e.shiftKey && abs(x) <= abs(e.deltaY) * 1.2)) return;
          e.preventDefault();
          pointer = null;
          pending = null;
          if (!grip) {
            destination = state.frame;
          }
          const dx = clamp((x * (e.deltaMode === 1 ? 16 : 1)) / surface.span, -0.65, 0.65);
          destination += dx;
          if (abs(destination - round(state.frame)) > 0.32) stage.classList.add('turned');
          grip = sign(dx);
          afterView = false;
          clearTimeout(wheel);
          wheel = setTimeout(() => {
            settle(round(destination));
          }, 110);
          wake();
        },
        { passive: false }
      );
    }
    bindCanvas();
    frameHost.addEventListener('click', (e) => {
      if (!stage.classList.contains('without-surface') || e.button !== 0) return;
      const key = stage.querySelector('.roll-alt')
        ? destination
        : Projection.pickPrint(frameHost.getBoundingClientRect(), initial, e.clientX, e.clientY);
      if (key !== null) callbacks.open(at(key));
    });
    function resized() {
      dial = null;
      invalidate = true;
      if (!blocked && !transition)
        state.scroll = reduced.matches ? 0 : clamp(scrollY / max(1, stage.offsetHeight), 0, 1);
      if (booted && surface && canvas.clientWidth >= canvas.clientHeight * 0.8) {
        warm(round(destination));
      }
      if (transition && (canvas.clientWidth !== transition.w || canvas.clientHeight !== transition.h))
        endTransition();
      wake();
    }
    window.addEventListener('paperchange', wake);
    stage.addEventListener('focusin', wake);
    portrait?.addEventListener('focusin', wake);
    const resize = new ResizeObserver(resized);
    resize.observe(stage);
    const watcher = new IntersectionObserver(
      (entries) => {
        visible = entries.at(-1).isIntersecting || !!(transition && stage.offsetHeight);
        if (visible) {
          if (!blocked && !transition)
            state.scroll = reduced.matches ? 0 : clamp(scrollY / max(1, stage.offsetHeight), 0, 1);
          if (!ready && !blocked && document.body.dataset.mode === 'book') launch();
          previous = 0;
          wake();
        } else {
          dial = null;
          returnStrip();
          if (transition) endTransition();
        }
      },
      { rootMargin: '100px 0px' }
    );
    watcher.observe(stage);
    document.addEventListener('visibilitychange', () => {
      previous = 0;
      if (document.hidden && transition) endTransition();
      if (!document.hidden) wake();
    });
    reduced.addEventListener('change', () => {
      state.scroll = reduced.matches ? 0 : clamp(scrollY / max(1, stage.offsetHeight), 0, 1);
      invalidate = true;
      wake();
    });
    // A mouse wheel can report a whole notch at once. Ease the optical
    // movement across those gaps only. The native page, scrollbar, keys
    // and continuous touch/trackpad events keep their own timing.
    function measureNotch(e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && !e.ctrlKey && !e.shiftKey && !e.metaKey) {
        notch = e.deltaMode !== 0 || abs(e.deltaY) > 28 ? performance.now() : -1000;
      }
    }
    function receiveScroll() {
      if (!visible || blocked || document.body.style.position === 'fixed' || reduced.matches) return;
      const goal = clamp(window.scrollY / max(1, stage.offsetHeight), 0, 1);
      if (goal === (dial?.goal ?? state.scroll)) return;
      const hop = abs(goal - state.scroll);
      if (
        booted &&
        usable &&
        !surface?.flat &&
        goal < 0.96 &&
        hop > 0.009 &&
        hop < 0.34 &&
        performance.now() - notch < 120 &&
        at(round(state.frame)).index === initial &&
        !drag &&
        !grip &&
        !transition &&
        innerHeight >= 465 &&
        portrait?.querySelector('.slide-film img')
      ) {
        dial = { goal, v: dial?.v || 0 };
      } else {
        dial = null;
        state.scroll = goal;
      }
      pointer = null;
      wake();
    }
    function advanceDial(dt) {
      if (!dial) return false;
      const speed = 34;
      const d = state.scroll - dial.goal;
      const h = dial.v + speed * d,
        loss = exp(-speed * dt);
      dial.v = (dial.v - speed * h * dt) * loss;
      state.scroll = dial.goal + (d + dt * h) * loss;
      if (abs(state.scroll - dial.goal) > 0.00036 && !reduced.matches && !drag && !transition) return true;
      state.scroll = dial.goal;
      dial = null;
      return false;
    }
    addEventListener('wheel', measureNotch, { passive: true });
    addEventListener('scroll', receiveScroll, { passive: true });

    const stepAside = () =>
      window.scheduler?.yield
        ? window.scheduler.yield()
        : new Promise((done) => {
            setTimeout(done, 0);
          });
    async function boot() {
      await localImages();
      const ratio = innerWidth / max(1, innerHeight);
      const near = ratio < 0.8 ? [0, 1, -1, 2, 3, 4, 5, -2] : [0, 1, -1, 2, 3, 4, 5, 6, 7, -2, -3];
      const span = ratio * (innerHeight < 566 ? 1.33 : 1.06);
      if (span > 2.06) near.push(-4, 8);
      if (span > 2.73) near.push(-5, 9);
      if (span > 3.49) near.push(-6, 10);
      if (span > 4.15) near.push(-7, 11);
      const arrivals = Promise.all(near.map((delta) => load(initial + delta, !useSmall && abs(delta) < 2)));
      // Decode visible prints while the browser installs the controls.
      // Keep each setup task small enough to yield to real input.
      await stepAside();
      try {
        surface = Projection.create(canvas, reel, local && !window.localFilm);
      } catch {
        surface = null;
      }
      if (!surface) {
        fallback();
        if (!surface) return;
      }
      stage.dataset.renderer = surface.flat ? 'canvas' : 'webgl';
      await stepAside();
      surface.resize();
      const ok = await arrivals;
      if (!ok[0] || !ok[1] || !ok[2]) return unavailable();
      await stepAside();
      let since = performance.now();
      for (const [i, entry] of textures) {
        if (!surface) return;
        try {
          surface.upload(i, entry.source);
        } catch {
          fallback();
          if (!surface) return;
          break;
        }
        if (performance.now() - since > 7) {
          await stepAside();
          since = performance.now();
        }
      }
      usable = true;
      booted = true;
      invalidate = true;
      wake();
      if (!lowData && useSmall && !local && visible && !blocked) {
        load(initial, true);
        load(0, true);
      }
    }

    function launch() {
      if (!ready)
        ready = boot().catch((error) => {
          console.warn('Film unavailable:', error.message);
          unavailable();
        });
      return ready;
    }
    if (!location.hash || location.hash === '#top') launch();
    function endTransition() {
      if (!transition) return;
      const tr = transition;
      transition = null;
      state.flatness = tr.rect ? 0 : tr.show ? 1 : 0;
      state.cut = null;
      clearTimeout(tr.guard);
      tr.done();
    }
    function move(show, rect, cover) {
      if (transition) endTransition();
      cancelMotion();
      destination = state.frame = round(state.frame);
      velocity = 0;
      if (!surface || !usable || surface.flat || reduced.matches || document.hidden || !stage.offsetHeight) {
        state.flatness = 0;
        return Promise.resolve();
      }
      visible = true;
      blocked = false;
      previous = 0;
      surface.resize();
      state.flatness = rect ? 0 : show ? 0 : 1;
      if (rect) {
        state.cut = { t: show ? 0 : 1, rect };
        cover(state.cut.t);
      }
      draw();
      return new Promise((done) => {
        const duration = rect ? (show ? 675 : 594) : show ? 860 : 740;
        transition = {
          done,
          show,
          start: performance.now(),
          duration,
          rect,
          cover,
          w: canvas.clientWidth,
          h: canvas.clientHeight,
          guard: setTimeout(endTransition, duration + 700)
        };
        wake();
      });
    }
    function unfold(rects, show) {
      state.rects = rects;
      return move(show);
    }
    function enlarge(rect, show, cover) {
      state.rects = null;
      return move(show, rect, cover);
    }
    return {
      choose,
      turn,
      unfold,
      enlarge,
      endTransition,
      refresh() {
        caption(round(destination), true);
        invalidate = true;
        wake();
      },
      get active() {
        return at(round(state.frame));
      },
      get renderer() {
        return !usable ? 'static' : surface?.flat ? 'canvas' : surface ? 'webgl' : 'static';
      },
      get idle() {
        return !raf && !transition;
      },
      pause(flag) {
        blocked = flag;
        if (flag) {
          dial = null;
          returnStrip();
          pending = pointer = null;
          if (transition) endTransition();
        } else {
          previous = state.flatness = 0;
          if (stage.offsetHeight && scrollY < stage.offsetHeight) {
            visible = true;
            state.scroll = clamp(scrollY / stage.offsetHeight, 0, 1);
            if (!ready && document.body.dataset.mode === 'book') launch();
          }
          invalidate = true;
          wake();
        }
      },
      async preload() {
        await launch();
        await Promise.all(reel.map((_, i) => load(i)));
      },
      stop() {
        gestures?.abort();
        clearNote();
        subtitle.remove();
        removeEventListener('wheel', measureNotch);
        removeEventListener('scroll', receiveScroll);
        stage.removeEventListener('focusin', wake);
        portrait?.removeEventListener('focusin', wake);
        returnStrip();
        endTransition();
        surface?.release();
        cancelAnimationFrame(raf);
        window.removeEventListener('paperchange', wake);
        watcher.disconnect();
        resize.disconnect();
      }
    };
  }
  // Hydrate the cover as soon as its scripts arrive. A click still
  // follows the real entry address if the rest of the book is loading.
  window.Reel = mount(document.getElementById('top'), {
    caption: Print.caption,
    asset: Print.asset,
    open: (item) => {
      const event = new CustomEvent('chooseframe', { detail: item, cancelable: true });
      if (window.dispatchEvent(event)) location.hash = 'all/' + item.key;
    }
  });
})();
