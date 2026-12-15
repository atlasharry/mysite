// The last row of film credits and the ceiling of the gallery share a
// single level of illumination during their brief overlap on screen.
(() => {
  'use strict';
  const { max, min, round } = Math;
  const saturate = (v) => max(0, min(1, v));
  const step = (lo, hi, v) => {
    const x = saturate((v - lo) / (hi - lo));
    return x * x * (3 - 2 * x);
  };
  const blend = (a, b, p) => a + (b - a) * p;
  const rgb = (v) => 'rgb(' + v.map(Math.round).join(' ') + ')';
  const linear = (c) => (c / 255 <= 0.04045 ? c / (12.92 * 255) : ((c / 255 + 0.055) / 1.055) ** 2.4);
  function grade(stops, k) {
    const u = saturate(k) * (stops.length - 1),
      i = min(stops.length - 2, Math.floor(u));
    const tone = stops[i].map((c, j) => round(blend(c, stops[i + 1][j], u - i)));
    const y = 0.2126 * linear(tone[0]) + 0.7152 * linear(tone[1]) + 0.0722 * linear(tone[2]);
    const ink = y >= 0.32 ? '#141f24' : y >= 0.179 ? '#000' : y < 0.135 ? '#f4f3f0' : '#fff';
    const low = y >= 0.56 ? '#47545a' : y < 0.073 ? '#c0c1bf' : ink;
    const accent = y >= 0.45 ? '#203f88' : y < 0.09 ? '#e6d2b0' : ink;
    return { luma: y, back: rgb(tone), ink, low, accent };
  }
  function apply(el, name, value) {
    if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
  }
  function mount(main) {
    const bar = Print.header;
    const frame = main.querySelector('.film-folio');
    const films = main.querySelector('.cinema');
    const album = main.querySelector('#photographs');
    const room = album.querySelector('.daybook');
    const reduced = Print.prefers;
    const profile = [
      [247, 248, 246],
      [226, 220, 209],
      [159, 148, 136],
      [70, 63, 57],
      [27, 25, 25],
      [10, 12, 14]
    ];
    const dim = [
      [20, 20, 19],
      [14, 15, 16],
      [10, 12, 14]
    ];
    let lit = false,
      last = -1,
      clock = 0,
      scheduled = 0;
    const events = new AbortController();
    const members = [bar, films, room];
    function join(on) {
      if (lit === on) return;
      lit = on;
      for (const el of members) el.classList.toggle('projection-light', on);
      if (!on) {
        for (const el of members) {
          for (const name of [
            '--film-ground',
            '--film-ink',
            '--film-low',
            '--film-accent',
            '--film-haze',
            '--film-rise',
            '--seam',
            '--light-bars',
            '--edge-light',
            '--matte-shade'
          ])
            el.style.removeProperty(name);
        }
        last = -1;
      }
    }
    function wake() {
      if (!scheduled && !events.signal.aborted) scheduled = requestAnimationFrame(draw);
    }
    function draw(now) {
      scheduled = 0;
      if (!main.offsetWidth || reduced.matches || document.hidden) {
        join(false);
        return;
      }
      const h = innerHeight,
        top = bar.getBoundingClientRect().height;
      const wall = album.getBoundingClientRect().top;
      if (wall > h + 1 || wall <= top + 0.5) {
        join(false);
        return;
      }
      const height = h - top;
      const preview = frame.getBoundingClientRect();
      const rest = wall - preview.top + min(h * 0.045, 44);
      const length = min(height, max(0.43 * height, rest));
      const raw = saturate(1 - (wall - top) / length);
      const dt = max(0.004, min(0.069, (now - clock) * 0.001));
      clock = now;
      let p = raw;
      const jump = Math.abs(raw - last);
      if (last >= 0 && jump > 0.00065 && jump < 0.327 && raw > 0.004 && raw < 0.858) {
        // Ease coarse wheel notches, without taking over the scrollbar.
        p = blend(last, raw, 1 - Math.exp(-dt * 22));
        wake();
      }
      const night = Print.theme() === 'dark';
      const phase = step(0.012, 0.571, p);
      const entry = step(0.069, 0.475, p);
      const done = step(0.492, 0.877, p);
      join(true);
      if (!lit || p === last) return;
      last = p;
      const colour = grade(night ? dim : profile, phase);
      const end = grade(night ? dim : profile, step(0.017, 0.48, p));
      const space = wall - preview.bottom;
      const roomLight = night ? 0 : step(0.0, 0.08, p) * (1 - step(0.401, 0.656, p));
      const allow = step(0.011, 0.07, Math.abs(colour.luma - 0.179));
      apply(films, '--light-bars', String(0.178 * roomLight * allow));
      apply(films, '--edge-light', String(space + 0.31) + 'px');
      for (const el of [room, films]) apply(el, '--seam', end.back);
      apply(room, '--matte-shade', String(blend(0.642, 1, step(0.198, 0.554, p))));
      for (const el of members) apply(el, '--film-ground', colour.back);
      for (const el of [bar, films]) {
        apply(el, '--film-ink', colour.ink);
        apply(el, '--film-low', colour.low);
        apply(el, '--film-accent', colour.accent);
      }
      apply(room, '--film-haze', String(1 - done));
      apply(room, '--film-rise', String(blend(0.309, 0.146, entry) * height) + 'px');
    }
    function refresh() {
      last = -1;
      wake();
    }
    const observe = new ResizeObserver(refresh);
    for (const node of [main, frame, bar]) observe.observe(node);
    const listen = (target, event, fn) =>
      target.addEventListener(event, fn, { passive: true, signal: events.signal });
    listen(window, 'scroll', wake);
    listen(window, 'resize', refresh);
    listen(document, 'visibilitychange', refresh);
    listen(window, 'paperchange', refresh);
    listen(reduced, 'change', refresh);
    refresh();
    return () => {
      events.abort();
      observe.disconnect();
      cancelAnimationFrame(scheduled);
      join(false);
    };
  }
  window.Passage = { mount, grade };
})();
