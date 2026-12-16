/* Navigation is a book of addressable works. Neither an article nor a
   contact sheet is a dialog. Use the browser history to return to the
   very same paragraph, map view and frame. */
(function openBook() {
  'use strict';
  // Measuring an unstyled map would grow the height of its own
  // container on every layout. Wait here only for the remaining CSS.
  const style = document.querySelector('link[data-body-style]');
  if (style && style.dataset.bodyStyle !== 'ready') {
    style.addEventListener('load', openBook, { once: true });
    return;
  }
  // Preserve the printed alternatives intact when only part of the
  // programme arrives. A missing enhancement such as WebGL does not
  // take the ordinary journal reader or the vector map out of service.
  if (!window.Print || !window.Book || !window.Pages || !window.Light || !window.ReadingPlace) return;
  if (!Print.readerOnly && (!window.Chapters || !window.Research || !window.Reel)) return;
  function roomsReady() {
    return Boolean(
      window.Atlas && window.Scope && window.Tekapo?.walk && window.Wall && window.Colophon && window.Passage
    );
  }
  // A work and its index can be opened together before the map or
  // observatory are ready. Keep a single navigation controller. If the
  // visitor is still on the cover or a chapter, the preface continues
  // to handle input until the full chapter layouts have arrived.
  let rooms = null;
  if (!Print.readerOnly && !roomsReady()) {
    const tail = document.querySelector('script[data-rooms]');
    if (!tail) return;
    const key = location.hash.slice(1);
    const work = Object.hasOwn(Book.byKey, key) || Book.illustration(key) || Book.skyPosition(key) >= 0;
    if (!work && !Print.directory(key)) {
      const observer = new AbortController();
      const retry = () => {
        observer.abort();
        openBook();
      };
      tail.addEventListener('load', retry, { signal: observer.signal });
      addEventListener('hashchange', retry, { signal: observer.signal });
      addEventListener('load', () => observer.abort(), { once: true, signal: observer.signal });
      return;
    }
    rooms = new Promise((done) => {
      tail.addEventListener('load', () => done(roomsReady()), { once: true });
      tail.addEventListener('error', () => done(false), { once: true });
    });
  }
  const { readerOnly, header, byId, back, t, say, home, prefers, isPrimary } = Print;
  const main = byId('mainContent'),
    reader = byId('reader'),
    sheet = byId('all');
  const { initial, byKey, byId: entries } = Book;
  const nav = Array.from(byId('links').querySelectorAll('a'));
  const params = new URLSearchParams(location.search);
  const initialTitle = document.title;
  const locations = ['top', 'about', 'research', 'films', 'photographs', 'travel', 'mapWrap', 'astro'];
  const shortcuts = {
    home: 'top',
    world: 'photographs',
    gallery: 'photographs',
    stars: 'astro',
    aigc: 'film/suisui',
    researchBody: 'research',
    filmList: 'films',
    exhibitWall: 'photographs',
    cosmos: 'astro',
    mainContent: 'top'
  };
  let stage,
    mode = 'book',
    key = 'top',
    section = 'top',
    switching = 0,
    activeEntry = null;
  // A forwarded article stands on its own. Only build the other
  // rooms on the first trip back to the book or its work index.
  let bound = false;
  let releaseCover;
  function bindChapters() {
    releaseCover?.();
    bound = true;
    return Chapters.render();
  }
  // On a slow arrival the first two pages and the film may already
  // be live when the rest of the scripts finish loading. Keep the
  // projector's frame budget until the visitor needs the next room.
  function firstChapters() {
    const top = byId('top');
    if (
      !document.documentElement.hasAttribute('data-hosted') ||
      !top?.classList.contains('winding') ||
      !byId('research')?.querySelector('[data-bound-page]') ||
      scrollY > 0 ||
      readKey() !== 'top'
    )
      return bindChapters();
    const events = new AbortController();
    const restore = (event) => {
      if (bound || (event?.type === 'scroll' && !scrollY)) return;
      if (event?.type === 'focusin' && event.target.closest?.('#masthead, #top')) return;
      if (event?.type === 'keydown' && !event.ctrlKey && !event.metaKey && event.key !== 'End') return;
      bindChapters();
      // Refresh the section marker directly. The scroll handler
      // would close a menu the visitor may just have opened.
      requestAnimationFrame(sync);
    };
    let ticket;
    const watch = new MutationObserver(() => {
      if (document.documentElement.hasAttribute('data-leader')) return;
      watch.disconnect();
      ticket = setTimeout(restore, 80);
    });
    watch.observe(document.documentElement, { attributeFilter: ['data-leader'] });
    for (const type of ['beforeprint', 'keydown', 'focusin', 'scroll'])
      addEventListener(type, restore, { capture: true, passive: true, signal: events.signal });
    releaseCover = () => {
      events.abort();
      watch.disconnect();
      clearTimeout(ticket);
      releaseCover = null;
    };
    return window.bindFirstPages?.();
  }
  let previousUrl = '',
    recalculate = false,
    lastFocus = null,
    memo = null,
    unfolding = false,
    currentStyle = '';
  const positions = new Map();
  let serial = 0;
  const anchors = 'a,button,input,select,summary,[tabindex="0"]';

  function readKey() {
    if (readerOnly)
      return 'journal/' + (entries[params.get('loc')]?.type === 'journal' ? params.get('loc') : 'norway');
    let hash = location.hash.slice(1);
    try {
      hash = decodeURIComponent(hash);
    } catch {
      return 'top';
    }
    if (Object.hasOwn(shortcuts, hash)) hash = shortcuts[hash];
    if (Print.directory(hash)) return 'all';
    if (hash.startsWith('research/')) return 'research';
    const shared = Book.illustration(hash);
    if (shared) return shared.entry.key;
    if (Book.skyPosition(hash) >= 0) return Book.night.key;
    if (locations.includes(hash) || Object.hasOwn(byKey, hash)) return hash;
    return 'top';
  }
  function chapterOf(id) {
    if (id === 'mapWrap') return 'travel';
    return id;
  }
  function titleFor(k) {
    if (k === 'research') {
      const row = window.Research?.current();
      if (row) return row.querySelector('.citation').textContent + ' · ' + say('余城宇', 'Harry Yu');
    }
    if (byKey[k]) return t(byKey[k].title) + ' · ' + say('余城宇', 'Harry Yu');
    if (k === 'all') return say('作品目录 · 余城宇', 'Work index · Harry Yu');
    return say('余城宇 · Harry Yu｜导演与 AI 研究者', initialTitle);
  }
  function focus(node) {
    if (!node) return;
    if (!node.matches(anchors)) node.tabIndex = -1;
    node.focus({ preventScroll: true });
  }
  function focusChapter(k) {
    const chapter = byId(k);
    const title = k === 'top' ? byId('home-name') : chapter?.querySelector('h2');
    // After a return from the telescope the shore may be inert until
    // its next paint. The named section is already in reading order.
    focus(!title || title.closest('[inert],[hidden]') ? chapter : title);
  }
  function styleOf(value) {
    if (currentStyle === value) return;
    currentStyle = value;
    header.dataset.surface = value;
    Print.surround();
  }
  let pageY = scrollY,
    clearJump = 0;
  function sync() {
    recalculate = false;
    const skipped = Math.abs(scrollY - pageY) > innerHeight * 0.5;
    pageY = scrollY;
    header.classList.toggle('solid', scrollY > 12 || mode === 'sheet');
    if (mode === 'entry') {
      paperColour();
      return;
    }
    Research.straighten();
    // The work index occupies the cover's place. Its lower edge still
    // leads to the portrait and publications through normal scrolling.
    let target = mode === 'sheet' ? 'all' : 'top';
    const threshold = header.offsetHeight + Math.min(innerHeight * 0.34, 270);
    for (const id of locations) {
      if (id === 'mapWrap' || (mode === 'sheet' && id === 'top')) continue;
      if (byId(id)?.getBoundingClientRect().top <= threshold) target = id;
    }
    if (bound && scrollY > 100 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4)
      target = 'astro';
    section = target;
    if (mode === 'sheet' && header.classList.contains('reading') !== (target === 'all')) {
      if (target === 'all') sheetAddress();
      else Print.reading(null);
    }
    let ink = target === 'all' ? 'paper' : 'page';
    const y = Math.max(header.offsetHeight + 5, Math.min(innerHeight * 0.167, header.offsetHeight + 38));
    for (const [element, tone] of [
      [byId('research'), 'paper'],
      [byId('photographs'), 'night'],
      [byId('travel'), 'page'],
      [byId('astro'), 'night'],
      [byId('closing'), 'night']
    ]) {
      if (!element) continue;
      const r = element.getBoundingClientRect();
      if (r.top <= y && r.bottom >= y) ink = tone;
    }
    if (skipped && ink !== currentStyle) {
      cancelAnimationFrame(clearJump);
      header.classList.add('page-jump');
      clearJump = requestAnimationFrame(() => header.classList.remove('page-jump'));
    }
    styleOf(ink);
    for (const a of nav) {
      const on = a.hash === '#' + chapterOf(section);
      if (on && !a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'location');
      if (!on && a.hasAttribute('aria-current')) a.removeAttribute('aria-current');
    }
  }
  function onScroll() {
    if (!recalculate) {
      recalculate = true;
      requestAnimationFrame(sync);
    }
    if (header.classList.contains('open')) Print.menu(false);
  }
  const marker = ReadingPlace.read,
    restoreMark = ReadingPlace.restore;
  const rememberPosition = ReadingPlace.watch(() => switching);
  // Back and Forward initiated by the browser do not run freeze().
  // Keep one cursor per history entry, even when the same essay occurs
  // twice. Write the paragraph to that entry only when reading pauses.
  // A separate tab opened from the public link starts at the beginning.
  let readingID, pendingLine, lineTimer;
  const lastOffset = 'studio-reload-offset';
  function keepLine(event) {
    clearTimeout(lineTimer);
    const line = pendingLine;
    pendingLine = null;
    if (
      !line ||
      line.id !== readingID ||
      line.work !== key ||
      history.state?.pageId !== line.id ||
      history.state.viewer ||
      Light.active ||
      mode !== 'entry'
    )
      return;
    if (event) {
      // An immediate refresh may have snapshotted history before
      // pagehide. Carry just the last offset over that one navigation.
      try {
        sessionStorage.setItem(lastOffset, JSON.stringify([line.id, line.y]));
      } catch {
        // Storage is optional in private or file previews.
      }
    }
    if (!document.hidden && Math.abs(line.y - scrollY) < 1.6) line.mark = marker();
    try {
      history.replaceState({ ...history.state, reading: line }, '');
    } catch {
      // The in-memory cursor still serves this visit.
    }
  }
  function rememberLine() {
    if (
      !readingID ||
      mode !== 'entry' ||
      history.state?.pageId !== readingID ||
      activeEntry?.key !== key ||
      Light.active ||
      history.state.viewer
    )
      return;
    const line = { id: readingID, work: key, y: scrollY, width: innerWidth, lang: Print.lang() };
    positions.set(readingID, line);
    while (positions.size > 96) positions.delete(positions.keys().next().value);
    pendingLine = line;
    clearTimeout(lineTimer);
    lineTimer = setTimeout(keepLine, 360);
  }
  addEventListener('pagehide', keepLine);
  // A page brought back from the browser cache did not reload.
  addEventListener('pageshow', (event) => {
    if (event.persisted && readingID) readingCursor(history.state, key, true);
  });
  function readingCursor(state, work, first) {
    const line = state?.reading;
    if (first) {
      try {
        const offset = JSON.parse(sessionStorage.getItem(lastOffset));
        if (state?.pageId && offset?.[0] === state.pageId && Number.isFinite(offset[1])) {
          sessionStorage.removeItem(lastOffset);
          return { y: offset[1] };
        }
      } catch {
        // A normal history entry is sufficient after a pause.
      }
    }
    if (line?.work !== work) return null;
    return line.lang === Print.lang() && line.width === innerWidth ? { y: line.y } : line;
  }
  addEventListener('scroll', rememberLine, { passive: true });
  function freeze(keyboard) {
    const id = history.state?.pageId;
    const data = { y: scrollY, mark: marker(), section, frame: stage?.active.index ?? initial };
    const trigger = lastFocus?.isConnected ? lastFocus : document.activeElement;
    // A pointer on the moving photograph is inside the cover, even when
    // it projects over the programme. On return focus that region instead
    // of a control which is now behind the film. Keep keyboard focus exact.
    const inExposure =
      !keyboard &&
      mode === 'book' &&
      (trigger?.matches('.frame-link') ||
        (byId('top')?.classList.contains('carrying') && trigger?.closest('#top,#about')));
    positions.set(id, { ...data, source: inExposure ? byId('top') : trigger });
    while (positions.size > 96) positions.delete(positions.keys().next().value);
    try {
      history.replaceState({ ...history.state, ...data }, '');
    } catch {
      /* The current page is also kept in memory. */
    }
  }
  function newPage() {
    return {
      pageId: Date.now() + '-' + ++serial,
      origin: key,
      parentMode: mode,
      tag: 'yu',
      frame: stage?.active.index ?? initial
    };
  }
  function backTo(entry) {
    // Titles can be remembered as places. Keep a route through a film
    // and several journals as legible as the original visit to the map.
    const label = entry.type === 'journal' ? t(entry.context) + say('手记', '') : t(entry.title);
    return say('返回', 'Back to ') + label;
  }
  function returnInfo(entry) {
    const name = history.state?.origin;
    const index =
      entry?.type === 'journal'
        ? 'travel'
        : entry?.type === 'film'
          ? 'films'
          : entry?.type === 'print'
            ? 'photographs'
            : entry?.type === 'sky'
              ? 'astro'
              : 'top';
    const fallback = name && !readerOnly ? name : index;
    const here = say('返回首页', 'Back home');
    const names = {
      all: say('作品目录', 'Work index'),
      films: say('返回电影', 'All films'),
      research: say('返回研究', 'Research'),
      travel: say('返回手记', 'All journals'),
      mapWrap: say('返回地图', 'Map'),
      photographs: say('返回摄影', 'Photography'),
      astro: say('返回星空', 'Night skies'),
      top: here,
      about: say('返回关于', 'About')
    };
    const previous = byKey[fallback];
    return [
      previous ? backTo(previous) : names[fallback] || here,
      home(fallback === 'all' && entry ? 'all/' + entry.key : fallback)
    ];
  }
  function paperColour() {
    if (!activeEntry || mode !== 'entry') return;
    const paper = reader.querySelector('.jacket,.programme,.photograph,.sky-plates');
    const y = header.offsetHeight;
    let shade = paper && paper.getBoundingClientRect().bottom > y ? paper : reader;
    if (activeEntry.type === 'journal') {
      if (shade === reader) {
        for (const el of reader.querySelectorAll('.paper-section')) {
          const box = el.getBoundingClientRect();
          if (box.top <= y && box.bottom > y) {
            shade = el;
            break;
          }
        }
      }
      styleOf(shade.dataset.time === 'night' ? 'deep' : 'page');
    }
    const bg = getComputedStyle(shade).backgroundColor;
    if (header.style.getPropertyValue('--article-ink') !== bg) header.style.setProperty('--article-ink', bg);
  }
  function paintEntry(entry, prepared = false) {
    activeEntry = entry;
    const dark = prepared ? reader.classList.contains('deep') : Pages.render(entry).dark;
    for (const link of nav) {
      if (link.hash === '#' + sectionFor(entry)) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    styleOf(dark ? 'deep' : 'page');
    Print.reading(...returnInfo(entry));
    Print.frameWay(entry);
    paperColour();
  }
  function sheetAddress() {
    const entry = byKey[history.state?.origin];
    Print.reading(entry ? backTo(entry) : say('回到胶片', 'Back to filmstrip'), home(entry?.key || 'top'));
    document.querySelector('.skip').href = '#all';
  }
  function paintSheet() {
    activeEntry = null;
    section = 'all';
    Chapters.proofs();
    styleOf('paper');
    Print.frameWay(null);
    header.style.removeProperty('--article-ink');
    sheetAddress();
  }
  function base() {
    activeEntry = null;
    Print.reading(null);
    header.style.removeProperty('--article-ink');
    currentStyle = '';
    styleOf('page');
  }

  function setMode(next, initialCover = false) {
    mode = next;
    document.body.dataset.mode = mode;
    if (main) main.hidden = mode === 'entry';
    if (sheet) sheet.hidden = mode !== 'sheet';
    reader.hidden = mode !== 'entry';
    // A reader can back out of an early work address before the
    // full catalogue arrives. The cover still needs its first draw.
    if (initialCover) stage?.prepare();
    else stage?.pause(mode !== 'book');
    if (mode !== 'entry') Pages.clear();
  }
  // On a cold Safari launch, the initial layout can precede the
  // browser's first non-zero viewport. A scroll requested at that time
  // may be replayed later using a page measured at zero height.
  function sized() {
    return innerHeight > 0 && innerWidth > 0 && (!window.visualViewport || window.visualViewport.height > 0);
  }
  function chapterMargin(target) {
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop);
    return Number.isFinite(margin) ? margin : header.offsetHeight;
  }
  function readingTarget(k) {
    return (k === 'research' && window.Research?.current()) || byId(chapterOf(k));
  }
  function settleFragment(k, token, pending) {
    const target = readingTarget(k);
    if (!target) return;
    const events = new AbortController();
    const signal = events.signal;
    const resize = new ResizeObserver(queue);
    const destination = () => scrollY + target.getBoundingClientRect().top - chapterMargin(target);
    // The first few frames can all have a valid height, but still use
    // the entire phone screen. The toolbar arrives later and changes
    // several chapters above this one. Remember the landing, not a timer.
    let anchor = pending ? null : destination();
    // The first text face can move the native scroll anchor a few
    // pixels inside an expanded paper, even if its top stayed still.
    let settingNote = target.hasAttribute('data-note') && document.readyState !== 'complete';
    let raf = 0;
    // Some browsers follow the original fragment again just after
    // pageshow, even when the visitor has already turned a page. Only
    // repair the exact jump back to that address. A new gesture,
    // navigation, or a scroll anywhere else wins without intervention.
    function keepPlace() {
      if (token !== switching || mode !== 'book' || !target.isConnected) return;
      const delta = scrollY - destination();
      if (Math.abs(delta) < 3) return;
      const guard = new AbortController();
      const drop = () => guard.abort();
      for (const name of [
        'pointerdown',
        'touchstart',
        'wheel',
        'keydown',
        'hashchange',
        'popstate',
        'pagehide',
        'beforetranslation'
      ])
        addEventListener(name, drop, { capture: true, passive: true, signal: guard.signal });
      addEventListener(
        'scroll',
        () => {
          drop();
          if (token !== switching || !target.isConnected || mode !== 'book') return;
          const start = destination();
          if (Math.abs(scrollY - start) < 1.45)
            scrollTo({ top: Math.max(0, start + delta), behavior: 'instant' });
        },
        { capture: true, passive: true, signal: guard.signal }
      );
      setTimeout(drop, 365);
    }
    function stop(event) {
      if (
        event &&
        ['pointerdown', 'touchstart', 'wheel', 'keydown', 'click'].includes(event.type) &&
        document.readyState !== 'complete'
      )
        addEventListener('load', keepPlace, { once: true });
      events.abort();
      resize.disconnect();
      cancelAnimationFrame(raf);
    }
    function queue() {
      if (signal.aborted || raf) return;
      raf = requestAnimationFrame(check);
    }
    function check() {
      raf = 0;
      if (token !== switching || mode !== 'book' || !target.isConnected) return stop();
      if (document.hidden || !sized()) return;
      const next = destination();
      const placed = Math.abs(next - scrollY) < 1.4;
      // A scroll with unchanged page geometry can also come from assistive
      // navigation. Yield even when it wasn't preceded by a pointer event.
      const shifting = settingNote && Math.abs(next - scrollY) < 26;
      if (anchor !== null && Math.abs(next - anchor) < 1.2 && !placed && !shifting) return stop();
      if (anchor === null || !placed) scrollToKey(k, false);
      anchor = next;
    }
    for (const type of [
      'pointerdown',
      'touchstart',
      'wheel',
      'keydown',
      'click',
      'pagehide',
      'popstate',
      'hashchange',
      'beforetranslation'
    ])
      addEventListener(type, stop, { signal, capture: true, passive: true });
    for (const type of ['resize', 'scroll', 'pageshow', 'load'])
      addEventListener(type, queue, { signal, passive: true });
    document.addEventListener('visibilitychange', queue, { signal });
    window.visualViewport?.addEventListener('resize', queue, { signal });
    resize.observe(main);
    document.fonts.ready.then(() => {
      queue();
      requestAnimationFrame(() => {
        settingNote = false;
      });
    });
    queue();
  }
  // A visitor selecting a distant chapter is asking for a direct route.
  // Keep nearby links on the physical page. Never run every intervening
  // film, map and telescope movement backwards on the way to the cover.
  function distant(k, source) {
    if (mode !== 'book' || !locations.includes(k) || source?.matches('.to-desk,.fold-route')) return false;
    const target = byId(chapterOf(k));
    if (!target) return false;
    const dy = k === 'top' ? -scrollY : target.getBoundingClientRect().top - chapterMargin(target);
    return Math.abs(dy) > 1.26 * Math.max(246, innerHeight - header.offsetHeight);
  }
  let pageTurn;
  // A deliberate tap under the strip moves the visible print into
  // the frame beside the portrait. Drive this one short route with the
  // same display clock as the film. Native wheel, touch and keyboard
  // movement is never intercepted and immediately takes control.
  function toPortrait(target, distance) {
    const start = scrollY;
    const token = switching;
    const when = performance.now();
    const duration = Math.min(743, Math.max(280, 715 * Math.sqrt(distance / Math.max(240, innerHeight))));
    const stop = new AbortController();
    pageTurn = stop;
    const { signal } = stop;
    const cancel = () => stop.abort();
    for (const event of [
      'wheel',
      'pointerdown',
      'touchstart',
      'keydown',
      'hashchange',
      'popstate',
      'beforetranslation',
      'pagehide'
    ])
      addEventListener(event, cancel, { passive: true, signal, capture: true });
    document.addEventListener('visibilitychange', cancel, { signal });
    prefers.addEventListener('change', cancel, { signal });
    const width = innerWidth;
    function next(time) {
      if (signal.aborted) return;
      if (token !== switching || mode !== 'book' || width !== innerWidth) return cancel();
      const t = Math.min(1, Math.max(0, (time - when) / duration));
      const p = t * t * t * (10 + t * (6 * t - 15));
      const y = scrollY + target.getBoundingClientRect().top - chapterMargin(target);
      scrollTo({ top: start + (y - start) * p, behavior: 'instant' });
      if (t < 1) requestAnimationFrame(next);
      else cancel();
    }
    requestAnimationFrame(next);
  }
  function scrollToKey(k, soft) {
    pageTurn?.abort();
    // The table itself moves during the fold. Its section is the anchor.
    const target = readingTarget(k);
    if (k === 'top' || !target) {
      scrollTo({ top: 0, behavior: soft ? 'smooth' : 'instant' });
      return;
    }
    // Jumping from the navigation can skip the approach entirely.
    window.Research?.settle();
    window.Chapters?.prepare(k);
    // One offset for native fragments and the enhanced navigation,
    // including sections whose padding lives inside the rail.
    const y = scrollY + target.getBoundingClientRect().top - chapterMargin(target);
    if (soft && k === 'about' && y - scrollY > 36 && !prefers.matches) return toPortrait(target, y - scrollY);
    scrollTo({ top: Math.max(0, y), behavior: soft ? 'smooth' : 'instant' });
  }
  async function showGrid(show, token) {
    if (unfolding || prefers.matches || !stage || window.scrollY > 4 || stage.renderer !== 'webgl') return;
    const hero = byId('top');
    const accept = () => stage.endTransition();
    unfolding = true;
    try {
      sheet.hidden = false;
      sheet.inert = true;
      sheet.classList.add('measuring', 'assembled');
      main.hidden = false;
      document.body.classList.add('contact-transition');
      hero.classList.add('opening-sheet');
      stage.pause(false);
      const slots = sheet.querySelectorAll('.exposure');
      if (!slots.length) return;
      const rects = [];
      const visible = [];
      for (const slot of slots) {
        const index = Number(slot.parentElement.dataset.order);
        const box = slot.getBoundingClientRect();
        if (Number.isInteger(index)) rects[index] = box.toJSON();
        if (box.bottom > 0 && box.top < innerHeight) {
          visible.push(slot);
        }
      }
      // Start the roll immediately. Only prints landing inside the
      // viewport can possibly need a new texture during this movement.
      for (const slot of visible) {
        const image = slot.querySelector('img');
        if (!image) continue;
        image.loading = 'eager';
        image.decode().catch(() => {});
        const index = Number(slot.parentElement.dataset.order);
        if (Number.isInteger(index)) stage.preparePrint(index);
      }
      // The actual page (including its labels and shadows) takes over
      // while the strip is still moving, never after a blank frame.
      const reveal = (progress) => {
        const u = Math.max(0, Math.min(1, (progress - 0.68) / 0.30));
        const opacity = u * u * (3 - 2 * u);
        sheet.style.opacity = String(opacity);
        // A reader can tap a legible work in the last few frames. Keep
        // the same DOM target under the finger when it enters the flow.
        if (show && opacity > 0.5 && sheet.inert) {
          sheet.inert = false;
          sheet.addEventListener('pointerdown', accept, { capture: true, once: true });
        }
      };
      if (token === switching) await stage.unfold(rects, show, reveal);
    } finally {
      sheet.removeEventListener('pointerdown', accept, true);
      sheet.inert = false;
      sheet.classList.remove('measuring');
      sheet.style.removeProperty('opacity');
      if (token === switching) sheet.hidden = !show;
      hero.classList.remove('opening-sheet');
      document.body.classList.remove('contact-transition');
      unfolding = false;
    }
  }
  // A slow image can outlive the flight, or the reader can interrupt
  // it by scrolling. Anchor the existing pixels to the article itself.
  function retainPrint(photo, source) {
    if (!source?.width || !source.height || !photo?.isConnected ||
        (photo.complete && photo.naturalWidth) || photo.parentElement.querySelector('.proof-copy')) return;
    const copy = document.createElement('canvas');
    const scale = Math.min(1, 960 / Math.max(source.width, source.height));
    copy.width = Math.max(1, Math.round(source.width * scale));
    copy.height = Math.max(1, Math.round(source.height * scale));
    const ctx = copy.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(source, 0, 0, copy.width, copy.height);
    copy.className = 'proof-copy';
    copy.setAttribute('aria-hidden', 'true');
    photo.after(copy);
    photo.decode().then(() => {
      if (!copy.isConnected || prefers.matches) return copy.remove();
      const fade = copy.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 175, easing: 'ease-out', fill: 'both'
      });
      fade.finished.then(() => copy.remove(), () => copy.remove());
    }, () => {
      if (photo.naturalWidth) copy.remove();
    });
  }

  // Expand the actual photograph out of its curved gate. The geometry
  // meets the final image box before relinquishing the frame to the DOM.
  async function matchPrint(entry, show, token) {
    const hero = byId('top');
    if (
      unfolding ||
      !stage ||
      !entry ||
      prefers.matches ||
      document.hidden ||
      window.scrollY > 2 ||
      stage.renderer !== 'webgl'
    )
      return false;
    if (show && stage.active.index !== entry.index) return false;
    const oldHost = reader.parentElement,
      after = reader.nextSibling;
    const hidden = reader.hidden;
    let photo;
    unfolding = true;
    try {
      if (show) Pages.render(entry);
      const shot = entry.type === 'film' && entry.stills.length ? '.film-shot' : '.lead';
      photo = reader.querySelector(shot + ' img');
      if (!photo) return false;
      if (show) {
        photo.loading = 'eager';
        // Width and height are part of the catalogue. Start laying out
        // the page immediately and decode in parallel with the movement.
        photo.decode().catch(() => {});
      }
      main.hidden = false;
      reader.hidden = false;
      stage.pause(false);
      if (!show) stage.choose(entry.index, true);
      document.body.classList.add('contact-transition', 'cut-to-print');
      hero.classList.add('opening-sheet');
      reader.classList.add('in-gate');
      reader.inert = true;
      const move = hero.moveBefore ? 'moveBefore' : 'insertBefore';
      hero[move](reader, hero.querySelector('.screen'));
      photo.classList.add('under-gate');
      const r = Print.pictureBox(photo);
      const v = hero.querySelector('.ribbon').getBoundingClientRect();
      const rect = { ...r, left: r.left - v.left, top: r.top - v.top };
      if (!r.width || !r.height || rect.top > innerHeight * 0.92) return false;
      const cover = (amount, clock) => {
        reader.style.opacity = String(Math.max(0, Math.min(1, (amount - 0.065) * 1.26)));
        if (entry.picture.mount) return;
        // Let the already painted image take over from the GPU during
        // the last few aligned frames instead of swapping on completion.
        const blend = photo.naturalWidth && photo.complete ? Math.max(0, Math.min(1, (clock - 0.78) / 0.19)) : 0;
        photo.classList.toggle('under-gate', blend === 0);
        hero.style.setProperty('--screen-ink', String(1 - blend));
      };
      await stage.enlarge(rect, show, cover);
      if (show && switching === token) retainPrint(photo, stage.proof(entry.index));
      return true;
    } finally {
      reader.classList.remove('in-gate');
      photo?.classList.remove('under-gate');
      reader.inert = false;
      reader.style.removeProperty('opacity');
      hero.style.removeProperty('--screen-ink');
      if (reader.parentElement !== oldHost) {
        if (oldHost.moveBefore && reader.isConnected) oldHost.moveBefore(reader, after);
        else oldHost.insertBefore(reader, after);
      }
      if (token === switching) reader.hidden = hidden;
      document.body.classList.remove('contact-transition', 'cut-to-print');
      hero.classList.remove('opening-sheet');
      unfolding = false;
    }
  }
  // A cut follows one real photograph or poster. Remember the exact
  // source in this page's history; avoid projecting a neighbouring work.
  let currentCut;
  let endFlight;
  let printTicket = 0;
  const carries = new WeakMap();
  function visiblePrint(el) {
    if (!el?.isConnected) return false;
    const box = el.getBoundingClientRect();
    const inScreen = Math.min(box.bottom, innerHeight) - Math.max(box.top, header.offsetHeight);
    return (
      box.width > 34 &&
      box.height > 35 &&
      inScreen > box.height * 0.54 &&
      box.right > 0 &&
      box.left < innerWidth &&
      getComputedStyle(el).visibility === 'visible'
    );
  }
  function candidate(source, entry) {
    if (!source || !entry) return null;
    const photo = (it) => ({ surface: it, poster: false });
    const poster = (it) => ({ surface: it, poster: true });
    if (entry.type === 'film' && source.closest('#films')) {
      const preview = byId('films').querySelector('.film-tableau.shown');
      const title = source.closest('.film-line');
      const fromLine = title?.querySelector('img');
      if (
        preview?.dataset.show === entry.id &&
        visiblePrint(preview) &&
        parseFloat(getComputedStyle(preview).opacity) > 0.83
      ) {
        return entry.stills.length
          ? photo(preview.querySelector('img'))
          : poster(preview.querySelector('img'));
      }
      if (fromLine) return poster(fromLine);
    }
    if (source.closest('.film-memory') && entry.id === 'neijiang') {
      return {
        ...photo(source.closest('.film-memory').querySelector('.second-lane img')),
        again: '.second-lane img'
      };
    }
    if (source.matches('.sleeve') && entry.id === 'iceland')
      return photo(source.querySelector('.slide-film img'));
    if (source.matches('.crosscut') && entry.id === 'hangzhou') return photo(source.querySelector('img'));
    if (source.matches('.all-night') && entry.type === 'sky') {
      const n = Number(source.dataset.exposure);
      const picture = Book.sky[n];
      const shot = byId('astro').querySelector('.star-image img:last-of-type');
      if (picture && shot?.getAttribute('src') === Print.imageURL(picture) && shot.naturalWidth)
        return { ...photo(shot), exposure: n };
      return null;
    }
    if (source.closest('.proofs') && entry.type === 'sky') {
      const n = Number(source.dataset.exposure);
      if (Book.sky[n]) return { ...photo(source.querySelector('img')), exposure: n };
    }
    if (source.closest('.plate') && entry.type === 'print') return photo(source.querySelector('img'));
    if (source.closest('.lead-trip') && entry.type === 'journal' && !source.closest('.unfolded')) {
      const image = byId('travel').querySelector('.table-print.chosen img');
      return image &&
        [Print.imageURL(entry.picture, true), Print.imageURL(entry.picture)].includes(
          image.getAttribute('src')
        )
        ? photo(image)
        : null;
    }
    if (source.closest('.proofs') && !entry.picture.mount) return photo(source.querySelector('img'));
    return null;
  }
  function heroInReader(entry, poster, exposure) {
    if (exposure != null) return reader.querySelector('.sky-frame [data-photo="' + exposure + '"] img');
    const area = poster ? '.poster-sheet' : entry.type === 'film' ? '.film-shot img' : '.lead img';
    return reader.querySelector(area);
  }
  // On touch screens a document snapshot cannot yield before the next
  // press is hit-tested. Carry just the visible photograph over the live
  // page instead; the inert layer never owns a tap, swipe or browser Back.
  function prepareLiveJoin(entry, reference, backward) {
    if (!reference || reference.poster || reference.exposure != null) return null;
    const old = backward ? heroInReader(entry, false) : reference.surface;
    if (!old?.matches('img') || !visiblePrint(old)) return null;
    const preview = old.naturalWidth ? null : old.parentElement.querySelector('canvas');
    if (!old.naturalWidth && !preview?.width) return null;
    const index = !!reference.surface?.closest('.proofs');
    const [a, b] = entry.picture.ar.split('/').map(Number);
    // Track the actual pixels, including cover crops at the edges of
    // contact prints. Both rectangles are in viewport coordinates.
    function visibleBox(el) {
      const box = Print.pictureBox(el);
      const scale = Math.max(box.width / a, box.height / b);
      const dx = Math.max(0, a * scale - box.width);
      const dy = Math.max(0, b * scale - box.height);
      if (dx + dy < 2) return { ...box, crop: 'inset(0% 0% 0% 0%)' };
      if (!index && Math.abs(Math.log(box.width / box.height / (a / b))) > 0.08) return null;
      const pos = getComputedStyle(el).objectPosition.split(' ');
      const at = (s) => s?.endsWith('%') ? parseFloat(s) / 100 : 0.5;
      const width = a * scale, height = b * scale;
      const x = dx * at(pos[0]), y = dy * at(pos[1]);
      const crop = [y / height, (dx - x) / width, (dy - y) / height, x / width];
      return {
        left: box.left - x, top: box.top - y, width, height, angle: box.angle,
        crop: 'inset(' + crop.map(n => (100 * n).toFixed(4) + '%').join(' ') + ')'
      };
    }
    const start = visibleBox(old);
    if (!start) return null;
    const layer = document.createElement('div');
    layer.className = 'page-flight';
    layer.inert = true;
    layer.setAttribute('aria-hidden', 'true');
    const image = (preview || old).cloneNode();
    if (preview) image.getContext('2d')?.drawImage(preview, 0, 0);
    image.removeAttribute('id');
    image.className = 'flying-print';
    image.alt = '';
    image.loading = 'eager';
    image.decoding = 'sync';
    layer.append(image);
    let target, visibility, trip, events;
    let ended = false;
    function finish() {
      if (ended) return;
      ended = true;
      events?.abort();
      trip?.cancel();
      if (!backward && target?.isConnected && target.closest('#reader') && !target.complete)
        retainPrint(target, image);
      layer.remove();
      if (visibility !== undefined && target?.style.visibility === 'hidden')
        target.style.visibility = visibility;
      if (endFlight === finish) endFlight = null;
    }
    function complete() {
      target = backward
        ? reference.again
          ? reader.querySelector(reference.again)
          : reference.surface
        : heroInReader(entry, false);
      if (!target?.matches('img') || !visiblePrint(target)) return finish();
      const end = visibleBox(target);
      if (!end) return finish();
      const x = start.left + start.width / 2 - end.left - end.width / 2;
      const y = start.top + start.height / 2 - end.top - end.height / 2;
      Object.assign(image.style, {
        left: end.left + 'px',
        top: end.top + 'px',
        width: end.width + 'px',
        height: end.height + 'px',
        objectPosition: getComputedStyle(target).objectPosition
      });
      visibility = target.style.visibility;
      target.loading = 'eager';
      target.style.visibility = 'hidden';
      document.body.append(layer);
      trip = image.animate(
        [
          {
            transform: `translate3d(${x}px,${y}px,0) rotate(${start.angle}rad) scale(${start.width / end.width})`,
            clipPath: start.crop
          },
          { transform: `translate3d(0,0,0) rotate(${end.angle}rad) scale(1)`, clipPath: end.crop }
        ],
        { duration: index ? 442 : 360, easing: 'cubic-bezier(.23,.65,.18,1)', fill: 'both' }
      );
      endFlight = finish;
      events = new AbortController();
      // A history traversal emits hashchange after popstate. A real
      // change of destination is already handled by render().
      const landingY = scrollY;
      addEventListener(
        'scroll',
        () => {
          if (Math.abs(scrollY - landingY) > 1.5) finish();
        },
        { signal: events.signal, passive: true }
      );
      for (const type of [
        'pointerdown',
        'wheel',
        'keydown',
        'resize',
        'popstate',
        'beforetranslation',
        'paperchange',
        'pagehide'
      ])
        addEventListener(type, finish, { signal: events.signal, capture: true, passive: true });
      prefers.addEventListener('change', finish, { signal: events.signal });
      document.addEventListener('visibilitychange', finish, { signal: events.signal });
      // A cached thumbnail can stay in the final position until the full
      // photograph is decoded, without preventing any new interaction.
      Promise.allSettled([trip.finished, target.decode()]).then(() => {
        if (ended) return;
        if (!target.naturalWidth && old.naturalWidth && old.src !== target.src)
          target.src = old.currentSrc || old.src;
        target.style.visibility = visibility;
        layer.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 100, fill: 'forwards', easing: 'ease-out'
        }).finished.then(finish, finish);
      });
    }
    return { complete, finish };
  }
  function prepareJoin(entry, reference, backward) {
    if (!entry || (!reference?.surface?.isConnected && !(backward && reference?.again))) return null;
    const { surface, poster, exposure } = reference;
    const nightJoin = exposure != null;
    const art = nightJoin ? Book.sky[exposure] : entry.picture;
    const tolerance = nightJoin ? 0.52 : 0.39;
    const old = backward ? heroInReader(entry, poster, exposure) : surface;
    if (!visiblePrint(old)) return null;
    // A tall photograph cropped into a wide proof needs a different
    // transition. Let the regular dissolve handle that change of lens.
    if (!poster) {
      const parts = art.ar.split('/').map(Number);
      const ratio = parts[0] / parts[1],
        box = old.getBoundingClientRect();
      if (Math.abs(Math.log(box.width / box.height / ratio)) > tolerance) return null;
    }
    const html = document.documentElement;
    const id = String(++printTicket);
    function stock() {
      const region =
        document.body.dataset.mode === 'entry'
          ? reader.querySelector('.programme,.jacket,.photograph,.sky-plates')
          : null;
      const paint = getComputedStyle(region || html);
      return paint.backgroundColor;
    }
    html.dataset.join = id;
    html.toggleAttribute('data-night-join', nightJoin);
    const wall = entry.type === 'print' && surface?.closest('.plate');
    const opening = wall ? old.getBoundingClientRect() : null;
    if (wall) html.dataset.wall = backward ? 'out' : 'in';
    else delete html.dataset.wall;
    const projection = ['--room-first', '--room-last', '--mat-first', '--mat-last'];
    // Keep the aperture of the gallery wall and the larger paper window
    // precisely registered to the moving photograph, in both directions.
    function approach(end) {
      const far = backward ? end : opening,
        near = backward ? opening : end;
      const ratio = near.width / far.width;
      const pose = (x, y, k) => `translate(${x}px, ${y}px) scale(${k})`;
      const toward = pose(near.left - ratio * far.left, near.top - ratio * far.top, ratio);
      const rest = pose(0, 0, 1);
      const projectFrame = (r) => pose(r.left, r.top, r.width / near.width);
      const values = [
        backward ? toward : rest,
        backward ? rest : toward,
        projectFrame(opening),
        projectFrame(end)
      ];
      projection.forEach((name, i) => html.style.setProperty(name, values[i]));
    }
    // Each still has a single full-size print in the reader. When changing
    // aspect ratio, animate that print into the exact crop in the index.
    // Posters keep their own surface, including the curvature of the paper.
    const single = !poster && surface?.tagName === 'IMG';
    const aim = (el) => html.style.setProperty('--crop', getComputedStyle(el).objectPosition);
    if (single) {
      html.dataset.carrier = backward ? 'out' : 'in';
      html.toggleAttribute('data-summer', Boolean(surface.closest('.crosscut')));
      if (!backward) aim(surface);
    } else {
      delete html.dataset.carrier;
      delete html.dataset.summer;
    }
    html.style.setProperty('--outgoing', stock());
    const marked = [];
    function mark(el) {
      el.dataset.transfer = id;
      marked.push(el);
    }
    mark(old);
    function finish() {
      for (const el of marked) if (el.dataset.transfer === id) delete el.dataset.transfer;
      if (html.dataset.join === id) {
        delete html.dataset.join;
        delete html.dataset.nightJoin;
        delete html.dataset.wall;
        projection.forEach((name) => html.style.removeProperty(name));
        delete html.dataset.carrier;
        delete html.dataset.summer;
        html.style.removeProperty('--crop');
        html.style.removeProperty('--outgoing');
        html.style.removeProperty('--incoming');
      }
    }
    async function complete() {
      if (html.dataset.join !== id) return;
      html.style.setProperty('--incoming', stock());
      const el = backward
        ? reference.again
          ? reader.querySelector(reference.again)
          : surface
        : heroInReader(entry, poster, exposure);
      if (!visiblePrint(el)) {
        finish();
        return;
      }
      const box = el.getBoundingClientRect();
      if (!poster) {
        const parts = art.ar.split('/').map(Number);
        if (Math.abs(Math.log(box.width / box.height / (parts[0] / parts[1]))) > tolerance) {
          finish();
          return;
        }
      }
      const image = el.tagName === 'IMG' ? el : el.querySelector('img');
      if (!image) {
        finish();
        return;
      }
      image.loading = 'eager';
      if (!image.complete || !image.naturalWidth) {
        await Promise.race([
          image.decode().catch(() => {}),
          new Promise((resolve) => {
            setTimeout(resolve, 130);
          })
        ]);
      }
      if (!image.naturalWidth || !el.isConnected || old.dataset.transfer !== id) {
        finish();
        return;
      }
      if (wall) approach(el.getBoundingClientRect());
      if (single && backward) aim(el);
      mark(el);
    }
    return { complete, finish };
  }

  function sectionFor(entry) {
    if (entry?.type === 'journal') return 'travel';
    if (entry?.type === 'film') return 'films';
    if (entry?.type === 'print') return 'photographs';
    if (entry?.type === 'sky') return 'astro';
    return 'top';
  }
  async function render(k, options = {}) {
    pageTurn?.abort();
    endFlight?.();
    // The address may also have been typed/pasted into an existing tab.
    // Give that browser-created entry the same return semantics.
    if (!history.state?.pageId || history.state.tag !== 'yu') {
      const data = newPage();
      data.origin = null;
      history.replaceState(data, '');
    }
    const token = ++switching;
    window.Tekapo?.letter?.stop();
    const oldMode = mode,
      entry = byKey[k],
      oldKey = key;
    let matched = false;
    if (unfolding) stage.endTransition();
    const { pop = false, first = false, keyboard = false } = options;
    previousUrl = location.href;
    if (Light.active) Light.close();
    const state = history.state;
    const article = entry?.type === 'journal' || entry?.type === 'film';
    const resume =
      article && (pop || first) && !Book.illustration(location.hash.slice(1))
        ? readingCursor(state, k, first)
        : null;
    const local = pop && positions.get(state?.pageId);
    const saved = pop
      ? local && (!local.work || local.work === k)
        ? local
        : resume || state
      : first
        ? resume
        : null;
    readingID = pendingLine = null;
    clearTimeout(lineTimer);
    const fromMenu = header.classList.contains('open') && options.source?.closest('#links');
    const keepMenu = first && k === 'top' && header.classList.contains('open');
    const keepReading = first && options.readingAt === k && ['about', 'research'].includes(k);
    if (!fromMenu) Print.menu(false);
    key = k;
    const next = entry ? 'entry' : k === 'all' ? 'sheet' : 'book';
    if (!readerOnly && !bound && next !== 'entry' && !(releaseCover && first && k === 'top')) {
      if (next === 'book' && rooms && !roomsReady()) {
        const built = await rooms;
        if (token !== switching || !built) return;
      }
      if (roomsReady()) bindChapters();
    }
    const jump = next === 'book' && !first && !pop && distant(k, options.source);
    const fade = !first && !pop && !prefers.matches && (next === 'entry' || oldMode === 'entry' || jump);
    if (jump) {
      const dest = byId(chapterOf(k));
      Chapters.prepare(chapterOf(k));
      for (const image of dest?.querySelectorAll('img[loading="lazy"]') || []) image.loading = 'eager';
    }
    const scene = options.flip ? (options.flip === 1 ? 'forward' : 'backward') : jump ? 'direct' : 'cut';
    const switchPage = () => {
      if (fromMenu) Print.menu(false);
      document.documentElement.dataset.scene = scene;
      const initialCover = first && !readerOnly && k === 'top';
      const reference =
        oldMode === 'sheet' && section !== 'all' && next === 'book' && !pop
          ? byId('about').getBoundingClientRect().top
          : null;
      setMode(next, initialCover);
      if (next === 'entry') {
        paintEntry(entry, matched);
        if (article) readingID = state?.pageId;
      }
      if (next === 'sheet') paintSheet();
      if (next === 'book') {
        const journal = activeEntry?.type === 'journal' ? activeEntry.id : null;
        if (journal && (k === 'travel' || k === 'mapWrap' || saved?.section === 'travel'))
          Chapters.face(journal);
        base();
      }
      if (k === 'research') window.Research.reveal();
      document.title = titleFor(k);
      if (reference !== null)
        scrollBy({ top: byId('about').getBoundingClientRect().top - reference, behavior: 'instant' });
      if (initialCover || keepReading) {
        // Native page opening has no saved scroll target to resolve.
        // Let the first paint and the observers supply the initial layout.
        onScroll();
        if (keepMenu) Print.menu(true);
        return;
      }
      // A dial position has a corresponding full plate, even when that
      // photograph is near the end of the night album.
      const position =
        entry?.type === 'sky'
          ? Math.max(0, Number(options.source?.dataset.exposure ?? Book.skyPosition(location.hash.slice(1))))
          : 0;
      const shared = entry && Book.illustration(location.hash.slice(1));
      const plate =
        shared && shared.entry === entry
          ? reader.querySelector('.print[data-photo="' + shared.slot + '"]')
          : null;
      const landing =
        plate ||
        (position > 0 ? reader.querySelector('.sky-frame .print[data-photo="' + position + '"]') : null);
      if (saved && typeof saved.y === 'number') {
        if (next === 'book') window.Research?.settle();
        if (next === 'book' && stage && Number.isInteger(saved.frame)) stage.choose(saved.frame, true);
        restoreMark(saved.mark, saved.y);
        if (first && resume && document.fonts.status === 'loading') {
          // A new font can move the browser's own anchor above the
          // reading line. Correct it once, only before any new input.
          const guard = new AbortController();
          const cancel = () => guard.abort();
          for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'beforetranslation', 'resize'])
            addEventListener(type, cancel, { signal: guard.signal, capture: true, passive: true });
          document.fonts.ready.then(() => {
            if (token === switching && !guard.signal.aborted && !Light.active)
              restoreMark(saved.mark, saved.y);
            cancel();
          });
        }
      } else if (next === 'book') {
        const fold = k === 'travel' && !pop && window.Binding?.follow?.(options.source, keyboard);
        if (fold) options.onBench = true;
        else if (first && !sized()) Chapters.prepare(chapterOf(k));
        else scrollToKey(k, !first && !pop && !jump && oldMode === 'book' && !prefers.matches);
      } else if (landing) {
        const shot = landing.querySelector('img');
        shot.loading = 'eager';
        const frame = landing.getBoundingClientRect();
        const row = (plate || landing.closest('figure')).getBoundingClientRect();
        const margin = header.offsetHeight;
        const placed = margin + Math.max(18, (innerHeight - margin - row.height) * 0.5);
        scrollTo({ top: scrollY + frame.top - placed, behavior: 'instant' });
      } else scrollTo({ top: 0, behavior: 'instant' });
      if (
        pop &&
        saved?.source?.isConnected &&
        saved.source !== document.body &&
        !saved.source.closest('[hidden]')
      )
        focus(saved.source);
      else if (!first && next !== 'book')
        focus(landing || (next === 'entry' ? reader : sheet).querySelector('h1'));
      else if (!first && next === 'book' && !options.onBench && (keyboard || oldMode !== 'book')) {
        focusChapter(k);
      }
      sync();
      rememberPosition();
      if (plate) {
        const article = new URL(location.href);
        article.hash = readerOnly ? '' : entry.key;
        Pages.showPicture(entry, plate, article.href);
      }
    };
    // This projection belongs to a deliberate visit from the signed
    // travel letter. Normal scrolling and direct URLs stay independent.
    if (
      !readerOnly &&
      !prefers.matches &&
      !pop &&
      !first &&
      oldMode === 'entry' &&
      k === 'astro' &&
      oldKey === 'journal/newzealand' &&
      options.source?.matches('.to-tekapo')
    ) {
      const picture = options.source.querySelector('img');
      if (
        visiblePrint(picture) &&
        window.Tekapo.letter?.start(picture, () => {
          if (token !== switching) return false;
          switchPage();
          return true;
        })
      )
        return;
    }
    if (!first && next === 'entry' && oldMode === 'book' && !pop && section === 'top') {
      matched = await matchPrint(entry, true, token);
    } else if (!first && next === 'book' && oldMode === 'entry' && pop && saved?.y < 2 && activeEntry) {
      saved.frame = activeEntry.index;
      matched = await matchPrint(activeEntry, false, token);
    } else if (next === 'sheet' && oldMode === 'book' && !first) {
      Chapters.proofs();
      await showGrid(true, token);
    } else if (oldMode === 'sheet' && next === 'book' && k === 'top') {
      await showGrid(false, token);
    }
    if (token !== switching) return;
    const touchInput = Print.pointerType === 'touch' || matchMedia('(pointer: coarse)').matches;
    const fromIndex = next === 'sheet' || oldMode === 'sheet';
    const activeCut =
      !matched &&
      !readerOnly &&
      !first &&
      !prefers.matches &&
      !document.hidden &&
      (fromIndex || touchInput || document.startViewTransition) &&
      !options.flip;
    const backward = pop && oldMode === 'entry';
    // A moving pointer used to cancel the whole document snapshot in
    // mid-flight. Carry the index print over the interactive page instead.
    const livePrint = touchInput || (fromIndex && (entry || activeEntry)?.type !== 'sky');
    const joinPrint = livePrint ? prepareLiveJoin : prepareJoin;
    let join = null;
    if (activeCut && !backward && options.source && entry) {
      const ref = candidate(options.source, entry);
      join = joinPrint(entry, ref, false);
      if (join && options.source.isConnected) carries.set(options.source, { ...ref, key: entry.key });
    } else if (activeCut && backward && saved?.source && activeEntry) {
      const ref = carries.get(saved.source);
      if (ref?.key === activeEntry.key) join = joinPrint(activeEntry, ref, true);
    }
    // Reserve document snapshots for a photograph that actually crosses
    // between pages. An ordinary chapter cut has no shared surface and
    // must leave the persistent navigation available to a second tap.
    if (!matched && !readerOnly && join && !livePrint && document.startViewTransition) {
      let update = false;
      const change = () => {
        if (!update && token === switching) {
          update = true;
          switchPage();
          return join?.complete();
        }
      };
      try {
        document.documentElement.dataset.scene = scene;
        const view = document.startViewTransition(change);
        currentCut = view;
        const clean = () => {
          if (currentCut === view) currentCut = null;
        };
        view.finished.then(clean, clean);
        Print.makeInteractive(view);
        if (join) view.finished.then(join.finish, join.finish);
        await view.updateCallbackDone;
      } catch {
        join?.finish();
        change();
      }
    } else {
      switchPage();
      if (livePrint) join?.complete();
      if ((fade || (livePrint && join) || (backward && next === 'sheet' && !prefers.matches)) && !matched) {
        const surface = next === 'entry' ? reader : next === 'sheet' ? sheet : readingTarget(k) || main;
        surface?.animate([{ opacity: jump ? 0.76 : join ? 0.12 : 0.54 }, { opacity: 1 }], {
          duration: jump ? 216 : join ? 380 : 300,
          easing: 'ease-out'
        });
      }
    }
    if (first && !keepReading && next === 'book' && k !== 'top') settleFragment(k, token, !sized());
    if (oldKey !== k && next === 'entry' && !first) Print.announce(t(entry.title));
  }
  let lastFlip = -Infinity;
  function flip(direction, keyboard = false) {
    if (!activeEntry || mode !== 'entry' || activeEntry.type === 'sky') return;
    lastFlip = performance.now();
    const next = Book.step(activeEntry, direction);
    if (readerOnly) {
      location.href = Print.route(next);
      return;
    }
    const state = { ...history.state, frame: next.index, sequence: true };
    history.replaceState(state, '', home(next.key));
    render(next.key, { keyboard, flip: direction });
  }
  function nameNote(index) {
    if (mode !== 'book' || readerOnly) return;
    const fragment = index >= 0 ? window.Research.address(index) : 'research';
    const url = new URL(location.href);
    url.hash = fragment;
    if (url.protocol !== 'file:') url.searchParams.set('lang', Print.lang());
    try {
      history.replaceState(history.state, '', url);
    } catch {
      return;
    }
    previousUrl = location.href;
    key = 'research';
    document.title = titleFor(key);
  }
  function go(k, source, keyboard = false) {
    if (unfolding) return;
    if (readerOnly) {
      location.href = k.startsWith('journal/') ? Print.route(byKey[k]) : home(k);
      return;
    }
    if (k === key && mode === 'book' && locations.includes(k)) {
      if (k === 'research' && location.hash !== '#research') nameNote(-1);
      if (distant(k, source)) {
        render(k, { keyboard, source });
        return;
      }
      Print.menu(false);
      if (k === 'travel' && window.Binding?.follow?.(source, keyboard)) return;
      scrollToKey(k, !prefers.matches);
      if (keyboard) focusChapter(k);
      return;
    }
    if (mode === 'entry' && source?.hasAttribute('data-jump')) {
      flip(+source.dataset.jump, keyboard);
      return;
    }
    const fromViewer = Light.active && !!source?.closest('dialog');
    const replaceViewer = fromViewer && !!history.state?.viewer;
    if (fromViewer) {
      source = Light.source;
      Light.close();
    }
    lastFocus = source;
    freeze(keyboard);
    lastFocus = null;
    const state = newPage();
    let dest = k;
    if (k === Book.night.key && Number(source?.dataset.exposure) > 0)
      dest = 'sky/' + Book.pad(Number(source.dataset.exposure) + 1);
    if (k === 'all' && mode === 'entry' && activeEntry) {
      state.indexPin = activeEntry.index;
      state.indexExposure = Book.skyPosition(location.hash.slice(1));
      dest =
        'all/' + (state.indexExposure > 0 ? 'sky/' + Book.pad(1 + state.indexExposure) : activeEntry.key);
    }
    if (k === 'all' && mode === 'book') {
      state.origin = 'top';
      if (source?.matches('.frame-link')) {
        const item = byKey[source.dataset.rollKey] || stage.active;
        state.indexPin = item.index;
        dest = 'all/' + item.key;
      }
    }
    if ((mode === 'book' || (mode === 'sheet' && section !== 'all')) && k !== 'all') {
      // A focused link knows its own chapter even when a fast keyboard
      // activation wins the race with the next navigation repaint.
      const parent = source?.closest(
        '#mapWrap, #top, #about, #research, #films, #photographs, #travel, #astro'
      );
      state.origin = parent?.id || section;
    }
    if (mode === 'entry' && byKey[k]?.type === activeEntry?.type) {
      // Keep a shelf as the return address. If a visitor arrived via
      // another work, the last article is the nearer reading position.
      const origin = history.state?.origin;
      if (!byKey[origin]) {
        state.origin = origin || sectionFor(byKey[k]);
        state.sameSeries = true;
      }
    }
    if (replaceViewer) history.replaceState(state, '', home(dest));
    else history.pushState(state, '', home(dest));
    render(k, { keyboard, source });
  }
  function leave() {
    const state = history.state;
    if (readerOnly) {
      location.href = back.href;
      return;
    }
    if (state?.tag === 'yu' && state.origin && !state.sameSeries) {
      history.back();
    } else {
      const k = mode === 'sheet' ? 'top' : state?.origin || sectionFor(activeEntry);
      const data = newPage();
      data.origin = null;
      history.replaceState(data, '', home(k));
      render(k, { keyboard: true });
    }
  }
  function browse(e) {
    const anchor = e.target.closest('a');
    if (!anchor || !isPrimary(e) || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
    if (
      anchor === back ||
      (anchor.classList.contains('from-index') &&
        mode === 'entry' &&
        history.state?.origin === 'all' &&
        !history.state?.sequence &&
        !history.state?.sameSeries)
    ) {
      e.preventDefault();
      leave();
      return;
    }
    if (anchor.classList.contains('skip')) {
      // An ordinary #reader jump would replace the address of the
      // current work. Keep its URL and move keyboard focus directly.
      e.preventDefault();
      Print.menu(false);
      if (mode === 'book' || (mode === 'sheet' && section !== 'all')) {
        sync();
        const atMap =
          section === 'travel' && byId('mapWrap').getBoundingClientRect().top <= header.offsetHeight + 5;
        const destination = atMap ? 'mapWrap' : section;
        scrollToKey(destination, false);
        focusChapter(destination);
      } else {
        scrollTo({ top: 0, behavior: 'instant' });
        focus((mode === 'entry' ? reader : sheet).querySelector('h1'));
      }
      return;
    }
    if (readerOnly && Light.active && anchor.closest('dialog') && history.state?.viewer) {
      e.preventDefault();
      Light.close();
      location.replace(anchor.href);
      return;
    }
    if (readerOnly || anchor.classList.contains('to-start')) return;
    const hash = anchor.getAttribute('href') || '';
    const target = anchor.dataset.frameKey || (hash.startsWith('#') ? hash.slice(1) : '');
    const k = Print.directory(target) ? 'all' : target;
    if (k === 'all' || locations.includes(k) || byKey[k]) {
      e.preventDefault();
      // Firefox reports detail=1 for an Enter-generated link click.
      // The selected chapter owns the next Tab even when the menu closes.
      go(k, anchor, !e.detail || anchor.matches(':focus-visible') || !!anchor.closest('#links'));
    }
  }
  document.addEventListener('click', browse);
  function resumeText() {
    const bar = header.getBoundingClientRect().bottom;
    const content = mode === 'entry' ? reader : main;
    const seen = Array.from(
      content.querySelectorAll(
        'h1,h2,p[data-place],.paper-section figure,.sky-frame,.letter-end,.story-return,.screening-note,.synopsis,.film-shot,.scene,.inscription,.first-work'
      )
    ).filter((el) => {
      const b = el.getBoundingClientRect();
      return b.width && b.bottom >= bar + 6 && b.top < innerHeight;
    });
    const spot =
      seen.find((el) => el.getBoundingClientRect().top <= bar + innerHeight * 0.24) || seen[0] || content;
    focus(spot);
  }
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || Light.active || e.metaKey || e.ctrlKey || e.altKey || unfolding) return;
    if (
      mode === 'entry' &&
      !header.classList.contains('open') &&
      header.contains(e.target) &&
      ['PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)
    ) {
      // Leave repeated language switches to the header. A reading key
      // hands the keyboard back to the current paragraph.
      resumeText();
    }
    if (e.key === 'Escape' && (mode === 'entry' || (mode === 'sheet' && section === 'all'))) {
      e.preventDefault();
      leave();
      return;
    }
    if (mode === 'entry' && activeEntry?.type !== 'sky' && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      if (e.target.closest('input,textarea,select,summary') || e.shiftKey) return;
      e.preventDefault();
      // Give each work a readable interval when an arrow is held down.
      if (!e.repeat || performance.now() - lastFlip >= 245) flip(e.key === 'ArrowRight' ? 1 : -1, true);
      return;
    }
    if (
      mode === 'book' &&
      section === 'top' &&
      scrollY < innerHeight * 0.55 &&
      ['ArrowLeft', 'ArrowRight'].includes(e.key)
    ) {
      if (e.target.closest('.roll-controls,.map-body,.observing,input,textarea,select,summary')) return;
      e.preventDefault();
      stage.turn(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  addEventListener('popstate', () => {
    if (Light.handleHistory() || window.Wall?.handleHistory?.()) {
      previousUrl = location.href;
      return;
    }
    render(readKey(), { pop: true });
  });
  addEventListener('hashchange', () => {
    if (location.href !== previousUrl) render(readKey(), { pop: true });
  });
  addEventListener('beforetranslation', () => {
    memo = { mark: marker(), y: scrollY };
  });
  addEventListener('translation', () => {
    previousUrl = location.href;
    if (!readerOnly) {
      if (bound || releaseCover) bindChapters();
      stage.refresh();
    }
    if (mode === 'entry') paintEntry(activeEntry);
    if (mode === 'sheet') paintSheet();
    document.title = titleFor(key);
    restoreMark(memo?.mark, memo?.y);
    const pos = memo;
    requestAnimationFrame(() => {
      if (pos) restoreMark(pos.mark, pos.y);
      sync();
    });
    memo = null;
  });
  addEventListener('paperchange', () => {
    previousUrl = location.href;
    sync();
  });
  prefers.addEventListener('change', () => {
    if (prefers.matches) currentCut?.skipTransition();
    sync();
  });

  let readingAt;
  if (!readerOnly) {
    stage = window.Reel;
    addEventListener('chooseframe', (event) => {
      event.preventDefault();
      const trigger = document.querySelector('.frame-link');
      trigger.dataset.rollKey = event.detail.key;
      go('all', trigger);
    });
    if (byKey[readKey()]) window.bindFirstPages?.(true);
    else if (roomsReady()) readingAt = firstChapters();
    else window.bindFirstPages?.();
    rooms?.then((ready) => {
      if (ready && mode === 'sheet' && !bound) {
        bindChapters();
        onScroll();
      }
    });
    const noted = window.Research.follow(nameNote);
    if (noted !== undefined && ['', '#top', '#about', '#research'].includes(location.hash)) {
      nameNote(noted);
      readingAt = 'research';
    }
  }
  if (history.state?.viewer || history.state?.foreword) {
    const restored = { ...history.state };
    delete restored.viewer;
    delete restored.foreword;
    history.replaceState(restored, '');
  }
  render(readKey(), { first: true, readingAt });
})();
