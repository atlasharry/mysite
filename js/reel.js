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

  // The little pool of light belongs to the two real controls. It has
  // no hit area, focus stop, timer gate, or effect on the page's scroll.
  function invite() {
    const root = document.documentElement;
    const mast = document.getElementById('masthead');
    const language = document.getElementById('lang');
    const theme = document.getElementById('palette');
    let lamp, label, timer, cleanup, observer;
    const storageKey = 'studio-switches-shown';
    function remember() {
      try {
        localStorage.setItem(storageKey, '1');
      } catch {
        // In a private window the in-memory state still lasts for this page.
      }
    }
    function dismiss(event) {
      const active = root.dataset.invite === 'visible';
      if (root.dataset.invite && event?.target?.closest?.('#lang, #palette')) remember();
      delete root.dataset.invite;
      clearTimeout(timer);
      if (!active) return;
      observer?.disconnect();
      lamp.classList.add('spent');
      cleanup = setTimeout(() => lamp.remove(), reduced.matches ? 0 : 380);
    }
    function place() {
      if (!lamp?.isConnected) return;
      const a = language.getBoundingClientRect();
      const b = theme.getBoundingClientRect();
      const cap = mast.getBoundingClientRect();
      const x = (a.left + b.right) * 0.5;
      const y = (b.top + b.bottom) * 0.5;
      lamp.style.left = x - cap.left + 'px';
      lamp.style.top = y - cap.top + 'px';
      lamp.style.width = b.right - a.left + 'px';
      const half = label.offsetWidth * 0.5;
      const end = Math.max(0, x + half + 12 - cap.right);
      label.style.setProperty('--shift', end + 'px');
      const top = document.querySelector('#home-name').getBoundingClientRect().top;
      // Keep clear of the name on short landscape displays and large text.
      const gap = Math.min(
        24,
        top - y - label.offsetHeight - 5,
        innerHeight * 0.134 - y - label.offsetHeight
      );
      const beside =
        gap < 22 &&
        a.left - document.getElementById('links').getBoundingClientRect().right > label.offsetWidth + 14;
      lamp.classList.toggle('beside', beside);
      lamp.style.setProperty('--down', Math.max(15, gap) + 'px');
    }
    function show() {
      if (root.dataset.invite !== 'pending') return;
      if (
        document.hidden ||
        (document.body.dataset.mode && document.body.dataset.mode !== 'book') ||
        !['', '#top', '#home'].includes(location.hash) ||
        scrollY > 2 ||
        mast.classList.contains('open')
      )
        return dismiss();
      root.dataset.invite = 'visible';
      lamp = document.createElement('span');
      lamp.className = 'switch-light';
      lamp.setAttribute('aria-hidden', 'true');
      label = document.createElement('span');
      label.textContent = Print.say('语言与主题', 'Language & theme');
      lamp.append(label);
      mast.append(lamp);
      place();
      observer = new ResizeObserver(place);
      observer.observe(mast);
      observer.observe(language);
      observer.observe(label);
      remember();
      timer = setTimeout(dismiss, 3650);
    }
    function dispose() {
      dismiss();
      clearTimeout(cleanup);
      lamp?.remove();
    }
    return { show, dismiss, dispose };
  }

  // The light cue uses the same motor time as the strip, including after
  // a late first paint or a slow draw. Interaction returns the actual UI.
  function houseLights(stage) {
    const mast = document.getElementById('masthead');
    const credit = stage.querySelector('.credit');
    const screen = stage.querySelector('.screen');
    const strip = stage.querySelector('.gate');
    const root = document.documentElement;
    let previous = {},
      mounted = false;
    function set(node, key, amount) {
      const v = document.hidden ? 0 : Math.round(amount * 10000) * 0.0001;
      if (previous[key] === v) return;
      previous[key] = v;
      node.style.setProperty('--' + key, String(v));
    }
    const ease = (t, a, b) => {
      const q = clamp((t - a) / (b - a), 0, 1);
      return q * q * (3 - 2 * q);
    };
    // Continue the existing cue from the instantaneous level. A change of
    // input must not bring up the whole room in a single screen refresh.
    function use(state) {
      const t = state.seconds;
      const settled = t - Projection.stopTime;
      const release = state.exit || 0;
      const approach = ease(t, 0.48, 1.123);
      const paper = root.dataset.theme === 'light';
      const forward = paper ? ease(settled, 0.746, 1.163) : ease(settled, 0.699, 1.196);
      const player = ease(t, 0.827, 1.86) * (1 - ease(settled, -0.244, 1.215));
      const glow = state.beam;
      const out = state.lamp;
      const lit = (x) => x + (1 - x) * release;
      mounted = true;
      // The paper near the credit catches the room light first.
      // The opposite edge is still in shade as the film relaxes.
      set(stage, 'room-weight', paper ? out ** 1.26 : out);
      set(stage, 'paper-shadow', paper ? ease(out, 0, 0.645) : 0);
      set(screen, 'bloom', (0.098 + 0.871 * glow) * out);
      set(screen, 'take-light', (0.19 + 0.792 * glow) * out);
      set(credit, 'name-weight', lit(1 - approach + forward));
      set(credit, 'name-in', lit(ease(t, 1.731, 3.421)));
      set(credit, 'role-in', lit(ease(settled, 0.923, 1.382)));
      set(strip, 'player-lift', player * (1 - release));
      set(mast, 'shade-weight', (0.43 + 0.54 * glow) * (1 - ease(settled, -0.247, 1.248)) * (1 - release));
      // Change ink as the penumbra clears the navigation and the two
      // corner links, slightly later than the paper under the credit.
      root.classList.toggle('day-desk', out < (paper ? 0.365 : 0.53));
      // Once the illuminated inscription on the emulsion goes dark,
      // let the paper credit appear beside the printed name.
      set(credit, 'trace', lit(paper ? ease(settled, 0.755, 1.181) : ease(settled, 0.761, 1.206)));
    }
    function clear() {
      if (!mounted) return;
      root.classList.remove('day-desk');
      for (const [node, props] of [
        [mast, ['shade-weight']],
        [stage, ['room-weight', 'paper-shadow']],
        [screen, ['bloom', 'take-light']],
        [credit, ['name-weight', 'name-in', 'role-in', 'trace']],
        [strip, ['player-lift']]
      ]) {
        for (const prop of props) node.style.removeProperty('--' + prop);
      }
      previous = {};
      mounted = false;
    }
    return { use, clear };
  }
  // A single stop on the way from the monogram to the navigation.
  // It belongs to the opening. Nothing is added to the reading pages.
  function projectorKey(press) {
    const mast = document.getElementById('masthead');
    const stamp = mast.querySelector('.ident'),
      links = mast.querySelector('nav');
    const key = document.createElement('button');
    key.type = 'button';
    key.className = 'projector-key';
    key.hidden = true;
    key.innerHTML =
      '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">' +
      '<g class="forward"><circle opacity=".26" cx="12" cy="12" r="10.1"/><circle class="read" pathLength="100" cx="12" cy="12" r="10.1" stroke-dasharray="100" transform="rotate(-90 12 12)"/>' +
      '<path d="M8.5 8.4 13.5 12 8.5 15.6Z" fill="currentColor" stroke-width=".65"/><path d="M15 8.2v7.6"/></g>' +
      '<g class="rewind"><path d="M3.7 9A8.9 8.9 0 1 1 4 16M3.5 4.8v4.5H8"/><path d="M10.3 8.5 15.9 12l-5.6 3.5Z" fill="currentColor" stroke-width=".7"/></g></svg><span></span>';
    const text = key.querySelector('span'),
      ruler = key.querySelector('.read');
    stamp.after(key);
    let enabled = false,
      previous;
    function measure() {
      if (!enabled || !stamp.offsetWidth || mast.matches('.open,.reading')) return;
      const after = stamp.getBoundingClientRect().right;
      const available = links.getBoundingClientRect().left - after;
      if (available < 24.5) {
        key.classList.add('tight');
        return;
      }
      key.classList.remove('tight');
      const gap = available < 30 ? 0.2 : Math.min(26, Math.max(1, (available - 44) * 0.166));
      const room = available - gap - Math.min(4, gap);
      key.style.setProperty('--key-left', after - mast.getBoundingClientRect().left + gap + 'px');
      key.style.setProperty('--key-space', Math.max(24, room) + 'px');
      const em = parseFloat(getComputedStyle(key).fontSize) || 13;
      key.classList.toggle('short', room < 26 + (Print.lang() === 'en' ? 6.65 : 5.7) * em);
      const brief = room < 26 + (Print.lang() === 'en' ? 3.775 : 2.729) * em;
      // Keep an actual word on a small phone. At an enlarged type
      // setting the labelled icon can use the whole remaining space.
      const shortSkip = key.classList.contains('running') && !key.classList.contains('pending');
      const width = Print.lang() === 'en' ? (shortSkip ? 2.46 : 3.46) : 2.31;
      const fit = Math.min(em, (room - 1.35) / width);
      key.classList.toggle('symbol', brief);
      key.classList.toggle('word', brief && fit >= Math.max(11.5, 0.84 * em));
      key.style.setProperty('--key-size', fit.toFixed(2) + 'px');
    }
    const resize = new ResizeObserver(measure);
    for (const item of [stamp, mast, links, mast.querySelector('.tools')]) resize.observe(item);
    function update(available, playing, preparing) {
      enabled = Boolean(available);
      const screening = Boolean(playing),
        pending = Boolean(preparing);
      key.hidden = !enabled;
      if (!enabled) return;
      const label = pending
        ? Print.say('取消重放', 'Cancel replay')
        : screening
          ? Print.say('跳过片头', 'Skip intro')
          : Print.say('重看片头', 'Replay intro');
      const brief = pending
        ? Print.say('取消', 'Cancel')
        : screening
          ? Print.say('跳过', 'Skip')
          : Print.say('重看', 'Replay');
      key.classList.toggle('running', screening || pending);
      key.classList.toggle('pending', pending);
      key.setAttribute('aria-label', label);
      key.title = label;
      text.textContent = label;
      key.dataset.brief = brief;
      measure();
    }
    key.addEventListener('click', press);
    return {
      button: key,
      update,
      tick(t) {
        const step = Math.round(t * 300);
        if (step === previous) return;
        previous = step;
        ruler.setAttribute('stroke-dashoffset', (step / 3).toFixed(2));
      },
      close() {
        resize.disconnect();
        key.remove();
      }
    };
  }
  function mount(stage, callbacks) {
    const house = houseLights(stage);
    let canvas = stage.querySelector('.ribbon'),
      surface = null;
    const title = stage.querySelector('.frame-link'),
      arrows = stage.querySelectorAll('[data-turn]');
    const state = {
      frame: initial,
      bend: 0,
      mouseX: 0,
      mouseY: 0,
      draw: 0,
      shutter: 0,
      beam: 0,
      shot: 0,
      shift: 0,
      transport: 0,
      negative: 0,
      lamp: 0,
      seated: 0,
      slide: 0,
      hub: 0,
      mounted: 0,
      cameraRoom: 0,
      threading: 0,
      sway: 0,
      rate: 0,
      pressure: 0,
      approach: 0,
      colour: 1,
      flight: 0,
      scroll: 0,
      flatness: 0
    };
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
    const indexCue = document.createElement('button');
    indexCue.className = 'frame-index-cue';
    indexCue.type = 'button';
    instruction.after(indexCue);

    function caption(n, force = false) {
      const next = at(n).index;
      if (!force && current === next) return;
      current = next;
      const entry = reel[current];
      stage.dataset.frame = entry.no;
      callbacks.caption(title, entry);
      // A touch screen has no hover label. Set the medium above the
      // linked title and reserve a line for both gestures on tall screens.
      title.dataset.program = controls.querySelector('.roll-kind').textContent;
      indexCue.textContent = Print.say('点画格看目录', 'Tap a frame for the index');
      const name = Print.t(entry.title);
      indexCue.setAttribute(
        'aria-label',
        Print.say('在作品目录中查看《' + name + '》', 'Show ' + name + ' in the work index')
      );
    }
    const early = window.FirstVisit;
    if (early?.active) destination = state.frame = early.index;
    caption(round(state.frame), true);

    const root = document.documentElement;
    const welcome = invite();
    let firstRun = new AbortController();
    if (early?.active) {
      if (root.dataset.leader) root.dataset.leader = 'gate';
      delete root.dataset.invite;
    }
    let stock = early?.takeStock?.();
    const lowData = navigator.connection?.saveData;
    const compact = Boolean(stock?.compact || (!local && !window.personalAssets && performance.now() > 1020));
    const useSmall = lowData || smallViewport.matches;
    let feed = root.dataset.leader === 'ready' ? { previous: null, elapsed: 0 } : null;
    let invitation;
    let dismissWait;
    // The instruction belongs to the interactive roll. Do not ask for
    // a swipe that would end the very shot the visitor is watching.
    function markGate(animate) {
      if (root.dataset.leader !== 'ready') return;
      const visible = animate && getComputedStyle(controls).visibility === 'visible';
      root.dataset.leader = 'gate';
      if (!animate || reduced.matches || !controls.animate || visible) return;
      controls.animate(
        [
          { opacity: 0, transform: 'translate3d(0,5px,0)' },
          { opacity: 1, transform: 'translate3d(0,0,0)' }
        ],
        { duration: 429, easing: 'cubic-bezier(.27,.72,.27,1)' }
      );
    }
    let windingDown = null,
      rethread = null;
    const key = projectorKey(() => {
      if (rethread || feed) takeOver();
      else if (
        !blocked &&
        !transition &&
        !drag &&
        !grip &&
        usable &&
        surface &&
        !document.hidden &&
        !reduced.matches
      )
        replay();
    });
    let atTop = scrollY < 3;
    function keyLabel() {
      atTop = scrollY < 3;
      key.update(
        (feed || usable) &&
          atTop &&
          !reduced.matches &&
          !navigator.connection?.saveData &&
          stage.offsetHeight > 0,
        feed,
        rethread
      );
    }
    function cancelReplay() {
      if (!rethread) return;
      const job = rethread;
      rethread = null;
      clearTimeout(job.timer);
      job.stop?.(null);
      stage.classList.remove('threading');
      if (job.armed && job.surface === surface) {
        surface.cinema(null);
        wake();
      }
      keyLabel();
    }
    async function replay() {
      takeOver();
      if (windingDown) standby();
      cancelMotion();
      const job = (rethread = { surface });
      const active = () => rethread === job && surface === job.surface && !document.hidden && !blocked;
      const wait = new Promise((finish) => {
        job.stop = finish;
        job.timer = setTimeout(() => finish(null), compact ? 4800 : 3100);
      });
      firstRun = new AbortController();
      listen();
      keyLabel();
      key.tick(0.67);
      try {
        if (current !== initial) warm(initial);
        const program = Projection.flightImages(null, compact);
        const arrivals = Promise.all([program, load(initial, true), load(initial - 1), load(0)]);
        const plates = await Promise.race([arrivals, wait]);
        if (!active() || !plates || !plates.slice(1).every(Boolean)) return;
        // Let the glass darken over the existing position before swapping
        // prints. No barrier is put over the links or the film during load.
        stage.classList.add('threading');
        await Promise.race([new Promise((done) => setTimeout(done, 172)), wait]);
        if (!active()) return;
        clearTimeout(job.timer);
        job.armed = true;
        surface.cinema(plates[0]);
        const start = Projection.leader(initial, 0);
        await surface.prime(start, active);
        if (!active()) return;
        velocity = state.mouseX = state.mouseY = pointerX = pointerY = state.draw = 0;
        destination = state.frame = initial;
        previous = state.scroll = state.flatness = 0;
        pointer = dial = null;
        caption(initial, true);
        stage.classList.remove('resting', 'turned');
        rethread = null;
        feed = { previous: null, elapsed: 0 };
        root.dataset.leader = 'ready';
        house.use(start);
        key.tick(0);
        keyLabel();
        stage.classList.remove('threading');
        wake();
      } catch {
        // A lost optional sheet leaves the current work operable.
      } finally {
        clearTimeout(job.timer);
        if (rethread === job) cancelReplay();
      }
    }
    function standby() {
      windingDown = null;
      house.clear();
      stage.style.removeProperty('--board-edge');
      delete root.dataset.leader;
      stage.classList.remove('winding', 'lamp-on', 'at-lens');
      for (const k of [
        'exit',
        'holdMS',
        'person',
        'follow',
        'pan',
        'scatter',
        'slide',
        'hub',
        'mounted',
        'spindleOrigin',
        'cameraRoom',
        'threading',
        'rate',
        'shutter',
        'shift',
        'pressure',
        'sway',
        'seated',
        'lamp',
        'beam',
        'shot',
        'transport',
        'approach'
      ])
        state[k] = 0;
      state.colour = 1;
      state.shutterWheel = state.guard = state.optical = null;
    }
    function brake(now) {
      if (!windingDown) return false;
      const drop = windingDown;
      const time = max(0, (now - drop.at) * 0.001);
      const t = max(time, 0.463 * easeBetween(state.scroll, 0, 0.46));
      if (t >= 0.463 || document.hidden || reduced.matches) {
        standby();
        return false;
      }
      const bent = drop.bend;
      Object.assign(state, drop.roll(t));
      state.bend += bent * state.exit;
      const blend = easeBetween(state.scroll, 0, 0.024);
      if (blend > 0) stage.style.setProperty('--board-edge', (25 * blend - 25).toFixed(2) + '%');
      house.use(state);
      if (state.exit > 0.441) stage.classList.remove('at-lens');
      return true;
    }
    function releaseFeed(snap = false) {
      if (!feed) return;
      feed = null;
      stock?.stop?.();
      stock = null;
      dismissWait?.(null);
      dismissWait = null;
      const brakeHere = !snap && shown && usable && visible && !blocked && state.seconds != null;
      stage.classList.remove('winding', 'lamp-on');
      markGate(brakeHere);
      if (brakeHere) {
        const at = performance.now();
        windingDown = { at, bend: 0, roll: Projection.disengage({ ...state }) };
        brake(at);
      } else {
        standby();
        state.frame = destination;
        state.bend = 0;
      }
      keyLabel();
      stage.dataset.frame = at(round(destination)).no;
      caption(destination);
      wake();
    }
    function takeOver(event) {
      // Reading the opening in another language or changing the paper
      // does not ask the transport to stop. Consume the welcome cue,
      // leaving the current exposure, motor and replay state intact.
      const onSwitch = event?.target?.closest?.('#lang, #palette');
      const changing = event?.type === 'beforetranslation' || event?.type === 'paperchange';
      const choosing =
        onSwitch &&
        (event.type === 'pointerdown' ||
          event.type === 'click' ||
          (event.type === 'keydown' && ['Enter', ' '].includes(event.key)));
      if ((feed || rethread) && (changing || choosing)) {
        clearTimeout(invitation);
        welcome.dismiss(event);
        return;
      }
      if (
        event?.target instanceof Node &&
        key.button.contains(event.target) &&
        (event.type === 'pointerdown' ||
          event.type === 'click' ||
          (event.type === 'keydown' && ['Enter', ' '].includes(event.key)))
      )
        return;
      if (event?.type === 'keydown' && event.key === 'Tab') return;
      if (event?.type === 'scroll' && scrollY < 1 && !feed?.previous) return;
      if (event?.type === 'visibilitychange' && !document.hidden) return;
      if (event?.type === 'keydown' && ['Meta', 'Alt', 'Shift', 'Control'].includes(event.key)) return;
      firstRun.abort();
      cancelReplay();
      clearTimeout(invitation);
      welcome.dismiss(event);
      // Hand off to the brake at the current shaft position. A deliberate
      // pull can take control while the mechanism is coming to rest.
      releaseFeed(reduced.matches || document.hidden);
    }
    function listen() {
      const notice = { signal: firstRun.signal, passive: true };
      for (const event of [
        'pointerdown',
        'wheel',
        'keydown',
        'click',
        'scroll',
        'beforetranslation',
        'paperchange',
        'popstate',
        'hashchange',
        'pagehide'
      ])
        window.addEventListener(event, takeOver, notice);
      document.addEventListener('visibilitychange', takeOver, notice);
    }
    if (feed || root.dataset.invite) {
      listen();
      if (!feed) invitation = setTimeout(welcome.show, 520);
    }
    keyLabel();
    function advanceFilm(now) {
      if (!feed) return false;
      if (reduced.matches || state.scroll > 0 || scrollY > 1 || drag || grip || transition || pending) {
        takeOver();
        return false;
      }
      if (feed.previous === null) {
        stage.classList.add('winding', 'fed');
        // Show a first-time visitor the two preference keys while the
        // projector threads. No new message follows the final credit.
        if (root.dataset.invite === 'pending') welcome.show();
        atRest = false;
      }
      const t = Projection.advanceClock(feed, now);
      Object.assign(state, Projection.leader(initial, t, feed.period, feed.track));
      if (root.dataset.invite === 'visible' && state.seconds > 1.23) welcome.dismiss();
      key.tick(t);
      stage.classList.toggle('lamp-on', state.beam > 0.06);
      stage.classList.toggle('at-lens', state.seconds > 0.5 && state.seconds < Projection.stopTime + 0.533);
      house.use(state);
      if (state.seconds > Projection.stopTime + 1.359) markGate(true);
      if (t >= 1) {
        releaseFeed(true);
        return false;
      }
      // The compensator is stationary only in the reference frame
      // of the illuminated exposure. Every part of the roll keeps moving.
      draw();
      wake();
      return true;
    }

    // The high-resolution version of the photograph in the gate is the
    // only upgrade on slow connections. A bounded cache limits GPU memory.
    const pendingTextures = new Set();
    function put(i, image, big) {
      const old = textures.get(i);
      if (old?.big && !big) return;
      const maxWidth = big
        ? i === 0
          ? 2000
          : useSmall
            ? 828
            : 1350
        : i === initial && feed
          ? 640
          : useSmall
            ? 402
            : 576;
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
    async function load(n, big = false, retry = false) {
      const it = at(n),
        i = it.index;
      const localSrc = local && window.localFilm?.[i];
      if (localSrc) big = originalFirst.includes(i);
      const existing = textures.get(i);
      if (existing && !existing.proof && (!big || existing.big)) {
        existing.last = performance.now();
        return true;
      }
      if (!big && !retry && requests.has(i + 'H')) return requests.get(i + 'H');
      const key = i + (big ? 'H' : 'S');
      if (requests.has(key)) return requests.get(key);
      const task = (async () => {
        const img = (!big && i === initial && stock?.coast) || new Image();
        img.decoding = 'async';
        const inFront =
          (!booted && abs(modular(i - round(destination), reel.length)) < 2) || (big && i === current);
        img.fetchPriority = inFront || (big && !compact && originalFirst.includes(i)) ? 'high' : 'low';
        const file = it.picture.src + (big ? '.webp' : '-thumb.webp');
        if (localSrc) img.src = 'data:image/webp;base64,' + localSrc;
        else if (!img.src) img.src = callbacks.asset(file);
        try {
          await img.decode();
        } catch {
          if (big && !localSrc && (!textures.has(i) || textures.get(i)?.proof)) return load(i, false, true);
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
    // One 33 KB contact sheet lets an early visitor handle all
    // 25 frames, including on an expensive first connection. It is
    // never used as the final print or the picture in the viewer.
    let admit;
    const earlyTurn = new Promise((resolve) => {
      admit = resolve;
    });
    let developing;
    function proofStrip() {
      if (booted || local || window.personalAssets) return;
      if (developing) return developing;
      const print = early?.contact || new Image();
      if (!print.src) {
        print.decoding = 'async';
        print.fetchPriority = 'high';
        print.src = 'art/light/workprint.webp';
      }
      developing = print
        .decode()
        .then(() => {
          if (booted || (feed && !compact) || print.naturalWidth !== 740 || print.naturalHeight !== 500)
            return;
          for (let i = 0; i < reel.length; i++) {
            if (textures.has(i)) continue;
            const source = document.createElement('canvas');
            source.width = 144;
            source.height = 96;
            const ctx = source.getContext('2d', { alpha: false });
            ctx.drawImage(print, 2 + (i % 5) * 148, 2 + Math.floor(i / 5) * 100, 144, 96, 0, 0, 144, 96);
            textures.set(i, { source, big: false, proof: true, last: 0 });
          }
          admit(Array(reel.length).fill(true));
          return true;
        })
        .catch(() => false);
      return developing;
    }
    if (early?.contact) proofStrip();
    function waitForPrint() {
      if (booted) return;
      stage.classList.add('awaiting-print');
      stage.querySelector('.screen').setAttribute('aria-busy', 'true');
      proofStrip();
    }
    function offerPrint() {
      stage.classList.remove('awaiting-print');
      stage.querySelector('.screen').removeAttribute('aria-busy');
    }
    function warm(n) {
      if (compact && textures.size === reel.length) {
        for (const delta of [0, -1, 1]) load(n + delta);
        return;
      }
      const extra = canvas.width > 2.23 * canvas.height ? 3 : 0;
      for (let i = -5 - extra; i <= 8 + extra; i++) load(n + i);
    }
    function sharpen(index) {
      if (local || lowData || !booted) return;
      if (index === initial && !compact && !useSmall) load(0, true);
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
      releaseFeed(true);
      delete root.dataset.leader;
      if (root.dataset.invite) invitation = setTimeout(welcome.show, 480);
      returnStrip();
      surface = null;
      offerPrint();
      stage.classList.add('without-surface');
      key.update(false);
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
      if (booted) takeOver();
      if (windingDown) standby();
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
      const ink = 1 - easeBetween(y, until - 0.104, until + 0.036);
      credit.style.opacity = windingDown ? 'calc(' + ink + ' * var(--name-weight, 1))' : String(ink);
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
          offerPrint();
          stage.classList.add('has-surface');
          if (!feed) delete root.dataset.leader;
        }
      }
    }
    function tick(now) {
      raf = 0;
      if (!visible || blocked || document.hidden || rethread?.armed) return;
      const dt = previous ? clamp((now - previous) / 1000, 1 / 240, 0.05) : 1 / 60;
      previous = now;
      if (invalidate) {
        surface?.resize();
        invalidate = false;
      }
      if (advanceFilm(now)) return;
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
        ['beam', 0],
        ['shot', 0],
        ['shift', 0],
        ['transport', 0],
        ['lamp', 0],
        ['cameraRoom', 0],
        ['threading', 0],
        ['seated', 0],
        ['hub', 0],
        ['mounted', 0],
        ['pressure', 0],
        ['approach', 0],
        ['sway', 0],
        ['bend', clamp(push * 0.137, -1, 1)]
      ]) {
        if (instant || abs(goal - state[key]) < 0.001) state[key] = instant ? 0 : goal;
        else {
          const rate = key === 'bend' ? 14.4 : key === 'draw' ? 17.5 : 10.9;
          state[key] += (goal - state[key]) * (1 - exp(-dt * rate));
          moving = true;
        }
      }
      if (windingDown) {
        windingDown.bend += (clamp(push * 0.137, -1, 1) - windingDown.bend) * (1 - exp(-dt * 14.4));
        if (brake(now)) moving = true;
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
      if (feed || rethread) takeOver();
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
        waitForPrint();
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
      if (feed) takeOver();
      velocity = 0;
      settle(round(destination) + by);
    }
    function choose(n, snap = false) {
      if (feed) takeOver();
      const i = at(n).index,
        delta = modular(i - destination, reel.length);
      if (snap) {
        cancelMotion();
        velocity = 0;
        destination = state.frame = i;
        waitForPrint();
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
      const n = surface.hit(e.clientX - r.left, e.clientY - r.top);
      // Until the cut, all exposures belong to the same journal.
      // A drag can still take the film straight out of the gate.
      return n !== null && state.shot > 0.58 && feed ? initial : n;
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
      if (feed || !pointer || drag || grip || transition || blocked || pending || abs(velocity) > 0.02)
        return;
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
      if (!feed && n !== held) {
        clearNote();
        held = n;
        if (n !== null && abs(n - state.frame) > 0.85 && abs(n - state.frame) < 1.1) {
          dwell = setTimeout(() => {
            dwell = 0;
            showNote(n);
          }, 274);
        }
      }
      const hint =
        n === null || feed || windingDown || drag
          ? ''
          : Print.say('点画格，在作品目录中查看', 'Click a frame to open the work index');
      if (canvas.title !== hint) canvas.title = hint;
      canvas.style.cursor = n === null ? '' : passage && state.scroll >= 0.076 ? 'pointer' : 'grab';
    }
    let gestures;
    function bindCanvas() {
      gestures?.abort();
      gestures = new AbortController();
      function onBoth(type, fn, options = {}) {
        for (const node of [canvas, title, instruction, indexCue])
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
          if (
            pulledTitle &&
            e.detail &&
            (instruction.contains(e.target) || indexCue.contains(e.target) || title.contains(e.target))
          ) {
            e.preventDefault();
            e.stopImmediatePropagation();
          }
          pulledTitle = false;
        },
        { capture: true, signal: gestures.signal }
      );
      instruction.addEventListener('click', () => turn(1), { signal: gestures.signal });
      indexCue.addEventListener('click', () => callbacks.open(reel[current]), { signal: gestures.signal });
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
        // A tap during the travelling shot catches the print. It should
        // not take someone out of the film before a title is visible.
        const catchPrint = !onTitle && feed?.previous != null && root.dataset.leader === 'ready';
        let n = onTitle
          ? current
          : waiting
            ? Projection.pickPrint(
                frameHost.getBoundingClientRect(),
                initial,
                e.clientX,
                e.clientY,
                root.hasAttribute('data-leader')
              )
            : hit(e);
        if (
          waiting &&
          !onTitle &&
          n !== null &&
          (root.dataset.leader || stage.classList.contains('awaiting-print'))
        )
          n = current;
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
          catchPrint,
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
        if (transition || blocked) return;
        if (exposureTap?.waiting && e.pointerId === exposureTap.id) {
          const dx = e.clientX - exposureTap.x;
          if (abs(dx) > 7 && abs(dx) > abs(e.clientY - exposureTap.y) * 1.16) {
            stage.classList.add('pulling');
            if (!reduced.matches) stage.style.setProperty('--first-pull', Math.tanh(dx / 144) * 32 + 'px');
            proofStrip();
          }
          return;
        }
        if (!surface) return;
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
          stage.classList.remove('pulling');
          stage.style.removeProperty('--first-pull');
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
          !act.catchPrint &&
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
          canvas.removeAttribute('title');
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
        : Projection.pickPrint(
            frameHost.getBoundingClientRect(),
            initial,
            e.clientX,
            e.clientY,
            root.hasAttribute('data-leader')
          );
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
          keyLabel();
          if (!blocked && !transition)
            state.scroll = reduced.matches ? 0 : clamp(scrollY / max(1, stage.offsetHeight), 0, 1);
          if (!ready && !blocked) onStage();
          previous = 0;
          wake();
        } else {
          dial = null;
          if (windingDown) standby();
          returnStrip();
          if (transition) endTransition();
        }
      },
      { rootMargin: '100px 0px' }
    );
    watcher.observe(stage);
    document.addEventListener('visibilitychange', () => {
      previous = 0;
      if (document.hidden && windingDown) standby();
      if (document.hidden && transition) endTransition();
      if (!document.hidden) wake();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) takeOver();
      keyLabel();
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
      if (window.scrollY > 1 && (feed || rethread)) takeOver();
      if (window.scrollY < 3 !== atTop) keyLabel();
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
      const flat = window.StudioGraphics?.software === true || (local && !window.localFilm);
      const shaders = flat ? null : Projection.prepare(canvas, Boolean(feed));
      shaders?.catch(() => {}); // boot() owns recovery even if local photos are still decoding.
      const program = feed && Projection.flightImages(stock).catch(() => null);
      if (!feed) stock = null;
      const contact = compact && proofStrip();
      await localImages();
      const ratio = innerWidth / max(1, innerHeight);
      const near = ratio < 0.8 ? [0, 1, -1, 2, 3, 4, 5, -2] : [0, 1, -1, 2, 3, 4, 5, 6, 7, -2, -3];
      const span = ratio * (innerHeight < 566 ? 1.33 : 1.06);
      if (span > 2.06) near.push(-4, 8);
      if (span > 2.73) near.push(-5, 9);
      if (span > 3.49) near.push(-6, 10);
      if (span > 4.15) near.push(-7, 11);
      const selected = round(state.frame);
      const shore = compact && feed ? load(initial) : Promise.resolve(true);
      const normals = () =>
        Promise.all(
          near.map((delta) =>
            load(selected + delta, !compact && ((!useSmall && abs(delta) < 2) || (feed && delta === 0)))
          )
        );
      // On constrained connections avoid making eight thumbnails
      // compete with the moving stock. A damaged or very late proof
      // still has the original roll as a fallback.
      const arrivals = contact
        ? (async () => {
            let timer;
            const done = await Promise.race([
              contact,
              new Promise((resolve) => {
                timer = setTimeout(resolve, 1250);
              })
            ]);
            clearTimeout(timer);
            return done ? earlyTurn : normals();
          })()
        : normals();
      // Decode visible prints while the browser installs the controls.
      // Keep each setup task small enough to yield to real input.
      await stepAside();
      try {
        const current = canvas;
        const prepared = await shaders;
        if (!surface && current === canvas)
          surface = Projection.create(canvas, reel, flat || prepared?.gl === null, prepared);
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
      const ok = await Promise.race([arrivals, earlyTurn]);
      if (!ok[0] || !ok[1] || !ok[2]) return unavailable();
      if (feed) {
        // A missing or delayed optional scene can never hold up the
        // actual index or a visitor already operating the page.
        let timer;
        const plates = await Promise.race([
          Promise.all([program, shore]).then(([film, ok]) => (ok ? film : null)),
          new Promise((resolve) => {
            dismissWait = resolve;
            timer = setTimeout(() => resolve(null), compact ? 4380 : 2380);
          })
        ]);
        dismissWait = null;
        if (!plates) stock?.stop?.();
        stock = null;
        clearTimeout(timer);
        if (feed && plates && !ok.includes(false)) {
          try {
            surface.cinema(plates);
          } catch {
            releaseFeed(true);
          }
        } else if (feed) releaseFeed(true);
        if (!feed && root.dataset.invite) invitation = setTimeout(welcome.show, 520);
      }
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
      if (feed && surface && !document.hidden) {
        const target = surface;
        await target.prime(Projection.leader(initial, 0), () => Boolean(feed && surface === target));
        if (!surface) return;
      }
      usable = true;
      booted = true;
      keyLabel();
      invalidate = true;
      wake();
      if (compact && !blocked && visible) {
        // The compact roll already has its 640 px original. Rescaling
        // the larger file on the main thread can cost several exposures.
        // A resting frame asks for that image in sharpen().
        const focus = at(round(destination)).index;
        if (!feed) load(focus, !lowData);
        warm(focus);
      }
      if (!lowData && useSmall && !local && visible && !blocked && !compact) {
        load(initial, true);
        // On a phone the side picture only occupies a narrow band.
        // Defer its 2000 px texture until the viewer turns to that work.
        if (!feed) load(0, true);
      }
    }

    if (root.dataset.arrival) stage.classList.add('away');
    let entryFrame;
    function onStage() {
      // In WebKit an initial intersection at scrollY=0 can arrive before
      // the document restores a shared chapter. Check the actual film after
      // the first layout and respect the route that was ultimately shown.
      if (entryFrame || document.body.dataset.mode !== 'book') return;
      entryFrame = requestAnimationFrame(() => {
        entryFrame = 0;
        if (ready || blocked || document.body.dataset.mode !== 'book') return;
        const bounds = stage.getBoundingClientRect();
        if (bounds.height && bounds.bottom > -100 && bounds.top < innerHeight + 100) launch();
      });
    }
    function launch() {
      stage.classList.remove('away');
      if (!ready)
        ready = boot().catch((error) => {
          console.warn('Film unavailable:', error.message);
          unavailable();
        });
      return ready;
    }
    if (!location.hash || ['#home', '#top'].includes(location.hash)) launch();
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
      prepare: launch,
      choose,
      turn,
      unfold,
      enlarge,
      endTransition,
      refresh() {
        keyLabel();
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
        return !raf && !transition && !feed && !windingDown && !rethread;
      },
      pause(flag) {
        blocked = flag;
        if (flag) {
          takeOver();
          if (windingDown) standby();
          dial = null;
          returnStrip();
          pending = pointer = null;
          if (transition) endTransition();
        } else {
          previous = state.flatness = 0;
          if (stage.offsetHeight && scrollY < stage.offsetHeight) {
            visible = true;
            state.scroll = clamp(scrollY / stage.offsetHeight, 0, 1);
            // A shared chapter positions the page later in this turn.
            // Leave the projector off until its real viewport is near.
            if (!ready) onStage();
          }
          invalidate = true;
          wake();
        }
      },
      proof(index) {
        return textures.get(index)?.source;
      },
      pendingProof() {
        return developing;
      },
      async preload() {
        await launch();
        await Promise.all(reel.map((_, i) => (compact && textures.has(i) ? true : load(i))));
      },
      stop() {
        takeOver();
        if (windingDown) standby();
        key.close();
        welcome.dispose();
        gestures?.abort();
        clearNote();
        subtitle.remove();
        indexCue.remove();
        delete title.dataset.program;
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
        cancelAnimationFrame(entryFrame);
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
  window.FirstVisit?.mount(window.Reel);
})();
