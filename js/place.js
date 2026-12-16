/* Remember a place in the work, independently of a page's pixel height.
   The same bookmark serves Back, a change of language and a new layout.
   Measurements and selectors stay local to the active edition. */
(() => {
  'use strict';
  const { abs, max, min } = Math;
  const { byId, header } = Print;
  const rect = (element) => element.getBoundingClientRect();
  const margin = (element) => parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  const span = (gallery) => parseFloat(getComputedStyle(gallery, '::after').height) || 0;
  const under = () => rect(header).bottom;
  const height = () => max(1, innerHeight - under());
  const limit = () => max(0, document.documentElement.scrollHeight - innerHeight);
  const clamp = (x) => max(0, min(1, x));
  const book = ['about', 'research', 'films', 'photographs', 'travel', 'astro'];
  function chapter(id) {
    return { kind: 'chapter', id };
  }
  function block(element, bar, region) {
    const frame = rect(element);
    const y = frame.y - bar;
    return {
      kind: 'line',
      id: element.id,
      place: element.dataset.place,
      order: element.dataset.order,
      y,
      depth: y < 0 ? clamp(-y / max(1, frame.height)) : 0,
      fallback: region
    };
  }
  function line(nodes, bar, reach, region, preferred = null) {
    let best = null,
      score = Infinity;
    for (const item of nodes) {
      const r = rect(item);
      if (!r.width || r.top > bar + reach || r.bottom < bar - 1) continue;
      // A paragraph inside a spread is more precise than the whole
      // spread. A keyboard reader's open record wins a two-column tie.
      const stub = Math.min(30, r.height * 0.012);
      const bias = item.contains(document.activeElement)
        ? -111
        : item.dataset.place === preferred
          ? -78
          : item.querySelector('details[open]')
            ? -36
            : item.matches('p[data-place]')
              ? -25
              : 0;
      const d = abs(r.top - bar) + stub + bias;
      if (d <= score) {
        best = item;
        score = d;
      }
    }
    return best ? block(best, bar, region) : null;
  }
  function skyPlace(sky, bar) {
    const distance = max(0, bar - rect(sky).top);
    const stage = sky.querySelector('.lake-stage');
    const { rail, stride } = Tekapo.stops(sky.querySelector('.walk-measure'));
    if (!rail || !stride) {
      const frame = sky.classList.contains('in-album')
        ? Number(sky.querySelector('.exposure-count b').textContent)
        : 0;
      const step = rect(sky.querySelector('.high-country')).height;
      return { kind: 'still', frame, fraction: distance / max(1, step) };
    }
    const remaining = rect(sky).height - rect(stage).height;
    if (distance > remaining + 0.25) {
      return {
        kind: 'footer',
        fraction: clamp((distance - remaining) / max(1, rect(byId('closing')).height))
      };
    }
    return distance <= rail
      ? { kind: 'walk', fraction: distance / rail }
      : { kind: 'plate', step: (distance - rail) / stride };
  }
  function read() {
    if (!innerWidth || !innerHeight || document.hidden) return null;
    const mode = document.body.dataset.mode;
    const bar = under(),
      room = height(),
      reach = min(136, 0.182 * room);
    if (scrollY <= 1.2) return { kind: 'start' };
    if (mode === 'entry') {
      if (scrollY >= limit() - 1.55) return { kind: 'end' };
      const article = byId('reader');
      const plate = Book.skyPosition(location.hash.slice(1));
      const items = article.querySelectorAll('[data-place]');
      return line(items, bar, reach, null, 'exposure-' + plate);
    }
    if (mode !== 'book' && mode !== 'sheet') return null;
    const sections = book.map(byId);
    if (sections.some((el) => !el)) return null;
    for (const part of sections) {
      if (abs(rect(part).top - margin(part)) < 2.1) return chapter(part.id);
    }
    const [about, research, films, gallery, atlas, sky] = sections;
    if (scrollY >= limit() - 1.55 && sky.classList.contains('walking')) return { kind: 'end' };
    if (rect(sky).top <= bar + 1) return skyPlace(sky, bar);
    const toTable = rect(atlas).top - bar;
    if (toTable <= 2) {
      // Extra paper on a short phone is still the desk. If a new screen
      // fits it in full, show all fifteen photographs from the top.
      const sheet = rect(sky).top - rect(atlas).top;
      const spill = max(0, sheet - room);
      if (-toTable < spill + 2) return { kind: 'table', fraction: clamp(-toTable / max(1, spill)) };
      return { kind: 'dusk', fraction: clamp((room + bar - rect(sky).top) / room) };
    }
    if (rect(gallery).top <= bar) {
      const length = span(gallery);
      if (length && toTable < length) return { kind: 'fold', fraction: toTable / length };
      return block(gallery, bar, 'photographs');
    }
    if (rect(films).top <= bar) return block(films, bar, 'films');
    if (rect(research).top <= bar) {
      const items = research.querySelectorAll('.publications li[id],#career li[id]');
      return line(items, bar, reach, 'research') || block(research, bar, 'research');
    }
    if (rect(about).top <= bar) return block(about, bar, 'about');
    if (mode === 'sheet') {
      const items = byId('all').querySelectorAll('[data-order]');
      return line(items, bar, reach, 'all') || block(byId('all'), bar, 'all');
    }
    return { kind: 'reel', fraction: scrollY / max(1, rect(about).top + scrollY - bar) };
  }
  function destination(mark) {
    if (!mark) return null;
    const bar = under();
    const page = (target) => rect(target).top + scrollY;
    const chapterY = (id) => page(byId(id)) - margin(byId(id));
    switch (mark.kind) {
      case 'start':
        return 0;
      case 'end':
        return limit();
      case 'chapter':
        return chapterY(mark.id);
      case 'reel':
        return mark.fraction * chapterY('about');
      case 'table':
        return (
          chapterY('travel') + mark.fraction * max(0, page(byId('astro')) - page(byId('travel')) - height())
        );
      case 'dusk':
        return max(chapterY('travel'), chapterY('astro') - (1 - mark.fraction) * height());
      case 'fold': {
        const length = span(byId('photographs'));
        return length
          ? chapterY('travel') - mark.fraction * length
          : chapterY(mark.fraction > 0.5 ? 'photographs' : 'travel');
      }
      case 'footer':
        return limit() - (1 - mark.fraction) * rect(byId('closing')).height;
      case 'walk':
      case 'plate':
      case 'still': {
        const sky = byId('astro');
        const first = chapterY('astro');
        const { rail, stride } = Tekapo.stops(sky.querySelector('.walk-measure'));
        if (!rail || !stride) {
          const slide =
            mark.kind === 'walk' ? (mark.fraction > 0.73 ? 1 : 0) : mark.kind === 'still' ? mark.fraction : 1;
          const frame = mark.frame ?? max(0, Math.floor((mark.step || 0) - 0.05));
          Tekapo.restorePlate?.(frame);
          return first + slide * rect(sky.querySelector('.high-country')).height;
        }
        if (mark.kind === 'still')
          return first + (mark.fraction > 0.46 ? rail + stride * (mark.frame ? mark.frame + 0.55 : 0) : 0);
        return first + (mark.kind === 'walk' ? rail * mark.fraction : rail + stride * mark.step);
      }
      case 'line': {
        const item = mark.place
          ? byId('reader').querySelector('[data-place="' + CSS.escape(mark.place) + '"]')
          : mark.order
            ? byId('all').querySelector('[data-order="' + CSS.escape(mark.order) + '"]')
            : byId(mark.id);
        if (!item || !item.getClientRects().length) return mark.fallback ? chapterY(mark.fallback) : null;
        const delta = mark.y < 0 ? -mark.depth * rect(item).height : min(mark.y, height() * 0.28);
        return page(item) - bar - delta;
      }
    }
    return null;
  }
  function restore(mark, backup = 0) {
    const top = destination(mark) ?? backup;
    if (Number.isFinite(top) && abs(top - scrollY) > 0.35)
      scrollTo({ top: max(0, top), behavior: 'instant' });
  }

  // Safari delivers the new width, the toolbar layout and the final
  // orientation on different frames. A size change may use the same
  // bookmark briefly. A real input always wins, including during that
  // interval. A sliding address bar alone never resets the scroll.
  function watch(version) {
    const coarse = matchMedia('(pointer:coarse)');
    let remembered = null,
      active = null,
      queued = 0;
    // A moving browser toolbar changes innerHeight, usually without
    // changing the page. A cold toolbar can also change 100svh itself.
    // The cover measures that layout in the same book as the eyepiece.
    const cover = () => byId('top')?.offsetHeight || 0;
    const changed = (s) =>
      s.w !== innerWidth ||
      (s.h !== innerHeight &&
        (!coarse.matches || abs(s.h - innerHeight) > s.h * 0.26 || s.cover !== cover()));
    function memo() {
      if (!innerWidth || !innerHeight || document.hidden || active) return;
      if (remembered?.v === version() && changed(remembered)) {
        realign();
        return;
      }
      if (remembered?.v === version() && abs(scrollY - remembered.settled) < 1.6) return;
      const mark = read();
      if (mark) remembered = { mark, w: innerWidth, h: innerHeight, cover: cover(), v: version() };
    }
    function later() {
      if (!queued)
        queued = requestAnimationFrame(() => {
          queued = 0;
          memo();
        });
    }
    function cancel() {
      if (!active) return;
      active.abort();
      active = null;
      remembered = null;
      later();
    }
    function realign() {
      if (!innerWidth || !innerHeight || document.hidden) return;
      if (!remembered || remembered.v !== version()) {
        later();
        return;
      }
      if (!changed(remembered) && !active) return;
      const place = remembered;
      active?.abort();
      active = new AbortController();
      const { signal } = active;
      let settled;
      function align() {
        if (signal.aborted) return;
        if (place.v !== version()) {
          cancel();
          return;
        }
        restore(place.mark);
        settled = scrollY;
      }
      const opts = { capture: true, passive: true, signal };
      for (const action of [
        'wheel',
        'pointerdown',
        'touchstart',
        'keydown',
        'popstate',
        'beforetranslation',
        'hashchange'
      ])
        window.addEventListener(action, cancel, opts);
      align();
      requestAnimationFrame(align);
      setTimeout(align, 78);
      setTimeout(
        () => {
          if (signal.aborted) return;
          if (place.v !== version() || abs(scrollY - settled) > 1.5) {
            cancel();
            return;
          }
          // A picture and a paragraph can trade sides at the next width.
          // Keep the original line until the visitor has actually moved.
          active.abort();
          active = null;
          remembered = { ...place, w: innerWidth, h: innerHeight, cover: cover(), settled: scrollY };
        },
        coarse.matches ? 306 : 162
      );
    }
    window.addEventListener('resize', realign, { capture: true, passive: true });
    // This bookmark only serves a future reflow. Don't force a full
    // paragraph/layout scan on every 120 Hz scroll frame. Navigation
    // still calls read() synchronously and the final position is exact.
    let sampled = -Infinity, trailing = 0;
    function sample() {
      clearTimeout(trailing);
      trailing = 0;
      sampled = performance.now();
      later();
    }
    function onScroll() {
      const wait = 48 - (performance.now() - sampled);
      if (wait <= 0) sample();
      else if (!trailing) trailing = setTimeout(sample, wait);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scrollend', sample, { passive: true });
    for (const event of ['load', 'pageshow', 'translation', 'paperchange'])
      window.addEventListener(event, later);
    document.addEventListener('visibilitychange', later);
    later();
    return later;
  }
  window.ReadingPlace = { read, restore, watch };
})();
