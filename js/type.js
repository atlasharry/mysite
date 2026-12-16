/* Shared, bilingual typesetting, navigation and artwork helpers. */
(() => {
  'use strict';

  const { labelsByKey, translate } = Book;
  const html = document.documentElement;
  const readerOnly = document.body.dataset.page === 'travel';
  const byId = (id) => document.getElementById(id);
  const lang = () => (html.lang.startsWith('zh') ? 'zh' : 'en');
  const t = (obj) => translate(obj, lang());
  const say = (zh, en) => (lang() === 'zh' ? zh : en);
  // Reading .matches from a scrolling frame can consume a pending
  // Chromium change notification. Observe one query and sample the other.
  const motion = '(prefers-reduced-motion: reduce)';
  const changes = matchMedia(motion);
  const current = matchMedia(motion);
  const prefers = {
    get matches() {
      return current.matches;
    },
    addEventListener: changes.addEventListener.bind(changes),
    removeEventListener: changes.removeEventListener.bind(changes)
  };
  const theme = () => html.dataset.theme;
  const save = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* Storage may be disabled in a private window. */
    }
  };
  const escape = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s]
    );
  const text = (v) => escape(t(v));
  function roleLine(value) {
    const fields = t(value).split(' / ');
    if (fields.length !== 4) return text(value);
    const pair = (at) => escape(fields.slice(at, at + 2).join(' / '));
    return (
      '<span class="role-pairs"><span>' + pair(0) + '</span><span><i> / </i>' + pair(2) + '</span></span>'
    );
  }
  const asset = (src) =>
    window.personalAssets ? window.personalAssets(src) : (readerOnly ? '../' : '') + src;
  const imageURL = (pic, thumb = false) => asset(pic.src + (thumb ? '-thumb' : '') + '.webp');
  const paths = {
    back: 'M21 12H3m8-8-8 8 8 8',
    next: 'M3 12h18m-8-8 8 8-8 8',
    up: 'M12 21V3m-8 8 8-8 8 8',
    down: 'M12 3v18m-8-8 8 8 8-8',
    open: 'M5 19 19 5M5.5 5H19v13.5',
    close: 'M5 5l14 14M19 5 5 19',
    light: 'M12 3a9 9 0 0 0 0 18a9 9 0 0 0 0-18Z',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6 2V5',
    expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    plus: 'M4 12h16m-8-8v16',
    minus: 'M4 12h16',
    fit: 'M3 3h18v18H3zM3 12h3m12 0h3M12 3v3m0 12v3',
    pages: 'M3 4c3-.5 6-.4 9 2 3-2.4 6-2.5 9-2v15c-3-.5-6-.4-9 2-3-2.4-6-2.5-9-2V4Zm9 2v15',
    detail: 'M12 10v7m0-11v.2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    list: 'M3 5h18M3 12h18M3 19h18',
    check: 'M3 13 9 19 21 5',
    copy: 'M8 8h12v13H8zM4 16V3h12',
    chain: 'M10 7l2-2a5 5 0 0 1 7 7l-2 2M14 17l-2 2a5 5 0 0 1-7-7l2-2M8.5 15.5l7-7',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c-5.6 5-5.6 15 0 20 5.6-5 5.6-15 0-20Z',
    recenter: 'M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM12 2v5m0 10v5M2 12h5m10 0h5M12 11v2M11 12h2',
    play: 'M6 4v16l14-8z',
    pause: 'M8 4v16M16 4v16',
    iris: 'M17 13h-7L5 6m5 7 4 7.8M17 13l-5-10M3 12h6m8 1 3-6M16 10h4m1 2a9 9 0 1 1-18 0 9 9 0 1 1 18 0'
  };
  function icon(name) {
    const fill =
      name === 'light' ? '<path stroke="none" fill="currentColor" d="M12 3a9 9 0 0 0 0 18Z"/>' : '';
    return (
      '<svg viewBox="0 0 24 24" class="mark mark-' +
      name +
      '" aria-hidden="true" focusable="false"><path d="' +
      paths[name] +
      '"/>' +
      fill +
      '</svg>'
    );
  }
  const button = (name, label, attrs = '') =>
    '<button type="button" class="icon-key" aria-label="' +
    escape(label) +
    '" title="' +
    escape(label) +
    '" ' +
    attrs +
    '>' +
    icon(name) +
    '</button>';
  function image(pic, options = {}) {
    const {
      thumb = false,
      loading = 'lazy',
      alt = t(pic.alt || pic.cap || pic.title),
      className = '',
      priority = 'auto'
    } = options;
    const [w, h] = pic.ar.split('/').map(Number);
    // A direct link to the observatory starts below both the wall
    // and desk. Preserve their space without downloading all of those
    // photographs until the reader actually turns back toward them.
    const waiting =
      options.chapter &&
      html.dataset.arrival === 'lake' &&
      !window.personalAssets &&
      location.protocol !== 'file:' &&
      window.IntersectionObserver &&
      !byId(options.chapter)?.classList.contains('has-texture');
    return (
      (waiting ? '<img data-print-src="' : '<img src="') +
      imageURL(pic, thumb) +
      '" width="' +
      w +
      '" height="' +
      h +
      '" alt="' +
      escape(alt) +
      '" loading="' +
      loading +
      '" fetchpriority="' +
      priority +
      '" decoding="async" draggable="false"' +
      (className ? ' class="' + className + '"' : '') +
      '>'
    );
  }

  // Reset the language or direction of a page without reloading
  // unchanged photographs. Match original sources one to one so a
  // repeated print (such as a cover and its stamp) cannot steal a slot.
  function setPage(root, markup) {
    const mounted = root.querySelectorAll('img[src]');
    const arriving = (root.id === 'reader' || root.id === 'all') && window.arrivingPrints;
    if (!mounted.length && !arriving?.size) {
      root.innerHTML = markup;
      return;
    }
    const previous = new Map();
    for (const image of mounted) {
      if (image.complete && !image.naturalWidth) continue;
      const url = image.dataset.originalPrint || image.getAttribute('src');
      if (!previous.has(url)) previous.set(url, []);
      previous.get(url).push(image);
    }
    if (arriving?.size) {
      for (const [path, image] of arriving) {
        const key = path + '.webp';
        if (!previous.has(key) && !(image.complete && !image.naturalWidth)) previous.set(key, [image]);
      }
      arriving.clear();
    }
    const draft = document.createElement('template');
    draft.innerHTML = markup;
    const kept = [];
    for (const next of draft.content.querySelectorAll('img[src]')) {
      const original = previous.get(next.getAttribute('src'))?.shift();
      if (!original) continue;
      const place = document.createComment('');
      next.replaceWith(place);
      kept.push({ place, original, next });
    }
    // Adopt the template first, so a loaded image never changes owner
    // document and never briefly loses its decoded pixels.
    const page = document.createDocumentFragment();
    page.append(draft.content);
    for (const { place, original, next } of kept) {
      for (const attr of [...original.attributes]) {
        if (attr.name !== 'data-original-print' && !next.hasAttribute(attr.name))
          original.removeAttribute(attr.name);
      }
      for (const { name, value } of next.attributes) {
        if (name !== 'src' && original.getAttribute(name) !== value) original.setAttribute(name, value);
      }
      place.replaceWith(original);
    }
    root.replaceChildren(page);
  }
  // getBoundingClientRect includes the corners of a rotated mat. Undo just
  // that expansion so both the projection and the viewer meet the ink at
  // the actual edge, even when a vertical print sits on its side.
  function pictureBox(image) {
    const card = image.closest('.poster-sheet');
    const mount = image.closest('[data-bearing]');
    const b = (card || image).getBoundingClientRect();
    const midX = b.left + b.width / 2,
      midY = b.top + b.height / 2;
    let width = b.width,
      height = b.height,
      angle = 0;
    if (card) {
      angle =
        ((parseFloat(getComputedStyle(card).getPropertyValue('--paper-angle')) || 2.25) * Math.PI) / 180;
    } else if (mount) {
      const transform = getComputedStyle(mount).transform;
      if (transform !== 'none') {
        const m = new DOMMatrix(transform);
        angle = Math.atan2(m.b, m.a);
        const s = Math.abs(Math.sin(angle)),
          c = Math.abs(Math.cos(angle));
        const d = c * c - s * s;
        if (d > 0.5) {
          width = (c * b.width - s * b.height) / d;
          height = (c * b.height - s * b.width) / d;
        }
      }
    }
    if (getComputedStyle(image).objectFit === 'contain' && image.naturalHeight) {
      const ratio = image.naturalWidth / image.naturalHeight;
      width = Math.min(width, ratio * height);
      height = width / ratio;
    }
    return { left: midX - width / 2, top: midY - height / 2, width, height, angle };
  }

  function home(hash = 'top') {
    return (
      (readerOnly
        ? (window.personalAssets ? '?' : '../index.html?') + 'lang=' + lang() + '&theme=' + theme()
        : '') +
      '#' +
      hash
    );
  }
  // A visit from a shared link, a new tab and a normal click must all
  // show the same collection, with the same print at its leading edge.
  function directory(fragment = location.hash.slice(1)) {
    let name;
    try {
      name = decodeURIComponent(fragment);
    } catch {
      return null;
    }
    if (name === 'all') return { group: Book.groups[0], entry: null };
    if (!name.startsWith('all/')) return null;
    const id = name.slice(4);
    const exposure = Book.skyPosition(id);
    const entry = exposure >= 0 ? Book.night : Object.hasOwn(Book.byKey, id) ? Book.byKey[id] : null;
    const group = entry ? Book.groupOf(entry) : Book.groups.find((it) => it.id === id);
    return group ? { group, entry, exposure } : null;
  }
  function route(entry) {
    if (entry.type === 'journal' && !window.personalAssets) {
      const dir = readerOnly ? 'index.html' : 'travel/index.html';
      return dir + '?loc=' + entry.id + '&lang=' + lang() + '&theme=' + theme();
    }
    return home(entry.key);
  }
  const attrs = (entry) => 'href="' + escape(route(entry)) + '" data-frame-key="' + escape(entry.key) + '"';
  function kind(entry) {
    if (entry.type === 'print') return say('摄影', 'Photograph');
    if (entry.type === 'sky') return say('天文摄影', 'Astrophotography');
    return t(entry.context);
  }
  function info(entry) {
    return [kind(entry), entry.year].filter(Boolean).join(say('，', ', '));
  }
  function caption(link, entry) {
    const kind = entry.type === 'sky' ? say('天文摄影', 'Night sky') : t(entry.kind);
    const context = entry.type === 'journal' ? t(entry.context) : entry.year;
    const note = [kind, context].filter(Boolean).join(' · ');
    link.href = route(entry);
    link.dataset.frameKey = link.dataset.rollKey = entry.key;
    const action =
      entry.type === 'journal'
        ? say('读手记', 'Read journal')
        : entry.type === 'film'
          ? say('查看影片资料', 'Film details')
          : entry.type === 'sky'
            ? say('浏览天文摄影集', 'Browse night photographs')
            : say('查看摄影作品', 'View photograph');
    link.setAttribute('aria-label', [action, t(entry.title), note].join(say('，', ', ')));
    link.setAttribute('aria-description', t(entry.picture.alt));
    link.title = action;
    link.innerHTML = '<strong>' + text(entry.title) + '</strong>';
    const info = link.closest('.frame-readout');
    // In a narrow measure the date or place can leave the visible caption.
    // Keep both in the spoken link and in the work index.
    const label = info.querySelector('.roll-kind');
    label.textContent = kind;
    if (context) {
      const where = document.createElement('span');
      where.className = 'roll-place';
      where.textContent = ' · ' + context;
      label.append(where);
    }
  }
  // The profile, closing page and film programmes all offer the
  // same public address, including when a reader has no email app.
  function addressButton() {
    const copy = say('复制邮箱', 'Copy email');
    return `<button type="button" class="icon-key copy-address" aria-label="${copy}">
        <span class="confirm-icon">${icon('copy')}</span>
        <span class="copy-result" aria-hidden="true">${copy}</span>
      </button>`;
  }
  function useAddress(place) {
    let disposed = false;
    const copy = place.querySelector('.copy-address');
    const description = copy.querySelector('.copy-result');
    const pictogram = copy.querySelector('.confirm-icon');
    const copyText = description.textContent;
    let feedback = 0;
    function confirm(did) {
      if (disposed) return;
      const result = did ? say('已复制', 'Copied') : say('邮箱已选中', 'Email selected');
      announce(result);
      description.textContent = result;
      copy.classList.add('just-copied');
      pictogram.innerHTML = icon(did ? 'check' : 'copy');
      clearTimeout(feedback);
      feedback = setTimeout(() => {
        copy.classList.remove('just-copied');
        pictogram.innerHTML = icon('copy');
        description.textContent = copyText;
      }, 1970);
    }
    async function printAddress() {
      const line = place.querySelector('[data-mail-text]');
      try {
        await navigator.clipboard.writeText(line.textContent);
        confirm(true);
      } catch {
        if (disposed) return;
        // The address remains selectable in a file or a restricted browser.
        const chosen = window.getSelection();
        if (!chosen) return;
        const range = document.createRange();
        range.selectNodeContents(line);
        chosen.removeAllRanges();
        chosen.addRange(range);
        let copied = false;
        try {
          copied = document.execCommand('copy');
        } catch {
          /* The selection is enough for manual copy. */
        }
        if (copied) chosen.removeAllRanges();
        confirm(copied);
      }
    }
    copy.addEventListener('click', printAddress);
    return () => {
      disposed = true;
      clearTimeout(feedback);
      copy.removeEventListener('click', printAddress);
    };
  }
  const footerLabel = () => say('© 2026 余城宇', '© 2026 Chengyu Yu');
  const external = (url, body, cls = '') =>
    '<a href="' +
    escape(url) +
    '" class="' +
    cls +
    '"' +
    (url.startsWith('https:') ? ' target="_blank" rel="noreferrer noopener"' : '') +
    '>' +
    body +
    '</a>';
  function announce(message) {
    document.querySelector('.announce').textContent = message;
  }
  const themeButton = byId('palette'),
    langButton = byId('lang'),
    menu = byId('menu');
  const header = byId('masthead'),
    nav = byId('links');
  const back = header.querySelector('.return');
  const browserInk = document.querySelector('meta[name="theme-color"]');
  // Follow the paper nearest the browser controls. A dark room should
  // not overwrite the reader's saved choice for the rest of the book.
  function surround() {
    if (!document.body.dataset.mode && html.hasAttribute('data-arrival')) return;
    const dark = theme() === 'dark';
    const page = dark ? '#141413' : '#edf1f0';
    const tones = {
      night: dark ? '#0e0d0c' : '#090d11',
      deep: dark ? '#100f0e' : '#15202c',
      evening: '#18232b'
    };
    const tint = html.classList.contains('viewing') ? '#080d10' : tones[header.dataset.surface] || page;
    html.toggleAttribute('data-low-light', tint !== page);
    if (html.style.getPropertyValue('--edge-paper') !== tint) html.style.setProperty('--edge-paper', tint);
    if (browserInk && browserInk.content !== tint) browserInk.content = tint;
  }
  function toggleMenu(open, focus = false) {
    const allowed = Boolean(open);
    header.classList.toggle('open', allowed);
    menu.setAttribute('aria-expanded', String(allowed));
    menu.setAttribute('aria-label', t(labelsByKey[allowed ? 'closeMenu' : 'menu']));
    if (focus) {
      const first = allowed
        ? [...nav.querySelectorAll('a')].find((link) => link.getClientRects().length)
        : menu;
      first?.focus({ preventScroll: true });
    }
  }
  function applyTheme(value) {
    const dark = value === 'dark';
    html.dataset.theme = value;
    surround();
    const label = t(dark ? labelsByKey.toLight : labelsByKey.toDark);
    themeButton.setAttribute('aria-label', label);
    themeButton.title = label;
  }
  function localise() {
    const expanded = {
      about: say('关于我', 'About me'),
      research: say('研究与经历', 'Research and experience'),
      photographs: say('摄影作品', 'Photography'),
      travel: say('旅行手记', 'Travel journals'),
      astro: say('星空摄影', 'Astrophotography')
    };
    document.querySelectorAll('[data-copy]').forEach((el) => {
      const key = el.dataset.copy,
        words = labelsByKey[key];
      if (!words) return;
      if (expanded[key] && el.closest('#links')) {
        el.innerHTML =
          '<span class="nav-short">' +
          text(words) +
          '</span><span class="nav-full">' +
          escape(expanded[key]) +
          '</span>';
      } else if (key === 'roles')
        el.innerHTML = t(words)
          .split(' / ')
          .map((x) => '<span>' + escape(x) + '</span>')
          .join('');
      else el.textContent = t(words);
    });
    document.querySelectorAll('[data-label]').forEach((el) => {
      el.setAttribute('aria-label', t(labelsByKey[el.dataset.label]));
    });
    langButton.lang = say('en', 'zh-CN');
    langButton.textContent = say('EN', '中');
    langButton.title = t(labelsByKey.otherLanguage);
    langButton.setAttribute('aria-label', langButton.title);
    langButton.setAttribute('aria-description', say('切换为英文', 'Read this page in Chinese'));
    if (readerOnly) {
      document.querySelector('.skip').href = '#reader';
      header.querySelector('.ident').href = home();
      nav.querySelectorAll('a').forEach((a) => (a.href = home(a.hash.slice(1))));
    }
    applyTheme(theme());
    toggleMenu(!document.body.dataset.mode && header.classList.contains('open'));
  }
  function frameWay(entry) {
    const el = header.querySelector('.way');
    el.hidden = !entry;
    if (!entry) {
      el.replaceChildren();
      return;
    }
    const group = Book.groupOf(entry);
    el.setAttribute('aria-label', t(group.title));
    const jump = (by) => {
      const dest = Book.step(entry, by);
      const caption = by < 0 ? say('上一件作品', 'Previous work') : say('下一件作品', 'Next work');
      const title = escape(caption + say('，', ', ') + t(dest.title));
      return (
        '<a ' +
        attrs(dest) +
        ' class="way-jump" data-jump="' +
        by +
        '" title="' +
        title +
        '" aria-label="' +
        title +
        '">' +
        icon(by < 0 ? 'back' : 'next') +
        '</a>'
      );
    };
    const isSky = !!group.plates;
    const number = isSky
      ? say(group.plates.length + ' 张', group.plates.length + ' photos')
      : group.entries.indexOf(entry) + 1 + ' / ' + group.entries.length;
    const name = say('作品目录，', 'Work index, ') + t(group.title) + ' ' + number;
    const plate = isSky ? Book.skyPosition(location.hash.slice(1)) : -1;
    const part = plate > 0 ? 'sky/' + Book.pad(plate + 1) : entry.key;
    const fromIndex = history.state?.origin === 'all' && !readerOnly;
    const label = fromIndex
      ? group.id === 'travel'
        ? say('手记', 'Journal')
        : group.id === 'films'
          ? say('电影', 'Film')
          : isSky
            ? say('星空', 'Sky')
            : say('摄影', 'Photo')
      : say('目录', 'Index');
    el.innerHTML =
      (isSky ? '' : jump(-1)) +
      '<a class="way-current' +
      (fromIndex ? ' from-index' : '') +
      '" href="' +
      home('all/' + part) +
      '" aria-label="' +
      escape(name) +
      '" title="' +
      escape(name) +
      '">' +
      icon('grid') +
      '<span class="way-name">' +
      label +
      '</span><span class="way-number">' +
      number +
      '</span></a>' +
      (isSky ? '' : jump(1));
  }
  function reading(txt, url, wide = false) {
    const open = !!txt;
    header.classList.toggle('reading', open);
    header.classList.toggle('over-art', !!wide);
    back.hidden = !open;
    if (!open) frameWay(null);
    header.querySelector('.ident').hidden = open;
    nav.hidden = false;
    menu.hidden = false;
    const name = header.querySelector('.return-name');
    const verb = say('返回', 'Back to ');
    if (txt?.startsWith(verb)) {
      const prefix = document.createElement('span');
      prefix.className = 'return-verb';
      prefix.textContent = verb;
      name.replaceChildren(prefix, txt.slice(verb.length));
    } else name.textContent = txt || '';
    back.href = url || home();
    back.setAttribute('aria-label', txt || '');
    document.querySelector('.skip').href = open ? '#reader' : '#mainContent';
    toggleMenu(false);
  }
  function updateParameter(key, value) {
    try {
      const url = new URL(location.href);
      if (url.searchParams.has(key) || (key === 'lang' && url.protocol !== 'file:')) {
        url.searchParams.set(key, value);
        history.replaceState(history.state, '', url);
      }
    } catch {
      /* Some local origins do not permit changing the query. */
    }
  }
  // A shared photograph yields as soon as the visitor acts again.
  // Captured elements themselves cannot be hit-tested by the browser,
  // so ordinary chapter and theme changes do not use this snapshot.
  let projection = 0;
  let mouseX,
    mouseY,
    pointerType = '';
  const rememberPointer = (input) => {
    pointerType = input.pointerType;
    if (input.pointerType !== 'mouse') return;
    mouseX = input.clientX;
    mouseY = input.clientY;
  };
  for (const type of ['pointerdown', 'pointermove'])
    window.addEventListener(type, rememberPointer, { capture: true, passive: true });
  function makeInteractive(view) {
    const token = String(++projection);
    const event = new AbortController();
    html.dataset.touchThrough = token;
    const accept = () => view.skipTransition();
    for (const type of ['pointerdown', 'keydown', 'wheel']) {
      window.addEventListener(type, accept, {
        capture: true,
        passive: true,
        once: true,
        signal: event.signal
      });
    }
    // End the snapshot while the mouse travels to its next control,
    // before hit-testing the following press. Do not synthesize clicks
    // or mistake a touch gesture or a few pixels of jitter for a choice.
    let distance = 0,
      fromX = mouseX,
      fromY = mouseY;
    window.addEventListener(
      'pointermove',
      (input) => {
        if (input.pointerType !== 'mouse') return;
        // WebKit may report zero movementX/Y on an absolute mouse move.
        if (fromX !== undefined && fromY !== undefined)
          distance += Math.hypot(input.clientX - fromX, input.clientY - fromY);
        fromX = input.clientX;
        fromY = input.clientY;
        if (distance > 8) view.skipTransition();
      },
      { capture: true, passive: true, signal: event.signal }
    );
    const finish = () => {
      event.abort();
      if (html.dataset.touchThrough === token) delete html.dataset.touchThrough;
    };
    view.ready.catch(finish);
    view.finished.then(finish, finish);
  }
  const isPrimary = (e) =>
    !e.defaultPrevented && e.button === 0 && !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey;
  document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
  menu.addEventListener('click', (e) => toggleMenu(!header.classList.contains('open'), !e.detail));
  header.addEventListener('click', (e) => {
    if (e.target === header && header.classList.contains('open')) toggleMenu(false);
  });
  nav.addEventListener('click', (e) => {
    // Keep the visible menu in the outgoing frame of a long jump.
    if (e.target.closest('a') && (readerOnly || !isPrimary(e))) toggleMenu(false);
  });
  document.addEventListener('pointerdown', (e) => {
    if (!header.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('focusin', (e) => {
    if (!header.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('open')) {
      toggleMenu(false, true);
      e.preventDefault();
    }
  });
  matchMedia('(min-width: 841px)').addEventListener('change', () => toggleMenu(false));
  themeButton.addEventListener('click', () => {
    const value = theme() === 'light' ? 'dark' : 'light';
    const update = () => {
      applyTheme(value);
      save('site-theme', value);
      updateParameter('theme', value);
      document.querySelectorAll('[data-frame-key]').forEach((a) => {
        const it = Book.byKey[a.dataset.frameKey];
        if (it)
          a.href =
            it.type === 'sky' && a.hasAttribute('data-exposure')
              ? home('sky/' + Book.pad(1 + Number(a.dataset.exposure)))
              : route(it);
      });
      dispatchEvent(new CustomEvent('paperchange', { detail: value }));
    };
    // Recolour the live page. A document snapshot would also freeze the
    // language and navigation controls throughout a simple theme change.
    const onCover = document.body.dataset.mode === 'book' && scrollY < (byId('top')?.offsetHeight || 0);
    update();
    if (!onCover && !prefers.matches) {
      const current = nav.querySelector('[aria-current]')?.hash.slice(1);
      const content = byId(document.body.dataset.mode === 'entry' ? 'reader' : current || 'mainContent');
      content?.animate([{ opacity: 0.86 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
    }
  });
  langButton.addEventListener('click', () => {
    const value = lang() === 'zh' ? 'en' : 'zh';
    dispatchEvent(new Event('beforetranslation'));
    html.lang = value === 'zh' ? 'zh-CN' : 'en';
    save('site-lang', value);
    updateParameter('lang', value);
    localise();
    dispatchEvent(new CustomEvent('translation', { detail: value }));
  });
  localise();
  window.Print = {
    html,
    readerOnly,
    byId,
    lang,
    t,
    say,
    prefers,
    get pointerType() {
      return pointerType;
    },
    theme,
    text,
    escape,
    asset,
    imageURL,
    roleLine,
    image,
    setPage,
    pictureBox,
    icon,
    button,
    home,
    directory,
    route,
    attrs,
    kind,
    info,
    caption,
    footerLabel,
    addressButton,
    useAddress,
    surround,
    external,
    announce,
    reading,
    header,
    back,
    frameWay,
    menu: toggleMenu,
    isPrimary,
    makeInteractive,
    labelsByKey,
    localise
  };
})();
