/* A page starts on the gallery bench. The ordinary document scroll
   measures its lift and two folds, then the same projection settles on
   the table. The links and real gallery photographs stay in the DOM. */
(() => {
  'use strict';
  const { smooth, mix, clamp } = Tekapo.math;
  const { cos, sin, max, min, PI } = Math;
  // Span, camera distance, eye level, bench centre/depth/width and yaw.
  // See VIEWS, PARAMETERS and the folded programme in tools/room.py.
  const fixtures = {
    wide: [10.45, 8.4645, 1.74515, 0.613, 2.12, 0.248, -4],
    book: [6.19, 6.809, 2.11079, 0.492, 1.28, 0.352, -5],
    small: [3.94, 5.0432, 2.2458, 0.478, 0.741, 0.432, -5]
  };
  function onBench(bench, view, top) {
    const [span, distance, eye, x, depth, width, degrees] = fixtures[view] || fixtures.wide;
    const a = (degrees * PI) / 180;
    const factor = (span * (distance - depth)) / distance;
    const shift = -0.3 * width * factor + 0.009;
    const x0 = (x - 0.5) * factor + cos(a) * shift - sin(a) * 0.03;
    const z = distance - depth + sin(a) * shift + cos(a) * 0.03;
    const horizon = bench.y - top + bench.height / 2;
    const scale = (bench.width * distance) / (z * span);
    return {
      x: bench.x + bench.width * 0.5 + x0 * scale,
      y: horizon + (eye - 0.4852) * scale,
      size: scale * 0.166,
      rotation: a - 0.016,
      perspective: 0.166 / z,
      horizon
    };
  }
  let shared;
  function mount(main) {
    const chart = main.querySelector('#travel');
    const pillar = chart.querySelector('.atlas-dock');
    const deskStage = chart.querySelector('.desk-stage');
    const map = chart.querySelector('.map-body');
    const plate = chart.querySelector('.map-plate');
    const gallery = main.querySelector('#photographs');
    const room = gallery.querySelector('.daybook');
    const house = room.querySelector('.museum');
    const bench = room.querySelector('.gallery-seat');
    const reduced = Print.prefers;
    const events = new AbortController(),
      signal = events.signal;
    const listen = (el, type, f, opts = {}) => el.addEventListener(type, f, { ...opts, signal });
    let rect = null,
      queued = 0,
      seen = false,
      present = false;
    let t = -1,
      started = false,
      failed = false,
      surface = null,
      travel = null;
    let plainTurn = false;
    function wake() {
      if (!signal.aborted && !queued && !document.hidden) queued = requestAnimationFrame(tick);
    }
    function update() {
      rect = null;
      wake();
    }
    function measure() {
      if (!main.offsetWidth || !room.offsetWidth) return null;
      const head = Print.header.getBoundingClientRect();
      const view = window.getComputedStyle(house).getPropertyValue('--mounts').trim();
      const available = chart.getBoundingClientRect().top - gallery.getBoundingClientRect().bottom;
      const screen = available < 0 ? -available : innerHeight - head.height;
      const extra = max(0, room.getBoundingClientRect().height - screen);
      const travel = parseFloat(getComputedStyle(gallery, '::after').height);
      if (!travel || !screen) return null;
      gallery.style.setProperty('--spill', extra.toFixed(2) + 'px');
      return { w: main.clientWidth, h: screen, view, bar: head.height, travel, extra };
    }
    const overlay = document.createElement('div');
    overlay.className = 'travelling-paper';
    overlay.hidden = true;
    overlay.innerHTML = `<a class="fold-route" href="#travel" tabindex="-1" aria-label="${Print.say('展开旅行手记', 'Unfold travel journals')}"></a>`;
    deskStage.append(overlay);
    const link = overlay.firstElementChild;
    function release() {
      overlay.hidden = true;
      for (const k of ['--near', '--focus', '--falloff', '--exit-link', '--spill', '--peek'])
        gallery.style.removeProperty(k);
      for (const k of ['--lift', '--table', '--notes', '--sphere', '--prints', '--carry'])
        chart.style.removeProperty(k);
      chart.classList.remove('carried', 'flat-turn', 'folding');
      gallery.classList.remove('departing');
      Print.header.style.removeProperty('--crossing');
      Print.header.classList.remove('crossing', 'paper-lit');
      rect = null;
      t = -1;
      plainTurn = false;
    }
    function mode() {
      stop();
      const old = present;
      const bar = Print.header.getBoundingClientRect().height;
      const before = chart.getBoundingClientRect().top - bar;
      const open = main.offsetWidth && gallery.getBoundingClientRect().top <= bar + 1;
      const passing = old && before > 1 && before < (rect?.travel || 0);
      const atTable = passing && before < rect.travel * 0.5;
      const edge =
        passing && plainTurn
          ? chart.querySelector('.travel-table').getBoundingClientRect().top - bar
          : before;
      present = !failed && !reduced.matches && !navigator.connection?.saveData;
      gallery.classList.toggle('has-programme', present);
      chart.classList.toggle('after-gallery', present);
      release();
      // If the GPU declines either projection, removing the long fold
      // changes the height above this page. Retain its reading position.
      if (open && old !== present) {
        if (before <= 1 || edge !== before) {
          const dy = chart.getBoundingClientRect().top - bar - edge;
          if (Math.abs(dy) > 0.5) scrollBy({ top: dy, behavior: 'instant' });
        } else if (passing) {
          (atTable ? chart : gallery).scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      }
      update();
    }
    function fallback() {
      failed = true;
      shared = null;
      surface = null;
      mode();
    }
    async function setup() {
      if (started || !present) return;
      started = true;
      try {
        if (!shared) {
          const canvas = document.createElement('canvas');
          canvas.setAttribute('aria-hidden', 'true');
          canvas.className = 'fold-scene';
          shared = { canvas, ready: AtlasFold.build(canvas) };
        }
        const { canvas, ready } = shared;
        const model = await ready;
        if (signal.aborted) return;
        if (!model) {
          fallback();
          return;
        }
        surface = model;
        model.onChange?.(wake);
        // Warm the two textures as soon as the gallery is near. If a
        // gesture arrives first, draw() takes over the same preparation.
        const warm = () => {
          if (!signal.aborted && surface === model && t <= 0 && present) model.prepare?.();
        };
        if (window.requestIdleCallback) requestIdleCallback(warm, { timeout: 220 });
        else requestAnimationFrame(() => setTimeout(warm, 0));
        const drawing = model.canvas || canvas;
        shared.canvas = drawing;
        overlay.prepend(drawing);
        listen(
          drawing,
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            fallback();
          },
          { once: true }
        );
        if (document.fonts.status !== 'loaded')
          document.fonts.ready.then(() => {
            if (signal.aborted) return;
            surface?.resetCover();
            warm();
            update();
          });
        update();
      } catch {
        if (!signal.aborted) fallback();
      }
    }
    function paint(node, name, n, unit = '') {
      const v = String(Math.round(n * 10000) / 10000) + unit;
      if (node.style.getPropertyValue(name) !== v) node.style.setProperty(name, v);
    }
    function tick(now) {
      queued = 0;
      if (!present || !main.offsetWidth || signal.aborted || document.hidden) return;
      const newLayout = !rect;
      if (newLayout) rect = measure();
      if (!rect) return;
      const { w, h, bar, travel, view } = rect;
      advance(now, bar);
      const r = chart.getBoundingClientRect();
      const remaining = r.top - bar;
      const raw = clamp(1 - remaining / travel);
      paint(gallery, '--peek', clamp(travel - remaining, -rect.extra, 0), 'px');
      const p = raw < 0.0006 ? 0 : raw > 0.99935 ? 1 : raw;
      const inSight = p > 0 && p < 1;
      // A direct visit to the journals does not need a hidden copy of
      // the atlas. Start its surface from the gallery side, or the first
      // time a visitor turns back before the live instrument takes over.
      if (!started && (inSight || (seen && p === 0))) setup();
      // Only an explicitly opened map needs the flat return. An unset
      // projection is still loading, not the visitor's choice of a map.
      // The programme has its own small terrain field and can lift
      // immediately, before the operating globe finishes its first load.
      plainTurn = inSight && (plainTurn || ['sheet', 'moving'].includes(plate.dataset.projection));
      // Native scroll is the clock. A second, delayed progress value
      // can keep lifting the paper after a finger has already reversed.
      // Only the explicit link below animates the scroll position.
      if (p === t && !newLayout && !(raw > 0 && raw < 1)) return;
      t = p;
      const during = p > 0 && p < 1;
      const wall = plainTurn ? 0 : p;
      const desk = plainTurn ? 1 : p;
      const top = plainTurn ? (1 - p) * h : 0;
      // The paper has reached the live globe's exact pose by .938.
      // Give that single instrument ownership at .94, including when
      // its selected place or drag inertia is still moving after scroll.
      const handed = !surface?.flat && desk >= 0.94;
      overlay.hidden = !during || plainTurn || handed;
      gallery.classList.toggle('departing', wall > 0.13);
      chart.classList.toggle('carried', desk < 0.857);
      paint(chart, '--table', smooth(0.57, 0.816, desk));
      // A cover in the air and the live chart have the same compositor
      // origin. Moving a document layer up in JS to cancel native scrolling
      // exposes two globes on the first fast swipe in mobile Safari.
      chart.classList.toggle('flat-turn', plainTurn);
      chart.classList.toggle('folding', during && !plainTurn);
      paint(chart, '--lift', during && plainTurn ? top - remaining : 0, 'px');
      const cards = smooth(0.733, 0.953, desk);
      paint(chart, '--notes', desk >= 0.857 ? 1 : 0);
      paint(chart, '--prints', cards);
      paint(chart, '--carry', (1 - cards) * min(0.052 * w, 0.113 * h), 'px');
      const revealed = surface?.flat ? smooth(0.65, 0.81, desk) : handed ? 1 : 0;
      if (revealed && chart.style.getPropertyValue('--sphere') === '0')
        map.dispatchEvent(new Event('globevisible'));
      paint(chart, '--sphere', revealed);
      const starting = smooth(0.0, 0.5, wall);
      paint(gallery, '--near', 1 + 0.158 * starting);

      paint(gallery, '--falloff', 1 - 0.88 * smooth(0.036, 0.492, wall));
      paint(gallery, '--exit-link', 1 - smooth(0.06, 0.262, wall));
      Print.header.classList.toggle('crossing', during);
      const crossing = plainTurn ? smooth(0.865, 1, p) : smooth(0.63, 0.808, p);
      paint(Print.header, '--crossing', crossing);
      Print.header.classList.toggle('paper-lit', during && crossing > 0.445);
      if (!during || plainTurn || !surface || handed) return;
      const here = map.getBoundingClientRect();
      const dock = overlay.getBoundingClientRect();
      const heights = bench.getBoundingClientRect();
      const origin = onBench(heights, view, bar);
      const pMap = { left: here.left, top: here.top - dock.top, w: here.width, h: here.height };
      const area = surface.draw({ w, h, origin, map: pMap }, p);
      if (p > 0.608 && surface.refining) wake();
      if (p >= 0.857) {
        link.hidden = true;
        return;
      }
      paint(link, '--at-x', area.x, 'px');
      paint(link, '--at-y', area.y, 'px');
      paint(link, '--across', area.width, 'px');
      paint(link, '--deep', area.height, 'px');
      link.hidden = false;
    }

    // An explicit link follows the same fold at reading speed. There is
    // never a wheel or touch trap. Interrupt with the next input.
    function advance(now, bar) {
      if (!travel) return;
      const reached = clamp((now - travel.at) / travel.duration);
      const target = scrollY + chart.getBoundingClientRect().top - bar;
      const mixTime = mix(reached, smooth(0, 1, reached), 0.44);
      window.scrollTo({ top: mix(travel.from, target, mixTime), behavior: 'instant' });
      if (reached < 1) wake();
      else {
        const focus = travel.focus;
        travel = null;
        if (focus) {
          const text = chart.querySelector('h2');
          text.tabIndex = -1;
          text.focus({ preventScroll: true });
        }
      }
    }
    function follow(source, focus) {
      if (!present || !source?.matches('.to-desk,.fold-route') || !rect) return false;
      const range = chart.getBoundingClientRect().top - rect.bar;
      if (range < 6) return false;
      travel = {
        at: performance.now(),
        duration: clamp((3520 * range) / rect.travel, 390, 4190),
        from: scrollY,
        focus
      };
      wake();
      return true;
    }
    function stop() {
      travel = null;
    }
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate', 'hashchange'])
      listen(window, event, stop, { capture: true, passive: true });
    window.Binding.follow = follow;
    const size = new ResizeObserver(update);
    for (const el of [room, map, gallery, pillar]) size.observe(el);
    const watcher = new IntersectionObserver(
      (entries) => {
        if (signal.aborted) return;
        seen = entries[0].isIntersecting;
        if (seen && present && chart.getBoundingClientRect().top > Print.header.offsetHeight + 1) setup();
        update();
      },
      { rootMargin: document.documentElement.dataset.arrival === 'lake' ? '-115px 0px 144px' : '94% 0px' }
    );
    watcher.observe(gallery);
    listen(window, 'scroll', wake, { passive: true });
    listen(window, 'resize', () => {
      if (rect && Math.abs(main.clientWidth - rect.w) > 1) stop();
      update();
    });
    listen(window, 'paperchange', update);
    listen(document, 'visibilitychange', update);
    listen(reduced, 'change', mode);
    listen(
      chart,
      'click',
      () => {
        if (!present || t < 0 || (!plainTurn && t < 0.857) || t >= 1 || !rect) return;
        // Finish only once the intended button owns the click. Moving
        // the page on pointerdown can put another control under the
        // fingertip between the press and release during a reverse fold.
        stop();
        chart.scrollIntoView({ block: 'start', behavior: 'instant' });
        cancelAnimationFrame(queued);
        tick(performance.now());
      },
      { capture: true, passive: true }
    );
    // The wall is sticky and the desk passes it in the opposite
    // direction. A browser can consider a focused frame on the wall
    // to be in view while the entire desk still covers the frame.
    // Seat the page first, then expose that same link to the keyboard.
    function seat(page) {
      stop();
      page.scrollIntoView({ block: 'start', behavior: 'instant' });
      cancelAnimationFrame(queued);
      tick(performance.now());
    }
    listen(gallery, 'focusin', (e) => {
      if (!present || !e.target.matches('a:focus-visible,button:focus-visible') || e.target.closest('dialog'))
        return;
      const edge = chart.getBoundingClientRect().top - Print.header.offsetHeight;
      if (t > 0 || gallery.classList.contains('departing') || (rect && edge < rect.travel - 1)) seat(gallery);
      if (!rect) return;
      const box = e.target.getBoundingClientRect();
      const gap = 8;
      const top = box.top - rect.bar - gap;
      const bottom = box.bottom - innerHeight + gap;
      if (top >= 0 && bottom <= 0) return;
      const roomStart = gallery.getBoundingClientRect().top - rect.bar;
      const dy = clamp(top < 0 ? top : bottom, roomStart, roomStart + rect.extra);
      if (Math.abs(dy) > 0.5) scrollBy({ top: dy, behavior: 'instant' });
    });
    listen(chart, 'focusin', (e) => {
      if (!present || t > 0.98 || !e.target.matches(':focus-visible')) return;
      seat(chart);
    });
    mode();
    return () => {
      events.abort();
      window.Binding.follow = null;
      watcher.disconnect();
      size.disconnect();
      cancelAnimationFrame(queued);
      release();
      overlay.remove();
      gallery.classList.remove('has-programme');
      chart.classList.remove('after-gallery');
    };
  }
  window.Binding = { mount };
})();
