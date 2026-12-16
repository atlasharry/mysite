/* The photographic plates use the eyepiece as a window. Zero belongs to
   the simulated M24 field. Positions 1–11 are the artist's exposures. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { clamp, smooth, mix } = T.math;
  const { sky, pad } = Book;
  const { say, t, escape } = Print;
  function plate(index) {
    const pic = sky[index - 1];
    const [w, h] = pic.ar.split('/').map(Number);
    const narrow = w < h;
    const size = Math.min(w, h);
    // Leave room for the three members of the Leo Triplet. The comet
    // and the observatory dome are not centred in their larger prints.
    const relative =
      index === 4
        ? [0.477, 0.473, 0.81, 1.213]
        : [index === 9 ? 0.591 : 0.5, index === 5 ? 0.461 : 0.5, size / w, size / h];
    const pos = narrow
      ? [0.5, (relative[1] - 0.5 * relative[3]) / (1 - relative[3])]
      : [(relative[0] - 0.5 * relative[2]) / (1 - relative[2]), 0.5];
    return { pic, index, rect: relative, position: pos.map((x) => clamp(x) * 100 + '%').join(' ') };
  }
  T.exposures = (root, listen, request, change) => {
    const q = (s) => root.querySelector(s);
    const print = q('.star-image'),
      observe = q('.eye-motion');
    const index = q('.star-dial'),
      advance = q('.open-exposures');
    const live = q('.observation-label'),
      label = q('.negative-label');
    const album = q('.all-night'),
      name = label.querySelector('.finder-name');
    const reset = q('.back-to-sky'),
      counter = q('.exposure-count b');
    const left = q('.star-dial [data-prev]'),
      right = q('.star-dial [data-next]');
    let closed = false,
      desired = 0,
      shown = 0,
      issued = 0;
    let now = null,
      other = null,
      transition = null,
      amount = 0,
      revision = 0;
    let activeScene = null,
      swap = 0;
    let contact = null,
      upgrade = 0,
      preparing = null,
      paused = false;
    function pause() {
      paused = true;
      clearTimeout(upgrade);
      if (!activeScene || !preparing) return;
      preparing.abort();
      preparing = null;
      issued++;
      activeScene = undefined;
    }
    function resume() {
      if (!paused) return;
      paused = false;
      if (shown) develop(negative(shown));
    }
    const quick =
      Print.html.hasAttribute('data-proof') && location.protocol !== 'file:' && !window.personalAssets;
    const cache = new Map();
    function negative(i) {
      if (cache.has(i)) return cache.get(i);
      const item = plate(i);
      const image = new Image();
      image.alt = t(item.pic.alt);
      image.decoding = 'async';
      image.draggable = false;
      image.style.objectPosition = item.position;
      const key = item.pic.src + '.webp';
      const large = T.local?.[key] || Print.imageURL(item.pic);
      item.source = large;
      item.sample = quick;
      image.fetchPriority = 'high';
      image.src = quick ? Print.imageURL(item.pic, true) : large;
      item.image = image;
      item.ready = image.decode().then(
        () => image,
        async () => {
          if (closed || window.personalAssets || navigator.connection?.saveData) return null;
          item.sample = !quick;
          image.src = quick ? large : Print.imageURL(item.pic, true);
          return image.decode().then(
            () => image,
            () => null
          );
        }
      );
      cache.set(i, item);
      // The two visible images also have texture slots. Retain at
      // most two additional decoded pictures for a quick return.
      for (const k of cache.keys()) {
        if (cache.size <= 4) break;
        if (k !== shown && k !== desired && k !== i) cache.delete(k);
      }
      return item;
    }
    function develop(item) {
      if (!item.sample || item.developing || navigator.connection?.saveData) return;
      upgrade = setTimeout(async () => {
        if (closed || paused || item.index !== desired) return;
        item.developing = true;
        const large = new Image();
        large.decoding = 'async';
        large.alt = item.image.alt;
        large.draggable = false;
        large.style.objectPosition = item.position;
        large.src = item.source;
        let controller = null;
        try {
          await large.decode();
          if (closed || paused || item.index !== desired) return;
          const scene = activeScene;
          if (scene) controller = preparing = new AbortController();
          const prepared = scene ? await scene.prepare(large, controller.signal) : large;
          if (closed || controller?.signal.aborted) {
            if (prepared !== large) prepared.close?.();
            return;
          }
          item.image = large;
          item.ready = Promise.resolve(large);
          item.sample = false;
          try {
            if (item.index !== shown || item.index !== desired || scene !== activeScene) return;
            print.replaceChildren(large);
            if (activeScene && now?.index === shown) activeScene.place(now.slot, large, prepared);
            revision++;
            request();
          } finally {
            if (prepared !== large) prepared.close?.();
          }
        } catch {
          // The same photograph remains available as a small print.
        } finally {
          item.developing = false;
          if (controller && preparing === controller) preparing = null;
        }
      }, 315);
    }
    function display(i) {
      if (i === shown) return;
      const toPhoto = !!i;
      const focus = document.activeElement;
      const atControl = focus?.matches(':focus-visible') && root.contains(focus);
      advance.hidden = live.hidden = observe.hidden = toPhoto;
      index.hidden = label.hidden = print.hidden = reset.hidden = !toPhoto;
      q('.still-field').setAttribute('aria-hidden', String(toPhoto));
      root.classList.toggle('in-album', toPhoto);
      if (i) {
        const item = negative(i);
        const { pic, image } = item;
        const prefix = pic.object ? '<i lang="en">' + escape(pic.object) + '</i>' : '';
        name.innerHTML = prefix + escape(t(pic.cap));
        print.setAttribute('aria-label', say('查看原片，', 'View photograph, ') + t(pic.cap));
        print.replaceChildren(image);
        counter.textContent = pad(i);
        album.dataset.exposure = String(i - 1);
        album.href = Print.home('sky/' + pad(i));
        left.setAttribute(
          'aria-label',
          i === 1 ? say('观测 M24', 'Observe M24') : say('上一张天文摄影', 'Previous photograph')
        );
        right.setAttribute(
          'aria-label',
          i === sky.length ? say('回到第一张', 'First photograph') : say('下一张天文摄影', 'Next photograph')
        );
        left.title = left.getAttribute('aria-label');
        right.title = right.getAttribute('aria-label');
      } else {
        album.dataset.exposure = '0';
        album.href = Print.home('sky/01');
      }
      shown = i;
      const replace =
        atControl &&
        (focus === advance ||
          focus === observe ||
          focus === print ||
          focus === reset ||
          focus === q('.read-print') ||
          (index.contains(focus) && !toPhoto));
      if (replace) (toPhoto ? print : advance).focus({ preventScroll: true });
    }
    function seat(i, scene, instant, prepared) {
      const next = i ? negative(i) : null;
      const duration = instant ? 0 : !i || !shown ? 726 : 470;
      const time = performance.now();
      if (next && scene) {
        // A change never allocates over the more visible of the old slots.
        const keep = swap < 0.5 && other ? other : now;
        const slot = keep?.slot === 0 ? 1 : 0;
        scene.place(slot, next.image, prepared);
        other = keep;
        now = { ...next, slot };
      }
      display(i);
      clearTimeout(upgrade);
      if (next) develop(next);
      const to = i ? 1 : 0;
      transition = { start: time, duration, begin: amount, to };
      if (instant) {
        amount = to;
        other = null;
        swap = 1;
      }
      revision++;
      request();
    }
    function show(i, scene, instant = false) {
      paused = false;
      if (i === desired && activeScene === scene) return;
      preparing?.abort();
      preparing = null;
      clearTimeout(upgrade);
      activeScene = scene;
      desired = i;
      const id = ++issued;
      if (!i) {
        if (shown || amount > 0) seat(0, scene, instant);
        return;
      }
      const controller = scene ? new AbortController() : null;
      preparing = controller;
      const item = negative(i);
      const begin = async (img) => {
        if (closed || id !== issued) return;
        if (!img) {
          if (preparing === controller) preparing = null;
          root.classList.add('missing-print');
          display(i);
          request();
          return;
        }
        root.classList.remove('missing-print');
        const prepared = scene ? await scene.prepare(img, controller.signal) : img;
        try {
          if (closed || id !== issued) return;
          seat(i, scene, instant, prepared);
        } catch {
          root.classList.add('missing-print');
          display(i);
          request();
        } finally {
          if (prepared !== img) prepared.close?.();
          if (preparing === controller) preparing = null;
        }
      };
      if (item.image.complete && item.image.naturalWidth) begin(item.image);
      else item.ready.then(begin);
    }
    function frame(time) {
      if (transition) {
        const { start, duration, begin, to } = transition;
        const ph = duration ? clamp((time - start) / duration) : 1;
        const k = smooth(0.0, 1, ph);
        amount = mix(begin, to, k);
        swap = other ? k : 1;
        revision++;
        if (ph >= 1) {
          transition = null;
          other = null;
          if (!to) now = null;
        } else request();
      }
      const blend = other ? swap : 1;
      return {
        album: amount,
        from: other || now,
        to: now,
        mix: blend,
        blur: other ? Math.sin(Math.PI * blend) : 0,
        revision
      };
    }
    function previous() {
      change(Math.max(0, desired - 1));
    }
    function next() {
      change(desired === sky.length ? 1 : desired + 1);
    }
    function expand() {
      if (!shown || Light.active) return;
      Light.open({
        source: print,
        items: sky,
        index: shown - 1,
        title: say('天文摄影', 'Night skies'),
        onIndex: (i) => {
          if (i + 1 !== shown) change(i + 1, true);
        },
        onClose: (i) => {
          if (i + 1 !== desired) change(i + 1, true);
        }
      });
    }
    listen(left, 'click', previous);
    listen(right, 'click', next);
    listen(advance, 'click', () => change(1));
    listen(reset, 'click', () => change(0));
    listen(q('.read-print'), 'click', expand);
    listen(print, 'pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      contact = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      print.setPointerCapture(e.pointerId);
    });
    listen(print, 'pointerup', (e) => {
      if (!contact || contact.id !== e.pointerId) return;
      const dx = e.clientX - contact.x,
        dy = e.clientY - contact.y;
      contact.moved = Math.hypot(dx, dy) > 9;
      if (Math.abs(dx) > Math.max(39, 1.29 * Math.abs(dy))) (dx < 0 ? next : previous)();
    });
    listen(print, 'pointercancel', () => {
      contact = null;
    });
    listen(print, 'click', (e) => {
      if (!e.detail || !contact?.moved) expand();
      contact = null;
    });
    listen(root, 'keydown', (e) => {
      if (!shown || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || Light.active)
        return;
      const action = {
        ArrowLeft: previous,
        ArrowRight: next,
        Home: () => change(0),
        End: () => change(sky.length)
      }[e.key];
      if (action) {
        e.preventDefault();
        action();
      }
    });
    return {
      show,
      frame,
      pause,
      resume,
      get current() {
        return desired;
      },
      close() {
        closed = true;
        preparing?.abort();
        preparing = null;
        clearTimeout(upgrade);
        cache.clear();
      }
    };
  };
})();
