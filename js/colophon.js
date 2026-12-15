/* The first spread introduces the author. The loose slide beside the
   portrait matches the photograph on the opening roll. */
(() => {
  'use strict';
  const { byId, text, say, escape, attrs, image, icon, external, footerLabel, prefers } = Print;
  const { site, byId: entries, labels } = Book;
  const clip = (n) => Math.max(0, Math.min(1, n));
  const ease = (a, b, n) => {
    const u = clip((n - a) / (b - a));
    return u * u * (3 - 2 * u);
  };
  const link = entries.iceland;
  let completed = false;

  // The two subjects already named in the biography are the next
  // chapters. Readers can follow either phrase or continue down the page.
  function paragraph(line) {
    let body = text(line);
    for (const [section, phrase] of Object.entries(line.links || {})) {
      const label = text(phrase);
      body = body.replace(label, '<a href="#' + escape(section) + '">' + label + '</a>');
    }
    return '<p>' + body + '</p>';
  }

  function render() {
    const author = site.about,
      root = byId('about');
    const opening = say('打开冰岛手记《寻找 25 号底片》', 'Read the Iceland journal, Negative No. 25');
    const face = {
      src: author.portrait,
      ar: author.portraitAr,
      alt: labels('余城宇站在露台上，背后是层层高楼。', 'Chengyu Yu on a terrace against the city skyline.')
    };
    const email = author.contact[0].url;
    const address = email.slice('mailto:'.length);
    const mailLabel = escape(address).replace('@', '<wbr>@');
    const contact = author.contact
      .slice(1)
      .map(({ url, label }) => external(url, text(label) + icon('open'), 'elsewhere'))
      .join('');
    const copy = say('复制邮箱', 'Copy email');
    const mail = (footer) => `<div class="address-line ${footer ? 'return-address' : 'calling-card'}">
      <a class="${footer ? 'last-word' : 'email'}" href="${escape(email)}"><span>${mailLabel}</span>${icon('open')}</a>
      <button type="button" class="icon-key copy-address" aria-label="${copy}">
        <span class="confirm-icon">${icon('copy')}</span>
        <span class="copy-result" aria-hidden="true">${copy}</span>
      </button>
    </div>`;
    root.innerHTML = `<div class="portrait-page">
        <div class="bio">
          <div class="artist-credit">
            <h2 id="about-title">${say('关于', 'About')}</h2>
            <span lang="${say('en', 'zh-CN')}">${say('Chengyu (Harry) Yu', '余城宇')}</span>
          </div>
          <div class="bio-text">${author.profile.map(paragraph).join('')}</div>
          <div class="get-in-touch">
            ${mail(false)}
            <div class="social">${contact}</div>
          </div>
        </div>
        <div class="contact-print">
          <figure class="print-paper">
            <span class="paper-window">${image(face)}<span class="emulsion" aria-hidden="true"></span></span>
            <figcaption><svg class="wordmark" aria-hidden="true" viewBox="-4 -5 416 148"><use href="#pen"></use></svg><span class="sr">Harry Yu</span></figcaption>
          </figure>
          <a class="sleeve" ${attrs(link)} aria-label="${opening}">
            <span class="last-slide" data-bearing>
              <span class="mount-line" aria-hidden="true"><b>${link.no}</b><i></i><span>06 2025</span></span>
              <span class="slide-film" aria-hidden="true">${image(link.picture, { thumb: true, alt: '' })}</span>
              <span class="mount-title" lang="en">Iceland ${icon('open')}</span>
            </span>
          </a>
        </div>
      </div>`;
    byId('closing').innerHTML = `<div class="end-line">
      ${mail(true)}
      <p>${footerLabel()}</p>
      <a class="link" href="#top">${say('回到首页', 'Back to top')}${icon('up')}</a>
    </div>`;
    return root;
  }

  // The symbol in index.html is a series of two-sided pen outlines,
  // built outwards from a pressure curve. Trace both sides of each
  // stroke together, then return to the exact static vector.
  function trace(target) {
    if (completed || prefers.matches || !window.IntersectionObserver) return () => {};
    const model = byId('pen');
    if (!model) return () => {};
    const paths = Array.from(model.querySelectorAll('path'));
    let raf = 0,
      started = 0,
      layer = null,
      total = 0;
    const still = target.firstElementChild;
    still.style.display = 'none';
    const listener = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.36) {
          listener.disconnect();
          begin();
        }
      },
      { threshold: [0, 0.36] }
    );
    function end() {
      cancelAnimationFrame(raf);
      listener.disconnect();
      still.style.removeProperty('display');
      layer?.remove();
      prefers.removeEventListener('change', end);
    }
    function begin() {
      const drawing = paths.map((stroke) => {
        const values = stroke.getAttribute('d').match(/-?(?:\d*\.?\d+)/g);
        const points = [];
        for (let i = 0; i < values.length; i += 2) points.push(values[i] + ' ' + values[i + 1]);
        const distance = Math.floor(points.length / 2);
        const from = total;
        total += distance + 21;
        return { points, from, distance, ink: stroke.cloneNode(false), count: 0 };
      });
      if (!drawing.length || completed || prefers.matches) return;
      completed = true;
      layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      layer.setAttribute('fill', 'currentColor');
      for (const part of drawing) {
        layer.append(part.ink);
        part.ink.removeAttribute('d');
      }
      target.append(layer);
      function write(now) {
        if (!started) started = now;
        const progress = clip((now - started) / 1450);
        if (progress >= 1) {
          end();
          return;
        }
        const along = total * (0.77 * progress + 0.23 * (1 - (1 - progress) ** 2));
        for (const part of drawing) {
          const n = Math.max(0, Math.min(part.distance, Math.floor(along - part.from)));
          if (n < 1 || n === part.count) continue;
          part.count = n;
          const pieces = part.points.slice(0, n).concat(part.points.slice(-n));
          part.ink.setAttribute('d', 'M' + pieces.join('L') + 'Z');
        }
        raf = requestAnimationFrame(write);
      }
      raf = requestAnimationFrame(write);
    }
    listener.observe(target);
    prefers.addEventListener('change', end);
    return end;
  }

  function mount() {
    const root = render();
    const q = (s) => root.querySelector(s);
    const contact = q('.contact-print'),
      cover = q('.sleeve'),
      photo = q('.print-paper');
    const finish = trace(q('.wordmark'));
    let frame = 0,
      available = false,
      disposed = false,
      last = -1;
    function useAddress(place) {
      const copy = place.querySelector('.copy-address');
      const description = copy.querySelector('.copy-result');
      const pictogram = copy.querySelector('.confirm-icon');
      const copyText = description.textContent;
      let feedback = 0;
      function confirm(did) {
        if (disposed) return;
        const result = did ? say('已复制', 'Copied') : say('邮箱已选中', 'Email selected');
        Print.announce(result);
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
        const line = place.querySelector('a span');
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
        clearTimeout(feedback);
        copy.removeEventListener('click', printAddress);
      };
    }
    const releaseCallingCard = useAddress(q('.address-line'));
    const releaseFooter = useAddress(byId('closing').querySelector('.address-line'));

    function stop() {
      cover.classList.remove('lit');
      for (const key of ['--tip-x', '--tip-y', '--shine']) cover.style.removeProperty(key);
    }
    function light(e) {
      if (e.pointerType !== 'mouse' || e.buttons || prefers.matches) return;
      const box = cover.getBoundingClientRect();
      const x = 2 * clip((e.clientX - box.left) / box.width) - 1;
      const y = 2 * clip((e.clientY - box.top) / box.height) - 1;
      cover.classList.add('lit');
      cover.style.setProperty('--tip-x', (-y * 6.2).toFixed(2) + 'deg');
      cover.style.setProperty('--tip-y', (x * 7.3).toFixed(2) + 'deg');
      cover.style.setProperty('--shine', (56.5 + x * 29 - y * 17).toFixed(1) + '%');
    }
    cover.addEventListener('pointermove', light, { passive: true });
    cover.addEventListener('pointerleave', stop);

    function position() {
      frame = 0;
      if (!available || document.hidden) return;
      const box = contact.getBoundingClientRect();
      if (box.height === 0) return;
      const span = Math.min(innerHeight - Print.header.offsetHeight, box.height);
      const t = prefers.matches ? 1 : clip((innerHeight - box.top) / (span * 0.964));
      if (Math.abs(t - last) < 0.00082) return;
      last = t;
      const paper = 1 - ease(0.08, 0.763, t),
        slide = 1 - ease(0.33, 0.985, t);
      root.style.setProperty('--window-slide', (paper * 0.91).toFixed(3) + '%');
      photo.style.setProperty('--dry-angle', (-3.68 * paper).toFixed(3) + 'deg');
      photo.style.setProperty('--dry-rise', (1.83 * paper).toFixed(3) + '%');
      contact.style.setProperty('--wash', paper.toFixed(4));
      cover.style.setProperty('--come-out', (slide * 9).toFixed(3) + 'deg');
      cover.style.setProperty('--leave-behind', (slide * 40).toFixed(3) + '%');
    }
    function wake() {
      if (!frame && available && !disposed) frame = requestAnimationFrame(position);
    }
    function sync() {
      last = -1;
      stop();
      wake();
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (disposed) return;
        available = entry.isIntersecting;
        if (available) {
          addEventListener('scroll', wake, { passive: true });
          sync();
        } else removeEventListener('scroll', wake);
      },
      { rootMargin: '180px 0px' }
    );
    observer.observe(root);
    const resize = new ResizeObserver(wake);
    resize.observe(contact);
    addEventListener('resize', sync);
    document.addEventListener('visibilitychange', wake);
    prefers.addEventListener('change', sync);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      releaseCallingCard();
      releaseFooter();
      observer.disconnect();
      resize.disconnect();
      removeEventListener('scroll', wake);
      removeEventListener('resize', sync);
      document.removeEventListener('visibilitychange', wake);
      prefers.removeEventListener('change', sync);
      finish();
    };
  }
  window.Colophon = { mount };
})();
