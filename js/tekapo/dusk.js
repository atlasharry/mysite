/* In the visitor's hand, New Zealand is a photograph at the foot of
   the table. On the next page its snowline becomes the horizon. Neither
   the selected place nor the positions of the cards change at dusk. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { abs, exp, min, max, round } = Math;
  const { smooth, mix } = T.math;
  const ivory = [
    [247, 248, 246],
    [232, 219, 209],
    [156, 139, 144],
    [71, 67, 77],
    [28, 29, 45],
    [9, 13, 17]
  ];
  const parchment = [[236, 232, 220], ...ivory.slice(1)];
  const charcoal = [
    [20, 20, 19],
    [33, 31, 32],
    [36, 33, 40],
    [17, 22, 31],
    [9, 13, 17]
  ];
  const dark = [[36, 34, 31], ...charcoal.slice(1)];
  const px = (v) => round(v * 1000) * 0.001 + 'px';
  function set(el, name, val) {
    if (el.style.getPropertyValue(name) !== val) el.style.setProperty(name, val);
  }
  function dusk(root, listen, wake) {
    const bar = Print.header;
    const table = document.getElementById('travel');
    const stage = root.querySelector('.lake-stage');
    const members = [table, bar, root];
    let last = -1;
    function rest() {
      if (last < 0) return;
      last = -1;
      for (const el of members) el.classList.remove('twilight');
      root.classList.remove('ashore', 'approachable');
      for (const name of [
        '--rim',
        '--reach',
        '--earth-ink',
        '--paper-ink',
        '--last-light',
        '--paper-low',
        '--last-page',
        '--paper-blue',
        '--paper-shadow',
        '--paper-chrome'
      ])
        table.style.removeProperty(name);
      for (const name of [
        '--shore-top',
        '--shore-height',
        '--dark',
        '--late-print',
        '--print-veil'
      ])
        root.style.removeProperty(name);
      for (const name of ['--twilight', '--sundown']) bar.style.removeProperty(name);
    }
    function darken(distance, h, dt, still = false) {
      if (distance >= -3.1 || distance <= 1 - h || h <= 1) {
        rest();
        return 0;
      }
      const target = 1 + distance / h;
      // Keep the still layout's document height while its stage crosses
      // the page edge. The moving version already has an explicit rail.
      if (still) set(root, '--shore-height', px(stage.getBoundingClientRect().height));
      if (last < 0) for (const el of members) el.classList.add('twilight');
      const jump = abs(target - last);
      let p = target;
      if (last >= 0 && jump < 0.33 && jump > 0.00028 && target > 0.021 && target < 0.981) {
        p = mix(last, target, 1 - exp(-dt * 21));
        wake();
      }
      last = p;
      const night = Print.theme() === 'dark';
      const phase = smooth(0.194, 0.921, p);
      const ground = Passage.grade(night ? dark : parchment, phase);
      const paper = Passage.grade(night ? charcoal : ivory, phase);
      const end = Passage.grade(night ? dark : parchment, smooth(0.103, 0.816, p));
      const hFade = max(
        2,
        min(0.405 * h, 370) * (0.531 + 0.469 * smooth(0.03, 0.418, p)) * (1 - smooth(0.556, 1, p))
      );
      const safe = night ? 1 : smooth(0.023, 0.186, abs(ground.luma - 0.184));
      set(table, '--rim', px(hFade));
      set(table, '--reach', px(h * 0.12 * (1 - smooth(0.0, 0.159, p))));
      const ochre = night ? '#e5ceab' : ground.luma > 0.513 ? '#70412c' : ground.low;
      set(table, '--earth-ink', ochre);
      set(table, '--paper-ink', ground.ink);
      set(table, '--last-light', end.back);
      set(table, '--paper-low', ground.low);
      set(table, '--last-page', ground.back);
      set(table, '--paper-blue', ground.accent);
      set(table, '--paper-shadow', String(safe * (1 - smooth(0.26, 0.62, p))));
      set(table, '--paper-chrome', String(1 - (night ? 0.29 : 0.43) * smooth(0.315, 0.871, p)));
      set(bar, '--twilight', paper.back);
      set(bar, '--sundown', paper.ink);
      root.classList.toggle('ashore', p > 0.767);
      root.classList.toggle('approachable', p > 0.606);
      // One viewport position, rather than a scrolling position plus an
      // inverse transform. WebKit can composite the former scroll offset
      // before JS updates the latter, producing a visible one-frame bounce.
      const origin = still ? bar.getBoundingClientRect().bottom : bar.offsetHeight;
      set(
        root,
        '--shore-top',
        px(origin - distance * (1 - mix(0.325, 1, smooth(0.317, 0.818, p))))
      );
      set(root, '--dark', String(smooth(0.639, 0.897, p)));
      // The still version uses the published image itself while the
      // moving scene uses that same negative in the landscape shader.
      if (still) {
        set(
          root,
          '--late-print',
          'url("' + new URL(Print.imageURL(Book.byId.newzealand.picture), document.baseURI).href + '")'
        );
        set(root, '--print-veil', String(1 - smooth(0.383, 0.774, p)));
      }
      return 1 - smooth(0.332, 0.974, p);
    }
    listen(root, 'focusin', (e) => {
      if (last < 0 || !e.target.matches(':focus-visible')) return;
      rest();
      root.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    return { darken, rest, distant: () => last >= 0 && last <= 0.606 };
  }
  T.dusk = dusk;

  // A second route, available only by choosing the small print which
  // signs off Looking Up, Falling Down. Its subject is known in advance.
  function letter(root, prepare, wake) {
    let projection = null,
      request = 0;
    function uncover() {
      const film = projection?.layer;
      if (!film) return;
      film.remove();
      projection.layer = null;
    }
    function stop() {
      if (!projection) return;
      cancelAnimationFrame(request);
      uncover();
      projection.cancel.abort();
      projection = null;
      root.classList.remove('entering-tek', 'in-position');
      for (const v of ['--reflection', '--late-print', '--print-veil']) root.style.removeProperty(v);
      wake();
    }
    function start(photo, enter) {
      if (!photo.naturalWidth || document.hidden || Print.prefers.matches) return false;
      const old = Print.pictureBox(photo);
      if (old.width < 2 || old.height < 2) return false;
      stop();
      const layer = document.createElement('div');
      layer.className = 'letter-projection';
      layer.setAttribute('aria-hidden', 'true');
      const gate = document.createElement('div');
      gate.className = 'projection-window';
      const image = photo.cloneNode();
      image.loading = 'eager';
      image.alt = '';
      image.style.width = px(old.width);
      image.style.height = px(old.height);
      gate.append(image);
      layer.append(gate);
      document.body.append(layer);
      const bounds = gate.getBoundingClientRect();
      const w = bounds.width,
        h = bounds.height;
      const origin = [old.left - bounds.left + 0.5 * old.width, old.top - bounds.top + 0.5 * old.height];
      const end = max(w / old.width, h / old.height) * 1.014;
      const edge = parseFloat(getComputedStyle(photo.parentElement).paddingTop);
      const cancel = new AbortController();
      const opts = { signal: cancel.signal, capture: true, passive: true };
      const film = (projection = { layer, cancel, arrived: false, clock: 0 });
      function skip() {
        const waiting = !film.arrived;
        stop();
        if (waiting) enter();
      }
      // Reading, a second navigation and a change of orientation all
      // take precedence. We never trap or synthesise a wheel gesture.
      for (const event of ['pointerdown', 'wheel', 'keydown', 'touchstart', 'resize', 'beforetranslation'])
        window.addEventListener(event, skip, opts);
      document.addEventListener('visibilitychange', skip, opts);
      Print.prefers.addEventListener('change', skip, opts);
      const open = performance.now();
      function rise(now) {
        if (projection !== film) return;
        const u = smooth(0, 769, now - open);
        const centre = smooth(0, 704, now - open);
        const factor = Math.exp(Math.log(end) * (1 - Math.pow(1 - u, 1.23)));
        const x = mix(origin[0], 0.5 * w, centre) - 0.5 * old.width;
        const y = mix(origin[1], 0.5 * h, centre) - 0.5 * old.height;
        layer.style.background = 'rgb(9 13 17 / ' + smooth(0, 0.907, u) + ')';
        image.style.setProperty('--edge', px(edge / factor));
        image.style.transform = `translate3d(${px(x)},${px(y)},0) rotate(${(1 - u) * old.angle}rad) scale(${factor})`;
        if (u < 1) {
          request = requestAnimationFrame(rise);
          return;
        }
        film.arrived = true;
        root.classList.add('entering-tek');
        if (!enter()) {
          stop();
          return;
        }
        wake();
        // If the document is suspended before its first measurement the
        // ordinary, still entrance remains available.
        const due = setTimeout(stop, 2320);
        cancel.signal.addEventListener('abort', () => clearTimeout(due), { once: true });
      }
      rise(open);
      prepare();
      return true;
    }
    function light(time, still) {
      if (!projection?.arrived) return 0;
      if (!projection.clock) projection.lit = 0;
      else projection.lit += Math.min(69, Math.max(0, time - projection.clock));
      projection.clock = time;
      const t = Math.min(1, projection.lit / 1280);
      if (t === 1) {
        stop();
        return 0;
      }
      if (still) {
        set(
          root,
          '--late-print',
          'url("' + new URL(Print.imageURL(Book.byId.newzealand.picture), document.baseURI).href + '")'
        );
        set(root, '--print-veil', String(1 - smooth(0.08, 0.79, t)));
      }
      set(root, '--reflection', String(smooth(0.56, 1, t)));
      root.classList.toggle('in-position', t > 0.685);
      if (t > 0.043) uncover();
      wake();
      return 1 - t;
    }
    // Let the scene take a first exposure when the final spread is
    // reached. The paper can then move on the first frame of a click.
    function expect(print) {
      if (!print || Print.prefers.matches || !window.IntersectionObserver || navigator.connection?.saveData)
        return;
      const meter = new IntersectionObserver(
        (entries) => {
          if (!entries[0]?.isIntersecting || !print.isConnected) return;
          meter.disconnect();
          prepare();
        },
        { rootMargin: '710px 0px' }
      );
      meter.observe(print);
      return () => meter.disconnect();
    }
    return {
      get active() {
        return !!projection?.arrived;
      },
      start,
      stop,
      light,
      expect
    };
  }
  T.invitation = letter;
})();
