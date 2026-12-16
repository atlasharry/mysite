/* From the shore to the eyepiece. Follow the normal document scrollbar.
   Only an explicit request to approach or step back moves the document.
   At the instrument the visitor may stop at any distance and look around. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { mix, clamp, smooth } = T.math;
  const local = location.protocol === 'file:' && !window.personalAssets;
  let copies;
  function localPlates() {
    if (!local || T.local) return Promise.resolve();
    if (!copies)
      copies = new Promise((pass, fail) => {
        const script = document.createElement('script');
        script.src = 'art/lake-local.js';
        script.onload = pass;
        script.onerror = fail;
        document.head.append(script);
      });
    return copies;
  }
  // Baked lighting belongs to the observatory. Do not hold back the
  // cover, first biography or paper links while a night scene loads.
  let lighting;
  function lightMap(economy) {
    if (T.shadows || !window.DecompressionStream) return Promise.resolve();
    if (!lighting)
      lighting = new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = economy ? 'art/proof/tekapo-light.js' : 'art/tekapo-light.js';
        script.fetchPriority = 'high';
        script.async = true;
        script.onload = script.onerror = resolve;
        document.head.append(script);
      });
    return lighting;
  }
  // The hosted page postpones the telescope scene and materials.
  // The archive and the editable page already have these functions.
  let programs;
  function loadOptics() {
    if (T.create) return Promise.resolve();
    if (!programs)
      programs = new Promise((resolve, reject) => {
        const layer = document.createElement('script');
        layer.src = 'js/tekapo/optics.js';
        layer.fetchPriority = 'high';
        layer.onload = () => (T.create ? resolve() : reject(Error('Missing renderer')));
        layer.onerror = () => {
          programs = undefined;
          reject(Error('The optical view is unavailable'));
        };
        document.head.append(layer);
      });
    return programs;
  }
  let shared;
  async function acquire() {
    await Promise.all([localPlates(), loadOptics()]);
    if (!shared) {
      const canvas = document.createElement('canvas');
      canvas.className = 'optical-view';
      canvas.setAttribute('aria-hidden', 'true');
      const web = !local && !window.personalAssets && document.documentElement.hasAttribute('data-hosted');
      const ready = T.create(canvas, (name) => (local ? T.local[name] : Print.asset(name)), {
        lightMap,
        web,
        compact: web && document.documentElement.hasAttribute('data-proof')
      });
      shared = { canvas, ready };
    }
    const { canvas, ready } = shared;
    const scene = await ready;
    if (!scene) return null;
    return { canvas, scene };
  }

  // Shared with the responsive bookmark. A point along the walk and a
  // photographic index are different scales, both measured in this layout.
  const holdAt = 0.926;
  T.stops = (measure) => ({
    rail: measure.getBoundingClientRect().height * holdAt,
    stride: measure.firstElementChild.getBoundingClientRect().height
  });

  function walk(root) {
    const events = new AbortController(),
      signal = events.signal;
    const listen = (el, type, f, opts = {}) => el.addEventListener(type, f, { ...opts, signal });
    const q = (s) => root.querySelector(s);
    const opening = q('.high-country'),
      guide = q('.shore-note');
    const stage = q('.lake-stage'),
      panel = q('.under-the-dome');
    const optic = q('.eyepiece'),
      motion = q('.eye-motion');
    const enter = q('.towards'),
      skip = q('.via-key'),
      back = q('.back-to-water');
    const head = Print.header,
      reduced = Print.prefers;
    let active = false,
      asked = false,
      failed = false,
      still = false,
      surface = null;
    let dirty = true,
      raf = 0,
      progress = null,
      previous = 0,
      shown = -1,
      pupil = '';
    let bar = 0,
      w = 0,
      h = 0,
      hold = 0,
      goal = null,
      ride = null,
      requested = null;

    let previewTimer = 0;
    const wording = enter.firstChild.nodeValue;
    function clearRequest() {
      clearTimeout(previewTimer);
      requested = null;
      enter.removeAttribute('aria-busy');
      if (enter.firstChild.nodeValue !== wording) enter.firstChild.nodeValue = wording;
    }
    const point = () => Math.max(0, root.getBoundingClientRect().top + window.scrollY - bar);
    const eye = T.observer(stage, listen, awaken, () => {
      if (shown < 0.977) arrive(1, false);
    });
    const plates = T.exposures(root, listen, awaken, select);
    const measureWalk = q('.walk-measure');
    const total = Book.sky.length;
    const tide = T.dusk(root, listen, awaken);
    const letter = (T.letter = T.invitation(root, start, turn));
    let sunset = 0,
      sill = 0;
    let stride = 0,
      rail = 0,
      currentRevision = -1;
    function frameStart(i) {
      return rail + (i ? (0.55 + i) * stride : 0);
    }
    function select(number, instant = false) {
      if (signal.aborted || !measure()) return;
      stop();
      eye.stop(true);
      if (!still) {
        const top = point() + frameStart(number);
        scrollTo({ top, behavior: 'instant' });
        progress = 1;
      }
      plates.show(number, still ? null : surface?.scene || null, instant || still || !surface);
      turn();
    }
    const restorePlate = (number) => {
      if (still) plates.show(clamp(number, 0, total), null, true);
    };
    T.restorePlate = restorePlate;
    function awaken() {
      if (active && !signal.aborted && !document.hidden && !raf) raf = requestAnimationFrame(update);
    }
    function turn() {
      dirty = true;
      awaken();
    }
    function measure() {
      const rect = stage.getBoundingClientRect(),
        target = optic.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      if (w < 1 || h < 1) return false;
      bar = head.offsetHeight;
      // An enlarged M24 caption can temporarily take up the entire field
      // just as the final print is decoding. Keep the last optical centre
      // until the plate's own (shorter) label is in place. The resize
      // observer will then register the physical button and the new lens.
      if (target.width > 0) {
        goal = [
          (target.left - rect.left + target.width * 0.5) / w,
          (target.top - rect.top + target.height * 0.5) / h,
          target.width / h
        ];
      } else if (!goal) {
        goal = [0.5, 0.5, Math.min(0.55, (w * 0.8) / h)];
      }
      hold = Math.max(1, root.offsetHeight - stage.offsetHeight);
      if (!still) {
        ({ rail, stride } = T.stops(measureWalk));
      }
      if (surface && !still) surface.scene.setSize(w, h, Math.min(2.1, devicePixelRatio));
      dirty = false;
      return true;
    }
    function visible(el, show) {
      if (el.inert === show) el.inert = !show;
    }
    function fallback() {
      const want = requested || ride;
      failed = true;
      surface = null;
      shared = null;
      tide.rest();
      root.classList.remove('on-air');
      respond();
      if (want) arrive(want.to, want.focus);
    }
    async function start() {
      if (asked || still) return;
      asked = true;
      try {
        const scene = await acquire();
        if (signal.aborted) return;
        if (!scene) {
          fallback();
          return;
        }
        surface = scene;
        opening.prepend(surface.canvas);
        listen(
          surface.canvas,
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            fallback();
          },
          { once: true }
        );
        turn();
        if (requested) arrive(requested.to, requested.focus);
      } catch {
        if (!signal.aborted) fallback();
      }
    }
    function respond() {
      const old = still;
      still =
        failed ||
        reduced.matches ||
        !window.WebGL2RenderingContext ||
        navigator.connection?.saveData === true;
      const inside = active && root.getBoundingClientRect().top < head.offsetHeight + 32;
      const near = shown > 0.697;
      shown = -1;
      progress = null;
      previous = 0;
      ride = null;
      clearRequest();
      eye.stop(true);
      root.classList.toggle('walking', !still);
      const toAlbum = q('.open-exposures');
      const albumCue = still
        ? Print.say('看 11 张天文摄影', 'View 11 photographs')
        : Print.say('继续下滑，看 11 张天文摄影', 'Scroll for 11 photographs');
      const roll = Print.say('11 张照片', '11 photos');
      toAlbum.innerHTML =
        Print.icon(still ? 'next' : 'down') +
        '<span class="full-cue">' +
        albumCue +
        '</span><span class="brief-cue">' +
        roll +
        '</span>';
      root.classList.remove('looking', 'near-glass');
      if (still) {
        tide.rest();
        plates.show(plates.current, null, true);
      }
      sill = 0;
      panel.style.removeProperty('--finish-space');
      skip.hidden = true;
      stage.style.removeProperty('--before');
      stage.style.removeProperty('--field');
      stage.style.removeProperty('--standby');
      root.classList.remove('contact-view');
      visible(guide, true);
      visible(panel, still);
      if (old !== still && inside && measure()) {
        const y = point() + (near ? (still ? opening.offsetHeight : frameStart(plates.current)) : 0);
        scrollTo({ top: y, behavior: 'instant' });
      }
      if (active) start();
      turn();
    }
    function stop() {
      ride = null;
      clearRequest();
    }
    function focusAfter(to) {
      requestAnimationFrame(() => {
        if (!signal.aborted)
          (to ? (still ? back : surface ? motion : q('.open-exposures')) : enter).focus({
            preventScroll: true
          });
      });
    }
    function arrive(to, focus, preview = false) {
      if (!measure()) return;
      clearRequest();
      if (still) {
        plates.show(0, null, true);
        // The shore can still be rising through the last edge of the
        // paper. Its transformed rectangle is not the reading position.
        scrollTo({ top: point() + (to ? panel.offsetTop : 0), behavior: 'instant' });
        if (focus) focusAfter(to);
        return;
      }
      // Give the illuminated model a brief chance to finish. On a
      // longer download, the two real camera prints already give access
      // to M24 and the full album on the very same scroll track.
      if (!surface && to && !preview) {
        requested = { to, focus };
        enter.setAttribute('aria-busy', 'true');
        enter.firstChild.nodeValue = Print.say('正在调焦…', 'Focusing…');
        root.classList.add('contact-view');
        start();
        previewTimer = setTimeout(() => {
          if (!signal.aborted && requested) arrive(to, focus, true);
        }, 419);
        return;
      }
      eye.stop();
      // Step out of the photographic tray before walking away. Moving
      // between the two modes never flashes all eleven plates in reverse.
      let startY = scrollY;
      if (plates.current || startY > point() + rail) {
        plates.show(0, surface?.scene || null, !surface);
        startY = point() + rail;
        scrollTo({ top: startY, behavior: 'instant' });
        progress = 1;
      }
      const end = point() + (to ? rail : 0);
      const duration = clamp(
        ((to ? 6048 : 3130) * Math.abs(end - startY)) / (rail / holdAt),
        566,
        to ? 5720 : 3120
      );
      ride = {
        start: startY,
        when: performance.now(),
        duration: surface ? duration : Math.min(1060, duration),
        to,
        focus
      };
      awaken();
    }
    function travel(time) {
      const { start, when, duration, to, focus } = ride;
      const end = point() + (to ? rail : 0);
      const a = clamp((time - when) / duration);
      const amount = mix(a, a * a * (3 - 2 * a), to ? 0.28 : 0.52);
      const y = mix(start, end, amount);
      // A rounded browser pixel can already be the end of the rail.
      // Release the camera on that frame. A trailing scroll here would
      // overwrite the visitor's first move after reaching focus.
      const finished = a >= 1 || Math.abs(y - end) < 1.5;
      scrollTo({ top: finished ? end : y, behavior: 'instant' });
      if (finished) {
        ride = null;
        if (focus) focusAfter(to);
      } else awaken();
    }
    function value(key, v) {
      const s = String(Math.round(v * 10000) / 10000);
      if (stage.style.getPropertyValue(key) !== s) stage.style.setProperty(key, s);
    }
    function update(time) {
      raf = 0;
      if (!active || signal.aborted || document.hidden || !root.offsetHeight) return;
      if (still) {
        if (!reduced.matches) {
          const gap = head.getBoundingClientRect().bottom - root.getBoundingClientRect().top;
          if (letter.active) letter.light(time, true);
          else
            tide.darken(
              gap,
              opening.getBoundingClientRect().height,
              clamp((time - previous) * 0.001, 0.001, 0.065),
              true
            );
          previous = time;
        } else tide.rest();
        return;
      }
      let reframe = dirty;
      if (dirty && !measure()) return;
      const moving = !!ride;
      if (ride) travel(time);
      const bounds = root.getBoundingClientRect();
      const distance = bar - bounds.top;
      // At the very end the sticky stage yields to the address. Reframe
      // the last exposure in the part *above* the colophon, keeping the
      // glass, its projected field and its real hit area registered.
      if (distance > hold - 3 || sill) {
        // A jump straight from dusk to End can leave the lake translated
        // for one more frame. Only the untransformed page edge can tell
        // us how much of the glass is actually behind the masthead.
        const clip =
          distance < hold - 3 ? 0 : Math.max(0, head.getBoundingClientRect().bottom + h - bounds.bottom);
        if (sill !== clip) {
          sill = clip;
          if (clip) panel.style.setProperty('--finish-space', clip + 'px');
          else panel.style.removeProperty('--finish-space');
          if (!measure()) return;
          reframe = true;
        }
      }
      // Layout offsets can be fractional while scroll positions round to
      // a device pixel. Resolve both endpoints within that last pixel.
      const span = rail;
      const dial = (distance - rail) / stride - 0.55;
      const print = moving ? 0 : clamp(Math.floor(dial + 0.5), 0, total);
      const switching = print !== plates.current;
      if (switching && stage.classList.contains('eye-set')) eye.stop();
      plates.show(
        print,
        surface?.scene || null,
        !surface ||
          !root.classList.contains('on-air') ||
          progress == null ||
          Math.abs(plates.current - print) > 3
      );
      const pair = plates.frame(time);
      const wanted = distance < 1 ? 0 : distance > span - 1 ? 1 : distance / span;
      const dt = clamp((time - previous) * 0.001, 0.001, 0.065);
      if (
        progress == null ||
        moving ||
        Math.abs(wanted - progress) > 0.636 ||
        distance < -h * 0.36 ||
        distance > hold + h * 0.26
      )
        progress = wanted;
      else {
        const d = wanted - progress;
        if (Math.abs(d) < 0.00012) progress = wanted;
        else {
          progress += d * (1 - Math.exp(-dt * 18.5));
          awaken();
        }
      }
      previous = time;
      // More of the scroll is spent covering the last few centimetres.
      // This remapping is continuous and reversible in both directions.
      const t = T.distanceAlongRail(progress);
      const ready = t > 0.587 && distance < hold + h * 0.71;
      const seated = t >= 0.823;
      const pose = eye.step(dt, Boolean(surface) && ready && !ride, seated, pair.album);
      const evening = letter.active ? letter.light(time, false) : tide.darken(distance, h, dt);
      const position = pose.join(',');
      if (
        shown === t &&
        pupil === position &&
        pair.revision === currentRevision &&
        !reframe &&
        !switching &&
        sunset === evening
      )
        return;
      shown = t;
      pupil = position;
      currentRevision = pair.revision;
      sunset = evening;
      if (surface) {
        try {
          const view = surface.scene.draw(t, goal, pose, pair, sunset);
          if (seated && ready) eye.setDepth(view.pupil[2] - pose[2]);
        } catch {
          fallback();
          return;
        }
        root.classList.add('on-air');
      } else {
        if (distance > 4) root.classList.add('contact-view');
        value('--standby', smooth(0.15, 0.83, progress));
      }
      const lift = 1 - smooth(0.133, 0.334, t);
      // Never strand a reader between two partly legible states. Text
      // completes its own short fade even if the scroll wheel stops.
      const atWater = t < 0.243;
      value('--before', lift);
      value('--field', seated ? 1 : 0);
      visible(guide, atWater);
      visible(panel, seated);
      skip.hidden = atWater || seated;
      root.classList.toggle('looking', seated);
      root.classList.toggle('near-glass', ready);
    }

    listen(enter, 'click', (e) => arrive(1, !e.detail));
    listen(skip, 'click', () => arrive(1, true));
    listen(back, 'click', (e) => arrive(0, !e.detail));
    listen(opening, 'click', (e) => {
      if (tide.distant() && !e.target.closest('a,button')) {
        root.scrollIntoView({ block: 'start', behavior: 'smooth' });
        return;
      }
      if (
        !e.target.closest('a,button') &&
        shown < 0.838 &&
        !eye.dragging() &&
        !(shown > 0.587 && eye.suppress())
      )
        arrive(1, false);
    });
    for (const type of ['pointerdown', 'wheel', 'touchstart', 'keydown', 'hashchange', 'popstate'])
      listen(window, type, stop, { passive: true, capture: true });
    listen(window, 'scroll', awaken, { passive: true });
    listen(window, 'resize', () => {
      if (ride && w && Math.abs(stage.getBoundingClientRect().width - w) > 1) stop();
      turn();
    });
    listen(document, 'visibilitychange', () => {
      if (document.hidden) plates.pause();
      else if (active) plates.resume();
      turn();
    });
    listen(window, 'paperchange', turn);
    listen(reduced, 'change', respond);
    const resize = new ResizeObserver(turn);
    resize.observe(stage);
    resize.observe(optic);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (signal.aborted) return;
        active = entry.isIntersecting;
        if (active) {
          plates.resume();
          start();
          turn();
        } else {
          plates.pause();
          tide.rest();
          eye.stop(true);
          stop();
          previous = 0;
          progress = null;
        }
      },
      { rootMargin: '95% 0px' }
    );
    respond();
    observer.observe(root);
    return () => {
      events.abort();
      letter.stop();
      if (letter === T.letter) T.letter = null;
      if (restorePlate === T.restorePlate) T.restorePlate = null;
      tide.rest();
      plates.close();
      cancelAnimationFrame(raf);
      clearTimeout(previewTimer);
      resize.disconnect();
      observer.disconnect();
      eye.stop(true);
      stop();
    };
  }
  T.walk = walk;
})();
