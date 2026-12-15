/* Set the edition before the first layout. URLs can choose either language
   and theme; a saved choice applies to subsequent visits. */
(() => {
  const q = new URLSearchParams(location.search),
    html = document.documentElement;
  const get = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const pick = (list, ...items) => items.find((x) => list.includes(x));
  const language = pick(
    ['zh', 'en'],
    q.get('lang'),
    get('site-lang'),
    location.protocol === 'file:' ? 'zh' : null,
    /^zh/i.test(navigator.language) ? 'zh' : 'en'
  );
  html.lang = language === 'zh' ? 'zh-CN' : 'en';
  html.dataset.theme = pick(['light', 'dark'], q.get('theme'), get('site-theme'), 'light');
  html.classList.add('js');
  const fragment = location.hash;
  const lake = /^#(?:astro|stars|cosmos)$/.test(fragment);
  const room =
    lake ||
    /^#(?:photographs|gallery|world|print\/\d+|sky\/\d+|film\/(?:suisui|doubleblind))$/.test(fragment) ||
    /\/(?:poster|(?:photo|still)\/\d+)$/.test(fragment);
  const isTravel = /\/travel\/(?:index[.]html)?$/.test(location.pathname);
  if (isTravel || (fragment && !['#top', '#home'].includes(fragment))) {
    html.dataset.arrival = lake ? 'lake' : 'page';
  }
  html.toggleAttribute('data-low-light', room);
  const tint = document.querySelector('meta[name="theme-color"]');
  if (tint) tint.content = room ? '#090d11' : html.dataset.theme === 'dark' ? '#141413' : '#edf1f0';

  // If a script is unavailable, restore the bilingual reading edition
  // shipped in this very document instead of leaving a blank chapter.
  addEventListener(
    'load',
    () => {
      delete html.dataset.arrival;
      if (document.body?.dataset.mode) return;
      html.removeAttribute('data-low-light');
      html.classList.remove('js');
      for (const copy of document.querySelectorAll('main noscript')) {
        const article = document.createElement('template');
        article.innerHTML = copy.textContent;
        copy.replaceWith(article.content);
      }
      const chapter = fragment
        .slice(1)
        .replace(/^all\//, '')
        .split('/')
        .slice(0, 2)
        .join('/');
      const key = isTravel && q.has('loc') ? 'text-' + q.get('loc') : chapter;
      const target = document.getElementById(key);
      if (target?.matches('details')) target.open = true;
      if (target && key !== 'top') target.scrollIntoView({ block: 'start' });
    },
    { once: true }
  );
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.protocol !== 'file:' && !window.personalAssets) {
    // Pick one exposure and one palette before parsing the styles.
    // Leave borderline landscape cases to the exact container query.
    if (!isTravel && (!location.hash || ['#top', '#home'].includes(location.hash))) {
      const ratio = window.innerWidth / Math.max(1, window.innerHeight);
      if (
        ratio < 0.72 ||
        (ratio < 1.89 && window.innerHeight > 568) ||
        ratio > 2.25 ||
        (window.innerHeight > 910 && ratio < 2.23)
      ) {
        const format = ratio < 0.8 ? '-small' : ratio > 2.24 ? '-wide' : '';
        const light = html.dataset.theme === 'dark' ? '-dark' : '';
        const hint = document.createElement('link');
        hint.rel = 'preload';
        hint.as = 'image';
        hint.type = 'image/webp';
        hint.fetchPriority = 'high';
        hint.href = 'art/first' + format + light + '.webp';
        document.head.append(hint);
      }
    }
    const names = isTravel ? ['song', 'news'] : [];
    for (const file of names) {
      const hint = document.createElement('link');
      hint.rel = 'preload';
      hint.as = 'font';
      hint.type = 'font/woff2';
      hint.crossOrigin = 'anonymous';
      hint.href = (isTravel ? '../' : '') + 'art/fonts/' + file + '.woff2';
      document.head.appendChild(hint);
    }
  }
})();
