/* A browser's Print command makes a reading copy of the current work.
   Nothing is mounted or fetched for this edition during a screen visit. */
(() => {
  'use strict';
  if (!window.Print || !window.Book) return;
  const { say, text, t, escape } = Print;
  const { site, features, journals, prints, sky, pad } = Book;
  const contact = site.about.contact;
  const email = contact[0].url;
  const address = email.slice('mailto:'.length);
  const owner = () => say('余城宇', 'Chengyu (Harry) Yu');
  const link = (href, label) => `<a href="${escape(href)}">${escape(label)}</a>`;
  const signature = () =>
    '<svg aria-hidden="true" class="fp-ink" viewBox="-4 -5 416 148"><use href="#pen"/></svg>';

  function leaf(part, title, content, tail = '') {
    const identity =
      part === 'profile'
        ? `<svg viewBox="0 0 70 48" aria-label="Harry Yu" class="fp-logo"><use href="#stamp"/></svg>
         ${say('导演 · AI 算法工程师', 'Filmmaker · AI researcher')}`
        : owner();
    return `<article class="fp-leaf fp-${part}">
      <header><span>${identity}</span><span>${title}</span></header>
      ${content}
      <footer><span>${link(email, address)}</span><span>${tail}</span></footer>
    </article>`;
  }

  function portrait() {
    const rows = Research.paperOrder.map((i) => {
      const paper = site.research.papers[i];
      const authors = paper.byline.map((name, j) =>
        j === paper.author ? '<strong>' + escape(name) + '</strong>' : escape(name)
      );
      return `<li>
        <h3 lang="en">${link(Research.publications[i].record, paper.title)}</h3>
        <p lang="en">${authors.join(', ')}</p>
        <p class="fp-accent">${text(paper.meta)}</p>
      </li>`;
    });
    const cv = site.research.timeline.map(
      (item) => `<li><time>${text(item.time)}</time><span>${text(item.title)}</span></li>`
    );
    return leaf(
      'profile',
      say('研究与经历', 'Research and experience'),
      `<hgroup>
        <h1>${owner()}<small>${say('Chengyu (Harry) Yu', '余城宇')}</small></h1>${signature()}
      </hgroup>
      <p class="fp-description">${site.about.profile.map(text).join(say('', ' '))}</p>
      <h2>${say('论文发表', 'Publications')}</h2>
      <ol class="fp-papers">${rows.join('')}</ol>
      <h2>${say('教育与工作经历', 'Education and experience')}</h2>
      <ol class="fp-roles">${cv.join('')}</ol>`,
      contact
        .slice(1)
        .map((item) => link(item.url, t(item.label)))
        .join('　')
    );
  }

  function catalogue() {
    const movies = features.map(
      (film) => `<li>
      <h3>${text(film.title)} <time>${film.year}</time></h3>
      <p>${text(film.roles)}</p>
      <p class="fp-muted">${text(film.badges[0])}</p>
    </li>`
    );
    const entries = journals.map(
      (j) => `<li>
      <p><time>${j.year}</time>${text(j.context)}</p>
      <h3>${text(j.title)}</h3>
    </li>`
    );
    const works = prints.map(
      (pic) => `<li><time>${pic.date.slice(0, 4)}</time><h3>${text(pic.title)}</h3></li>`
    );
    return leaf(
      'catalogue',
      say('作品目录', 'Work index'),
      `<div class="fp-columns">
        <div>
          <h2>${say('电影', 'Films')}</h2>
          <ol class="fp-bills">${movies.join('')}</ol>
          <h2>${say('我看见的世界', 'The World I See')}</h2>
          <ol class="fp-prints">${works.join('')}</ol>
          <h2>${say('星空', 'Night sky')}</h2>
          <p class="fp-constellation">${sky.map((pic) => text(pic.cap)).join(say('、', ' · '))}</p>
        </div>
        <div>
          <h2>${say('旅行手记', 'Journals')}</h2>
          <ol class="fp-travel">${entries.join('')}</ol>
        </div>
      </div>`,
      say(
        '4 部电影　5 幅摄影　15 篇手记　11 张星空照片',
        '4 films, 5 prints, 15 journals and 11 night photographs'
      )
    );
  }

  function notes() {
    const studies = Array.from(document.querySelectorAll('#research [data-paper][open]'));
    const jobs = Array.from(document.querySelectorAll('#research [data-job][open]'));
    if (!studies.length && !jobs.length) return '';
    const copy = studies.map((detail) => {
      const i = Number(detail.dataset.paper);
      const paper = site.research.papers[i];
      const study = Research.studies[i];
      const caption = [t(study.heading), t(study.units)].filter(Boolean).join(' · ');
      const values = study.rows.map(
        ([label, value]) => `<div>
        <dt>${text(label)}</dt>
        <dd><i style="width:${((100 * value) / study.top).toFixed(3)}%"></i>${study.show(value)}</dd>
      </div>`
      );
      return `<section>
        <h3>${link(Research.publications[i].record, paper.title)}</h3>
        <p>${text(study.finding)}</p>
        <p class="fp-muted">${escape(caption)}</p>
        <dl class="fp-stats">${values.join('')}</dl>
        <p class="fp-muted">${text(study.note)}</p>
      </section>`;
    });
    const positions = jobs.map((detail) => {
      const item = site.research.timeline[Number(detail.dataset.job)];
      return `<section>
        <h3>${text(item.title)}</h3>
        <p class="fp-muted">${text(item.time)}</p>
        <p>${text(item.desc)}</p>
      </section>`;
    });
    const studyTitle = say('论文选读', 'Publication notes');
    const careerTitle = say('经历选读', 'Experience notes');
    if (copy.length && positions.length && copy.length + positions.length <= 4) {
      return leaf(
        'notes',
        say('研究与经历', 'Research and experience'),
        copy.join('') + '<h2>' + careerTitle + '</h2>' + positions.join('')
      );
    }
    return (
      (copy.length ? leaf('notes', studyTitle, copy.join('')) : '') +
      (positions.length ? leaf('notes', careerTitle, positions.join('')) : '')
    );
  }

  // Only use plates that have already reached this reading surface.
  // An unavailable print never produces a broken-image icon on paper.
  const ready = (image) => image?.complete && image.naturalWidth > 0;
  const mounts = [];
  function picture(image, caption = '') {
    if (!ready(image)) return '';
    const ratio = image.naturalWidth / image.naturalHeight;
    const slot = mounts.push({ image }) - 1;
    return `<figure style="--ratio:${ratio}">
      <span data-print-image="${slot}"></span>
      ${caption ? '<figcaption>' + escape(caption) + '</figcaption>' : ''}
    </figure>`;
  }
  const photo = (slot) => document.querySelector('#reader .print[data-photo="' + slot + '"] img');

  function journal(entry) {
    const lines = t(entry.text.body);
    const n = lines.join('').length;
    const length = n > say(460, 1750) ? 'long' : n < say(315, 1220) ? 'short' : 'mid';
    const order = entry.photoOrder;
    const prints = order.filter((i) => ready(photo(i))).slice(0, 2);
    if (entry.id === 'neijiang' && prints.length === 2 && ready(photo(order[2]))) prints[1] = order[2];
    const frames = prints.map((i) => picture(photo(i), t(entry.prints[i].cap)));
    const stamp = document.querySelector('#reader .letter-stamp img');
    const postage = ready(stamp) ? picture(stamp) : '';
    return leaf(
      'letter',
      text(entry.text.date),
      `<div class="fp-${length}">
        <div class="fp-postmark"><h1>${text(entry.title)}</h1>${postage}</div>
        <div class="fp-frames">${frames.join('')}</div>
        <div class="fp-writing">${lines.map((p) => '<p>' + escape(p) + '</p>').join('')}</div>
      </div>`,
      say('旅行手记 · 第 ' + entry.no + ' 格', 'Travel journal · Frame ' + entry.no)
    );
  }

  function programme(entry) {
    const memory = document.querySelector('#reader .memory-words blockquote')?.textContent;
    const source = Book.byId.neijiang;
    const endnote = memory
      ? `<aside>
      <blockquote>${escape(memory)}</blockquote>
      <p>${text(source.text.date)}　${text(source.title)}</p>
    </aside>`
      : '';
    const lead = entry.stills.length ? picture(photo(1)) : '';
    const plates = entry.stills
      .slice(1)
      .map((_, i) => picture(photo(i + 2)))
      .join('');
    const selected = Array.from(document.querySelectorAll('#reader :is(.billed,.credits-list) > div'));
    const credits = selected.map(
      (pair) => `<div>
      <dt>${escape(pair.querySelector('dt').textContent)}</dt>
      <dd>${escape(pair.querySelector('dd').textContent)}</dd>
    </div>`
    );
    return leaf(
      'programme',
      say('电影', 'Films') + '　' + entry.year,
      `<h1>${text(entry.title)}<small>${escape(say(entry.title.en, entry.title.zh))}</small></h1>
       ${lead ? '<div class="fp-hero">' + lead + '</div>' : ''}
       <div class="fp-billing${lead ? ' fp-still' : ''}">
         ${picture(photo(0))}
         <div>
           <p>${text(entry.info)}</p><p class="fp-role">${text(entry.roles)}</p>
           <p>${text(entry.synopsis)}</p>
           ${entry.badges.map((item) => '<p class="fp-award">' + text(item) + '</p>').join('')}
           ${plates ? '<div class="fp-frames">' + plates + '</div>' : ''}
           ${lead ? '<dl class="fp-credits">' + credits.join('') + '</dl>' : ''}
         </div>
       </div>
       ${lead ? '' : '<dl class="fp-credits">' + credits.join('') + '</dl>'}
       ${endnote}`,
      say('审片与放映咨询', 'Screening enquiries')
    );
  }

  function enlargement(image, label, caption, info) {
    return leaf('plate', label, picture(image) + '<h2>' + escape(caption) + '</h2>', escape(info));
  }

  function selection() {
    const { bookmark, index } = Light.active;
    const { items, title } = bookmark.options;
    const pic = items[index];
    const name = pic.story ? Book.byKey[pic.story].title : pic.title || pic.cap;
    const info = [
      t(pic.place),
      pic.date,
      items.length > 1 ? pad(index + 1) + ' / ' + pad(items.length) : ''
    ].filter(Boolean);
    return enlargement(
      document.querySelector('dialog[open] .big-print'),
      text(title),
      t(name || pic.alt),
      info.join('　')
    );
  }

  function astronomy(entry) {
    const i = Math.max(0, Book.skyPosition(location.hash.slice(1)));
    const shown = ready(photo(i)) ? i : 0;
    const list = sky.map((pic, j) => `<li><span>${pad(j + 1)}</span>${text(pic.cap)}</li>`).join('');
    return leaf(
      'sky',
      say('天文摄影', 'Night photographs'),
      `<h1>${text(entry.title)}</h1>
       <p>${text(site.i18n.astro.intro)}</p>
       ${picture(photo(shown), t(sky[shown].cap))}
       <ol>${list}</ol>`,
      say('天文摄影集', 'Photo album')
    );
  }

  function layout() {
    const mode = document.body.dataset.mode;
    if (!mode || !window.Light) return;
    if (Light.active) return selection();
    if (document.querySelector('#foreword[open]')) {
      const title = escape(say(site.exhibition.titleZh, site.exhibition.titleEn));
      const p = Array.from(document.querySelectorAll('#foreword .statement p'));
      return leaf(
        'essay',
        say('展览序言', 'Exhibition foreword'),
        '<h1>' + title + '</h1>' + p.map((el) => '<p>' + escape(el.textContent) + '</p>').join(''),
        text(site.exhibition.credit)
      );
    }
    if (mode === 'sheet') return catalogue();
    if (mode !== 'entry') return portrait() + notes() + catalogue();
    const identifier =
      document.querySelector('#reader .story')?.dataset.journey ||
      document.querySelector('#reader .programme')?.dataset.film;
    const work = Book.byId[identifier];
    if (work?.type === 'journal') return journal(work);
    if (work?.type === 'film') return programme(work);
    if (document.querySelector('#reader .sky-plates')) return astronomy(Book.night);
    const index = Number(document.querySelector('#reader .photograph')?.dataset.print) - 1;
    const pic = prints[index];
    return (
      pic &&
      enlargement(
        photo(index),
        say('我看见的世界', 'The World I See'),
        t(pic.title),
        t(pic.place) + '　' + pic.date
      )
    );
  }

  function release() {
    for (const { image, placeholder } of mounts) {
      if (placeholder?.isConnected) placeholder.replaceWith(image);
    }
    mounts.length = 0;
    document.getElementById('print-edition')?.remove();
  }
  window.addEventListener('beforeprint', () => {
    release();
    const copy = layout();
    if (!copy) return;
    const edition = document.createElement('section');
    edition.id = 'print-edition';
    edition.innerHTML = copy;
    document.body.append(edition);
    // Print can start before even a cached URL has decoded again.
    // Move each live print once, then put it back at precisely the same
    // point in the article on close, including after cancellation.
    for (const slot of edition.querySelectorAll('[data-print-image]')) {
      const mount = mounts[Number(slot.dataset.printImage)];
      if (!mount.image.isConnected) continue;
      mount.placeholder = document.createComment('photo');
      mount.image.replaceWith(mount.placeholder);
      slot.replaceWith(mount.image);
    }
  });
  window.addEventListener('afterprint', release);
})();
