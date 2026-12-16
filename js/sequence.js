/* Editorial order. Frame numbers identify real entries on the contact
   sheet. Opening is the last frame of a roll: the Iceland notebook. */
(() => {
  'use strict';

  const site = window.SITE;
  const labels = (zh, en) => ({ zh, en });
  // The static cover and the enhanced book use identical spoken
  // control names, even if the first request is interrupted.
  const labelsByKey = {
    skip: labels('跳到正文', 'Skip to content'),
    home: labels('余城宇，首页', 'Harry Yu, home'),
    navigation: labels('网站目录', 'Site navigation'),
    toLight: labels('切换到浅色', 'Switch to light'),
    toDark: labels('切换到深色', 'Switch to dark'),
    otherLanguage: labels('Read in English', '切换为中文'),
    mainPage: labels('首页', 'Home'),
    menu: labels('打开网站导航', 'Open site menu'),
    closeMenu: labels('关闭目录', 'Close menu'),
    films: labels('电影', 'Films'),
    research: labels('研究', 'Research'),
    travel: labels('手记', 'Journals'),
    photographs: labels('摄影', 'Photography'),
    astro: labels('星空', 'Night sky'),
    about: labels('关于', 'About'),
    all: labels('作品目录', 'Work index'),
    seeAbout: labels('关于我，余城宇', 'About me, Harry Yu'),
    aboutMe: labels('关于我', 'About me'),
    filmControl: labels(
      '左右拖动胶片，点画面在作品目录中找到这一项',
      'Drag the film sideways. Select a frame to find it in the work index.'
    ),
    previousFrame: labels('上一格', 'Previous frame'),
    nextFrame: labels('下一格', 'Next frame'),
    pullOne: labels('左右拖动胶片，轻点试拨一格', 'Drag the film or tap for the next frame'),
    roles: labels('导演 / AI 算法工程师 / 白日梦想家', 'Filmmaker / AI Researcher / Daydreamer')
  };
  const asTitle = (value) => value.replace(/^[“”]|[“”]$/g, '');
  const translate = (obj, lang) => (typeof obj === 'string' ? obj : (obj?.[lang] ?? obj?.zh ?? ''));
  const path = (item) => item.src.replace(/^\.\.\//, '');
  const pad = (i) => String(i).padStart(2, '0');

  // Each line ends at an original, one-based paragraph. After the layout
  // are zero-based photo indices in reading order. Skip the indices for
  // prose alone. The adjacent photographs also set the viewer's order.
  const cuts = {
    neijiang: [
      2,
      2022,
      [
        [1, 'facing photo-left loose', 1],
        [4, 'fold', 0, 3],
        [7, 'proof', 4, 5, 6],
        [8, 'offset', 7, 8]
      ]
    ],
    suzhou: [
      6,
      2023,
      [
        [1, 'facing loose', 2],
        [3, 'offset main-right', 4, 0],
        [5, 'fold', 3, 1],
        [6, 'night offset', 5, 7],
        [7, 'night']
      ]
    ],
    xinjiang: [
      3,
      2022,
      [
        [1, 'offset main-right', 2, 0],
        [3, 'spread-wide', 4, 5],
        [4, 'landscape-wide', 6],
        [6, 'fold sunset', 7, 1],
        [7, 'night big', 8],
        [8, 'night']
      ]
    ],
    hangzhou: [
      6,
      2024,
      [
        [2, 'facing photo-left loose', 0],
        [3, 'fold', 2, 3],
        [6, 'offset', 4, 5],
        [8, 'facing', 7],
        [9, 'loose', 1, 8],
        [10, '']
      ]
    ],
    chongqing: [
      4,
      2023,
      [
        [1, 'night fold', 0, 2],
        [2, 'night offset main-right', 1, 5],
        [3, 'night facing photo-left loose', 7, 6],
        [5, ''],
        [7, 'spread-wide', 3, 8],
        [8, '']
      ]
    ],
    southafrica: [
      5,
      2014,
      [
        [1, 'facing photo-left loose', 0],
        [3, 'fold', 2, 1],
        [5, 'offset', 3, 4],
        [6, 'facing photo-left loose', 6],
        [7, 'facing', 7],
        [8, '']
      ]
    ],
    qatar: [
      0,
      2023,
      [
        [2, 'loose sun', 1, 2],
        [4, 'fold sun', 3, 4],
        [5, 'night sunset'],
        [7, 'night offset', 5, 6],
        [8, 'night']
      ]
    ],
    route66: [
      0,
      2023,
      [
        [2, ''],
        [3, 'offset', 2, 3],
        [5, 'fold', 4, 5],
        [6, 'loose', 6, 1],
        [7, 'offset main-right', 7, 8],
        [8, '']
      ]
    ],
    newzealand: [
      5,
      2016,
      [
        [3, 'facing loose', 1],
        [5, 'night'],
        [6, 'big', 2],
        [6, 'proof', 3, 4, 8],
        [7, 'fold', 6, 7, 0],
        [8, '']
      ]
    ],
    goldcoast: [
      1,
      2019,
      [
        [2, ''],
        [4, 'night big', 0],
        [6, 'fold', 3, 2],
        [7, 'facing photo-left loose', 6],
        [8, 'offset main-right', 4, 5],
        [10, '']
      ]
    ],
    hongkong: [
      6,
      2025,
      [
        [1, 'facing photo-left loose', 5],
        [3, 'proof', 2, 4, 7],
        [4, 'big', 3],
        [6, 'facing photo-left', 8],
        [7, 'fold', 1, 0],
        [9, '']
      ]
    ],
    middletown: [
      2,
      '2021–25',
      [
        [1, 'offset', 3, 4],
        [2, 'night loose', 1, 5],
        [3, 'night big', 6],
        [5, 'loose', 7, 8],
        [6, 'fold', 9, 10],
        [7, 'offset main-right', 11, 0],
        [8, '']
      ]
    ],
    norway: [
      2,
      2025,
      [
        [1, 'loose', 0, 1],
        [2, 'big', 3],
        [3, 'fold', 4, 5, 6],
        [4, 'landscape-wide', 7]
      ]
    ],
    busan: [
      0,
      2024,
      [
        [3, 'sea offset', 2, 3],
        [4, 'sea facing photo-left', 4],
        [5, 'proof', 5, 6, 8],
        [6, 'fold', 7, 1],
        [7, '']
      ]
    ],
    iceland: [
      0,
      2025,
      [
        [1, 'facing photo-left loose', 1],
        [2, 'fold', 3, 4],
        [3, 'offset', 5, 6],
        [3, 'spread-wide', 2, 7],
        [4, '']
      ]
    ]
  };

  const kind = {
    film: labels('电影', 'Film'),
    journal: labels('手记', 'Journal'),
    print: labels('摄影', 'Photograph'),
    sky: labels('星空摄影', 'Night skies')
  };
  const captions = [
    labels('暮色中的涩谷', 'Tokyo at Dusk'),
    labels('云海之上', 'Sunset Above the Clouds'),
    labels('鹭过屋檐', 'Egret Over Eaves'),
    labels('岩与天之间', 'Between Rock and Sky'),
    labels('晨雾中的剪影', 'Shadows in the Morning Mist')
  ];
  const skyAlt = [
    labels(
      '黑白的仙女座星系，中心明亮，四周点缀繁星',
      'The Andromeda Galaxy among stars, in black and white'
    ),
    labels('山脊上方的银河', 'The Milky Way above a mountain ridge'),
    labels('黑暗中带有浅色条纹的木星', 'The banded disc of Jupiter against a black sky'),
    labels('暗夜中三团遥远的星光', 'Three distant galaxies in a field of stars'),
    labels('天文台上空拖着长尾的彗星', 'A comet above the observatory'),
    labels('亮星旁的红色星云与暗尘', 'Red nebula and dark dust around a bright star'),
    labels('密集星野中的红色弧线', 'An arc of red nebulosity among stars'),
    labels('黑白旋涡星系', 'A spiral galaxy, in black and white'),
    labels('红光下的望远镜与圆顶', 'A telescope in the red glow of the observatory dome'),
    labels('玫瑰色星云', 'Rose-coloured nebula'),
    labels('黑白星团中的亮星', 'A cluster of bright stars in black and white')
  ];
  // Identifications refer to the objects in the prints. These are not
  // shooting locations or a claim that every plate was made at Tekapo.
  const skyCaptions = [
    ['M31', '仙女座星系', 'Andromeda Galaxy'],
    ['', '山脊上的银河', 'The Milky Way over the Ridge'],
    ['', '木星', 'Jupiter'],
    ['', '狮子座三重星系', 'The Leo Triplet'],
    ['C/2023 A3', '紫金山–阿特拉斯彗星', 'Comet Tsuchinshan–ATLAS'],
    ['', '马头星云与火焰星云', 'Horsehead and Flame Nebulae'],
    ['IC 1805', '心脏星云', 'Heart Nebula'],
    ['M33', '三角座星系', 'Triangulum Galaxy'],
    ['', '红光下的穹顶', 'The Dome in Red Light'],
    ['', '玫瑰星云', 'Rosette Nebula'],
    ['M45', '昴星团', 'The Pleiades']
  ];
  const sky = site.astro.map((p, i) => {
    const [object, zh, en] = skyCaptions[i];
    return { ...p, object, cap: labels(zh, en), alt: skyAlt[i] };
  });
  const prints = site.exhibition.works.map((w, i) => {
    return { ...w, original: w.title, title: captions[i], alt: captions[i], number: i };
  });
  const films = Object.fromEntries(site.films.map((f) => [f.id, f]));
  const locations = Object.fromEntries(site.locations.map((row) => [row.id, row]));
  const journal = (id) => {
    const data = window.DIARY[id];
    const [cover, year, rows] = cuts[id];
    const scenes = rows.map(([end, style, ...ids]) => ({ end, style, ids }));
    const spreads = scenes.filter((s) => s.ids.length).map(({ end, ids }) => [end, ...ids]);
    const prints = [data.cover, data.polaroid, ...data.strip].map((p, i) => ({
      ...p,
      index: i,
      src: path(p),
      alt: p.cap
    }));
    const text = data.diary;
    // Treat the plate number as one typographic unit. The journal
    // manuscript and its own captions retain their original spelling.
    const english = asTitle(text.title.en).replace('No.25', 'No.\u00a025');
    const title = labels(asTitle(text.title.zh), english);
    return {
      type: 'journal',
      id,
      key: 'journal/' + id,
      year,
      title,
      location: locations[id],
      context: data.name,
      text,
      data,
      prints,
      scenes,
      spreads,
      photoOrder: [cover, ...scenes.flatMap((s) => s.ids)],
      cover,
      picture: prints[cover]
    };
  };
  const film = (id) => {
    const f = films[id],
      hasStill = f.stills.length > 0;
    const poster = {
      src: f.poster,
      ar: f.posterSize.join('/'),
      alt: labels(f.title.zh + '海报', f.title.en + ' poster')
    };
    const stills = f.stills.map((s, i) => ({
      ...s,
      alt: labels(f.title.zh + '剧照 ' + (i + 1), f.title.en + ', still ' + (i + 1))
    }));
    const picture = hasStill ? stills[0] : { ...poster, mount: id === 'suisui' ? '#263c5a' : '#49513b' };
    return { ...f, type: 'film', key: 'film/' + id, context: kind.film, poster, picture, stills };
  };
  const print = (index) => {
    const p = prints[index - 1],
      id = pad(index);
    return {
      type: 'print',
      id,
      key: 'print/' + id,
      title: p.title,
      context: p.place,
      picture: p,
      year: p.date.slice(0, 4),
      photoIndex: index - 1
    };
  };
  const night = {
    type: 'sky',
    id: 'night',
    key: 'sky/01',
    title: labels('星空', 'Night skies'),
    context: labels('天文摄影', 'Astrophotography'),
    picture: sky[0],
    year: ''
  };

  const reel = [
    film('birthday'),
    journal('neijiang'),
    print(3),
    journal('suzhou'),
    journal('xinjiang'),
    print(2),
    journal('hangzhou'),
    journal('chongqing'),
    film('guiqi'),
    print(1),
    journal('southafrica'),
    journal('qatar'),
    journal('route66'),
    print(4),
    journal('newzealand'),
    journal('goldcoast'),
    journal('hongkong'),
    film('suisui'),
    night,
    journal('middletown'),
    print(5),
    journal('norway'),
    journal('busan'),
    film('doubleblind'),
    journal('iceland')
  ];
  // Optical positions in the printed gate, in CSS percentages. Only
  // the narrow proof changes. The reader always opens the whole picture.
  const positions = {
    'journal/neijiang': [50, 64],
    'print/03': [50, 83],
    'journal/suzhou': [50, 77],
    'journal/hangzhou': [50, 41],
    'journal/chongqing': [50, 63],
    'print/01': [50, 69],
    'journal/southafrica': [50, 58],
    'journal/qatar': [50, 75],
    'journal/route66': [50, 79],
    'print/04': [50, 64],
    'journal/goldcoast': [50, 62],
    'journal/hongkong': [50, 77],
    'sky/01': [50, 69],
    'journal/middletown': [50, 95],
    'journal/busan': [50, 86],
    'film/doubleblind': [43, 50]
  };
  reel.forEach((entry, i) => {
    entry.gatePosition = positions[entry.key] || [50, 50];
    entry.index = i;
    entry.no = pad(i + 1);
    entry.kind = kind[entry.type];
  });

  const byKey = Object.fromEntries(reel.map((entry) => [entry.key, entry]));
  const byId = Object.fromEntries(
    reel.filter((it) => it.type === 'film' || it.type === 'journal').map((entry) => [entry.id, entry])
  );
  const journals = site.locations.map((row) => byId[row.id]);
  const features = ['birthday', 'doubleblind', 'suisui', 'guiqi'].map((id) => byId[id]);
  const world = prints.map((_, i) => byKey['print/' + pad(i + 1)]);
  // Sleeve numbers identify the physical strip. In the index and reader
  // the neighbouring works belong to the same collection.
  const groups = [
    { id: 'films', title: labels('电影', 'Films'), entries: features },
    { id: 'photographs', title: labels('摄影', 'Photography'), entries: world },
    { id: 'travel', title: labels('旅行手记', 'Journals'), entries: journals },
    // A single frame on the roll represents the night album. Its eleven
    // photographs have a separate sequence from the five on the wall.
    { id: 'astro', title: labels('星空', 'Night sky'), entries: [night], plates: sky }
  ];
  const groupOf = (entry) => groups.find((g) => g.entries.includes(entry));
  const skyPosition = (key) => {
    const match = /^sky\/(\d\d)$/.exec(key);
    const n = match && Number(match[1]);
    return n > 0 && n <= sky.length ? n - 1 : -1;
  };
  // A plate number is the number a visitor sees in the viewing room.
  // Journal order begins with its cover and need not follow file names.
  const illustrations = new Map();
  for (const entry of journals) {
    entry.photoOrder.forEach((slot, index) => {
      illustrations.set(entry.key + '/photo/' + pad(index + 1), { entry, slot });
    });
  }
  for (const entry of features) {
    illustrations.set(entry.key + '/poster', { entry, slot: 0 });
    entry.stills.forEach((_, i) => {
      illustrations.set(entry.key + '/still/' + pad(i + 1), { entry, slot: i + 1 });
    });
  }
  const step = (entry, by) => {
    const list = groupOf(entry).entries;
    return list[(list.indexOf(entry) + by + list.length) % list.length];
  };

  // Stamp numbers are frame numbers. Keep them in the same order as the
  // roll, even if the geographical index takes a different route.
  const letters = reel
    .filter((entry) => entry.type === 'journal')
    .map((entry) => {
      entry.letter = {
        src: 'art/letters/' + entry.id,
        ar: '720/900',
        story: entry.key,
        cap: entry.title
      };
      return entry.letter;
    });

  const initial = reel.length - 1;
  const at = (i) => reel[((i % reel.length) + reel.length) % reel.length];

  window.Book = {
    site,
    at,
    reel,
    byKey,
    byId,
    journals,
    letters,
    features,
    world,
    groups,
    groupOf,
    skyPosition,
    illustration: (key) => illustrations.get(key),
    step,
    initial,
    sky,
    prints,
    night,
    labels,
    labelsByKey,
    pad,
    translate
  };
})();
