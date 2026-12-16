/* Edit the long page like a sequence. A screening in a teenager's journal,
   the first deployed model, and a night at the observatory are all links
   back to the author's own writing. */
(() => {
  'use strict';
  const { byId: record, features, reel } = Book;
  const { byId, say, t, text, escape, lang, attrs, image, icon } = Print;
  const slot = byId('mainContent');

  let selected = 0,
    atlas,
    release = () => {},
    proofKey = '';

  function filmList() {
    const root = byId('films');
    const atSixteen = record.goldcoast;
    const diary = t(atSixteen.text.body);
    const quote = say(
      diary.at(-1),
      '…' + diary.at(-2).slice(diary.at(-2).lastIndexOf('maybe')) + ' ' + diary.at(-1)
    );
    const rows = features
      .map(
        (f) => `<li><a class="film-line" ${attrs(f)} data-film="${f.id}">
        <span class="tiny-poster">${image(f.poster, { thumb: true, alt: '' })}</span>
        <span class="line-name"><strong>${text(f.title)}</strong><small>${Print.roleLine(f.roles)}</small></span>
        <span class="line-year">${f.year}</span>${icon('next')}
      </a></li>`
      )
      .join('');
    function shot(f, i) {
      const large = i === selected;
      const picture = image(f.picture, { thumb: !large, priority: large ? 'auto' : 'low' });
      let note = '';
      // Two works have only a public poster. Project that complete poster
      // alongside the first sentences of the synopsis.
      if (f.picture.mount) {
        const language = say('en', 'zh-CN');
        const body = t(f.synopsis);
        const excerpt =
          body
            .split(say('。', '. '))
            .slice(0, 2)
            .join(say('。', '. '))
            .replace(/[。.]+$/, '') + say('。', '.');
        note = `<span class="programme-note"><strong lang="${language}">${escape(lang() === 'zh' ? f.title.en : f.title.zh)}</strong>
          <span>${escape(excerpt)}</span></span>`;
      }
      return `<a class="film-tableau${note ? ' mounted' : ''}" ${attrs(f)}
        tabindex="${large ? 0 : -1}" aria-label="${say('影片资料，', 'Film details, ') + text(f.title)}" data-show="${f.id}">
        ${picture}${note}
      </a>`;
    }
    const festivals = features.map((f) => '<span>' + text(f.badges[0]) + '</span>').join('');
    const titles = features.map((f) => '<span>' + text(f.title) + icon('next') + '</span>').join('');
    Print.setPage(
      root,
      `<div class="rail film-folio">
        <header class="chapter-head">
          <hgroup class="collection-title">
            <h2 id="film-title">${say('电影', 'Films')}</h2>
            <p>${say('海报与剧照', 'Posters and stills')}</p>
          </hgroup>
          <a class="first-screening" ${attrs(atSixteen)}>
            <blockquote>${escape(quote)}</blockquote>
            <span>${say('手记《十六岁的放映》', 'Journal · A Screening at Sixteen')} ${icon('next')}</span>
          </a>
        </header>
        <div class="film-stills">
          <div class="screen-window">${features.map(shot).join('')}</div>
          <div class="now-showing">
            <div class="bill-honour">${festivals}</div>
            <a class="link"><span class="bill-title">${titles}</span></a>
          </div>
        </div>
        <ul class="lineup" aria-label="${say('电影作品', 'Filmography')}">${rows}</ul>
      </div>`
    );
    const posters = Array.from(root.querySelectorAll('.film-line')),
      featuresShown = Array.from(root.querySelectorAll('.film-tableau'));
    const now = root.querySelector('.now-showing');
    const windowEl = root.querySelector('.screen-window');
    function select(i, immediate = false) {
      if (!immediate && i === selected) return;
      selected = i;
      const f = features[i];
      root.dataset.preview = f.id;
      for (const [j, photo] of featuresShown.entries()) {
        const active = j === i;
        photo.tabIndex = active ? 0 : -1;
        photo.setAttribute('aria-hidden', String(!active));
        if (active && !immediate) {
          const img = photo.firstElementChild;
          img.loading = 'eager';
          const high = Print.imageURL(f.picture);
          if (img.getAttribute('src') !== high) img.src = high;
        }
        photo.classList.toggle('shown', active);
        posters[j].classList.toggle('selected', active);
      }
      // Size every line against its longest caption. The poster row stays
      // still during a language change or a change of film.
      for (const group of now.querySelectorAll('.bill-title,.bill-honour')) {
        [...group.children].forEach((el, j) => el.setAttribute('aria-hidden', String(i !== j)));
      }
      const link = now.querySelector('.link');
      link.href = Print.route(f);
      link.dataset.frameKey = f.key;
      link.setAttribute('aria-label', say('影片详情，', 'Film details, ') + t(f.title));
    }
    let timer = 0,
      hover = null;
    let lastX, lastY;
    function cancelHover() {
      clearTimeout(timer);
      hover = null;
      timer = 0;
    }
    function remember(e) {
      lastX = e.clientX;
      lastY = e.clientY;
    }
    function look(e) {
      if (e.pointerType !== 'mouse') return;
      // A scroll can move a title under a stationary mouse. Only an
      // intentional change of pointer position should switch the still.
      if (e.isTrusted && lastX === e.clientX && lastY === e.clientY) return;
      remember(e);
      const a = e.target.closest?.('.film-line');
      if (a === hover) return;
      cancelHover();
      const i = posters.indexOf(a);
      if (i < 0 || i === selected) return;
      hover = a;
      const at = scrollY;
      timer = setTimeout(() => {
        if (Math.abs(scrollY - at) < 2 && a.isConnected) select(i);
        cancelHover();
      }, 74);
    }
    document.addEventListener('pointerdown', remember, { passive: true });
    document.addEventListener('pointermove', look, { passive: true });
    for (const [i, a] of posters.entries()) {
      a.addEventListener('pointerleave', cancelHover);
      a.addEventListener('focus', () => {
        if (a.matches(':focus-visible')) {
          cancelHover();
          select(i);
        }
      });
    }
    function shift(step) {
      cancelHover();
      select((selected + step + features.length) % features.length);
    }
    windowEl.addEventListener('keydown', (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      shift(event.key === 'ArrowLeft' ? -1 : 1);
      featuresShown[selected].focus({ preventScroll: true });
    });
    let press = null,
      skip = false;
    windowEl.addEventListener('pointerdown', (e) => {
      skip = false;
      press = e.isPrimary && e.pointerType !== 'mouse' ? [e.clientX, e.clientY] : null;
    });
    windowEl.addEventListener('pointercancel', () => {
      press = null;
    });
    windowEl.addEventListener('pointerup', (e) => {
      if (!press) return;
      const x = e.clientX - press[0],
        y = e.clientY - press[1];
      press = null;
      if (Math.abs(x) > Math.max(44, Math.abs(y) * 1.28)) {
        skip = true;
        shift(x < 0 ? 1 : -1);
        Print.announce(t(features[selected].title));
      }
    });
    windowEl.addEventListener(
      'click',
      (e) => {
        if (skip && e.detail) e.preventDefault();
        skip = false;
      },
      true
    );
    select(selected, true);
    return () => {
      cancelHover();
      document.removeEventListener('pointerdown', remember);
      document.removeEventListener('pointermove', look);
    };
  }

  // An opened negative is the first page of its own collection.
  // These are paragraph and sentence numbers in the author's journals.
  const marginalia = {
    neijiang: [2],
    hangzhou: [4],
    middletown: [5],
    busan: [5],
    chongqing: [1],
    hongkong: [6],
    qatar: [7],
    suzhou: [2, -1],
    xinjiang: [4],
    route66: [0],
    goldcoast: [3, -1],
    southafrica: [1],
    newzealand: [1],
    iceland: [2, -1],
    norway: [0]
  };
  function extract(line, part = 0) {
    const pieces = line.split(/(?<=[。！？])|(?<=[.!?])\s+/);
    return pieces.filter(Boolean).at(part) || line;
  }
  // The large negative keeps the stock markings of the original roll.
  // Its number belongs to the film, separate from the collection units.
  function edge(work) {
    const holes = Array.from(
      { length: 12 },
      (_, i) => `<rect x="${100 * i + 30}" y="18" width="26" height="22" rx="3.4"/>`
    ).join('');
    const types = { print: 'PHOTO', journal: 'NOTES', film: 'FILM', sky: 'SKY' };
    const lines = Array.from(
      { length: 12 },
      (_, i) => `<path d="M${872 + i * 3} 13v${i % 3 === 1 ? '17' : '24'}"/>`
    ).join('');
    return `<svg class="stock-edge" viewBox="0 0 1200 58" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <g fill="var(--paper)">${holes}</g>
      <g class="edge-code" fill="currentColor" text-anchor="middle" font-family="Menlo,monospace" font-weight="600" font-size="15" letter-spacing="1.4">
         <text x="94" y="34">${work.no}</text><text x="294" y="34">H·YU</text>
         <text x="494" y="34">${types[work.type]}</text><text x="694" y="34">${work.year ? escape(String(work.year).slice(0, 4)) : ''}</text>
         <text x="1094" y="34">${work.no}</text>
         <g fill="none" stroke="currentColor" stroke-width="1.83">${lines}</g>
      </g>
    </svg>`;
  }
  function openNegative(work, pic, link, frame) {
    const journal = work.type === 'journal',
      film = work.type === 'film',
      stars = work.type === 'sky';
    let sentence = '',
      action = '',
      credit = '';
    if (journal) {
      const [para, part] = marginalia[work.id];
      const lines = t(work.text.body);
      sentence = extract(lines[para], part);
      if (work.id === 'hongkong') sentence += say('', ' ') + lines[para + 1];
      credit = [
        t(work.context),
        work.year,
        say(work.prints.length + ' 张照片', work.prints.length + '\u00a0photos')
      ].join(' · ');
      action = say('读手记', 'Read journal');
    } else if (film) {
      credit = work.year + ' · ' + t(work.info);
      sentence = extract(t(work.synopsis)) || t(work.roles) + say('　余城宇', ' · Chengyu Yu');
      action = work.stills.length
        ? say('影片资料与剧照', 'Film details and stills')
        : say('影片资料与海报', 'Film details and poster');
    } else {
      credit = stars ? pic.object || say('天文摄影', 'Astrophotography') : t(pic.place) + ' · ' + work.year;
      sentence = t(pic.alt);
      action = stars ? say('翻阅天文摄影集', 'Open photo album') : say('查看作品', 'View photograph');
    }
    const excerpt =
      lang() === 'zh'
        ? sentence
            .split(/(?<=[，。！？])/)
            .filter(Boolean)
            .map((phrase) => '<span>' + escape(phrase) + '</span>')
            .join('')
        : escape(sentence);
    // Keep the film kind on the date line. On narrow sheets its
    // running time and colour are a second line of the same credit.
    let imprint = escape(credit);
    if (film) {
      const fields = imprint.split(' · ');
      if (fields.length > 2) {
        const description = fields.slice(0, 2).join(' · ');
        imprint =
          description +
          '<span class="work-format"><span> · </span>' +
          fields.slice(2).join(' · ') +
          '</span>';
      }
    }
    const title = text(stars ? pic.cap : work.title);
    const compact = journal
      ? action
      : film
        ? say('影片资料', 'Film details')
        : stars
          ? say('进摄影集', 'Open album')
          : say('看原作', 'View print');
    const upright = pic.mount || parseFloat(pic.ar) < Number(pic.ar.split('/')[1]);
    const point = stars ? '50% 50%' : work.gatePosition.join('% ') + '%';
    return `<a ${link} class="first-work${upright ? ' across' : ''}" data-order="${frame}" aria-current="true" aria-label="${escape(action)}${say('，', ', ')}${title}">
        <span class="exposure" style="--gate-position:${point}">${edge(work)}${image(pic, { loading: 'eager', priority: 'high', alt: '' })}${edge(work)}</span>
        <span class="work-note">
          <small>${imprint}</small>
          <span class="first-title">${title}</span>
          <span class="first-passage">${excerpt}</span>
          <span class="link first-action"><span>${action}</span><span>${compact}</span>${icon('next')}</span>
        </span>
      </a>`;
  }

  // Keep the same visible picture through the hand-off. The full
  // image owns its alt text and hit area from the start. Its temporary
  // contact print uses only the pixels already developed for the roll.
  function keepExposure(sheet, waiting = true) {
    const link = sheet.querySelector('.first-work');
    if (!link) return;
    const img = link.querySelector('img');
    const n = Number(link.dataset.order);
    if (
      !img ||
      img.parentElement.classList.contains('developing') ||
      !Number.isInteger(n)
    )
      return;
    const source = window.Reel?.proof(n);
    if (!source?.width || !source.height) {
      if (waiting)
        window.Reel?.pendingProof()?.then(() => {
          if (img.isConnected) keepExposure(sheet, false);
        });
      return;
    }
    const mat = img.parentElement;
    const paper = document.createElement('canvas');
    const [w, h] = reel[n].picture.ar.split('/').map(Number);
    const ratio = Math.min(1, source.width / w, source.height / h, 900 / Math.max(w, h));
    paper.width = Math.max(1, Math.round(w * ratio));
    paper.height = Math.max(1, Math.round(h * ratio));
    const ctx = paper.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(source, 0, 0, paper.width, paper.height);
    paper.setAttribute('aria-hidden', 'true');
    mat.classList.add('developing');
    img.before(paper);
    // 'load' and naturalWidth do not imply that the next compositor
    // frame can paint the photograph. Keep the roll's pixels underneath
    // until the actual image is decoded and has had a chance to paint.
    async function develop() {
      try {
        await img.decode();
      } catch {
        if (!img.complete || !img.naturalWidth) return;
      }
      if (img.parentElement !== mat || !mat.isConnected) return;
      mat.classList.add('printed');
      requestAnimationFrame(() => requestAnimationFrame(() => {
        mat.classList.remove('developing', 'printed');
        paper.remove();
      }));
    }
    if (img.complete && img.naturalWidth) develop();
    else img.addEventListener('load', develop, { once: true });
  }
  function proofs() {
    const sheet = byId('all');
    const { group, entry: pin, exposure = -1 } = Print.directory() || { group: Book.groups[0], entry: null };
    const spotlight = !!pin && !Object.hasOwn(Book.byKey, history.state?.origin || '');
    const key = [lang(), group.id, pin?.key, exposure, spotlight].join('.');
    sheet.classList.toggle('open-index', spotlight);
    if (proofKey === key) return;
    proofKey = key;
    sheet.classList.remove('assembled');
    const works = group.plates || group.entries;
    const first = group.plates ? exposure : works.indexOf(pin);
    const order = works.map((_, i) => i);
    const prints = group.id === 'photographs';
    if (first > 0 && (!prints || spotlight)) order.unshift(order.splice(first, 1)[0]);
    // A roll of five framed works. Keep the portrait negatives vertical,
    // even in the small index. At phone widths two share a common height.
    const wall = prints ? order.filter((i) => !spotlight || i !== first) : [];
    const widths = wall.map((i) => {
      const [w, h] = works[i].picture.ar.split('/').map(Number);
      return w / h;
    });
    function widthFor(i) {
      const at = wall.indexOf(i);
      if (at < 0) return '';
      const ar = widths[at],
        next = widths[at % 2 ? at - 1 : at + 1];
      const part = next ? ar / (ar + next) : 1;
      return ` style="--ratio:${ar.toFixed(6)};--part:${part.toFixed(6)}"`;
    }
    const entries = order
      .map((i) => {
        const sky = !!group.plates;
        const it = sky ? Book.night : works[i];
        const pic = sky ? works[i] : it.picture;
        const mount = pic.mount
          ? ' style="--mount:' + pic.mount + '"'
          : ' style="--gate-position:' + (sky ? '50% 50%' : it.gatePosition.join('% ') + '%') + '"';
        const metadata = sky
          ? pic.object || ''
          : it.type === 'film'
            ? t(it.roles)
            : [
                t(it.context),
                it.year,
                it.type === 'journal' ? say(it.prints.length + ' 张', it.prints.length + '\u00a0photos') : ''
              ]
                .filter(Boolean)
                .join(' · ');
        // Hang the credits from the date. A slash stays with the role before it.
        const line =
          it.type === 'film'
            ? `<small class="film-credit"><span>${escape(it.year)} ·</span> <span>${escape(metadata).replaceAll(' / ', '\u00a0/ ')}</span></small>`
            : metadata
              ? '<small>' + escape(metadata) + '</small>'
              : '';
        const href = sky
          ? `href="${Print.home('sky/' + Book.pad(i + 1))}" data-frame-key="sky/01" data-exposure="${i}"`
          : attrs(it);
        // Only the actual negative of Andromeda lives on the physical roll.
        const frame = sky && i > 0 ? 'sky-' + (i + 1) : it.index;
        if (spotlight && i === first) return openNegative(it, pic, href, frame);
        return `<a ${href} data-order="${frame}"${widthFor(i)}${i === first ? ' aria-current="true"' : ''}>
        <span class="exposure"${mount}>${image(pic, { thumb: true, loading: spotlight ? 'lazy' : 'eager', priority: spotlight ? 'low' : 'auto', className: pic.mount ? 'mounted' : '', alt: '' })}</span>
        <span class="proof-title"><span>${text(sky ? pic.cap : it.title)}</span>${icon('next')}</span>
        ${line}
      </a>`;
      })
      .join('');
    const choices = Book.groups
      .map((item) => {
        const remembered = reel[history.state?.indexPin];
        const ref = item === group && pin ? pin : item.entries.includes(remembered) ? remembered : null;
        const plate = item.plates && ref ? (item === group ? exposure : history.state?.indexExposure) : -1;
        const anchor = plate > 0 ? 'sky/' + Book.pad(1 + plate) : ref?.key || item.id;
        const path = Print.home('all/' + anchor);
        const n = (item.plates || item.entries).length;
        const label =
          lang() === 'zh' && item.id === 'travel'
            ? '<span class="long-tab">旅行</span>手记'
            : text(item.title);
        return `<a href="${escape(path)}"${item === group ? ' aria-current="page"' : ''} data-section="${item.id}" aria-controls="prints"><span>${label}</span><small>${n}</small></a>`;
      })
      .join('');
    Print.setPage(
      sheet,
      `<div class="index-page">
      <header class="sheet-head">
        <div class="sheet-label">
          <h1 id="all-title">${say('作品目录', 'Work index')}</h1>
          <a class="link index-about" href="#about">${say('关于余城宇', 'About Harry')}${icon('down')}</a>
        </div>
        <nav class="index-tabs" aria-label="${say('作品类别', 'Collections')}">${choices}</nav>
      </header>
      <div id="prints" class="proofs" role="group" data-group="${group.id}" aria-label="${text(group.title)}">${entries}</div>
    </div>`
    );
    keepExposure(sheet);
    sheet.setAttribute('aria-labelledby', 'all-title');
    sheet.querySelector('.index-tabs').addEventListener('click', (event) => {
      const button = event.target.closest('[data-section]');
      if (!button || !Print.isPrimary(event)) return;
      event.preventDefault();
      const category = button.dataset.section;
      if (category === group.id) return;
      history.replaceState(
        {
          ...history.state,
          category,
          indexPin: history.state?.indexPin ?? pin?.index,
          indexExposure: history.state?.indexExposure ?? (exposure >= 0 ? exposure : null)
        },
        '',
        button.href
      );
      proofs();
      const tab = sheet.querySelector('[data-section="' + category + '"]');
      tab.focus({ preventScroll: true });
      if (tab.getBoundingClientRect().top < Print.header.offsetHeight)
        scrollTo({ top: 0, behavior: 'instant' });
      Print.announce(sheet.querySelector('#prints').getAttribute('aria-label'));
    });
  }
  // The light falling on the desk, gallery, eyepiece and portrait lives
  // well below the first screen. Keep the geometry and the real links
  // in the document. Bring in those four light passes on approach.
  const lit = new Set();
  const panels = ['travel', 'photographs', 'astro', 'about'];
  function prepare(key) {
    if (!panels.includes(key)) return;
    lit.add(key);
    const room = byId(key);
    room?.classList.add('has-texture');
    for (const photo of room?.querySelectorAll('img[data-print-src]') || []) {
      photo.src = photo.dataset.printSrc;
      photo.removeAttribute('data-print-src');
    }
  }
  function prepareLight() {
    const local = location.protocol === 'file:' || window.personalAssets;
    if (local || !window.IntersectionObserver) {
      panels.forEach(prepare);
      return () => {};
    }
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const item of entries) {
          if (!item.isIntersecting) continue;
          prepare(item.target.id);
          watcher.unobserve(item.target);
        }
      },
      {
        rootMargin:
          document.documentElement.dataset.arrival === 'lake'
            ? '-' + Math.max(115, Print.header.offsetHeight + 4) + 'px 0px 148px'
            : '1520px 0px'
      }
    );
    for (const name of panels) {
      if (lit.has(name)) prepare(name);
      else watcher.observe(byId(name));
    }
    return () => watcher.disconnect();
  }
  function render() {
    if (!slot) return;
    const notes = Array.from(slot.querySelectorAll('[data-paper][open]'), (e) => e.dataset.paper);
    const expanded = Array.from(slot.querySelectorAll('[data-job][open]'), (e) => e.dataset.job);
    const readingAt = window.bindFirstPages?.();
    release();
    atlas?.destroy();
    const films = filmList();
    window.Research.mount(byId('research'));
    atlas = Atlas.mount(byId('travel'));
    window.Wall.render(byId('photographs'));
    Print.setPage(byId('night-sky'), window.Scope.markup());
    const observatory = window.Scope.mount(byId('astro'));
    const show = window.Wall.mount(byId('photographs'));
    const portrait = window.Colophon.mount();
    const fold = window.Binding?.mount(slot);
    const corridor = window.Passage.mount(slot);
    const lights = prepareLight();
    release = () => {
      corridor();
      fold?.();
      lights();
      portrait();
      films();
      show();
      observatory();
    };
    for (const id of notes) slot.querySelector('[data-paper="' + id + '"]').open = true;
    for (const id of expanded) slot.querySelector('[data-job="' + id + '"]').open = true;
    if (notes.length || expanded.length) window.Research.settle();
    if (document.body.dataset.mode !== 'sheet') proofKey = '';
    return readingAt;
  }
  window.Chapters = { render, proofs, prepare, face: (id) => atlas?.select(id) };
})();
