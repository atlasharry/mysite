/* The illustrations here are small data figures. Keep the denominators,
   experimental condition and units alongside each result, in both languages.
   Each citation links directly to the publication, even when its notes are closed. */
(() => {
  'use strict';
  const { site } = Book;
  const { say, t, text, escape, icon } = Print;

  // The order of these notes is keyed to SITE.research.papers.
  const studies = [
    {
      question: Book.labels(
        '第二个模型在纠错，还是重新解题？',
        'Does a second model revise the answer or solve the problem again?'
      ),
      finding: Book.labels(
        '做选择题时，第二轮的提升主要来自更强的模型独立解题。在这组编程实验中，Gemini Flash 只看题目时解出 454 道，复核另一模型的初稿时解出 823 道。把初稿换成空的代码模板，它又多解出 83 道。',
        'On multiple-choice questions, most of the gain came from the stronger model solving the problem afresh. In this coding experiment, Gemini Flash solved 454 problems given only the question. Asked to review another model’s draft, it solved 823. With an empty code stub in place of the draft, it solved 906.'
      ),
      // Table 2, LiveCodeBench, Primary setting, Pair 2. Display x1, x3,
      // x2 and x4 in this order so the two revision conditions are adjacent.
      heading: Book.labels('LiveCodeBench 的 1,054 道编程题', '1,054 LiveCodeBench problems'),
      units: Book.labels('正确率', 'Accuracy'),
      note: Book.labels(
        '表 2，第二组。GPT-4o-mini 写初稿，后三行由 Gemini Flash 作答。两次复核使用相同的指令。',
        'Table 2, pair 2. GPT-4o-mini wrote the first draft. The last three rows show Gemini Flash. Both reviews used the same instructions.'
      ),
      rows: [
        [Book.labels('初稿', 'First draft'), 28.5],
        [Book.labels('只看题目', 'Question only'), 43.1],
        [Book.labels('复核初稿', 'Review draft'), 78.1],
        [Book.labels('复核空模板', 'Review empty stub'), 86.0]
      ],
      top: 100,
      show: (v) => v.toFixed(1) + '%'
    },
    {
      question: Book.labels(
        '怎样比较不同平台上的竞选广告？',
        'How can we compare election ads across platforms?'
      ),
      finding: Book.labels(
        '候选人的名字可能出现在一句旁白里，也可能只在画面里闪过。我们把语音和画面里的文字提取出来，再用同一套标签标注两个平台上的广告。',
        'A candidate’s name might be spoken in a voice-over or flash up on screen. We transcribed speech, read text from images and video, and applied a common set of labels to ads on both platforms.'
      ),
      // Methods, data collection. IDs in the election window, before
      // further classification. Do not count rows as distinct ads.
      heading: Book.labels('2022 年美国中期选举', '2022 US midterms'),
      units: Book.labels('广告 ID 数', 'Ad IDs'),
      note: Book.labels(
        '样本按广告 ID 计数，覆盖 2022 年 9 月至选举日。',
        'IDs in the collection window from September 2022 through Election Day.'
      ),
      rows: [
        ['Meta', 377721],
        ['Google', 80247]
      ],
      top: 400000,
      show: (v) => v.toLocaleString('en-US')
    },
    {
      question: Book.labels(
        '在不同国家访问同一网站，被追踪的程度一样吗？',
        'Does the same site track visitors differently across borders?'
      ),
      finding: Book.labels(
        '我们从十个国家访问同一批 525 个网站，选出在各地都能打开的 420 个做比较。德国和西班牙每站的追踪连接数，平均比其余八国少 50.5%。',
        'Of the 525 sites we tested, 420 loaded successfully in all ten countries. Visits from Germany and Spain made 50.5% fewer tracker connections per site on average than visits from the other eight countries.'
      ),
      // Common Top 525, Fig. 4 and section 5.1.3. The final panel has 420
      // successfully crawled sites per country, not 525.
      heading: Book.labels('每站平均追踪连接数', 'Mean tracker connections per site'),
      units: Book.labels('次', ''),
      note: Book.labels(
        '图 4，十国共同样本，每国 420 个网站。',
        'Figure 4. The same 420 sites in each of ten countries.'
      ),
      rows: [
        [Book.labels('德国、西班牙', 'Germany & Spain'), 4.8],
        [Book.labels('其余八国', 'Other 8 countries'), 9.7]
      ],
      top: 10,
      show: (v) => v.toFixed(1)
    }
  ];
  function diagram(s) {
    const rows = s.rows.map(
      ([label, value]) => `<div>
      <dt>${text(label)}</dt>
      <dd><span class="trace" aria-hidden="true"><i style="width:${((100 * value) / s.top).toFixed(4)}%"></i></span>
        <span>${s.show(value)}</span></dd></div>`
    );
    return `<figure class="study-figure">
       <figcaption><span>${text(s.heading)}</span><span>${text(s.units)}</span></figcaption>
       <dl>${rows.join('')}</dl>
       <p>${text(s.note)}</p>
     </figure>`;
  }

  // Publication order and credited work come from the published papers.
  // A shared credit does not identify who implemented an individual module.
  const publications = [
    {
      id: 'ning2026revision',
      slug: 'second-pass',
      record:
        'https://proceedings.colm.cc/paper_files/paper/2026/hash/bde5704ac61254698db5fcebf3a33f41-Abstract-Conference.html',
      doi: null,
      source:
        'https://proceedings.colm.cc/paper_files/paper/2026/file/bde5704ac61254698db5fcebf3a33f41-Paper-Conference.pdf#page=7',
      access: Book.labels('会议论文集', 'Proceedings'),
      fields: { booktitle: 'Proceedings of COLM 2026', volume: '3', year: '2026' }
    },
    {
      id: 'zhang2025comparable',
      slug: 'election-ads',
      record: 'https://www.nature.com/articles/s41597-025-05228-w',
      doi: '10.1038/s41597-025-05228-w',
      source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12149306/pdf/',
      access: Book.labels('论文全文', 'Full text'),
      fields: { journal: 'Scientific Data', volume: '12', pages: '968', year: '2025' },
      work: Book.labels(
        '余城宇与团队共同撰写和修订论文，并编写代码仓库的使用文档。',
        'Harry Yu co-wrote and edited the paper and helped document the code repositories.'
      )
    },
    {
      id: 'yu2026global',
      slug: 'web-tracking',
      record: 'https://www.sciltp.com/journals/pc/articles/2603003347',
      doi: '10.53941/pc.2026.100005',
      source: 'https://media.sciltp.com/articles/2603003347/2603003347.pdf#page=16',
      access: Book.labels('作者贡献', 'Author contributions'),
      fields: { journal: 'Pragmatic Cybersecurity', volume: '1', number: '1', pages: '5', year: '2026' },
      work: Book.labels(
        '余城宇参与设计测量方法、开发软件、整理数据和验证结果，也参与制作图表和撰写论文初稿。',
        'Harry Yu helped design the study, build the measurement software, curate the data, check the results, produce figures and write the first draft.'
      )
    }
  ];

  function bibtex(i) {
    const pub = publications[i];
    const p = site.research.papers[i];
    const values = { title: '{' + p.title + '}', author: p.byline.join(' and '), ...pub.fields };
    if (pub.doi) values.doi = pub.doi;
    values.url = pub.record;
    const lines = Object.entries(values).map(([key, value]) => '  ' + key + ' = {' + value + '}');
    return (
      '@' +
      (pub.fields.journal ? 'article' : 'inproceedings') +
      '{' +
      pub.id +
      ',\n' +
      lines.join(',\n') +
      '\n}'
    );
  }

  // A note has a stable, human-readable URL independent of list order.
  // When a file is read locally we still support the fragment, but never
  // offer to copy someone's filesystem path into a message.
  const address = (i) => 'research/' + publications[i].slug;
  const paperAt = (hash) => publications.findIndex((_, i) => hash === address(i));
  function credit(i) {
    const pub = publications[i];
    const share =
      window.location && ['http:', 'https:'].includes(location.protocol) && !window.personalAssets;
    const permalink = share
      ? `<a class="copy-note" href="?lang=${Print.lang()}#${address(i)}" aria-controls="note-url-${i}"
      title="${say('复制这项研究的链接', 'Copy link to this research note')}">${icon('chain')}<span>${say('复制链接', 'Copy link')}</span></a>`
      : '';
    return `<div class="credit-note">
      ${pub.work ? '<p>' + text(pub.work) + '</p>' : ''}
      <div class="source-line">
        <a href="${pub.source}" target="_blank" rel="noopener noreferrer">${text(pub.access)}${icon('open')}</a>
        ${permalink}
        <button class="copy-reference" type="button" aria-controls="citation-${i}">
          ${icon('copy')}<span>${say('复制 BibTeX', 'Copy BibTeX')}</span>
        </button>
      </div>
      ${share ? `<samp id="note-url-${i}" class="note-url" hidden tabindex="-1" lang="en"></samp>` : ''}
      <pre id="citation-${i}" hidden tabindex="-1" lang="en">${escape(bibtex(i))}</pre>
    </div>`;
  }
  function bindCitation(button) {
    const text = button.querySelector('span');
    const label = text.textContent;
    const source = document.getElementById(button.getAttribute('aria-controls'));
    let timer;
    const link = button.classList.contains('copy-note');
    button.addEventListener('click', async (event) => {
      if (link) {
        if (!Print.isPrimary(event)) return;
        event.preventDefault();
        source.textContent = button.href;
      }
      const done = say('已复制', 'Copied');
      const select = say('已选中，可手动复制', 'Selected for copying');
      clearTimeout(timer);
      let copied = false;
      if (!source.hidden) {
        window.getSelection()?.removeAllRanges();
        source.hidden = true;
        text.textContent = label;
        return;
      }
      try {
        await navigator.clipboard.writeText(source.textContent);
        copied = true;
      } catch {
        if (!source.isConnected) return;
        source.hidden = false;
        const range = new Range();
        range.selectNodeContents(source);
        const choice = window.getSelection();
        choice?.removeAllRanges();
        choice?.addRange(range);
        try {
          copied = document.execCommand('copy');
        } catch {
          /* Leave the text selected for manual copying. */
        }
        if (copied) {
          choice?.removeAllRanges();
          source.hidden = true;
        } else source.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
      if (!button.isConnected) return;
      Print.announce(copied ? done : select);
      text.textContent = copied
        ? done
        : link
          ? say('收起链接', 'Hide link')
          : say('收起 BibTeX', 'Hide BibTeX');
      if (copied)
        timer = setTimeout(() => {
          text.textContent = label;
        }, 1900);
    });
  }

  function paper(i) {
    const s = studies[i],
      p = site.research.papers[i];
    const url = i === 0 ? p.url : publications[i].record;
    const [venue, role] = t(p.meta).split(' · ');
    const link = say('原文', 'Paper');
    const names = p.byline.map((name, j) =>
      j === p.author ? '<strong>' + escape(name) + '</strong>' : escape(name)
    );
    const many = names.length > 4;
    const visible = many
      ? [names[0], names[p.author], names.at(-1)].join(' <span class="omission">…</span> ')
      : names.join(', ');
    return `<li id="study-${i}" data-note="${publications[i].slug}">
       <details data-paper="${i}">
         <summary>
           <span class="citation" lang="en">${escape(p.title)}</span>
           <span class="paper-authors" lang="en">${visible}</span>
           <span class="venue"><span lang="en">${escape(venue)}</span><span>${escape(role)}</span></span>
           ${icon('plus')}
         </summary>
         <div class="answer">
           <h4>${text(s.question)}</h4>
           <p class="paper-note">${text(s.finding)}</p>
           ${diagram(s)}
           ${many ? `<p class="byline-all" lang="en">${names.join(', ')}</p>` : ''}
           ${credit(i)}
         </div>
       </details>
       <a class="paper-link" href="${escape(url)}" target="_blank" rel="noopener noreferrer"
          aria-label="${link} · ${escape(p.title)}">${link}${icon('open')}</a>
    </li>`;
  }
  function position(item, i) {
    const [employer, role] = t(item.title).split(' · ');
    const name = `<span class="what"><b>${escape(employer)}</b> <span>${escape(role)}</span></span>
      <span class="when">${text(item.time)}</span>`;
    if (!t(item.desc)) return `<li id="tenure-${i}" class="position static">${name}</li>`;
    return `<li id="tenure-${i}"><details data-job="${i}"><summary class="position">${name}${icon('plus')}</summary><div class="tenure-body"><p>${text(item.desc)}</p></div></details></li>`;
  }
  // The last exposure beside the portrait is Iceland. Follow the two
  // sea stacks from that same print into the rule above the bibliography.
  // Coordinates trace the 640 × 360 contact print, in image order.
  const rocks = [
    [192, 187],
    [226, 187],
    [238, 190],
    [241, 184],
    [244, 165],
    [253, 141],
    [255, 134],
    [278, 114],
    [286, 95],
    [288, 88],
    [293, 84],
    [296, 76],
    [303, 77],
    [308, 66],
    [312, 70],
    [317, 83],
    [324, 70],
    [331, 71],
    [334, 76],
    [334, 92],
    [338, 102],
    [338, 113],
    [342, 135],
    [351, 147],
    [355, 162],
    [357, 174],
    [365, 186],
    [368, 190],
    [387, 186],
    [436, 187],
    [502, 188],
    [517, 190],
    [522, 170],
    [528, 155],
    [533, 125],
    [530, 109],
    [534, 100],
    [539, 89],
    [546, 95],
    [553, 110],
    [553, 128],
    [550, 153],
    [556, 169],
    [562, 177],
    [569, 191],
    [581, 187],
    [630, 187]
  ];
  let rule = null,
    lastAmount = -1;
  function straighten() {
    if (!rule || !rule.isConnected) return;
    const surface = rule.closest('.shore-rule');
    const reduce = Print.prefers.matches;
    const height = innerHeight;
    const bottom = surface.getBoundingClientRect().top;
    const span = Math.max(184, Math.min(480, (height - Print.header.offsetHeight) * 0.42));
    const p = reduce ? 1 : Math.max(0, Math.min(1, (height - bottom) / span));
    if (p === lastAmount) return;
    lastAmount = p;
    surface.classList.toggle('traced', p < 1);
    if (p >= 1) return;
    const line = rocks
      .map(([x, y], i) => {
        const k = Math.max(0, Math.min(1, (p - 0.129 - (0.21 * (x - 192)) / 438) / 0.656));
        const relief = 1 - k * k * (3 - 2 * k);
        return (i ? 'L' : 'M') + x + ' ' + (187 + (y - 187) * relief).toFixed(3);
      })
      .join('');
    rule.setAttribute('d', line);
  }

  const paperOrder = [0, 2, 1];
  function mount(root) {
    const page = root.querySelector('.study-main[data-bound-page]');
    if (page && page.dataset.boundPage === Print.lang()) {
      // The visible list is already here. Keep its focus, selections
      // and native disclosures when wiring in the adjacent controls.
      for (const row of page.querySelectorAll('[data-paper]')) {
        row.querySelector('.credit-note').outerHTML = credit(Number(row.dataset.paper));
      }
      page.removeAttribute('data-bound-page');
    } else
      root.innerHTML = `<div class="rail study-main">
      <h2 id="research-title">${say('研究与经历', 'Research and experience')}</h2>
      <div class="study-columns" id="study-list">
        <div class="publications">
          <h3>${say('论文发表', 'Publications')}</h3>
          <div class="shore-rule" aria-hidden="true">
            <svg viewBox="192 56 438 131" focusable="false"><path vector-effect="non-scaling-stroke"/></svg>
          </div>
          <ul>${paperOrder.map(paper).join('')}</ul>
        </div>
        <div class="experience" id="career">
          <h3>${say('教育与工作经历', 'Education and experience')}</h3>
          <ol>${site.research.timeline.map(position).join('')}</ol>
        </div>
      </div>
    </div>`;
    root.querySelectorAll('.copy-reference,.copy-note').forEach(bindCitation);
    rule = root.querySelector('.shore-rule path');
    lastAmount = -1;
  }
  function settle() {
    const list = document.getElementById('study-list');
    if (!list?.isConnected) return;
    // A chapter link can be followed while a citation is changing
    // height. Read the final tracks before locating the destination.
    // This also covers engines that omit ::details-content transitions
    // from the animation list.
    list.classList.add('at-rest');
    list.getBoundingClientRect();
    list.classList.remove('at-rest');
  }

  function current(hash = location.hash.slice(1)) {
    const index = paperAt(hash);
    return index < 0 ? null : document.getElementById('study-' + index);
  }
  function reveal() {
    const item = current();
    if (!item) return;
    item.querySelector('details').open = true;
    settle();
  }
  function follow(change) {
    const root = document.getElementById('research');
    const list = () =>
      [...root.querySelectorAll('[data-paper][open]')].map((row) => Number(row.dataset.paper));
    let recent = list();
    // Listen for deliberate disclosure changes only. Rebuilding a
    // translation or restoring history must not author a new address.
    root.addEventListener('click', (event) => {
      const summary = event.target.closest?.('[data-paper] > summary');
      if (!summary || event.defaultPrevented) return;
      const details = summary.parentElement;
      const index = Number(details.dataset.paper);
      const before = location.href;
      details.addEventListener(
        'toggle',
        () => {
          if (!details.isConnected || before !== location.href) return;
          recent = recent.filter((i) => i !== index);
          if (details.open) recent.push(index);
          else if (paperAt(location.hash.slice(1)) !== index) return;
          const visible = list();
          change(recent.filter((i) => visible.includes(i)).at(-1) ?? visible.at(-1) ?? -1);
        },
        { once: true }
      );
    });
    return recent.at(-1);
  }
  window.Research = {
    mount,
    address,
    paperAt,
    current,
    reveal,
    follow,
    paperOrder,
    studies,
    publications,
    bibtex,
    straighten,
    settle
  };
})();
