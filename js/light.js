/* A common viewing room for prints, stills, posters and sky exposures.
   A single native dialog owns focus, zoom and the return to the page. */
(() => {
  'use strict';
  const { byId, button, imageURL, image, say, prefers, escape, t } = Print;
  const root = byId('lightbox');
  const html = document.documentElement;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const { pad } = Book;
  const abs = Math.abs;
  const q = (sel) => root.querySelector(sel);
  let active = null;
  let lastPage = null;
  let leaving = null;
  let serial = 0;

  // A viewer is one step in browser history, however many prints the
  // visitor turns. The public address follows a numbered print, but
  // closing the viewer always returns to the exact page it came from.
  function visit(bookmark, state) {
    if (!bookmark || !state?.pageId || bookmark.pageId !== state.pageId) return false;
    return (state.viewer ? bookmark.display : bookmark.url) === location.href;
  }
  function handleHistory() {
    const state = history.state;
    if (leaving) {
      const done = visit(leaving, state) && !state?.viewer;
      const origin = leaving.options.source;
      leaving = null;
      if (done) {
        if (
          document.activeElement === document.body &&
          origin?.isConnected &&
          !origin.closest('[hidden],[inert]')
        )
          origin.focus({ preventScroll: true });
        return true;
      }
    }
    if (active && visit(active.bookmark, state) && !state?.viewer) {
      active.close(false, true);
      return true;
    }
    if (
      state?.viewer &&
      visit(lastPage, state) &&
      lastPage.id === state.viewer &&
      lastPage.options.source?.isConnected
    ) {
      open(lastPage.options, true);
      return true;
    }
    return false;
  }

  // Only travel from a visible copy of this exact photograph. A poster
  // rotates on its paper, while a sky exposure may be letterboxed.
  function onPage(source, pic) {
    if (prefers.matches || document.hidden || !source?.isConnected) return;
    let item = source.matches('.print, .star-image, .letter-stamp')
      ? source
      : source.closest('#reader')?.querySelector('.print[data-photo="' + Number(source.dataset.photo) + '"]');
    const target = imageURL(pic);
    let image = item?.querySelector('img:last-of-type');
    if (image?.getAttribute('src') !== target) {
      image = Array.from(source.closest('#reader')?.querySelectorAll('.print img') || []).find(
        (el) => el.getAttribute('src') === target
      );
      item = image?.parentElement;
    }
    if (!image?.naturalWidth) return;
    const rect = Print.pictureBox(image);
    const [a, b] = pic.ar.split('/').map(Number);
    if (item.matches('.star-image')) {
      // Reconstruct the 2D image behind the circular aperture. The clip,
      // crop and optical centre must travel together in either direction.
      const crop = getComputedStyle(image)
        .objectPosition.split(' ')
        .map((v) => parseFloat(v) * 0.01);
      const width = Math.max(rect.width, (rect.height * a) / b),
        height = (width * b) / a;
      const left = rect.left + (rect.width - width) * crop[0],
        top = rect.top + (rect.height - height) * crop[1];
      const visible = Math.min(innerHeight, rect.top + rect.height) - Math.max(0, rect.top);
      if (!width || visible < 0.5 * rect.height) return;
      const u = (100 * (rect.left + rect.width / 2 - left)) / width;
      const v = (100 * (rect.top + rect.height / 2 - top)) / height;
      const radius = (50 * rect.width) / (Math.hypot(width, height) / Math.SQRT2);
      return {
        item,
        width,
        centerX: left + 0.5 * width,
        centerY: top + 0.5 * height,
        angle: 0,
        circle: `circle(${radius}% at ${u}% ${v}%)`
      };
    }
    const width = Math.min(rect.width, (rect.height * a) / b);
    const height = (width * b) / a;
    const centerX = rect.left + 0.5 * rect.width;
    const centerY = rect.top + 0.5 * rect.height;
    const visible = Math.min(innerHeight, centerY + height / 2) - Math.max(0, centerY - height / 2);
    if (width < 48 || height < 40 || visible < height * 0.48 || centerX < 0 || centerX > innerWidth) return;
    const angle = (rect.angle * 180) / Math.PI;
    return { item, width, centerX, centerY, angle };
  }
  function movement(start, rect) {
    const tx = start.centerX - (rect.left + rect.width * 0.5);
    const ty = start.centerY - (rect.top + rect.height * 0.5);
    return `translate3d(${tx}px,${ty}px,0) rotate(${start.angle}deg) scale(${start.width / rect.width})`;
  }

  // Restore focus and native scrolling immediately. The retreating print
  // is inert, and any new action removes it before the next frame.
  let endReturn;
  function putBack(photo, rect, dest) {
    if (!rect?.width) return;
    const layer = document.createElement('div');
    layer.className = 'put-back';
    layer.classList.toggle('letter-room', root.classList.contains('letter-room'));
    layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    photo.className = 'returned-print';
    Object.assign(photo.style, {
      left: rect.x + 'px',
      top: rect.y + 'px',
      width: rect.width + 'px',
      height: rect.height + 'px',
      transform: ''
    });
    layer.append(photo);
    document.body.append(layer);
    dest?.item.classList.add('borrowed');
    const controller = new AbortController();
    const backToPage = [{ transform: 'none' }, { transform: dest ? movement(dest, rect) : 'none' }];
    if (dest?.circle) {
      backToPage[0].clipPath = 'circle(71% at 50% 50%)';
      backToPage[1].clipPath = dest.circle;
    }
    const trip = dest
      ? photo.animate(backToPage, {
          duration: 352,
          easing: 'cubic-bezier(.33,.15,.22,1)',
          fill: 'both'
        })
      : photo.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 217,
          easing: 'ease-out',
          fill: 'both'
        });
    layer.classList.toggle('no-origin', !dest);
    function finish() {
      if (controller.signal.aborted) return;
      controller.abort();
      trip.cancel();
      layer.remove();
      dest?.item.classList.remove('borrowed');
      endReturn = null;
    }
    endReturn = finish;
    const options = { signal: controller.signal, passive: true };
    for (const type of [
      'pointerdown',
      'keydown',
      'wheel',
      'resize',
      'popstate',
      'scroll',
      'hashchange',
      'pagehide'
    ]) {
      window.addEventListener(type, finish, options);
    }
    prefers.addEventListener('change', finish, options);
    trip.finished.then(finish, finish);
  }

  function open(options, revisit = false) {
    if (!options?.items?.length) return;
    endReturn?.();
    if (active) active.close(true);
    const { items, title, onIndex, onClose } = options;
    const n = items.length,
      single = n === 1;
    const events = new AbortController();
    const listen = (el, type, fn, opts = {}) =>
      el.addEventListener(type, fn, { ...opts, signal: events.signal });
    const label = t(title) || say('照片', 'Photographs');
    const source = options.source || document.activeElement;
    const lifted = options.articleURL ? null : onPage(source, items[options.index || 0]);
    const pageId = history.state?.pageId;
    const bookmark = {
      id: revisit ? history.state.viewer : Date.now() + '-' + ++serial,
      pageId,
      url: revisit ? lastPage.url : options.articleURL || location.href,
      display: location.href,
      options: { ...options, source }
    };
    const sequence = items === Book.prints ? 'print' : items === Book.sky ? 'sky' : '';
    const credit = say('余城宇', 'Harry Yu');
    const articleTitle = document.title;
    function address(i, pic) {
      if ((!sequence && !options.fragment) || history.state?.viewer !== bookmark.id) return;
      const url = new URL(bookmark.url);
      url.hash = sequence ? sequence + '/' + pad(i + 1) : options.fragment(i);
      try {
        if (url.href !== location.href) history.replaceState(history.state, '', url.href);
        bookmark.display = location.href;
        if (sequence) {
          const name = t(pic.title || pic.cap);
          if (name) document.title = name + ' · ' + credit;
        }
      } catch {
        // The viewer still works on local volumes with restricted history.
      }
    }
    const photos = items.map((pic, i) => {
      const alt = t(pic.alt || pic.cap || pic.title) || say('第 ' + (i + 1) + ' 张', 'Image ' + (i + 1));
      return { pic, alt };
    });

    root.className = 'lightbox' + (single ? ' one-photo' : '');
    const album = !!items[0].story;
    if (album) root.classList.add('letter-room');
    if (sequence) root.classList.add('photographer');
    root.setAttribute('aria-label', label);
    const hand = say('方向键平移', 'Arrows to pan');
    const zoomKeys = hand + say('，按 0 适屏', ' · 0 to fit');
    const fitLabel = say('适屏', 'Fit');
    root.innerHTML = `<div class="viewer">
      <div class="viewer-top">
        ${button('close', say('关闭大图', 'Close viewer'), 'data-close')}
        <p class="viewer-name"><span class="view-title">${escape(label)}</span>${sequence ? '<span class="view-credit">' + credit + '</span>' : ''}</p>
        <span class="pan-keys" aria-hidden="true">${hand}<span>${say('，按 0 还原', ' · 0 to fit')}</span></span>
        <div class="glass">
          ${button('minus', say('缩小', 'Zoom out'), 'data-less')}
          <button type="button" class="zoom-percent" data-fit aria-label="${say('还原画面', 'Fit to screen')}">${fitLabel}</button>
          ${button('plus', say('放大', 'Zoom in'), 'data-more')}
        </div>
      </div>
      <div class="picture-well" tabindex="0" role="group" aria-label="${say('点画面或空白处关闭。双指缩放。左右切换，放大后用方向键平移。按 0 还原。', 'Tap to close. Pinch or press plus to zoom. Arrows change the picture. When zoomed, use arrows to pan and 0 to fit.')}">
        ${image(items[options.index || 0], { className: 'big-print', loading: 'eager' })}
        <span class="picture-loading" hidden>${say('正在加载照片…', 'Loading photograph…')}</span>
        <button type="button" hidden class="retry">${say('重新加载照片', 'Reload image')}</button>
      </div>
      ${
        single
          ? ''
          : button(
              'back',
              album ? say('上一枚', 'Previous stamp') : say('上一张', 'Previous photograph'),
              'data-prev'
            ) +
            button(
              'next',
              album ? say('下一枚', 'Next stamp') : say('下一张', 'Next photograph'),
              'data-next'
            )
      }
      <div class="viewer-foot">
        <div class="viewer-line" aria-live="polite" aria-atomic="true">
          <span class="viewer-cap"></span><span class="viewer-count" dir="ltr"></span>
        </div>
        ${
          single
            ? ''
            : '<div class="contact-row" role="group" aria-label="' +
              (album ? say('选择邮票', 'Choose stamp') : say('选择照片', 'Choose photograph')) +
              '">' +
              photos
                .map(
                  ({ pic, alt }, i) =>
                    '<button type="button" aria-label="' +
                    (i + 1) +
                    '. ' +
                    escape(alt) +
                    '" data-pick="' +
                    i +
                    '">' +
                    image(pic, { thumb: pic.thumbnail !== false, loading: 'eager', alt: '' }) +
                    '</button>'
                )
                .join('') +
              '</div>'
        }
      </div>
    </div>`;
    const holder = q('.picture-well'),
      photo = q('.big-print'),
      retry = q('.retry');
    const row = q('.contact-row'),
      tip = q('.zoom-percent');
    const dots = Array.from(root.querySelectorAll('[data-pick]'));
    const points = new Map();
    let index = -1,
      zoom = 1,
      x = 0,
      y = 0,
      tapToClose = false,
      gesture = null;
    let dw = 1,
      dh = 1,
      dx = 0,
      beforeX = 0,
      beforeY = 0,
      raf = 0,
      dead = false,
      version = 0,
      anim = null,
      frame = 0;
    let resize;

    let flight;
    function settle() {
      if (!flight) return;
      flight.cancel();
      flight = null;
      holder.classList.remove('travelling');
      lifted.item.classList.remove('borrowed');
    }
    function depart() {
      if (!lifted) return;
      const start = photo.getBoundingClientRect();
      if (!start.width) return;
      lifted.item.classList.add('borrowed');
      holder.classList.add('travelling');
      const phase = {
        duration: 457,
        easing: 'cubic-bezier(.23,.65,.18,1)',
        fill: 'both'
      };
      const from = { transform: movement(lifted, start) },
        arrive = { transform: 'none' };
      if (lifted.circle) {
        from.clipPath = lifted.circle;
        arrive.clipPath = 'circle(71% at 50% 50%)';
        phase.duration = 543;
      }
      flight = photo.animate([from, arrive], phase);
      flight.finished.then(settle, settle);
    }

    // Two leaves are enough, even for a long roll. When a finger changes
    // direction the neighbour must change, too. Never narrow a portrait
    // to match the photo on the other side.
    let neighbour,
      waitingPrint,
      relax,
      dy = 0;
    const translate = (offset) => 'translate3d(' + offset + 'px,0,0)';
    const pitch = () => holder.clientWidth + 16;
    function aside(i) {
      const img = new Image();
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      img.className = 'other-print';
      img.decoding = 'async';
      img.draggable = false;
      img.src = imageURL(items[i]);
      img.onerror = () => {
        img.style.visibility = 'hidden';
      };
      holder.insertBefore(img, photo);
      return img;
    }
    function still() {
      relax?.();
      anim?.cancel();
      anim = null;
      neighbour?.remove();
      neighbour = null;
    }
    function slide(tx, ty) {
      if (!gesture.single || prefers.matches) return;
      if (!gesture.axis) {
        if (Math.max(abs(tx), abs(ty)) < 5) return;
        gesture.axis = abs(tx) > abs(ty) ? 'x' : 'y';
      }
      if (gesture.axis === 'y') {
        dy = clamp(ty * 0.69, 0, holder.clientHeight * 0.31);
      } else if (!single) {
        dx = clamp(tx, -pitch(), pitch());
        const ahead = dx <= 0 ? 1 : -1;
        if (!neighbour || neighbour.side !== ahead) {
          neighbour?.remove();
          neighbour = aside((index + ahead + n) % n);
          neighbour.side = ahead;
        }
      }
    }
    function changeOver(which, swipe, old, previous, start) {
      still();
      if (
        !old ||
        prefers.matches ||
        photo.style.visibility ||
        !photo.naturalWidth ||
        zoom > 1 ||
        !retry.hidden
      )
        return;
      const direction = which > previous ? 1 : -1;
      const travel = swipe ? pitch() : Math.min(42, holder.clientWidth * 0.065);
      const offset = direction * travel;
      start = swipe ? start : 0;
      const duration = swipe ? clamp(104 + 302 * (1 - abs(start) / travel), 164, 358) : 292;
      const timing = { duration, easing: 'cubic-bezier(.22,.64,.27,1)', fill: 'both' };
      const fade = old.animate(
        [
          { transform: translate(start), opacity: 1 },
          { transform: translate(-offset), opacity: swipe ? 1 : 0 }
        ],
        timing
      );
      const take = photo.animate(
        [
          { transform: translate(start + offset), opacity: swipe ? 1 : 0.05 },
          { transform: 'none', opacity: 1 }
        ],
        timing
      );
      function stop() {
        if (relax !== stop) return;
        relax = null;
        fade.cancel();
        take.cancel();
        old.remove();
      }
      relax = stop;
      take.finished.then(stop, stop);
      return true;
    }
    function returnGesture() {
      if (neighbour) {
        const neighbourSide = neighbour.side;
        const current = neighbour;
        neighbour = null;
        const leave = current.animate(
          [
            { transform: translate(dx + neighbourSide * pitch()) },
            { transform: translate(neighbourSide * pitch()) }
          ],
          { duration: 283, easing: 'cubic-bezier(.22,.72,.22,1)', fill: 'both' }
        );
        function stop() {
          if (relax !== stop) return;
          relax = null;
          leave.cancel();
          current.remove();
        }
        relax = stop;
        leave.finished.then(stop, stop);
      }
      dx = dy = 0;
      photo.classList.add('gentle');
      schedule();
    }
    function reset() {
      settle();
      still();
      gesture = null;
      points.clear();
      holder.classList.remove('holding');
      dx = dy = 0;
      schedule();
    }

    function limits() {
      const lx = Math.max(0, (zoom * dw - holder.clientWidth) / 2);
      const ly = Math.max(0, (zoom * dh - holder.clientHeight) / 2);
      x = clamp(x, -lx, lx);
      y = clamp(y, -ly, ly);
    }
    function paint() {
      raf = 0;
      if (dead) return;
      limits();
      const shrink = dy > 0 ? 1 - 0.12 * clamp(dy / 180, 0, 1) : 1;
      photo.style.transform =
        'translate3d(' + (x + dx) + 'px,' + (y + dy) + 'px,0) scale(' + zoom * shrink + ')';
      if (neighbour) neighbour.style.transform = translate(dx + neighbour.side * pitch());
      holder.classList.toggle('magnified', zoom > 1.002);
      const val = zoom > 1.001 ? Math.round(zoom * 100) / 100 + '×' : fitLabel;
      if (tip.textContent !== val) {
        tip.textContent = val;
        tip.setAttribute(
          'aria-label',
          zoom > 1.001 ? val + ' ' + zoomKeys : say('适应屏幕', 'Fit to screen')
        );
        if (
          (zoom <= 1.001 && document.activeElement === q('[data-less]')) ||
          (zoom >= 5.99 && document.activeElement === q('[data-more]'))
        )
          tip.focus({ preventScroll: true });
      }
      q('[data-less]').disabled = zoom <= 1.001;
      q('[data-more]').disabled = zoom >= 5.99;
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(paint);
    }
    function measure() {
      if (dead) return;
      const [a, b] = items[index].ar.split('/').map(Number);
      const ratio = a / b;
      dw = Math.min(holder.clientWidth * (album ? 0.855 : 1), holder.clientHeight * ratio);
      dh = dw / ratio;
      photo.style.width = dw + 'px';
      photo.style.height = dh + 'px';
      paint();
    }
    function scale(next, cx, cy, immediate = false) {
      settle();
      still();
      dx = dy = 0;
      const r = holder.getBoundingClientRect();
      const px = cx === undefined ? 0 : cx - r.left - r.width * 0.5;
      const py = cy === undefined ? 0 : cy - r.top - r.height * 0.5;
      next = clamp(next, 1, 6);
      const k = next / zoom;
      x = px - (px - x) * k;
      y = py - (py - y) * k;
      zoom = next;
      if (zoom < 1.002) {
        x = 0;
        y = 0;
        zoom = 1;
      }
      photo.classList.toggle('gentle', !immediate && !prefers.matches);
      schedule();
    }
    function syncRow() {
      const dot = dots[index];
      if (!row || !dot) return;
      dots.forEach((el, i) => {
        el.setAttribute('aria-pressed', String(i === index));
        el.tabIndex = i === index ? 0 : -1;
      });
      row.scrollTo({
        left: dot.offsetLeft + dot.offsetWidth / 2 - row.clientWidth / 2,
        behavior: prefers.matches ? 'instant' : 'smooth'
      });
    }
    function set(which, force = false, swipe = false) {
      if (dead) return;
      const i = ((which % n) + n) % n;
      if (index === i && !force) return;
      settle();
      still();
      const show = index !== -1;
      const start = dx;
      const canSlide = zoom <= 1.001;
      // Keep a single decoded print while a cold request is pending.
      // Starting the outgoing animation now would leave an empty well
      // whenever the download takes longer than its 292 ms duration.
      if (!waitingPrint && show && photo.naturalWidth && !photo.style.visibility) {
        waitingPrint = aside(index);
        waitingPrint.index = index;
        waitingPrint.style.width = photo.style.width;
        waitingPrint.style.height = photo.style.height;
        waitingPrint.style.transform = photo.style.transform;
      }
      const held = waitingPrint;
      const token = ++version;
      index = i;
      bookmark.options.index = i;
      const { pic, alt } = photos[index];
      zoom = 1;
      x = y = dx = dy = 0;
      gesture = null;
      tapToClose = false;
      holder.classList.remove('holding');
      points.clear();
      photo.classList.remove('gentle');
      photo.alt = alt;
      retry.hidden = true;
      holder.setAttribute('aria-busy', 'true');
      q('.picture-loading').hidden = false;
      if (show) photo.style.visibility = 'hidden';
      const heading = t(pic.cap) || t(pic.title) || '';
      q('.view-title').textContent = pic.place && heading ? heading : label;
      address(i, pic);
      const caption = q('.viewer-cap');
      if (pic.story) {
        const entry = Book.byKey[pic.story];
        // The number drawn on a stamp identifies its film frame. The
        // counter below the print is the position within this album.
        q('.view-title').textContent = say(
          '手记邮票 · 胶片第 ' + entry.no + ' 格',
          'Stamp · Film frame ' + entry.no
        );
        const action = say('阅读手记', 'Read journal');
        const selection = t(entry.context) + say('　', ' · ') + heading;
        const keep = caption.contains(document.activeElement);
        caption.innerHTML = `<a class="read-letter" ${Print.attrs(entry)} aria-label="${action} ${escape(selection)}"><span>${escape(selection)}</span>${Print.icon('next')}</a>`;
        const link = caption.firstElementChild;
        if (keep) link.focus({ preventScroll: true });
        link.addEventListener('click', (e) => {
          if (!Print.isPrimary(e) || entry.id !== byId('reader').querySelector('.story')?.dataset.journey)
            return;
          e.preventDefault();
          close();
        });
      } else caption.textContent = pic.place ? t(pic.place) : heading;
      if (pic.place && pic.date) {
        const date = document.createElement('time');
        date.dateTime = pic.date;
        date.textContent = pic.date.replaceAll('-', '.');
        caption.append(date);
      }
      q('.viewer-count').textContent = single ? '' : pad(i + 1) + ' / ' + pad(n);
      measure();
      syncRow();
      const url = imageURL(pic);
      let loaded = false;
      photo.onload = async () => {
        if (loaded || token !== version || dead) return;
        loaded = true;
        await photo.decode().catch(() => {});
        if (token !== version || dead) return;
        photo.style.visibility = '';
        holder.removeAttribute('aria-busy');
        q('.picture-loading').hidden = true;
        if (waitingPrint === held) waitingPrint = null;
        const changing = canSlide && changeOver(which, swipe, held, held?.index, start);
        if (!changing) held?.remove();
        if (!prefers.matches && !changing && (show || !lifted))
          anim = photo.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
        if (n > 1)
          for (const j of [(i + 1) % n, (i + n - 1) % n]) {
            const img = new Image();
            img.decoding = 'async';
            img.fetchPriority = 'low';
            img.src = imageURL(items[j]);
          }
      };
      photo.onerror = () => {
        if (token !== version || dead) return;
        settle();
        still();
        holder.removeAttribute('aria-busy');
        q('.picture-loading').hidden = true;
        retry.hidden = false;
        photo.style.visibility = 'hidden';
      };
      // WebKit can reuse a failed load if the assigned URL has not
      // changed. Clear only that failed request on an explicit retry.
      if (force) photo.removeAttribute('src');
      photo.src = url;
      if (photo.complete && photo.naturalWidth) photo.onload();
      onIndex?.(i);
    }
    function step(by, swipe = false) {
      if (single || dead) return;
      const keep = dots.includes(document.activeElement);
      set(index + by, false, swipe);
      if (keep) dots[index].focus({ preventScroll: true });
    }
    function close(skipReturn = false, fromHistory = false) {
      if (dead) return;
      const retreat =
        !relax &&
        !neighbour &&
        !skipReturn &&
        !prefers.matches &&
        zoom === 1 &&
        !dx &&
        photo.naturalWidth &&
        !photo.style.visibility &&
        !document.hidden;
      const rect = retreat ? photo.getBoundingClientRect() : null;
      settle();
      dead = true;
      active = null;
      if (sequence) document.title = articleTitle;
      events.abort();
      resize.disconnect();
      points.clear();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(frame);
      still();
      waitingPrint?.remove();
      waitingPrint = null;
      photo.onload = photo.onerror = null;
      root.close();
      root.replaceChildren();
      html.classList.remove('viewing');
      Print.surround();
      if (rect) putBack(photo, rect, onPage(source, items[index]));
      if (!fromHistory && !skipReturn && history.state?.viewer === bookmark.id) {
        if (options.articleURL && !history.state.photoStep) {
          // A shared photograph is already the first history entry in
          // this visit. Closing it must not take the reader off site.
          const article = { ...history.state };
          delete article.viewer;
          history.replaceState(article, '', bookmark.url);
        } else {
          leaving = bookmark;
          history.back();
        }
      }
      if (source?.isConnected) source.focus({ preventScroll: true });
      onClose?.(index);
    }
    active = {
      bookmark,
      close,
      step,
      get index() {
        return index;
      }
    };
    listen(root, 'cancel', (e) => {
      e.preventDefault();
      close();
    });
    listen(q('[data-close]'), 'click', () => close());
    listen(prefers, 'change', reset);
    listen(window, 'resize', reset);
    listen(retry, 'click', () => set(index, true));
    if (!single) {
      listen(q('[data-prev]'), 'click', () => step(-1));
      listen(q('[data-next]'), 'click', () => step(1));
      dots.forEach((dot, i) => listen(dot, 'click', () => set(i)));
    }
    listen(q('[data-more]'), 'click', () => scale(zoom * 1.45));
    listen(q('[data-less]'), 'click', () => scale(zoom / 1.45));
    listen(q('[data-fit]'), 'click', () => scale(1));
    let lastChange = -Infinity;
    listen(root, 'keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // Once magnified, the arrow keys move the viewport. Keep the
      // thumbnail strip and explicit previous/next buttons for browsing.
      if (zoom > 1.001 && !e.target.closest('.contact-row') && !e.shiftKey) {
        const byX = clamp(holder.clientWidth * 0.12, 44, 176);
        const byY = clamp(holder.clientHeight * 0.14, 40, 160);
        const direction = {
          ArrowLeft: [byX, 0],
          ArrowRight: [-byX, 0],
          ArrowUp: [0, byY],
          ArrowDown: [0, -byY],
          PageUp: [0, holder.clientHeight * 0.76],
          PageDown: [0, -holder.clientHeight * 0.76]
        }[e.key];
        if (direction) {
          e.preventDefault();
          e.stopPropagation();
          if (points.size) return;
          settle();
          still();
          dx = dy = 0;
          photo.classList.remove('gentle');
          x += direction[0];
          y += direction[1];
          schedule();
          return;
        }
      }
      const fn = {
        ...(e.target === holder ? { Enter: () => close(), ' ': () => close() } : {}),
        ArrowLeft: () => step(-1),
        ArrowRight: () => step(1),
        Home: () => set(0),
        End: () => set(n - 1),
        '+': () => scale(zoom * 1.45),
        '=': () => scale(zoom * 1.45),
        '-': () => scale(zoom / 1.45),
        0: () => scale(1),
        Escape: close
      }[e.key];
      if (fn) {
        e.preventDefault();
        e.stopPropagation();
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          if (e.repeat && performance.now() - lastChange < 202) return;
          lastChange = performance.now();
        }
        fn();
      }
    });
    listen(
      holder,
      'wheel',
      (e) => {
        if (e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        scale(zoom * Math.exp(clamp(-e.deltaY * 0.0022, -0.39, 0.39)), e.clientX, e.clientY, true);
      },
      { passive: false }
    );
    function multi() {
      const [a, b] = points.values();
      return {
        dist: Math.max(5, Math.hypot(a.x - b.x, a.y - b.y)),
        x: 0.5 * (a.x + b.x),
        y: 0.5 * (a.y + b.y)
      };
    }
    listen(holder, 'pointerdown', (e) => {
      tapToClose = false;
      if (e.button !== 0 || e.target.closest('button')) return;
      settle();
      still();
      holder.setPointerCapture(e.pointerId);
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      holder.classList.add('holding');
      photo.classList.remove('gentle');
      if (points.size === 1) {
        beforeX = x;
        beforeY = y;
        dx = dy = 0;
        gesture = { x: e.clientX, y: e.clientY, t: e.timeStamp, single: true };
      } else {
        gesture.single = false;
        dx = dy = 0;
        schedule();
      }
    });
    listen(holder, 'pointermove', (e) => {
      if (!points.has(e.pointerId) || !gesture) return;
      if (gesture.single && Math.hypot(e.clientX - gesture.x, e.clientY - gesture.y) > 8)
        gesture.moved = true;
      const two = points.size === 2,
        old = two ? multi() : null;
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (two) {
        const next = multi();
        scale((zoom * next.dist) / old.dist, old.x, old.y, true);
        x += next.x - old.x;
        y += next.y - old.y;
        schedule();
      } else if (points.size === 1) {
        if (zoom > 1) {
          x = beforeX + e.clientX - gesture.x;
          y = beforeY + e.clientY - gesture.y;
        } else slide(e.clientX - gesture.x, e.clientY - gesture.y);
        schedule();
      }
    });
    function release(e) {
      if (!gesture || !points.has(e.pointerId)) return;
      points.delete(e.pointerId);
      if (points.size > 0) {
        const [p] = points.values();
        beforeX = x;
        beforeY = y;
        gesture = { ...p, t: e.timeStamp, single: false };
        return;
      }
      const g = gesture;
      gesture = null;
      holder.classList.remove('holding');
      if (e.type !== 'pointerup' || !g.single) {
        returnGesture();
        return;
      }
      const vx = e.clientX - g.x,
        vy = e.clientY - g.y;
      const quick = e.timeStamp - g.t < 196;
      if (
        !single &&
        zoom === 1 &&
        g.axis !== 'y' &&
        abs(vx) > Math.max(quick ? 22 : clamp(holder.clientWidth * 0.14, 44, 90), abs(vy) * 1.12)
      ) {
        step(vx > 0 ? -1 : 1, abs(dx) > 4);
        return;
      }
      if (zoom === 1 && g.axis !== 'x' && vy > (quick ? 48 : 96) && vy > abs(vx) * 1.4) {
        close();
        return;
      }
      returnGesture();
      tapToClose = !g.moved && Math.hypot(vx, vy) <= 8 && e.timeStamp - g.t < 520;
    }
    // Wait for the browser click before removing the dialog. It must not
    // be delivered to the print or link that was underneath it.
    listen(root, 'click', (e) => {
      if (
        e.defaultPrevented ||
        e.target.closest('button, a, .contact-row, .viewer-line, .viewer-name, .glass')
      )
        return;
      if (holder.contains(e.target) && e.detail && !tapToClose) return;
      if (
        !e.target.closest('.picture-well') &&
        !e.target.matches('.viewer, .viewer-foot, .viewer-top, dialog')
      )
        return;
      e.preventDefault();
      e.stopPropagation();
      close();
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(holder, type, release);
    resize = new ResizeObserver(() => {
      measure();
      syncRow();
    });
    html.classList.add('viewing');
    Print.surround();
    root.showModal();
    if (pageId && !revisit) {
      try {
        const state = { ...history.state, viewer: bookmark.id };
        if (options.articleURL) {
          history.replaceState(state, '');
        } else {
          // Refreshing a picture first opened from the article must
          // reuse the step already made for it, including on Forward.
          if (options.fragment) state.photoStep = true;
          history.pushState(state, '');
        }
      } catch {
        // A sandboxed document can forbid history changes.
      }
    }
    lastPage = bookmark;
    set(options.index || 0);
    depart();
    resize.observe(holder);
    frame = requestAnimationFrame(() => {
      measure();
      syncRow();
    });
    q('[data-close]').focus({ preventScroll: true });
    return active;
  }

  window.Light = {
    open,
    handleHistory,
    get source() {
      return active?.bookmark.options.source;
    },
    stamps(entry, source) {
      return open({
        source,
        items: Book.letters,
        index: Book.letters.indexOf(entry.letter),
        title: say('手记邮票', 'Travel stamps')
      });
    },
    close: () => active?.close(true),
    get active() {
      return active;
    }
  };
})();
