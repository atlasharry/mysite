/* The map and the geographical index point to the same fifteen journals.
   Screen-space grouping keeps neighbouring pins individually reachable. */
(() => {
  'use strict';
  const { say, text, attrs, t, route, icon, button, image, prefers } = Print;
  const { journals, byId } = Book;
  const clamp = (x, min, max) => Math.max(min, Math.min(x, max));
  const points = journals.map((it) => ({
    x: ((it.location.lon + 180) * 1000) / 360,
    y: ((90 - it.location.lat) * 500) / 180,
    id: it.id
  }));
  let enhanced = null;
  function coastline() {
    if (window.WORLD_MAP_PATH_DETAIL) return Promise.resolve(window.WORLD_MAP_PATH_DETAIL);
    if (!enhanced)
      enhanced = new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'js/worldmap-detail.js';
        script.onload = () => resolve(window.WORLD_MAP_PATH_DETAIL);
        script.onerror = () => {
          enhanced = null;
          resolve(null);
        };
        document.head.append(script);
      });
    return enhanced;
  }
  let selected = 'xinjiang';

  // Two arrangements of the same fifteen prints. Each position is a
  // centre, paper width, tilt and order in the stack. The measurements
  // include the real aspect of the print and room for the tape at its head.
  const mounts = {
    norway: [3, [10.35, 15.54, 17.68, -5.91, 8], [13.71, 8.23, 24.26, -5.26, 9]],
    hongkong: [0, [25.13, 15.72, 16.94, 3.95, 7], [37.97, 8.88, 24.81, 4.36, 8]],
    goldcoast: [0, [74.73, 15.1, 17.69, -4.84, 7], [62.2, 9.15, 25.94, -3.94, 9]],
    chongqing: [-3, [89.64, 15.52, 17.73, 6.75, 8], [86.29, 8.36, 24.32, 5.31, 8]],
    neijiang: [0, [7.25, 39.62, 10.91, -5.11, 6], [10.73, 37.82, 17.58, -4.49, 5]],
    busan: [5, [23.45, 38.09, 18.75, -4.12, 5], [12.74, 21.12, 22.51, 4.81, 6]],
    iceland: [-5, [76.74, 37.48, 19.65, 4.98, 5], [86.81, 21.06, 23.62, 4.66, 7]],
    hangzhou: [0, [92.44, 39.42, 11.83, -4.85, 6], [88.87, 37.12, 18.5, 4.36, 6]],
    qatar: [0, [24.88, 60.76, 17.55, 6.51, 3], [12.16, 53.9, 21.51, -6.34, 4]],
    suzhou: [0, [10.09, 62.81, 17.86, 3.58, 4], [13.46, 67.08, 23.92, 5.27, 3]],
    xinjiang: [6, [75.06, 59.75, 18.16, -5.54, 4], [87.78, 53.33, 21.59, -5.17, 4]],
    route66: [-4, [89.85, 61.24, 17.92, 4.25, 3], [86.56, 66.63, 24.15, 5.52, 3]],
    southafrica: [0, [10.52, 84.14, 18.08, -4.62, 1], [16.98, 88.71, 30.38, -4.56, 2]],
    middletown: [4, [25.25, 83.71, 17.92, 5.64, 2], [45.4, 88.29, 30.38, 4.78, 1]],
    newzealand: [0, [83.53, 83.15, 20.93, -3.71, 2], [78.42, 87.72, 35.45, -3.96, 2]]
  };

  function worktable() {
    const printed = Object.entries(mounts)
      .map(([id, [tape, ...positions]]) => {
        const entry = byId[id];
        const vertical = id === 'neijiang' || id === 'hangzhou';
        const source = vertical ? entry.prints[0] : entry.picture;
        const style = positions
          .map(
            ([x, y, width, angle, layer], i) =>
              `--x${i}:${x}%;--y${i}:${y}%;--w${i}:${width};--r${i}:${angle}deg;--p${i}:${layer}`
          )
          .join(';');
        const name = entry.context.en;
        const details =
          say('在地图上找到' + t(entry.context) + '，', 'Locate ') + name + say('，', ', ') + t(entry.title);
        return `<button type="button" class="table-print${tape ? ' held' : ''}" data-view="${id}"
         style="${style};--tape:${tape}deg" aria-label="${Print.escape(details)}"
         aria-controls="trip-selected" aria-pressed="false">
        <span class="paper-mount" data-bearing>
          ${image(source, { thumb: id !== 'newzealand', alt: '', chapter: 'travel' })}
          <span class="scribble" lang="en"><span>${Print.escape(name)}</span></span>
        </span>
      </button>`;
      })
      .join('');
    const labels = ['middletown', 'busan', 'newzealand']
      .map((id) => {
        const label = say('翻阅邮票，', 'Browse stamps, ') + t(byId[id].context);
        return `<button type="button" class="desk-stamp" data-stamp="${id}" data-bearing
        aria-haspopup="dialog" aria-label="${Print.escape(label)}">
        ${image(byId[id].letter, { thumb: true, alt: '', chapter: 'travel' })}
      </button>`;
      })
      .join('');
    return `<div class="collection" role="group" aria-label="${say('选择照片定位', 'Choose a photograph to locate it')}">${printed}${labels}</div>`;
  }

  function hangPrints(desk, listen, { choose, mark, previewPlace, releasePlace }) {
    const gallery = Array.from(desk.querySelectorAll('.table-print'));
    const feature = desk.querySelector('.lead-trip');
    const table = desk.querySelector('.collection');
    let lifted = null,
      lastSelect = -Infinity,
      preview = 0;
    let x = -1,
      y = -1;
    function lower() {
      clearTimeout(preview);
      preview = 0;
      lifted?.classList.remove('in-hand');
      lifted = null;
      releasePlace();
    }
    function lift(print) {
      if (lifted === print || !print.isConnected || !print.clientWidth || window.Light.active) return;
      lower();
      lifted = print;
      const edge = table.getBoundingClientRect();
      const box = print.getBoundingClientRect();
      const pad = clamp(edge.width * 0.009, 4, 12);
      const k = edge.width < 660 ? 1.059 : 1.082;
      const tilt = (parseFloat(getComputedStyle(print).getPropertyValue('--tilt')) * 0.16 * Math.PI) / 180;
      const sin = Math.abs(Math.sin(tilt)),
        cos = Math.cos(tilt);
      const dx = (k * (cos * box.width + sin * box.height) - box.width) * 0.5;
      const dy = (k * (cos * box.height + sin * box.width) - box.height) * 0.5;
      const tape = print.classList.contains('held')
        ? -parseFloat(getComputedStyle(print.firstElementChild, '::after').top) * k
        : 0;
      const moveX = clamp(0, edge.left + pad + dx - box.left, edge.right - pad - dx - box.right);
      const moveY = clamp(0, edge.top + pad + dy + tape - box.top, edge.bottom - pad - dy - box.bottom);
      print.style.setProperty('--move-x', Math.round(moveX) + 'px');
      print.style.setProperty('--move-y', Math.round(moveY) + 'px');
      print.style.setProperty('--zoom-print', String(k));
      print.classList.add('in-hand');
    }
    function fit(print) {
      const board = desk.getBoundingClientRect();
      const bar = Print.header.getBoundingClientRect().bottom;
      const b = print.getBoundingClientRect();
      const title = feature.getBoundingClientRect();
      const globe = desk.querySelector('.map-body').getBoundingClientRect();
      const k = Number(print.style.getPropertyValue('--zoom-print')) || 1;
      const lift = parseFloat(print.style.getPropertyValue('--move-y')) || 0;
      const over = (k - 1) * b.height * 0.5 + 2;
      const lower = Math.max(title.bottom, b.bottom + lift + over);
      const upper = Math.min(globe.top, b.top + lift - over);
      // At either end of a short screen, move just enough to keep the
      // instrument, link and selected print readable at the same time.
      const top = upper - bar - 5;
      const bottom = lower - innerHeight + 5;
      const desired = top < 0 ? top : bottom > 0 ? bottom : 0;
      const delta = clamp(desired, board.top - bar, Math.max(board.top - bar, board.bottom - innerHeight));
      if (Math.abs(delta) > 2) scrollBy({ top: delta, behavior: prefers.matches ? 'instant' : 'smooth' });
    }
    function select(print) {
      const place = print.dataset.view;
      if (selected === place && print.dataset.location && performance.now() - lastSelect > 330) {
        feature.click();
        return;
      }
      lastSelect = performance.now();
      lift(print);
      choose(place);
      mark(print);
      fit(print);
    }
    function glance(print, keyboard = false) {
      const origin = scrollY;
      previewPlace(
        print.dataset.view,
        true,
        () =>
          lifted === print &&
          print.isConnected &&
          !window.Light.active &&
          (keyboard
            ? document.activeElement === print
            : Math.abs(scrollY - origin) < 4 && print.contains(document.elementFromPoint(x, y))),
        keyboard
      );
    }
    for (const print of gallery) {
      listen(print, 'pointermove', (e) => {
        if (e.pointerType !== 'mouse' || e.buttons || (e.clientX === x && e.clientY === y)) return;
        // Wait for a resting pointer, not just time inside a large photo.
        if ((lifted === print || preview) && Math.hypot(e.clientX - x, e.clientY - y) < 4) return;
        x = e.clientX;
        y = e.clientY;
        if (lifted === print) {
          glance(print);
          return;
        }
        clearTimeout(preview);
        const origin = scrollY;
        preview = setTimeout(() => {
          preview = 0;
          if (Math.abs(scrollY - origin) > 3 || !print.contains(document.elementFromPoint(x, y))) return;
          lift(print);
          glance(print);
        }, 117);
      });
      listen(print, 'pointerleave', lower);
      listen(print, 'pointercancel', lower);
      listen(print, 'focus', () => {
        if (print.matches(':focus-visible')) {
          lift(print);
          glance(print, true);
        }
      });
      listen(print, 'blur', lower);
      listen(print, 'dragstart', (e) => e.preventDefault());
      listen(print, 'click', () => select(print));
    }
    listen(desk.querySelector('.stamp-index'), 'click', (e) => Light.stamps(byId[selected], e.currentTarget));
    for (const stamp of desk.querySelectorAll('[data-stamp]'))
      listen(stamp, 'click', () => Light.stamps(byId[stamp.dataset.stamp], stamp));
    listen(window, 'resize', lower, { passive: true });
    listen(window, 'blur', lower);
    listen(window, 'keydown', (event) => {
      if (event.key === 'Escape') lower();
    });
    return lower;
  }

  let view = { x: 500, y: 240, z: 1 };
  function mount(root) {
    const id = 'mapWrap';
    // Preserve an open desk across translations. Its width belongs to
    // the map, independent of the language printed on the controls.
    const heldPlace = root.querySelector('.table-print[data-location]')?.dataset.view;
    const alreadyOpen =
      !!root.querySelector('.travel-table.unfolded') &&
      !!window.DecompressionStream &&
      !navigator.connection?.saveData;
    const mapTitle = say('旅行地图', 'Map of the journeys');
    const full = say('显示世界地图', 'Show the whole world');
    const index = say('按地点选择手记', 'Choose a journal by place');
    const controls = say('拖动地图，双击放大', 'Drag the map and double-click to zoom');
    const detail = say('阅读手记', 'Read journal');
    const onDesk = say('点照片，转动地球仪', 'Pick a photo to turn the globe');
    const onMap = say('点照片，查看位置', 'Pick a photo to locate it');
    const readIt = say('再点一次，读手记', 'Select it again to read');
    const onChart = say('数字表示邻近的地点数', 'Numbers group nearby places');
    Print.setPage(
      root,
      `<div class="desk-track"><div class="desk-stage"><div class="travel-table${alreadyOpen ? ' unfolded' : ''}" id="${id}">
      <div class="atlas-pair">
        <div class="atlas-dock">
        <div class="travel-centre">
          <div class="table-title">
            <h2 id="atlas-title">${say('旅行手记', 'Journals')}</h2>
            <p>${onMap}</p>
          </div>
          <div class="map-plate" role="group" aria-label="${mapTitle}">
            <div class="map-body" tabindex="0" role="group" aria-label="${controls}">
              <svg class="chart" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                <path class="continent" vector-effect="non-scaling-stroke" d="${window.WORLD_MAP_PATH}"/>
              </svg>
              <div class="pins"></div>
              <div class="world-pins" hidden></div>
            </div>
            <a class="lead-trip" id="trip-selected" ${attrs(byId[selected])}>
              <div class="location-label" aria-live="polite" aria-atomic="true"></div>
            </a>
            <div class="map-tools">
              <button type="button" class="link stamp-index" aria-haspopup="dialog">${say('邮票册', 'Stamps')}${icon('pages')}</button>
              <div class="projection-switch" hidden>
                <button type="button" class="link"></button>
                ${button('recenter', say('对准所选地点', 'Face selected place'), 'data-recenter')}
              </div>
              <div class="map-scale">
                ${button('minus', say('缩小地图', 'Zoom out on map'), 'data-map-out')}
                ${button('plus', say('放大地图', 'Zoom in on map'), 'data-map-in')}
                ${button('fit', full, 'data-map-fit')}
              </div>
            </div>
          </div>
          <small class="atlas-credit"><span class="credit-type">${say('地形', 'Relief')}　</span><a aria-label="GEBCO 2025" title="GEBCO 2025" href="https://doi.org/10.5285/37c52e96-24ea-67ce-e063-7086abc05f29" target="_blank" rel="noopener noreferrer">GEBCO<span class="credit-year">&nbsp;2025</span></a>　·　<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a></small>
        </div>
        </div>
        ${worktable()}
      </div>
    </div></div></div>`
    );

    const q = (s) => root.querySelector(s);
    const desk = q('.travel-table');
    const collection = q('.collection');
    const reveal = q('.projection-switch button');
    const guide = q('.table-title p');
    const events = new AbortController();
    const listen = (node, event, fn, opts = {}) =>
      node.addEventListener(event, fn, { ...opts, signal: events.signal });
    // Do not strand an empty paper window if a single connection drops.
    // Only the other size of this same public print can stand in. A
    // reader who requested data saving never downloads a larger image.
    listen(
      collection,
      'error',
      (event) => {
        const photo = event.target;
        if (!photo.matches('img') || photo.dataset.originalPrint || window.personalAssets) return;
        const file = photo.getAttribute('src');
        if (!/^(assets\/travel|art\/letters)\/[\w/-]+\.webp$/.test(file)) return;
        photo.dataset.originalPrint = file;
        const thumb = file.endsWith('-thumb.webp');
        const alternate = thumb ? file.replace('-thumb.webp', '.webp') : file.replace('.webp', '-thumb.webp');
        photo.src = thumb && navigator.connection?.saveData ? file : alternate;
      },
      { capture: true }
    );
    const map = q('.map-body'),
      chart = q('.chart'),
      pins = q('.pins'),
      continent = q('.continent');
    const minus = q('[data-map-out]'),
      plus = q('[data-map-in]'),
      fit = q('[data-map-fit]');
    const feature = q('.lead-trip'),
      slot = q('.lead-trip'),
      label = q('.location-label');
    const prints = Array.from(root.querySelectorAll('.table-print'));
    let width = 1,
      height = 1,
      density = 1,
      dead = false,
      anim = 0,
      frame = 0,
      pieces = [];
    let dest = { ...view },
      pointer = new Map(),
      catchClick = false,
      down = null;
    const near = matchMedia('(pointer:coarse)');
    let globe;
    const maxZoom = 24;
    let picked = null,
      borrowed = null,
      resting = 0;
    function setGuide(print = null) {
      if (picked && picked !== print) {
        picked.setAttribute('aria-label', picked.dataset.location);
        delete picked.dataset.location;
      }
      picked = print;
      if (picked && !picked.dataset.location) {
        picked.dataset.location = picked.getAttribute('aria-label');
        picked.setAttribute('aria-label', feature.getAttribute('aria-label'));
      }
      const sheet = desk.classList.contains('unfolded');
      guide.textContent = sheet ? onChart : print ? readIt : globe?.available ? onDesk : onMap;
    }
    function spread(open) {
      desk.classList.toggle('unfolded', open);
      collection.inert = open;
      // Opening the map keeps the last photograph in the visitor's
      // hand. A new pin selection can still replace it.
      releasePlace();
      setGuide(picked);
    }
    const centre = q('.travel-centre');
    if (alreadyOpen) spread(true);
    listen(desk, 'click', (event) => {
      // The opening button redraws its label. Test the original event
      // path so a click on that label or its icon cannot fold it back.
      if (desk.classList.contains('unfolded') && !event.composedPath().includes(centre)) reveal.click();
    });

    const project = (x, y) => ({
      x: width * 0.5 + (x - view.x) * density * view.z,
      y: height * 0.5 + (y - view.y) * density * view.z
    });

    // A quick crossing on the way to the title or stamps must never
    // replace the place the visitor has picked. Resting on another
    // photograph can still turn the globe for a look. Its borrowed
    // caption ends when the hand leaves, exactly like the lifted print.
    const facing = () => borrowed || selected;
    function releasePlace() {
      clearTimeout(resting);
      if (!borrowed || dead) return;
      borrowed = null;
      globe?.point(selected);
      showCaption(selected);
      setGuide(picked);
    }
    function previewPlace(id, follow = true, remains, keyboard = false) {
      if (!picked) {
        choose(id, false, follow);
        return;
      }
      if (!remains || borrowed === id) return;
      clearTimeout(resting);
      if (selected === id) return;
      resting = setTimeout(() => {
        if (dead || !picked || !remains() || desk.classList.contains('unfolded')) return;
        borrowed = id;
        guide.textContent = keyboard
          ? say('按回车选中这里', 'Press Enter to select')
          : say('点击照片选中这里', 'Click to select this place');
        globe?.point(id);
        showCaption(id);
      }, 360);
    }
    function choose(id, immediate = false, follow = true) {
      if (!byId[id]) return;
      clearTimeout(resting);
      if (follow) globe?.point(id, immediate);
      else globe?.hold(id);
      if (selected === id && !immediate && !borrowed) return;
      borrowed = null;
      selected = id;
      setGuide();
      if (follow && !immediate && !globe?.active && view.z > 1.01 && !pointer.size) {
        const point = points.find((p) => p.id === id);
        const at = project(point.x, point.y);
        if (at.x < 19 || at.x > width - 19 || at.y < 19 || at.y > height - 19) {
          go({ x: point.x, y: point.y, z: Math.min(view.z, 2.18) });
        }
      }
      for (const print of prints) {
        const current = print.dataset.view === id;
        print.setAttribute('aria-pressed', String(current));
        print.classList.toggle('chosen', current);
      }
      showCaption(id);
    }
    function showCaption(id) {
      const item = byId[id];
      feature.href = route(item);
      feature.dataset.frameKey = item.key;
      const where = Print.escape(t(item.context));
      label.innerHTML = `<div><p>${where}<span class="date"> · ${item.year}</span></p>
          <h3${id === 'busan' && Print.lang() === 'zh' ? ' lang="ko"' : ''}>${text(item.title)} ${icon('next')}</h3></div>`;
      feature.setAttribute('aria-label', [detail, t(item.context), t(item.title)].join(say('，', ', ')));
      root.dataset.place = id;
      selectPin();
    }
    function selectPin() {
      globe?.selection();
      for (const part of pieces) part.node.classList.toggle('current', part.ids.includes(facing()));
    }

    const normalize = ({ x, y, z }) => {
      z = clamp(z, 1, maxZoom);
      const boundX = 510 * (1 - 1 / z),
        boundY = 230 * (1 - 1 / z);
      return { x: clamp(x, 500 - boundX, 500 + boundX), y: clamp(y, 240 - boundY, 240 + boundY), z };
    };
    function cluster() {
      let groups = points.map((point) => ({ ...point, ids: [point.id] }));
      const overlap = near.matches || width < 522 ? 45 : 34;
      while (groups.length > 1) {
        let best = Infinity,
          match = null;
        for (let i = 0; i < groups.length - 1; i++) {
          for (let j = i + 1; j < groups.length; j++) {
            const a = groups[i],
              b = groups[j];
            const d = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) * density * view.z;
            if (d < overlap && d < best) {
              best = d;
              match = [i, j];
            }
          }
        }
        if (!match) break;
        const [i, j] = match,
          a = groups[i],
          b = groups[j],
          ids = a.ids.concat(b.ids);
        const mix = (k) => (a[k] * a.ids.length + b[k] * b.ids.length) / ids.length;
        groups[i] = { ids, x: mix('x'), y: mix('y') };
        groups.splice(j, 1);
      }
      return groups;
    }
    function place() {
      globe?.changed();
      const unit = 1 / (density * view.z);
      chart.setAttribute(
        'viewBox',
        [view.x - (width * unit) / 2, view.y - (height * unit) / 2, width * unit, height * unit].join(' ')
      );
      for (const part of pieces) {
        const p = project(part.x, part.y);
        part.node.hidden = p.x < 8 || p.x > width - 8 || p.y < 8 || p.y > height - 8;
        part.node.style.transform = 'translate3d(' + p.x + 'px,' + p.y + 'px,0) translate(-50%,-50%)';
      }
    }
    // Very close pairs (Hangzhou / Suzhou, Neijiang / Chongqing) need
    // explicit labels even after a zoom on a narrow telephone.
    let chooser = null;
    function dismiss(focus = false) {
      if (!chooser) return;
      const target = chooser.trigger;
      chooser.remove();
      chooser = null;
      target.setAttribute('aria-expanded', 'false');
      if (focus && target.isConnected) target.focus({ preventScroll: true });
    }
    function pickGroup(group, node, keyboard, screen) {
      const same = chooser?.trigger === node;
      dismiss();
      if (same) return;
      chooser = document.createElement('nav');
      chooser.className = 'map-pick';
      chooser.trigger = node;
      chooser.setAttribute('aria-label', index);
      chooser.innerHTML = group.ids
        .map((id) => '<a ' + attrs(byId[id]) + '>' + text(byId[id].context) + icon('open') + '</a>')
        .join('');
      map.parentNode.append(chooser);
      node.setAttribute('aria-expanded', 'true');
      const pos = screen || project(group.x, group.y);
      const y = pos.y - chooser.offsetHeight - 17;
      const parent = map.parentNode.getBoundingClientRect();
      const globeRect = map.getBoundingClientRect();
      const origin = globeRect.left - parent.left;
      const top = globeRect.top - parent.top;
      chooser.style.left =
        origin + clamp(pos.x - chooser.offsetWidth / 2, 6, globeRect.width - chooser.offsetWidth - 6) + 'px';
      chooser.style.top =
        clamp(top + (y < 0 ? pos.y + 17 : y), 0, Math.max(0, parent.height - chooser.offsetHeight)) + 'px';
      for (const a of chooser.querySelectorAll('a')) {
        a.onfocus = () => previewPlace(a.dataset.frameKey.split('/')[1], false);
      }
      if (keyboard) chooser.firstElementChild.focus({ preventScroll: true });
    }
    listen(document, 'keydown', (e) => {
      if (e.key !== 'Escape' || document.querySelector('dialog[open]') || !root.offsetWidth) return;
      if (chooser) {
        e.preventDefault();
        dismiss(true);
      } else if (
        desk.classList.contains('unfolded') &&
        root.getBoundingClientRect().bottom > 0 &&
        root.getBoundingClientRect().top < innerHeight &&
        !Print.header.classList.contains('open')
      ) {
        e.preventDefault();
        reveal.click();
        reveal.focus({ preventScroll: true });
      }
    });
    listen(document, 'pointerdown', (e) => {
      if (chooser && !chooser.contains(e.target) && !chooser.trigger.contains(e.target)) dismiss();
    });
    listen(document, 'focusin', (e) => {
      if (chooser && !chooser.contains(e.target) && chooser.trigger !== e.target) dismiss();
    });
    function refresh() {
      dismiss();
      if (dead) return;
      const focus = pins.contains(document.activeElement) ? document.activeElement.dataset.ids : '';
      const groups = cluster();
      const next = groups.map((x) => {
        const group = x.ids.length > 1;
        const node = document.createElement(group ? 'button' : 'a');
        node.dataset.ids = x.ids.join(',');
        node.className = 'pin' + (group ? ' cluster' : '');
        const named = x.ids.map((id) => t(byId[id].context)).join(say('、', ', '));
        if (group) {
          node.type = 'button';
          const grouped = x.ids.length < 4 || view.z > 5.5;
          node.setAttribute(
            'aria-label',
            (grouped ? say('选择手记，', 'Choose a journal, ') : say('放大查看', 'Zoom to ')) + named
          );
          if (grouped) node.setAttribute('aria-expanded', 'false');
          node.onclick = (e) => {
            e.preventDefault();
            if (catchClick) return;
            if (grouped) {
              pickGroup(x, node, e.detail === 0);
              return;
            }
            const subset = points.filter((v) => x.ids.includes(v.id));
            const spread = (k) => Math.max(...subset.map((p) => p[k])) - Math.min(...subset.map((p) => p[k]));
            const z = Math.min(
              (width - 88) / Math.max(spread('x') * density, 1),
              (height - 66) / Math.max(spread('y') * density, 1)
            );
            go({ x: x.x, y: x.y, z: Math.max(view.z * 2.26, z * 0.74) }, e.detail === 0);
          };
        } else {
          const entry = byId[x.ids[0]];
          node.href = route(entry);
          node.dataset.frameKey = entry.key;
          node.setAttribute('aria-label', named + say('，', ', ') + t(entry.title));
          node.onfocus = () => previewPlace(entry.id, false);
          node.onclick = (e) => {
            if (catchClick) e.preventDefault();
          };
        }
        node.title = named;
        node.innerHTML = '<span>' + (group ? x.ids.length : '') + '</span>';
        return { ...x, node };
      });
      pieces = next;
      pins.replaceChildren(...pieces.map((x) => x.node));
      selectPin();
      place();
      map.classList.toggle('zoomed', view.z > 1.002);
      minus.disabled = fit.disabled = view.z <= 1.002;
      plus.disabled = view.z >= maxZoom - 0.02;
      if (focus) {
        const spot = pieces.find((p) => p.node.dataset.ids === focus);
        (spot && !spot.node.hidden ? spot.node : map).focus({ preventScroll: true });
      }
      if (view.z > 1.4 && !globe?.available)
        coastline().then((data) => {
          if (!dead && data && !continent.hasAttribute('data-detail')) {
            continent.setAttribute('data-detail', '');
            continent.setAttribute('d', data);
          }
        });
    }
    function go(next, focus) {
      dismiss();
      dest = normalize(next);
      cancelAnimationFrame(anim);
      const start = { ...view },
        t0 = performance.now();
      const distance = Math.abs(Math.log(dest.z / start.z));
      function tick(now) {
        if (dead) return;
        const p = prefers.matches ? 1 : clamp((now - t0) / (455 + Math.min(1, distance * 0.53) * 205), 0, 1);
        const v = p * p * (3 - 2 * p);
        const z = start.z * Math.pow(dest.z / start.z, v);
        const k = distance < 0.001 ? v : (1 - start.z / z) / (1 - start.z / dest.z);
        view = { x: start.x + (dest.x - start.x) * k, y: start.y + (dest.y - start.y) * k, z };
        place();
        if (p < 1) anim = requestAnimationFrame(tick);
        else {
          view = { ...dest };
          refresh();
          if (focus) (pieces.find((x) => !x.node.hidden)?.node || map).focus({ preventScroll: true });
        }
      }
      anim = requestAnimationFrame(tick);
    }
    function zoom(ratio, px = width / 2, py = height / 2) {
      const z = clamp(dest.z * ratio, 1, maxZoom),
        offset = (1 / dest.z - 1 / z) / density;
      go({ x: dest.x + (px - width * 0.5) * offset, y: dest.y + (py - height * 0.5) * offset, z });
    }
    function reset() {
      go({ x: 500, y: 240, z: 1 });
    }
    minus.onclick = () => zoom(0.55);
    plus.onclick = () => zoom(1.84);
    fit.onclick = reset;
    listen(map, 'dblclick', (e) => {
      if (globe?.active) return;
      if (e.target.closest('a,button')) return;
      const r = map.getBoundingClientRect();
      zoom(2.4, e.clientX - r.left, e.clientY - r.top);
    });
    listen(map, 'keydown', (e) => {
      if (globe?.active) return;
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      const move = (dx, dy) => go({ x: dest.x + dx / dest.z, y: dest.y + dy / dest.z, z: dest.z });
      const keys = {
        '+': () => zoom(1.85),
        '=': () => zoom(1.85),
        '-': () => zoom(0.55),
        0: reset,
        Home: reset,
        ArrowLeft: () => move(-125, 0),
        ArrowRight: () => move(125, 0),
        ArrowDown: () => move(0, 80),
        ArrowUp: () => move(0, -80)
      };
      if (keys[e.key]) {
        e.preventDefault();
        keys[e.key]();
      }
    });
    listen(map, 'dragstart', (e) => e.preventDefault());
    function state() {
      const [a, b] = pointer.values();
      return b
        ? { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5, d: Math.max(6, Math.hypot(a.x - b.x, a.y - b.y)) }
        : { ...a, d: 0 };
    }
    listen(map, 'pointerdown', (e) => {
      if (globe?.active) return;
      if (e.button !== 0) return;
      const r = map.getBoundingClientRect();
      pointer.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
      if (pointer.size === 1) {
        catchClick = false;
        down = { x: e.clientX, y: e.clientY };
      }
      if (!e.target.closest('button,a') || pointer.size > 1) map.setPointerCapture(e.pointerId);
    });
    listen(map, 'pointermove', (e) => {
      if (globe?.active) return;
      if (!pointer.has(e.pointerId) || pointer.size > 2) return;
      const prior = state(),
        r = map.getBoundingClientRect();
      pointer.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
      const next = state();
      if (
        pointer.size === 1 &&
        (!down || view.z <= 1.002 || Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5)
      )
        return;
      if (!map.hasPointerCapture(e.pointerId)) map.setPointerCapture(e.pointerId);
      catchClick = true;
      cancelAnimationFrame(anim);
      const z = prior.d ? clamp((view.z * next.d) / prior.d, 1, maxZoom) : view.z;
      const world = (key, v) =>
        view[key] + ((prior[key] - v * 0.5) / view.z - (next[key] - v * 0.5) / z) / density;
      view = dest = normalize({ x: world('x', width), y: world('y', height), z });
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          place();
        });
    });
    const up = (e) => {
      if (!pointer.delete(e.pointerId) || pointer.size) return;
      if (catchClick) refresh();
      down = null;
      setTimeout(() => {
        catchClick = false;
      }, 0);
    };
    ['pointercancel', 'pointerup', 'lostpointercapture'].forEach((event) => listen(window, event, up));

    // Pass between markers without projecting every place crossed.
    let preview = null,
      px = -1,
      py = -1;
    function releasePreview() {
      if (preview) clearTimeout(preview.timer);
      preview = null;
    }
    listen(
      q('.atlas-pair'),
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse' || e.buttons || pointer.size || (e.clientX === px && e.clientY === py))
          return;
        px = e.clientX;
        py = e.clientY;
        const el = e.target.closest('.map-pick a,.world-pin:not(.many),.pin:not(.cluster)');
        if (el && preview?.el === el && Math.hypot(px - preview.x, py - preview.y) < 3) return;
        releasePreview();
        if (!el) return;
        const position = scrollY;
        const timer = setTimeout(() => {
          preview = null;
          if (
            dead ||
            !el.isConnected ||
            Math.abs(scrollY - position) > 2 ||
            !el.contains(document.elementFromPoint(px, py))
          )
            return;
          const id = el.dataset.frameKey.split('/')[1];
          previewPlace(id, false);
        }, 103);
        preview = { timer, el, x: px, y: py };
      },
      { passive: true }
    );
    listen(q('.atlas-pair'), 'pointerleave', releasePreview);
    listen(q('.atlas-pair'), 'pointerdown', releasePreview, { capture: true });

    // A swipe across the caption follows the same order as the
    // place index; vertical touch gestures continue to scroll the page.
    let start = null,
      ignoreTap = 0;
    listen(slot, 'pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      start = [e.clientX, e.clientY];
      if (e.pointerType === 'mouse') slot.setPointerCapture(e.pointerId);
    });
    listen(slot, 'dragstart', (e) => e.preventDefault());
    listen(slot, 'pointercancel', () => {
      start = null;
    });
    listen(slot, 'pointerup', (e) => {
      if (!start) return;
      const dx = e.clientX - start[0],
        dy = e.clientY - start[1];
      start = null;
      if (Math.abs(dx) > Math.max(35, Math.abs(dy) * 1.2)) {
        const index = journals.indexOf(byId[selected]);
        choose(journals[(index + (dx > 0 ? -1 : 1) + journals.length) % journals.length].id);
        ignoreTap = performance.now() + 340;
      }
    });
    listen(feature, 'click', (e) => {
      if (e.detail && performance.now() < ignoreTap) e.preventDefault();
    });
    listen(feature, 'keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft'].includes(e.key) || e.metaKey || e.altKey || e.ctrlKey) return;
      e.preventDefault();
      const at = journals.indexOf(byId[selected]);
      choose(journals[(at + (e.key === 'ArrowRight' ? 1 : -1) + journals.length) % journals.length].id);
    });
    function size() {
      if (!map.clientWidth || dead) return;
      width = map.clientWidth;
      height = map.clientHeight;
      density = Math.min((width - 40) / 1000, (height - 35) / 420);
      if (density <= 0) return;
      globe?.resize(width, height);
      refresh();
    }
    const observer = new ResizeObserver(size);
    observer.observe(map);
    if (window.Globe)
      globe = window.Globe.attach(map, {
        current: facing,
        choose: (id) => previewPlace(id, false),
        dismiss,
        popup: pickGroup,
        engaged: () => pointer.size > 0 || view.z > 1.001 || map.contains(document.activeElement),
        measure: () => ({ ...view, density }),
        spread,
        fallback: refresh
      });
    // ResizeObserver's first delivery runs after layout, including on
    // return from an article where the map previously had no size.
    const lower = hangPrints(q('.atlas-pair'), listen, {
      choose,
      mark: setGuide,
      previewPlace,
      releasePlace
    });
    choose(selected, true);
    if (heldPlace === selected) setGuide(prints.find((print) => print.dataset.view === selected));
    return {
      select(id) {
        if (byId[id]?.type === 'journal') choose(id);
      },
      destroy() {
        dead = true;
        releasePreview();
        globe?.destroy();
        lower();
        observer.disconnect();
        events.abort();
        cancelAnimationFrame(anim);
        cancelAnimationFrame(frame);
      }
    };
  }
  window.Atlas = { mount };
})();
