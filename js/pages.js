/* A programme and a journal both open on a full print. Keep bodies of
   writing intact; only the placement of the photographs changes. */
(() => {
  'use strict';
  const { byId, t, say, escape, text, attrs, home, image, icon, prefers, lang, asset } = Print;
  const host = byId('reader');
  const { byKey, byId: entries, features, journals, world, pad } = Book;
  const aspect = (pic) => {
    const [w, h] = pic.ar.split('/');
    return +w / +h;
  };

  // Paper, ink and the location(s) of a pause in the original text.
  const editions = {
    neijiang: ['#e9e3db', '#69311e', [1]],
    suzhou: ['#e0e9e4', '#265642', [3]],
    xinjiang: ['#d8e6e8', '#145566', [1, 5]],
    hangzhou: ['#eaddda', '#6b3647', []],
    chongqing: ['#dbe1e2', '#143f50', [3, 4]],
    southafrica: ['#e5e7d7', '#3c5229', [3]],
    qatar: ['#e7ded4', '#6b4021', [4]],
    route66: ['#f0ded2', '#7a3619', [1]],
    newzealand: ['#dfe5ef', '#294067', [3]],
    goldcoast: ['#daeaee', '#00596a', [2, 9]],
    hongkong: ['#e6e0dc', '#703e36', [7]],
    middletown: ['#e9e5d6', '#5d461d', [3]],
    norway: ['#e4e9e9', '#334d5c', [1]],
    busan: ['#dce9ed', '#1b4b72', [1]],
    iceland: ['#e5e8e2', '#70452e', [1]],
    birthday: ['#ede6de', '#773623', []],
    doubleblind: ['#131c27', '#e6b880', []],
    guiqi: ['#dee5d8', '#3c512e', []],
    suisui: ['#202e47', '#ede2c5', []]
  };
  const faces = {
    neijiang: 'birthday',
    chongqing: 'neijiang',
    suzhou: 'print/03',
    route66: 'print/04',
    middletown: 'sky/01',
    newzealand: '#astro',
    goldcoast: 'birthday',
    xinjiang: 'print/02',
    hangzhou: '#research',
    hongkong: '#films',
    iceland: '#about'
  };
  const filmPalette = ['doubleblind', 'suisui'];
  const english = (t) => '<span lang="en">' + escape(t) + '</span>';
  let cleanup = () => {};

  function picture(pic, index, extra = '') {
    const isLead = extra.includes('lead');
    const street = pic.src.endsWith('/hongkong-05');
    const alt = t(pic.alt || pic.cap || pic.title);
    return `<button type="button" class="print ${extra}${street ? ' site-engraving' : ''}" data-photo="${index}" aria-label="${say('放大', 'Enlarge ')}${escape(alt)}" aria-haspopup="dialog">
        ${image(pic, { loading: isLead ? 'eager' : 'lazy', priority: isLead ? 'high' : 'auto' })}
        ${street ? '<canvas class="profiles" hidden aria-hidden="true"></canvas>' : ''}
        <span class="corner">${icon('expand')}</span>
      </button>`;
  }

  function footLink(next, mode) {
    const thumb = next.letter || next.picture;
    return `<a ${attrs(next)} class="afterword">
      <span class="after-picture${thumb.mount ? ' full-poster' : thumb.story ? ' next-stamp' : ''}">${image(thumb, { thumb: true, alt: '' })}</span>
      <span class="after-text"><span>${escape(mode)}</span><strong>${text(next.title)}</strong></span>${icon('next')}
    </a>`;
  }
  // At the end of a shelf the invitation continues the exhibition.
  // The reader's arrows still stay in that shelf, including at its ends.
  function nextRoom(id) {
    const note = entries.newzealand;
    const card = {
      photographs: [
        world[2].picture,
        say('下一章 · 摄影展', 'Next chapter · Photography'),
        say('我看见的世界', 'The World I See')
      ],
      travel: [
        note.letter,
        say('下一章 · 15 篇', 'Next chapter · 15 stories'),
        say('旅行手记', 'Travel journals')
      ],
      astro: [
        Book.sky[0],
        say('下一章 · 天文摄影', 'Next chapter · Astrophotography'),
        say('星空', 'Night sky')
      ],
      about: [
        { src: Book.site.about.portrait, ar: Book.site.about.portraitAr },
        say('关于作者', 'About the artist'),
        say('余城宇', 'Chengyu (Harry) Yu')
      ]
    }[id];
    const [print, caption, title] = card;
    const type = print.story ? ' next-stamp' : id === 'about' ? ' face' : '';
    return `<a class="afterword" href="${home(id)}" data-chapter="${id}">
      <span class="after-picture${type}">${image(print, { thumb: true, alt: '' })}</span>
      <span class="after-text"><span>${escape(caption)}</span><strong>${escape(title)}</strong></span>${icon('next')}
    </a>`;
  }
  function relation(entry) {
    const target = faces[entry.id] || '#about';
    if (target === '#astro') {
      return `<a class="to-tekapo" href="${home('astro')}">
        <span class="lake-negative" data-bearing>${image(entry.picture, { alt: '' })}</span>
        <span class="link">${say('去蒂卡波湖观星', 'Stargaze at Lake Tekapo')}${icon('next')}</span>
      </a>`;
    }
    if (target === '#about') {
      return `<a class="signature-link" href="${home('about')}">
        <svg aria-hidden="true" class="imprint" viewBox="-4 -5 416 148"><use href="#pen"/></svg>
        <span class="link">${say('关于余城宇', 'About Harry Yu')}${icon('next')}</span>
      </a>`;
    }
    let label, attribute;
    if (target[0] === '#') {
      const name = {
        '#research': say('研究与经历', 'Research and experience'),
        '#films': say('全部电影', 'Filmography'),
        '#all': say('作品目录', 'Work index')
      }[target];
      attribute = 'href="' + home(target.slice(1)) + '"';
      label = name;
    } else {
      const related = entries[target] || byKey[target];
      const kind = t(related.kind);
      label = related.type === 'sky' ? kind : kind + say('　', ' · ') + t(related.title);
      attribute = attrs(related);
    }
    return '<a ' + attribute + ' class="link related">' + escape(label) + icon('next') + '</a>';
  }
  function readerFoot(entry) {
    const isFilm = entry.type === 'film',
      name = isFilm ? say('全部电影', 'All films') : say('旅行地图', 'Travel map');
    const homeKey = isFilm ? 'films' : 'travel';
    const sequence = isFilm ? features : journals;
    const n = sequence.length,
      idx = sequence.indexOf(entry),
      next = sequence[(idx + 1) % n];
    return `<footer class="story-end rail">
      <div class="story-return"><a class="link" href="${home(homeKey)}">${icon('back')}${name}</a>
        <a href="#reading-start" class="link to-start">${say('回到开头', 'Back to top')}${icon('up')}</a></div>
      ${
        idx === n - 1
          ? nextRoom(isFilm ? 'photographs' : 'astro')
          : footLink(
              next,
              isFilm
                ? say('下一部电影', 'Next film')
                : say('下一篇手记', 'Next journal') + say('，', ', ') + t(next.context)
            )
      }
    </footer>`;
  }

  // The mount, hinge and proof are all paper treatments around the same
  // button. The viewer always opens the complete published photograph.
  function gallerySpread(entry, ids, serial) {
    const pics = ids.map((i) => entry.prints[i]);
    const order = entry.photoOrder;
    const shape = ['', 'solo', 'pair', 'trio'][pics.length];
    const upright = pics.some((p) => aspect(p) < 0.88) ? ' mixed' : '';
    return `<div class="spread ${shape}${upright}" data-place="spread-${serial}">
      ${pics
        .map((p, i) => {
          const ratio = aspect(p);
          const note = typeof p.cap === 'string';
          return `<figure class="${ratio < 0.88 ? 'upright' : 'landscape'}${note ? ' annotated' : ''}" data-bearing style="--ratio:${ratio.toFixed(5)}">
          ${picture(p, ids[i])}
          <figcaption data-exposure="${entry.no}·${pad(order.indexOf(ids[i]) + 1)}"${note ? ' lang="en"' : ''}>${text(p.cap)}</figcaption>
        </figure>`;
        })
        .join('')}
    </div>`;
  }

  function manuscript(entry, closing) {
    const paragraphs = t(entry.text.body);
    const pauses = editions[entry.id][2];
    let after = 0,
      count = 0;
    const sheets = [];
    for (const { end, style, ids } of entry.scenes) {
      const tone = style.split(' ').find((key) => ['night', 'sun', 'sea'].includes(key)) || 'day';
      if (sheets.at(-1)?.tone !== tone) sheets.push({ tone, lines: [] });
      let block = '';
      for (; after < end; after++) {
        const pause = pauses.includes(after);
        block += `<p data-place="paragraph-${after}"${pause ? ' class="pause"' : ''}>${escape(paragraphs[after])}</p>`;
      }
      const text = block ? '<div class="prose">' + block + '</div>' : '';
      const pictures = ids.length ? gallerySpread(entry, ids, count++) : '';
      sheets.at(-1).lines.push(`<div class="passage ${style}">${text}${pictures}</div>`);
    }
    return sheets
      .map(
        (side, i) =>
          `<div class="paper-section" data-time="${side.tone}">${side.lines.join('')}${i === sheets.length - 1 ? closing : ''}</div>`
      )
      .join('');
  }

  // One opening gatefold per journal. The scene is still normal flowing
  // HTML: these leaves carry the actual buttons, captions and prints.
  // Unfold as the reader reaches them. Leave them open while looking back.
  function bindSpread(spread) {
    if (!spread || !window.IntersectionObserver) return;
    const leaves = Array.from(spread.querySelectorAll('figure'));
    const controller = new AbortController(),
      signal = controller.signal;
    const observe = (target, event, callback, opts = {}) =>
      target.addEventListener(event, callback, { ...opts, signal });
    const visual = (parent, className) => {
      const element = document.createElement('i');
      element.className = className;
      element.setAttribute('aria-hidden', 'true');
      parent.append(element);
      return element;
    };
    const panels = leaves.map((leaf) => ({
      leaf,
      cast: visual(spread, 'cast'),
      shade: visual(leaf, 'leaf-light')
    }));
    const clamp = (x) => Math.min(1, Math.max(0, x));
    let geometry = true,
      vertical = false,
      near = false,
      ready = false,
      flat = true;
    let last = 0,
      request = 0,
      amount = 0,
      velocity = 0,
      goal = 0,
      seam = 0,
      extent = 1,
      settle = 0;

    function layout() {
      vertical = getComputedStyle(spread).flexDirection === 'column';
      const positions = leaves.map((f) => {
        const style = getComputedStyle(f);
        return { x: f.offsetLeft, y: f.offsetTop, w: parseFloat(style.width), h: parseFloat(style.height) };
      });
      seam = vertical ? positions[1].y : 0;
      extent = vertical ? positions[1].h : spread.offsetHeight;
      const distance = Math.max(1760, spread.offsetWidth * 2.48, vertical ? extent * 9.36 : 0);
      spread.style.setProperty('--lens-distance', distance + 'px');
      spread.style.setProperty('--fold-center', vertical ? seam + 'px' : '50%');
      for (const [i, p] of panels.entries()) {
        const { x, y, w, h } = positions[i];
        const hinge = vertical ? 'center top' : i === 0 ? 'right center' : 'left center';
        Object.assign(p.cast.style, {
          left: x + 'px',
          top: y + 'px',
          width: w + 'px',
          height: h + 'px',
          transformOrigin: hinge
        });
        p.leaf.style.transformOrigin = hinge;
        p.height = h;
      }
      geometry = false;
    }

    function plane(p, turn, shift = 0, lift = 0) {
      const c = Math.cos(turn),
        s = Math.sin(turn);
      // Parallel rays from the upper right edge of the table. The shadow
      // and visible fold use the same hinge and paper length.
      const cast = vertical
        ? [1, 0, -0.24 * s, c + 0.41 * s, -0.24 * lift, shift + 0.41 * lift]
        : [c + 0.26 * s, -0.42 * s, 0, 1, 0, 0];
      p.cast.style.transform = 'matrix(' + cast.join(',') + ')';
      p.cast.style.opacity = String(0.365 * clamp(Math.abs(s) * 1.68));
      p.shade.style.opacity = String(Math.min(0.58, 0.778 * clamp(1 - c - s * (vertical ? 0.36 : 0.24))));
      p.leaf.style.transform = vertical
        ? 'translate3d(0,' + shift + 'px,' + lift + 'px) rotateX(' + turn + 'rad)'
        : 'rotateY(' + turn + 'rad)';
    }

    function flatten() {
      amount = velocity = goal = 0;
      if (flat) return;
      flat = true;
      spread.classList.remove('unfolding');
      for (const { leaf, cast, shade } of panels) {
        leaf.style.removeProperty('transform');
        cast.style.removeProperty('transform');
        cast.style.removeProperty('opacity');
        shade.style.removeProperty('opacity');
      }
    }
    function paint() {
      if (amount < 0.0006) {
        flatten();
        return;
      }
      if (flat) {
        spread.classList.add('unfolding');
        flat = false;
      }
      if (vertical) {
        const [, mid, end] = panels;
        // The last edge stays on the table as the middle section rises.
        // Cap the lift when the last image is shorter than its neighbour.
        const max = end ? Math.min(1.202, Math.asin(clamp((0.964 * end.height) / mid.height))) : 1.161;
        const a = max * amount;
        plane(mid, a);
        if (end) {
          const rise = Math.sin(a) * mid.height;
          plane(end, -Math.asin(clamp(rise / end.height)), (Math.cos(a) - 1) * mid.height, rise);
        }
      } else {
        plane(panels[0], 0.676 * amount);
        plane(panels.at(-1), -1.18 * amount);
      }
    }

    function wake() {
      if (near && !request && !signal.aborted && !prefers.matches && !document.hidden)
        request = requestAnimationFrame(frame);
    }
    function frame(now) {
      request = 0;
      if (!near || signal.aborted || prefers.matches || document.hidden) return;
      const dt = last ? Math.max(1 / 240, Math.min(0.05, (now - last) * 0.001)) : 1 / 60;
      last = now;
      if (geometry) layout();
      const box = spread.getBoundingClientRect();
      if (!box.height || !box.width) {
        ready = false;
        return;
      }
      const h = innerHeight;
      const into = h - box.top - seam;
      const travel = Math.min(h * 0.63, Math.max(h * 0.387, extent * 1.37));
      const raw = clamp((into - h * 0.024) / travel);
      const to = 1 - raw * raw * (3 - 2 * raw);
      if (!ready || box.top > h + 32) {
        goal = amount = to;
        velocity = 0;
        ready = true;
      } else goal = Math.min(goal, to);
      if (into > Math.min(0.23 * h, 0.61 * extent) && goal > 0 && !settle) {
        // On a pause for reading, let the weight of the leaf take over.
        settle = setTimeout(() => {
          settle = 0;
          goal = 0;
          wake();
        }, 216);
      } else if (into <= 0 && settle) {
        clearTimeout(settle);
        settle = 0;
      }
      if (ready && flat && goal === 0) {
        last = 0;
        return;
      }
      const rate = into > travel * 1.14 ? 32 : 18.3;
      const diff = amount - goal,
        c = velocity + rate * diff;
      const decay = Math.exp(-rate * dt);
      amount = goal + (diff + c * dt) * decay;
      velocity = (velocity - rate * c * dt) * decay;
      paint();
      if (Math.abs(velocity) > 0.002 || Math.abs(amount - goal) > 0.0006) wake();
      else last = 0;
    }
    function resize() {
      geometry = true;
      if (vertical !== (getComputedStyle(spread).flexDirection === 'column')) {
        flatten();
        ready = false;
      }
      wake();
    }
    function reset() {
      clearTimeout(settle);
      settle = 0;
      ready = false;
      last = 0;
      cancelAnimationFrame(request);
      request = 0;
      flatten();
    }
    const observer = new IntersectionObserver(
      (changes) => {
        near = changes.at(-1).isIntersecting;
        if (near) {
          geometry = true;
          wake();
        } else reset();
      },
      { rootMargin: '36% 0px' }
    );
    observer.observe(spread);
    const size = new ResizeObserver(resize);
    size.observe(spread);
    observe(window, 'scroll', wake, { passive: true });
    observe(window, 'resize', resize, { passive: true });
    observe(document, 'visibilitychange', () => {
      reset();
      wake();
    });
    observe(prefers, 'change', () => {
      reset();
      wake();
    });
    observe(spread, 'focusin', flatten);
    observe(spread, 'pointerdown', flatten, { passive: true });
    return () => {
      controller.abort();
      observer.disconnect();
      size.disconnect();
      reset();
    };
  }

  // When the journal says the lights went down, dim the paper around
  // the prints. Photographs keep their original exposure. No snap points.
  // The reader can stop, move backwards, or opt for flat page colours.
  function lightChange(entry) {
    const daylight = [247, 248, 246];
    const places = {
      qatar: [
        [237, 233, 225],
        [240, 202, 157],
        [181, 126, 107],
        [78, 77, 100],
        [19, 35, 45]
      ],
      goldcoast: [daylight, [187, 204, 205], [123, 149, 155], [60, 76, 91], [11, 19, 22]],
      middletown: [daylight, [215, 207, 201], [143, 132, 143], [70, 63, 81], [11, 20, 32]],
      newzealand: [daylight, [205, 219, 236], [134, 156, 189], [70, 77, 108], [20, 24, 42]],
      suzhou: [daylight, [234, 222, 203], [173, 141, 114], [81, 60, 50], [26, 22, 22]],
      xinjiang: [daylight, [241, 213, 211], [184, 146, 164], [78, 76, 104], [15, 24, 36]],
      chongqing: [daylight, [219, 221, 222], [145, 156, 164], [66, 80, 90], [16, 23, 27]]
    };
    const stops = places[entry.id];
    if (!stops) return;
    const paper = host.querySelector('.manuscript');
    const night = paper.querySelector('[data-time="night"]');
    if (!night) return;
    const header = Print.header;
    const controller = new AbortController();
    const { signal } = controller;
    const rgb = (x) => 'rgb(' + x.join(' ') + ')';
    const linear = (x) => (x <= 10 ? x / 3294.6 : ((x / 255 + 0.055) / 1.055) ** 2.4);
    const sat = (n) => Math.max(0, Math.min(1, n));
    const ink = (el, k, val) => el.style.setProperty(k, val);
    let wanted = 0,
      amount = 0,
      anim = 0,
      last = 0,
      current = null,
      enabled = false;
    let geometry = true;
    function exposure(value) {
      const t = value * (stops.length - 1);
      const part = Math.min(stops.length - 2, Math.floor(t));
      const colour = stops[part].map((k, j) => Math.round(k + (stops[part + 1][j] - k) * (t - part)));
      const ground = rgb(colour);
      if (ground === current) return;
      current = ground;
      // Select the ink using linear-light luminance, including the warm
      // middle of dusk where either ordinary text ink can lose contrast.
      const l = 0.2126 * linear(colour[0]) + 0.7152 * linear(colour[1]) + 0.0722 * linear(colour[2]);
      const text =
        l >= 0.49 ? '#141f24' : l >= 0.27 ? '#0b151a' : l >= 0.179 ? '#000' : l >= 0.12 ? '#fff' : '#f6f4ee';
      const caption = l >= 0.56 ? '#414e53' : l < 0.071 ? '#c8d1d4' : text;
      const display = l >= 0.62 ? editions[entry.id][1] : l < 0.094 ? '#ecd1ac' : text;
      ink(paper, '--active-light', ground);
      ink(paper, '--copy-ink', text);
      ink(paper, '--print-ink', caption);
      ink(paper, '--large-ink', display);
      ink(header, '--reading-light', ground);
      ink(header, '--reading-ink', text);
    }
    function stop() {
      cancelAnimationFrame(anim);
      anim = last = 0;
      enabled = false;
      current = null;
      paper.classList.remove('lights-down');
      header.classList.remove('reading-light');
      header.style.removeProperty('--reading-light');
      header.style.removeProperty('--reading-ink');
    }
    function schedule() {
      if (!prefers.matches && !document.hidden && !anim && !signal.aborted && Print.theme() === 'light')
        anim = requestAnimationFrame(run);
    }
    function run(time) {
      anim = 0;
      if (signal.aborted || !paper.isConnected || host.hidden || document.hidden || prefers.matches) return;
      const fromRest = !last;
      const dt = last ? Math.min(0.06, (time - last) * 0.001) : 0.016;
      last = time;
      if (geometry) {
        const r = night.getBoundingClientRect(),
          b = paper.getBoundingClientRect(),
          h = innerHeight;
        const range = Math.min(h * 0.825, r.height * 0.72);
        const start = entry.id === 'qatar' ? 0.876 : 0.739;
        const enter = night.previousElementSibling ? sat((h * start + range * 0.5 - r.top) / range) : 1;
        const leave = night.nextElementSibling ? sat((r.bottom - h * 0.43 + range * 0.5) / range) : 1;
        const phase = Math.min(enter, leave);
        wanted = phase * phase * (3 - 2 * phase);
        const under = b.top <= header.offsetHeight && b.bottom > header.offsetHeight;
        header.classList.toggle('reading-light', under);
        if (!enabled || !under || (fromRest && Math.abs(wanted - amount) > 0.84)) amount = wanted;
        geometry = false;
      }
      const diff = wanted - amount;
      amount = Math.abs(diff) < 0.00066 ? wanted : amount + diff * (1 - Math.exp(-dt * 16));
      exposure(amount);
      if (!enabled) {
        enabled = true;
        paper.classList.add('lights-down');
      }
      if (Math.abs(amount - wanted) > 0.00022) schedule();
      else last = 0;
    }
    function update() {
      geometry = true;
      schedule();
    }
    function reset() {
      stop();
      update();
    }
    window.addEventListener('scroll', update, { passive: true, signal });
    window.addEventListener('resize', update, { passive: true, signal });
    window.addEventListener('paperchange', reset, { signal });
    document.addEventListener('visibilitychange', reset, { signal });
    prefers.addEventListener('change', reset, { signal });
    const bounds = new ResizeObserver(update);
    bounds.observe(paper);
    bounds.observe(host);
    update();
    return () => {
      controller.abort();
      bounds.disconnect();
      stop();
    };
  }

  // One letter and one loose photograph. Lines of the author's three-part
  // prologue can reflow where the paper becomes narrow.
  function verse(id, source) {
    if (lang() === 'en') return escape(source.replaceAll('\n', ' '));
    // Keep familiar place names together on narrow sheets.
    const phrasing = {
      hongkong: ['到银河映像', '到影展'],
      busan: ['黄色小车厢'],
      middletown: ['看见一颗流星'],
      goldcoast: ['看自己的画面'],
      newzealand: ['降落在南半球'],
      norway: ['到默斯肯岛']
    };
    return source
      .split('\n')
      .map((line) => {
        let row = line.replace(/[，；]/gu, '$&|');
        for (const cut of phrasing[id] || []) row = row.replace(cut, '|' + cut);
        return (
          '<span class="verse">' +
          row
            .split('|')
            .filter(Boolean)
            .map((part) => '<span class="phrase">' + escape(part) + '</span>')
            .join('') +
          '</span>'
        );
      })
      .join('');
  }
  function frontispiece(entry) {
    const { id, prints, cover, picture: lead, letter } = entry;
    const intro = verse(id, t(entry.data.intro));
    const [when, where] = t(entry.text.date).split(' · ');
    const place = where
      ? '<span class="date-point"> · </span><span class="locality">' + escape(where) + '</span>'
      : '';
    const count = say(prints.length + ' 张照片', prints.length + ' photos');
    const gallery = say('浏览 ' + count, 'View ' + count);
    const read = say('开始阅读', 'Start reading');
    const inspect = say('翻阅 15 枚手记邮票', 'Browse all 15 travel stamps');
    const lines = `<svg class="postmark" viewBox="0 0 160 64" aria-hidden="true">
      <path d="M 7 26 Q 24 16 42 24 T 78 23 T 114 22 T 141 24 M 2 34 Q 24 23 42 32 T 78 31 T 114 30 T 151 29 M 4 42 Q 24 32 42 40 T 78 39 T 114 38 T 145 39 M 9 49 Q 24 40 42 48 T 78 47 T 114 46 T 134 48"/>
    </svg>`;
    return `<div class="jacket"${id === 'chongqing' ? ' data-time="night"' : ''}><div class="letter-pair">
      <div class="jacket-text">
        <div class="letter-copy"><h1 id="story-name"${id === 'busan' && lang() === 'zh' ? ' lang="ko"' : ''}>${text(entry.title)}</h1>
        <p class="standfirst">${intro}</p></div>
        <p class="post-date"><span>${escape(when)}</span>${place}</p>
        <button type="button" class="link read-story" aria-controls="journal-body">${icon('down')}<span>${read}</span></button>
        <button type="button" class="letter-stamp" aria-haspopup="dialog" aria-label="${inspect}" title="${inspect}">
          <span class="engraving" data-bearing>${image(letter, { alt: '', loading: 'eager' })}</span>${lines}
        </button>
      </div>
      <figure class="jacket-picture" data-bearing>
        ${picture(prints[cover], cover, 'lead')}
        <figcaption${typeof lead.cap === 'string' ? ' lang="en"' : ''}>
          <button type="button" class="link browse-pictures" lang="${say('zh-CN', 'en')}" data-photo="${cover}" aria-label="${gallery}" aria-haspopup="dialog">${icon('grid')}${count}</button>
          <span class="print-note">${text(lead.cap)}</span>
        </figcaption>
      </figure>
    </div></div>`;
  }

  function journal(entry) {
    const { id, data } = entry;
    const sketch =
      id === 'neijiang'
        ? `<img class="neijiang-note" src="${asset('assets/travel/neijiang/homecoming.svg')}" loading="lazy" width="190" height="104" alt="${text(data.geo.noteLabel)}">`
        : '';
    // Let the last light of the journey reach its signature and the
    // next stamp. No white page enters under a night photograph.
    const closing = `<div class="letter-end" data-place="letter-end">
      <div class="colophon">${sketch}${relation(entry)}</div>
      ${readerFoot(entry)}
    </div>`;
    return `<article class="story" data-place="journal-start" data-journey="${id}">
      ${frontispiece(entry)}
      <div class="manuscript" id="journal-body" tabindex="-1" role="region" aria-label="${say('手记正文', 'Journal text')}">${manuscript(entry, closing)}</div>
    </article>`;
  }
  function honours(entry) {
    return `<ul class="honours">${entry.badges.map((b) => '<li>' + text(b) + '</li>').join('')}</ul>`;
  }
  function filmText(entry) {
    const source = t(entry.synopsis);
    if (!source) return '';
    // Keep every word. Change the measure at a sentence or a clause.
    let chunks = [source];
    if (entry.id === 'suisui') {
      const pause = lang() === 'zh' ? '……' : '…';
      const i = source.indexOf(pause);
      if (i >= 0) chunks = [source.slice(0, i + pause.length), source.slice(i + pause.length)];
    } else if (lang() === 'zh') {
      const breaks = entry.id === 'guiqi' ? /，/gu : /。/u;
      chunks = source.replace(breaks, '$&\n').split('\n');
    }
    return (
      '<p class="synopsis">' +
      chunks
        .filter(Boolean)
        .map((part) => '<span>' + escape(part) + '</span>')
        .join('') +
      '</p>'
    );
  }
  function filmFacts(entry) {
    const [format, ...length] = t(entry.info).split(' · ');
    return (
      '<span>' +
      entry.year +
      '　' +
      escape(format) +
      '</span>' +
      (length.length ? ' <span>' + escape(length.join(' · ')) + '</span>' : '')
    );
  }

  function stepsHome() {
    const n = entries.neijiang;
    const paragraphs = t(n.text.body);
    const last = paragraphs.at(-1);
    const closing = last.slice(Math.max(0, last.indexOf(say('后来，我把', 'Later, I made'))));
    const clauses = lang() === 'zh' ? closing.replace('路，', '路，\n').split('\n') : [closing];
    return `<section class="film-memory" data-place="origin">
      <a class="memory-prints" ${attrs(n)} aria-label="${text(n.title)}">
        <span class="first-lane" data-bearing>${image(n.prints[0])}<i lang="en">${text(n.prints[0].cap)}</i></span>
        <span class="second-lane" data-bearing>${image(n.prints[2])}</span>
      </a>
      <div class="memory-words">
        <p class="memory-date">${text(n.text.date)}</p>
        <p class="memory-note">${escape(paragraphs[3])}</p>
        <blockquote>${clauses.map(escape).join('<br>')}</blockquote>
        <a class="origin link" ${attrs(n)}>${say('内江手记', 'Neijiang journal')}　${text(n.title)}${icon('next')}</a>
      </div>
    </section>`;
  }

  // Selected credits printed on the original one-sheets, retaining the
  // name order and English spellings particular to each poster.
  function billed(id) {
    const headings = {
      direction: say('导演', 'Director'),
      cast: say('主演', 'Cast'),
      story: say('编剧、导演', 'Writer and director')
    };
    const credits = {
      birthday: [
        ['direction', say('余城宇', 'Harry Yu')],
        ['cast', say('马毅、吴亚多、赵淑琴', 'Yi Ma, Yaduo Wu, Shuqin Zhao')]
      ],
      doubleblind: [
        ['direction', say('余城宇', 'Harry Yu')],
        ['cast', say('王思予、贺世民、袁铖豪', 'Siyu Wang, Shimin He, Chenghao Yuan')]
      ],
      guiqi: [
        ['story', say('漆俊波', 'Qi Junbo')],
        ['cast', say('田致远、余国惠', 'Tian Zhiyuan, Yu Guohui')]
      ],
      suisui: [['direction', say('漆俊波', 'Tristan Qi')]]
    };
    const rows = credits[id]
      .map(([role, people]) => `<div><dt>${headings[role]}</dt><dd>${people}</dd></div>`)
      .join('');
    return `<dl class="billed" aria-label="${say('海报署名选录', 'Selected poster credits')}">${rows}</dl>`;
  }
  function screeningContact(entry) {
    const recipient = Book.site.about.contact[0].url;
    const address = escape(recipient.slice('mailto:'.length)).replace('@', '<wbr>@');
    const subject = say('审片与放映咨询 · ', 'Screening enquiry · ') + t(entry.title);
    return `<div class="screening-contact">
       <a class="link" href="${escape(recipient)}?subject=${encodeURIComponent(subject)}">${say('审片与放映咨询', 'Screening enquiries')}${icon('open')}</a>
       <span dir="ltr" data-mail-text>${address}</span>
       ${Print.addressButton()}
     </div>`;
  }
  function printedFilm(entry) {
    const { id, poster, stills } = entry;
    const first = stills[0];
    const other =
      lang() === 'zh' ? english(entry.title.en) : '<span lang="zh-CN">' + escape(entry.title.zh) + '</span>';
    const details = entry.specs?.filter((row) => row.published !== false);
    const spec = details?.length
      ? `<section class="production" data-place="production">
      <h2>${say('制作资料', 'Production details')}</h2>
      <dl class="credits-list">${details.map((row) => '<div><dt>' + text(row.k) + '</dt><dd>' + text(row.v) + '</dd></div>').join('')}</dl>
    </section>`
      : '';
    const slides = stills
      .slice(1)
      .map(
        (pic, k) => `<figure class="scene" data-place="still-${k + 1}">
      ${picture(pic, k + 2)}
      <figcaption>${say('剧照', 'Still')}　${pad(k + 2)} / ${pad(stills.length)}</figcaption>
    </figure>`
      )
      .join('');
    const more =
      stills.length > 1
        ? say('查看 ' + stills.length + ' 张剧照', 'View all ' + stills.length + ' stills')
        : say('查看剧照', 'View still');
    const viewPoster = say('查看海报', 'View poster');
    return `<article class="programme${first ? ' with-stills' : ''}${filmPalette.includes(id) ? ' screening' : ''}" data-film="${id}">
      <div class="screening-note" data-place="film-heading">
        <span>${stills.length ? say('本页仅展示海报与剧照', 'Poster and stills only') : say('本页仅展示海报', 'Poster only')}</span>
        ${screeningContact(entry)}
      </div>
      <div class="programme-start" data-place="film-start">
        <hgroup class="heading-pair">
          <h1 id="story-name">${text(entry.title)}</h1>
          <p class="other-title">${other}</p>
        </hgroup>
        <div class="film-meta">
          <p class="details">${filmFacts(entry)}</p>
          <p class="roles-line">${Print.roleLine(entry.roles)}</p>
          ${first ? `<button type="button" data-photo="1" aria-haspopup="dialog" class="link see-stills">${icon('expand')}${more}</button>` : ''}
        </div>
        ${honours(entry)}
        ${filmText(entry)}
        ${first ? picture(first, 1, 'film-shot lead') : ''}
        <figure class="poster-mount">
          ${picture(poster, 0, 'poster-sheet lead')}
          <figcaption><button type="button" data-photo="0" aria-haspopup="dialog" class="link">${icon('expand')}${viewPoster}</button></figcaption>
        </figure>
        ${spec}
        ${billed(id)}
      </div>
      ${slides ? '<div class="stills">' + slides + '</div>' : ''}
    </article>${id === 'birthday' ? stepsHome() : ''}${readerFoot(entry)}`;
  }

  function byline() {
    return `<a class="print-byline" href="${home('about')}" aria-label="${say('摄影，余城宇。关于作者', 'Photography by Harry Yu. About the artist')}">
        <span>${say('摄影', 'Photography by')}</span>
        <strong>${say('余城宇', 'Harry Yu')}</strong>${icon('open')}
      </a>`;
  }

  function skyEssay(entry) {
    const sky = Book.sky;
    const nz = entries.newzealand,
      campus = entries.middletown;
    const hike = t(nz.text.body),
      last = t(campus.text.body);
    // Two field notes, quoted from the journals. These are dates of the
    // writing, not dates or coordinates assigned to the exposures.
    const firstLine = (sentence) => sentence.slice(0, sentence.indexOf(say('。', '.')) + 1);
    const untilFrost = hike[4].slice(0, hike[4].indexOf(say('银河', 'The Milky Way'))).trim();
    const homeward = firstLine(last[2]);
    const wish = last[1].slice(last[1].indexOf(say('我透过镜筒', 'Through the eyepiece'))).trim();
    const observe = (index) => {
      const pic = sky[index];
      return `<figure class="sky-frame photo-${index + 1}" data-place="exposure-${index}">
          ${picture(pic, index, index === 0 ? 'lead' : '')}
          <figcaption><span class="silver-index">${pad(index + 1)}</span><span>${text(pic.cap)}</span></figcaption>
       </figure>`;
    };
    return `<article class="sky-plates">
        <header class="sky-intro night-spread" data-place="night">
          <div class="night-letter">
           <h1 id="story-name">${text(entry.title)}</h1>
           ${byline()}
           <p>${text(Book.site.i18n.astro.intro)}</p>
           <button type="button" aria-haspopup="dialog" data-photo="0" class="link">${icon('grid')}${say('浏览 11 张照片', 'Browse 11 photographs')}</button>
          </div>
          ${observe(0)}
        </header>
        <div class="night-spread frost" data-place="finder">
          <a ${attrs(nz)} class="quoted">
            <span class="mountain-letter" data-bearing>${image(nz.letter, { alt: '', thumb: true })}</span>
            <blockquote>${escape(hike[3])}<br>${escape(untilFrost)}</blockquote>
            <span class="link">${say('新西兰手记，2016 年 8 月', 'New Zealand journal, August 2016')}${icon('open')}</span>
          </a>
          ${observe(1)}
        </div>
        <div class="night-spread pair-light" data-place="fields">
          ${observe(2)}${observe(3)}
        </div>
        <div class="night-spread ember" data-place="red">
          ${observe(4)}${observe(5)}${observe(6)}${observe(7)}
        </div>
        <div class="lampglow" data-place="red-room">
          <div class="night-spread red-room">
            ${observe(8)}
            <a ${attrs(campus)} class="quoted">
              <blockquote>${escape(wish)}</blockquote>
              <span class="link">${say('米德尔敦手记，2021 年 11 月', 'Middletown journal, November 2021')}${icon('open')}</span>
            </a>
          </div>
        </div>
        <div class="night-spread cluster" data-place="cluster">
          ${observe(9)}${observe(10)}
        </div>
        <div class="last-light night-spread" data-place="way-home">
          <blockquote>${say(escape(homeward).replace('，', '，<br>'), escape(homeward))}</blockquote>
        </div>
      </article>
      <div class="print-end rail"><a class="link" href="${home('astro')}">${icon('back')}${say('返回星空', 'Night sky')}</a>${nextRoom('about')}</div>`;
  }

  function photoEssay(entry) {
    const { picture: pic, photoIndex: index } = entry;
    const title = say('我看见的世界', 'The World I See');
    const alt = say(english(pic.original), '<span lang="zh-CN">' + escape(pic.title.zh) + '</span>');
    const next = Book.step(entry, 1);
    const day = pic.date.replaceAll('-', '.');
    return `<article class="photograph" data-place="plate" data-print="${index + 1}"
            data-format="${aspect(pic) < 1 ? 'tall' : 'long'}"
            style="--aspect:${aspect(pic)}">
      <div class="inspection">
        <figure class="picture-first">${picture(pic, index, 'lead')}</figure>
        <div class="label">
         <div class="edition-number"><a href="${home('photographs')}">${title}</a> <i>${pic.num}</i></div>
         <div class="caption-lead"><h1 id="story-name">${text(pic.title)}</h1>
           <p class="plate-alt">${alt}</p>
         </div>
         ${byline()}
         <div class="caption-when"><p>${text(pic.place)}</p>
           <time datetime="${pic.date}">${escape(day)}</time>
         </div>
         <button class="link full-print" data-photo="${index}" aria-haspopup="dialog">${icon('expand')}${say('查看大图', 'View full image')}</button>
        </div>
      </div>
    </article>
    <div class="print-end rail"><a class="link" href="${home('photographs')}">${icon('back')}${title}</a>${index === world.length - 1 ? nextRoom('travel') : footLink(next, say('下一张', 'Next print'))}</div>`;
  }

  function showPicture(entry, source, articleURL) {
    const slot = Number(source.dataset.photo);
    const poster = entry.type === 'film' && slot === 0;
    const order = entry.photoOrder;
    const title = entry.type === 'print' ? say('我看见的世界', 'The World I See') : entry.title;
    const options = { source, title, articleURL };
    if (entry.type === 'film') {
      options.items = poster ? [entry.poster] : entry.stills;
      options.index = poster ? 0 : slot - 1;
      options.fragment = (i) => entry.key + (poster ? '/poster' : '/still/' + pad(i + 1));
    } else if (entry.type === 'journal') {
      options.items = order.map((i) => entry.prints[i]);
      options.index = order.indexOf(slot);
      options.fragment = (i) => entry.key + '/photo/' + pad(i + 1);
    } else {
      options.items = entry.type === 'print' ? Book.prints : Book.sky;
      options.index = slot;
    }
    return Light.open(options);
  }

  function render(entry) {
    cleanup();
    const film = entry.type === 'film',
      isPrint = entry.type === 'print';
    const pal = editions[entry.id] || ['#e8edef', '#293b5b'];
    const isSky = entry.type === 'sky';
    const dark = isPrint || isSky || (film && filmPalette.includes(entry.id));
    host.style.setProperty('--stock', pal[0]);
    host.style.setProperty('--dye', pal[1]);
    host.classList.toggle('deep', dark);
    host.classList.toggle('print-page', isPrint);
    Print.setPage(
      host,
      '<div id="reading-start"></div>' +
        (film ? printedFilm(entry) : isPrint ? photoEssay(entry) : isSky ? skyEssay(entry) : journal(entry))
    );
    host.setAttribute('aria-labelledby', 'story-name');
    for (const button of host.querySelectorAll('[data-photo]')) {
      button.addEventListener('click', () => showPicture(entry, button));
    }
    const read = host.querySelector('.read-story');
    read?.addEventListener('click', (e) => {
      const story = host.querySelector('.manuscript');
      const first = story.querySelector('.prose p');
      // Place the first sentence within the upper quarter of the window.
      // Some letters begin with a photograph taller than their text.
      const top = story.getBoundingClientRect().top;
      const ink = first?.getBoundingClientRect().top ?? top;
      const gap = Math.min(111, Math.max(32, innerHeight * 0.103));
      const start = Math.max(top - 1, ink - gap);
      scrollTo({
        top: Math.round(scrollY + start - Print.header.offsetHeight),
        behavior: prefers.matches ? 'instant' : 'smooth'
      });
      if (!e.detail) story.focus({ preventScroll: true });
    });
    const stamp = host.querySelector('.letter-stamp');
    if (stamp) stamp.addEventListener('click', () => Light.stamps(entry, stamp));
    const address = host.querySelector('.screening-contact');
    const endContact = address && Print.useAddress(address);
    const poster = host.querySelector('.poster-sheet');
    const lower = poster ? window.Poster?.mount(poster, entry) : null;
    const next = host.querySelector('.to-start');
    next?.addEventListener('click', (e) => {
      e.preventDefault();
      scrollTo({ top: 0, behavior: prefers.matches ? 'instant' : 'smooth' });
      host.querySelector('h1').tabIndex = -1;
      host.querySelector('h1').focus({ preventScroll: true });
    });
    const tram = host.querySelector('.site-engraving');
    const closeTram = tram && window.Tram ? window.Tram.mount(tram) : null;
    const closeFold = entry.type === 'journal' ? bindSpread(host.querySelector('.fold .spread')) : null;
    const resetLight = entry.type === 'journal' ? lightChange(entry) : null;
    const leaveShore =
      entry.id === 'newzealand' ? window.Tekapo?.letter?.expect(host.querySelector('.to-tekapo')) : null;
    cleanup = () => {
      endContact?.();
      lower?.();
      closeTram?.();
      closeFold?.();
      resetLight?.();
      leaveShore?.();
    };
    return { dark };
  }
  function clear() {
    cleanup();
    host.replaceChildren();
    host.removeAttribute('aria-labelledby');
  }
  window.Pages = { render, clear, showPicture };
})();
