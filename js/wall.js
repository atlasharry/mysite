/* One wall, five photographs. The room and bench come from separate
   Cycles passes, so photographs stay native links all the way in. */
(() => {
  'use strict';
  const { site, world } = Book;
  const { escape, text, t, lang, say, icon, attrs, image, button, prefers } = Print;
  const unit = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => x * x * (3 - 2 * x);
  function markup() {
    const exhibit = site.exhibition;
    const title = lang() === 'zh' ? exhibit.titleZh : exhibit.titleEn;
    const alt = lang() === 'zh' ? exhibit.titleEn : exhibit.titleZh;
    const first = say('展览序言', 'Foreword');
    const list = world.map((entry, index) => {
      const pic = entry.picture;
      const caption = `<span>${text(pic.title)}</span><small>${text(pic.place)}${say('，', ', ')}${entry.year}</small>`;
      const label = `${text(entry.title)}${say('，', ', ')}${text(pic.place)}${say('，', ', ')}${entry.year}`;
      return `<div class="plate plate-${index + 1}" data-position="${index}">
        <a ${attrs(entry)} aria-label="${label}">
          <figure>${image(pic, { alt: t(pic.alt) })}
          <figcaption class="sr">${caption}</figcaption></figure>
        </a>
      </div>`;
    });
    const words = t(exhibit.statement)
      .split('\n')
      .map((p) => '<p>' + escape(p) + '</p>')
      .join('');
    return `<div class="daybook">
    <div class="museum">
      <div class="gallery-wall">
        <div class="room-art" aria-hidden="true"></div>
        <div class="title-plaque">
          <h2 id="album-title">${escape(title)}</h2>
          <i lang="${say('en', 'zh-CN')}">${escape(alt)}</i>
          <span class="byline">${text(exhibit.credit)}</span>
          <button type="button" class="open-foreword" aria-haspopup="dialog" aria-controls="foreword">
             ${first}${icon('plus')}
          </button>
        </div>
        <div class="hanging">${list.join('')}</div>
        <div class="iris-shade" aria-hidden="true"></div>
      </div>
      <div class="gallery-floor" aria-hidden="true"><div class="room-art"></div></div>
      <div class="gallery-seat" aria-hidden="true"><div></div></div>
    </div>
    <div class="museum-caption" aria-hidden="true"></div>
    <a class="link to-desk" href="#travel">${say('旅行手记', 'Journals')}${icon('down')}</a>
    <dialog id="foreword" class="foreword" aria-labelledby="foreword-title">
     <article class="museum-label">
       ${button('close', say('合上序言', 'Close foreword'), 'data-leave-foreword autofocus')}
       <header><h3 id="foreword-title">${escape(title)}</h3>
         <span>${text(exhibit.credit)}</span>
       </header>
       <div class="statement">${words}</div>
     </article>
    </dialog>
   </div>`;
  }

  function mount(root) {
    const gallery = root.querySelector('.daybook'),
      chamber = gallery.querySelector('.museum');
    const q = (s) => gallery.querySelector(s);
    const plaque = q('.title-plaque'),
      more = q('.open-foreword');
    const note = q('.foreword'),
      paper = q('.museum-label'),
      back = q('[data-leave-foreword]');
    const wall = q('.gallery-wall'),
      ground = q('.gallery-floor'),
      bench = q('.gallery-seat'),
      shade = q('.iris-shade'),
      caption = q('.museum-caption');
    const nodes = [...wall.querySelectorAll('.plate'), plaque];
    const off = [];
    function listen(node, name, fn, options) {
      node.addEventListener(name, fn, options);
      off.push(() => node.removeEventListener(name, fn, options));
    }

    let frame = 0,
      stamp = 0,
      active = false,
      mounted = true,
      ready = false;
    let width = 0,
      height = 0,
      seat = 0,
      level = 0,
      target = 0;
    let pointX = 0,
      pointY = 0,
      px = 0,
      py = 0,
      previous = '';
    let over = null,
      current = null,
      timer = 0,
      busy = null;
    const controls = document.getElementById('masthead'),
      precision = matchMedia('(hover:hover) and (pointer:fine)');
    const statement = q('.statement');
    function measure() {
      const style = getComputedStyle(chamber);
      width = parseFloat(style.width);
      height = parseFloat(style.height);
      if (!width || !height) return;
      seat = 1 - parseFloat(style.getPropertyValue('--depth'));
      level = width * parseFloat(style.getPropertyValue('--floor')) - height * 0.5;
      target = controls.offsetHeight + (gallery.clientHeight - height) * 0.5;
      ready = true;
    }
    function request() {
      if (!frame && active && mounted && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function refresh() {
      ready = false;
      request();
    }
    function draw(now) {
      frame = 0;
      if (!active || !mounted || document.hidden) return;
      if (!ready) measure();
      if (!ready || !level) return;
      const box = chamber.getBoundingClientRect();
      if (!box.height || box.bottom < -90 || box.top > innerHeight + 90) return;
      const seconds = Math.min(47, now - stamp || 17);
      stamp = now;
      const blend = 1 - Math.exp(-seconds / 182);
      const reduced = prefers.matches;
      if (reduced) px = py = pointX = pointY = 0;
      const easing = Math.hypot(px - pointX, py - pointY) > 0.00038;
      px = easing ? px + (pointX - px) * blend : pointX;
      py = easing ? py + (pointY - py) * blend : pointY;
      // The optical axis reaches the wall at (0,0). All distances below
      // are fractions of the initial distance between the eye and the wall.
      const t = box.top - target;
      const inRoom = ease(unit(t / Math.max(1, innerHeight - target)));
      const outside = ease(unit(-t / (height + target)));
      const z = reduced ? 0 : -0.038 * inRoom + 0.052 * outside;
      const dx = px * width * 0.011;
      const dy = reduced ? 0 : py * height * 0.01 + height * (0.016 * inRoom - 0.017 * outside);
      const token = [dx.toFixed(2), dy.toFixed(2), z.toFixed(5)].join(' ');
      if (token !== previous) {
        previous = token;
        function plane(depth) {
          const d = depth - z;
          return `matrix(${depth / d},0,0,${depth / d},${dx / d},${dy / d})`;
        }
        // The bench and wall are frontoparallel. The floor is not. A ray
        // at v below the optical axis hits the stone at depth level/v.
        // Reproject that plane so its grout and shadows follow the viewer.
        const floor = `matrix3d(1,0,0,0, ${dx / level},${1 + dy / level},0,${-z / level}, 0,0,1,0, 0,0,0,1)`;
        wall.style.transform = plane(1);
        bench.style.transform = plane(seat);
        ground.style.transform = floor;
      }
      if (easing) request();
    }
    let lastX, lastY;
    function remember(e) {
      lastX = e.clientX;
      lastY = e.clientY;
    }
    function move(e) {
      // Scrolling the wall under a resting cursor fires pointerenter,
      // and in WebKit even pointermove. Follow a real change of position.
      if (e.pointerType !== 'mouse' || !precision.matches) return;
      if (e.isTrusted && e.clientX === lastX && e.clientY === lastY) return;
      remember(e);
      if (!active || e.buttons || note.open || !gallery.contains(e.target)) return;
      const node = e.target.closest?.('.plate,.title-plaque');
      if (node) {
        if (over === node) return;
        over = node;
        pointX = px;
        pointY = py;
        const y = scrollY;
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (!mounted || over !== node) return;
          if (Math.abs(scrollY - y) < 2) illuminate(node);
          else over = null;
        }, 66);
        return;
      }
      if (over || prefers.matches) return;
      const r = chamber.getBoundingClientRect();
      pointX = 1 - 2 * unit((e.clientX - r.left) / r.width);
      pointY = 1 - 2 * unit((e.clientY - r.top) / r.height);
      request();
    }
    function rest() {
      pointX = pointY = 0;
      over = null;
      illuminate(null);
      request();
    }
    function place(node) {
      if (!node) return;
      const v = getComputedStyle(node);
      const x = parseFloat(v.getPropertyValue('--centre')) * 0.1;
      const y = parseFloat(v.getPropertyValue('--axis')) * 0.1;
      const w = parseFloat(v.getPropertyValue('--sight')) * 0.1;
      const h = (100 * node.offsetHeight) / Math.max(1, chamber.clientWidth);
      shade.style.setProperty('--pool-x', x + 'cqw');
      shade.style.setProperty('--pool-y', y + 'cqw');
      shade.style.setProperty('--pool-w', w + 0.7 + 'cqw');
      shade.style.setProperty('--pool-h', h + 0.7 + 'cqw');
    }
    function illuminate(node) {
      clearTimeout(timer);
      if (node === current) return;
      const instant = current === null;
      current?.classList.remove('illuminated');
      current = node;
      if (!node) {
        wall.classList.remove('observed');
        caption.classList.remove('there');
        return;
      }
      // Keep the target still while someone reads it or presses a frame.
      // Resume the camera when the pointer reaches the empty wall.
      pointX = px;
      pointY = py;
      node.classList.add('illuminated');
      if (instant) shade.style.transitionProperty = 'opacity';
      place(node);
      if (instant) {
        void shade.offsetWidth;
        shade.style.removeProperty('transition-property');
      }
      wall.classList.add('observed');
      const title = node.querySelector('figcaption');
      if (title) {
        caption.innerHTML = title.innerHTML;
        caption.classList.add('there');
        if (!prefers.matches)
          caption.animate(
            [
              { opacity: 0, transform: 'translateY(6px)' },
              { opacity: 1, transform: 'none' }
            ],
            { duration: 328, easing: 'ease-out' }
          );
      } else caption.classList.remove('there');
    }
    const observer = new IntersectionObserver(
      ([e]) => {
        if (!mounted) return;
        active = e.isIntersecting;
        if (active) {
          addEventListener('scroll', request, { passive: true });
          refresh();
        } else {
          removeEventListener('scroll', request);
          cancelAnimationFrame(frame);
          frame = 0;
          rest();
          px = py = 0;
        }
      },
      { rootMargin: '180px 0px' }
    );
    observer.observe(gallery);
    const size = new ResizeObserver(() => {
      refresh();
      if (current) place(current);
    });
    size.observe(chamber);
    size.observe(gallery);
    listen(window, 'resize', refresh);
    listen(document, 'visibilitychange', refresh);
    listen(prefers, 'change', refresh);
    listen(document, 'pointerdown', remember, { passive: true });
    listen(document, 'pointermove', move, { passive: true });
    listen(gallery, 'pointerleave', rest);
    for (const node of nodes) {
      listen(node, 'pointerleave', () => {
        if (over !== node) return;
        over = null;
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (!over && mounted) illuminate(null);
        }, 102);
      });
      listen(node, 'focusin', (e) => {
        if (e.target.matches(':is(a,button):focus-visible') && !note.open) illuminate(node);
      });
      listen(node, 'focusout', () => {
        if (!over) illuminate(null);
      });
    }

    // One history step belongs to the label. Native Back closes it
    // without discarding the visitor's place in the exhibition.
    let page = null;
    function settle() {
      const running = busy;
      busy = null;
      if (running) {
        running.onfinish = null;
        running.cancel();
      }
      note.classList.remove('returning');
      note.inert = false;
    }
    function enlarge(enter) {
      settle();
      if (prefers.matches || !paper.animate) return;
      const from = plaque.getBoundingClientRect(),
        to = paper.getBoundingClientRect();
      if (!to.width || !to.height || !from.height || from.bottom < 0 || from.top > innerHeight) return;
      const k = Math.min(1, from.width / to.width, from.height / to.height);
      const left = from.left + from.width * 0.5 - to.left - to.width * 0.5;
      const top = from.top + from.height * 0.5 - to.top - to.height * 0.5;
      const near = { opacity: 1, transform: 'translate(0,0) scale(1)' };
      const far = { opacity: 0.44, transform: `translate(${left}px,${top}px) scale(${k})` };
      busy = paper.animate(enter ? [far, near] : [near, far], {
        duration: enter ? 420 : 247,
        easing: enter ? 'cubic-bezier(.18,.75,.25,1)' : 'cubic-bezier(.45,0,.54,.96)',
        fill: 'both'
      });
    }
    function read(revisit = false) {
      if (note.open) return;
      settle();
      rest();
      if (!revisit && history.state?.pageId) {
        const stamp = { pageId: history.state.pageId, url: location.href, leaving: false };
        try {
          history.pushState({ ...history.state, foreword: true }, '');
          page = stamp;
        } catch {
          page = null;
        }
      }
      note.showModal();
      note.scrollTop = 0;
      statement.scrollTop = 0;
      statement.tabIndex = statement.scrollHeight > statement.clientHeight + 2 ? 0 : -1;
      back.focus({ preventScroll: true });
      enlarge(true);
      if (busy) busy.onfinish = settle;
    }
    function shut(revisit = false) {
      if (!note.open) return;
      enlarge(false);
      // Release native modality at the start of the return. The visual
      // afterimage is inert, so an immediate click reaches the next print.
      if (busy) {
        note.classList.add('returning');
        note.inert = true;
        busy.onfinish = settle;
      }
      note.close();
      more.focus({ preventScroll: true });
      rest();
      if (!revisit && page && history.state?.foreword) {
        page.leaving = true;
        history.back();
      }
    }
    function handleHistory() {
      if (!page || page.pageId !== history.state?.pageId || page.url !== location.href) {
        if (note.open) {
          settle();
          note.close();
        }
        return false;
      }
      if (history.state.foreword) {
        read(true);
        return true;
      }
      if (note.open || page.leaving) {
        page.leaving = false;
        if (note.open) shut(true);
        // Some browsers clear the restored focus on the intervening Back.
        // Do not take it from a reader who has already picked another work.
        if (document.activeElement === document.body && more.isConnected) more.focus({ preventScroll: true });
        return true;
      }
      return false;
    }
    window.Wall.handleHistory = handleHistory;
    listen(more, 'click', () => read());
    listen(back, 'click', () => shut());
    listen(note, 'cancel', (e) => {
      e.preventDefault();
      shut();
    });
    listen(note, 'click', (e) => {
      if (e.target === note) shut();
    });
    listen(window, 'hashchange', () => {
      settle();
      if (note.open) note.close();
    });
    listen(prefers, 'change', () => {
      if (prefers.matches && busy) busy.finish();
    });
    return () => {
      mounted = false;
      if (window.Wall.handleHistory === handleHistory) delete window.Wall.handleHistory;
      observer.disconnect();
      size.disconnect();
      clearTimeout(timer);
      off.forEach((dispose) => dispose());
      removeEventListener('scroll', request);
      cancelAnimationFrame(frame);
      settle();
      if (note.open) note.close();
    };
  }
  window.Wall = { markup, mount };
})();
