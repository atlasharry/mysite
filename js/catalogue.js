/* diary-data.js */
/* 旅行手记原文与图片。每组照片依次为 cover、polaroid 和 strip。
   编辑时保留中英文段落顺序，排版与照片组合见 sequence.js。 */
window.DIARY = {
  norway: {
    geo: {
      vb: "-8 -8 184 216",
      dot: { x: 56.2, y: 44.2 },
      silT: "translate(62,63) rotate(-38) scale(.28) translate(-84,-100)",
      stampTop: "NORWAY", stampBottom: "LOFOTEN",
      note: "M155.6,31.7 L154.8,29.3 L157.9,24.8 L156.7,21.7 L147.7,15.7 L143.7,18.1 L139.8,18.0 L136.9,21.4 L134.8,32.2 L129.5,38.2 L122.5,35.0 L119.1,37.4 L113.2,36.3 L108.1,27.9 L105.8,27.8 L104.5,28.7 L104.5,31.4 L98.3,31.7 L99.8,34.3 L97.4,39.0 L99.1,40.0 L97.4,41.8 L86.6,38.8 L84.1,47.8 L80.3,45.7 L76.8,48.9 L75.4,53.1 L72.5,56.1 L74.3,61.8 L68.0,70.4 L68.4,73.2 L62.3,75.9 L61.9,88.6 L56.5,99.6 L59.3,101.4 L59.2,107.0 L58.5,108.3 L53.6,107.4 L51.0,108.5 L47.0,114.7 L45.8,119.3 L47.8,134.7 L46.9,143.4 L51.5,149.0 L50.4,153.5 L47.7,154.4 L49.7,162.8 L49.0,168.1 L45.4,171.8 L43.8,176.0 L44.5,180.6 L42.9,186.7 L41.7,183.4 L38.3,182.2 L36.8,173.3 L34.1,184.9 L31.9,185.7 L30.1,183.3 L30.7,185.5 L21.1,198.1 L16.5,200.0 L13.5,199.9 L12.7,198.0 L11.8,199.3 L10.6,198.4 L11.3,196.3 L7.4,194.6 L4.4,190.8 L4.5,184.8 L7.7,187.0 L9.4,185.0 L7.7,185.8 L6.3,183.5 L6.7,180.4 L9.7,176.6 L1.7,182.5 L2.1,176.4 L3.6,174.1 L5.6,174.9 L8.4,172.5 L5.3,171.8 L8.0,166.1 L10.4,163.5 L10.5,167.4 L13.5,161.9 L8.0,164.4 L1.5,175.2 L1.9,168.4 L5.0,167.8 L2.4,166.6 L1.5,162.9 L4.8,159.2 L2.2,161.0 L1.3,160.0 L0.6,153.8 L12.1,152.2 L13.8,155.1 L13.8,153.0 L17.4,151.2 L15.8,149.8 L16.4,147.8 L15.3,151.6 L13.1,152.0 L10.9,150.0 L9.5,152.4 L2.7,152.8 L0.7,150.6 L0.6,147.8 L2.8,147.0 L0.1,143.5 L0.1,141.0 L3.6,140.7 L7.1,142.4 L11.8,141.1 L2.3,140.1 L1.5,136.7 L2.9,136.8 L6.5,132.7 L7.6,133.8 L10.8,132.9 L11.5,132.0 L7.9,132.9 L9.3,129.8 L17.7,130.5 L17.0,128.8 L20.3,127.3 L12.1,128.4 L12.1,127.0 L13.6,124.5 L17.7,122.1 L20.6,122.4 L24.0,126.2 L21.0,121.3 L21.7,119.4 L24.1,118.6 L22.3,116.2 L23.7,114.6 L27.3,114.7 L27.5,116.8 L31.0,114.3 L33.0,117.8 L37.8,116.8 L37.6,114.2 L41.8,111.5 L40.5,110.1 L42.3,108.5 L40.8,108.0 L38.8,109.7 L39.0,112.0 L33.3,116.0 L31.4,113.1 L30.3,113.4 L30.4,111.6 L36.6,102.1 L42.8,97.1 L43.0,96.0 L41.3,97.0 L42.5,93.6 L46.9,90.5 L47.8,91.9 L50.6,89.9 L51.8,88.0 L48.5,90.4 L46.6,87.7 L50.3,79.4 L52.5,78.6 L50.9,76.4 L59.0,73.4 L53.1,74.4 L53.7,68.1 L56.3,65.7 L58.5,65.8 L56.5,64.0 L59.5,60.8 L67.9,59.5 L61.6,58.5 L65.0,53.8 L69.1,57.3 L69.7,54.6 L66.9,53.4 L67.2,50.9 L64.3,52.5 L63.9,50.2 L66.1,47.7 L69.3,48.1 L67.3,46.3 L71.8,43.8 L73.7,49.1 L73.0,42.5 L81.8,40.8 L75.0,39.2 L80.7,35.1 L82.7,30.5 L85.3,29.6 L86.3,24.8 L90.2,27.2 L88.6,24.5 L91.1,23.4 L92.4,20.6 L95.6,19.7 L95.3,25.5 L97.3,19.4 L99.7,17.5 L98.3,26.8 L100.7,23.7 L102.4,24.0 L101.0,21.4 L101.6,18.0 L105.1,18.4 L106.8,16.5 L110.4,19.2 L109.2,15.7 L106.3,13.1 L112.6,12.7 L114.9,11.0 L119.3,17.0 L119.4,12.9 L126.2,6.0 L125.2,4.1 L127.7,1.4 L131.6,3.8 L132.7,2.7 L134.9,3.6 L129.9,13.4 L130.2,15.0 L131.3,14.6 L139.7,2.7 L141.1,3.6 L140.2,10.4 L142.8,8.9 L144.0,5.3 L146.4,4.4 L144.4,2.2 L146.7,0.0 L151.9,1.8 L151.4,4.1 L148.7,6.3 L151.1,6.5 L150.6,12.9 L154.7,3.5 L160.6,6.8 L162.7,5.9 L163.6,8.4 L168.2,10.6 L168.4,12.5 L164.0,14.8 L154.4,14.5 L159.7,17.1 L160.3,20.6 L162.8,21.0 L163.8,18.8 L165.0,20.9 L165.4,19.8 L167.9,20.0 L168.2,22.0 L167.4,23.9 L163.3,22.4 L162.8,25.4 L158.3,27.4 L155.6,31.7 Z",
      stamp: "M155.6,31.7 L156.7,21.7 L147.7,15.7 L136.9,21.4 L129.5,38.2 L113.2,36.3 L105.8,27.8 L98.3,31.7 L97.4,41.8 L86.6,38.8 L84.1,47.8 L80.3,45.7 L76.8,48.9 L68.4,73.2 L62.3,75.9 L61.9,88.6 L56.5,99.6 L59.2,107.0 L51.0,108.5 L47.0,114.7 L46.9,143.4 L51.5,149.0 L42.9,186.7 L36.8,173.3 L34.1,184.9 L30.1,183.3 L21.1,198.1 L11.8,199.3 L4.4,190.8 L4.5,184.8 L9.4,185.0 L6.3,183.5 L9.7,176.6 L1.7,182.5 L2.1,176.4 L13.5,161.9 L1.5,175.2 L4.8,159.2 L1.3,160.0 L0.6,153.8 L12.1,152.2 L13.8,155.1 L17.4,151.2 L16.4,147.8 L15.3,151.6 L2.7,152.8 L0.1,141.0 L11.8,141.1 L2.3,140.1 L1.5,136.7 L10.8,132.9 L9.3,129.8 L17.7,130.5 L20.3,127.3 L12.1,127.0 L17.7,122.1 L24.0,126.2 L21.0,121.3 L23.7,114.6 L31.0,114.3 L33.0,117.8 L41.8,111.5 L40.8,108.0 L33.3,116.0 L30.4,111.6 L42.5,93.6 L50.6,89.9 L46.6,87.7 L50.9,76.4 L59.0,73.4 L53.1,74.4 L53.7,68.1 L59.5,60.8 L67.9,59.5 L61.6,58.5 L65.0,53.8 L69.1,57.3 L63.9,50.2 L71.8,43.8 L73.7,49.1 L73.0,42.5 L81.8,40.8 L75.0,39.2 L86.3,24.8 L90.2,27.2 L88.6,24.5 L95.6,19.7 L95.3,25.5 L99.7,17.5 L98.3,26.8 L102.4,24.0 L101.6,18.0 L110.4,19.2 L106.3,13.1 L114.9,11.0 L119.3,17.0 L127.7,1.4 L134.9,3.6 L131.3,14.6 L139.7,2.7 L140.2,10.4 L142.8,8.9 L146.7,0.0 L151.9,1.8 L148.7,6.3 L150.6,12.9 L154.7,3.5 L168.2,10.6 L164.0,14.8 L154.4,14.5 L168.2,22.0 L163.3,22.4 L155.6,31.7 Z"
    },
    name: { zh: "挪威", en: "Norway" },
    sub: { zh: "山海之间，收集温柔与壮阔的记忆",
           en: "Between mountains and sea, collecting the gentle and the vast" },
    intro: {
      zh: "从罗弗敦群岛的渔村到默斯肯岛外的漩涡，\n从清晨的海雾到午夜的阳光，\n每一段路都是风景，每一次停留都是故事。",
      en: "From Lofoten’s fishing villages to the maelstrom off Mosken,\nfrom morning sea fog to the midnight sun,\nevery mile is scenery; every stop, a story."
    },
    cover:    { src: "../assets/travel/norway/norway-01", ar: "2000/1500", cap: "Reine, Lofoten ♡" },
    polaroid: { src: "../assets/travel/norway/norway-06", ar: "1523/2000", cap: "Hamnøy" },
    momentsLabel: "Moments in Norway ♡",
    strip: [
      { src: "../assets/travel/norway/norway-03", ar: "2000/1336", cap: { zh: "驶离大陆", en: "Leaving the mainland" } },
      { src: "../assets/travel/norway/norway-07", ar: "2000/1500", cap: { zh: "俯瞰雷讷", en: "Reine from above" } },
      { src: "../assets/travel/norway/norway-05", ar: "2000/1125", cap: { zh: "甲板上的《三体》", en: "Three-Body on deck" } },
      { src: "../assets/travel/norway/norway-02", ar: "2000/1125", cap: { zh: "峡湾边的长椅", en: "A bench by the fjord" } },
      { src: "../assets/travel/norway/norway-04", ar: "2000/1125", cap: { zh: "北极圈木屋中来自成都的火锅", en: "Hotpot from Chengdu" } },
      { src: "../assets/travel/norway/norway-08", ar: "2000/726",  cap: { zh: "孤帆", en: "A lone sail" } }
    ],
    tapeLabel: { zh: "记录 · 收藏 · 回忆", en: "Record · Keep · Remember" },
    diary: {
      label: { zh: "旅行日记", en: "Travel Diary" },
      place: "Lofoten · Moskenes",
      title: { zh: "“赫尔辛根山和莫斯肯岛”", en: "“Helseggen and Mosken”" },
      date:  { zh: "2025 年 7 月 · 罗弗敦群岛", en: "July 2025 · Lofoten, Norway" },
      body: {
        zh: [
          "上高一那年，借着同学的 Kindle，花了一周的晚自习偷偷看完了《三体》。那段时间，晚自习下课的我总喜欢走到操场的看台上发呆，看着天上若有若无的星星，幻想着程心如何在世界尽头的赫尔辛根山和莫斯肯岛上，找到了云天明留给人类的秘密。",
          "多年以后",
          "当渡轮驶向北极圈内的罗弗敦群岛，我坐在甲板上吹着凛冽的风，又一次翻开了《三体》。当冻红的指尖抚过熟悉的名字时，我抬起头，甲板旁的浪正拍打着书中的幻影。",
          "我看见渡轮正慢慢驶过那曾经有些遥不可及的赫尔辛根山和莫斯肯岛。"
        ],
        en: [
          "In my first year of high school, I borrowed a classmate’s Kindle and secretly read The Three-Body Problem over a week of evening study halls. In those days, after class, I liked to sit up in the bleachers and drift, looking at the faint stars, imagining Cheng Xin at the end of the world, on Mount Helseggen above the isle of Mosken, finding the secret Yun Tianming had left for humanity.",
          "Years later",
          "As the ferry sailed for the Lofoten Islands, inside the Arctic Circle, I sat on deck in the biting wind and opened The Three-Body Problem once more. When my cold-reddened fingertips brushed those familiar names, I looked up. The waves beside the deck were beating against the phantoms of the book.",
          "And I watched the ferry slowly pass the Helseggen and the Mosken that had once seemed impossibly far away."
        ]
      },
      quote: "The sea connects us\nto places,\nand to ourselves."
    }
  }
  ,
  iceland: {
    geo: {
      vb: "-8 -8 216 152",
      dot: { x: 100.1, y: 133.6 },
      silT: "translate(62,63) rotate(-8) scale(.33) translate(-100,-67)",
      stampTop: "ICELAND", stampBottom: "ROUTE 1",
      note: "M163.6,12.8 L169.1,11.5 L176.2,6.2 L181.0,6.2 L175.2,10.4 L171.4,18.2 L179.1,21.8 L179.3,27.1 L176.7,32.8 L184.7,31.8 L186.0,36.2 L183.2,40.9 L188.8,38.0 L193.1,39.1 L195.8,42.7 L197.9,42.0 L198.9,43.3 L198.0,48.5 L195.4,50.4 L198.4,53.8 L196.4,57.4 L200.0,60.3 L199.2,64.1 L194.5,66.0 L194.6,71.6 L191.1,76.7 L189.4,77.9 L184.8,76.6 L185.0,79.5 L183.3,81.3 L183.9,85.5 L180.4,90.8 L173.2,95.9 L168.9,95.9 L158.3,101.1 L143.5,114.5 L122.0,121.0 L119.6,128.6 L117.1,130.3 L114.0,128.9 L114.5,131.3 L113.1,132.1 L106.6,134.2 L95.7,132.7 L86.0,128.6 L78.3,127.8 L72.9,122.1 L73.4,119.5 L75.3,118.8 L74.4,117.0 L70.1,120.0 L68.6,117.6 L65.9,117.1 L61.2,113.5 L61.9,111.5 L60.9,111.1 L55.4,114.8 L33.4,116.1 L31.7,107.8 L32.5,105.1 L36.0,109.0 L41.9,107.0 L47.8,100.9 L51.4,93.7 L55.2,92.4 L51.8,91.5 L44.4,95.2 L47.2,91.8 L45.3,90.9 L46.3,86.5 L52.8,81.7 L51.3,80.8 L43.4,85.7 L39.4,81.8 L40.8,77.4 L36.8,74.5 L20.7,73.2 L12.0,76.9 L8.2,71.5 L10.1,69.3 L20.6,67.7 L23.4,65.6 L25.0,67.1 L30.9,63.6 L34.4,64.5 L47.3,63.5 L49.4,57.6 L44.6,60.3 L38.0,58.8 L36.0,57.2 L36.7,55.9 L48.1,47.5 L45.2,44.4 L39.6,45.0 L38.2,42.6 L33.6,41.2 L30.5,42.1 L28.8,40.7 L10.5,48.1 L0.0,43.1 L4.2,39.2 L11.3,42.5 L8.5,39.1 L7.0,32.2 L10.4,32.7 L15.7,36.4 L21.8,33.4 L14.1,32.0 L11.8,29.1 L13.5,27.6 L17.4,27.8 L12.8,21.9 L13.5,19.6 L19.1,21.6 L16.1,17.9 L18.7,14.8 L25.9,18.9 L26.7,23.4 L30.4,23.3 L32.1,21.0 L33.3,21.5 L34.1,28.3 L37.3,26.6 L37.2,19.6 L28.0,13.5 L29.6,11.8 L36.5,11.2 L32.8,8.1 L24.9,8.1 L29.1,3.7 L37.5,4.1 L56.2,21.5 L54.2,24.0 L58.0,27.1 L56.8,33.7 L55.3,35.6 L51.6,34.5 L55.1,38.3 L55.3,40.5 L57.0,40.8 L55.7,45.3 L59.4,47.6 L61.3,54.2 L64.8,41.3 L67.2,38.3 L69.5,37.1 L71.9,40.7 L73.6,41.1 L75.4,34.7 L75.4,21.2 L78.2,18.3 L81.5,20.5 L88.4,31.2 L91.3,32.6 L93.3,19.4 L103.1,14.7 L113.5,27.6 L116.0,34.1 L116.8,29.9 L112.8,18.6 L113.2,15.9 L120.3,16.5 L126.8,24.2 L134.1,13.9 L139.9,17.2 L146.4,14.2 L147.4,10.7 L145.3,3.4 L150.7,0.1 L155.5,0.5 L160.5,7.2 L160.7,10.3 L163.6,12.8 Z",
      stamp: "M163.6,12.8 L181.0,6.2 L171.4,18.2 L179.1,21.8 L176.7,32.8 L184.7,31.8 L183.2,40.9 L188.8,38.0 L198.9,43.3 L195.4,50.4 L199.2,64.1 L194.5,66.0 L191.1,76.7 L184.8,76.6 L180.4,90.8 L158.3,101.1 L143.5,114.5 L122.0,121.0 L119.6,128.6 L113.1,132.1 L106.6,134.2 L78.3,127.8 L72.9,122.1 L74.4,117.0 L70.1,120.0 L60.9,111.1 L55.4,114.8 L33.4,116.1 L32.5,105.1 L36.0,109.0 L41.9,107.0 L55.2,92.4 L44.4,95.2 L46.3,86.5 L52.8,81.7 L43.4,85.7 L36.8,74.5 L20.7,73.2 L12.0,76.9 L8.2,71.5 L30.9,63.6 L47.3,63.5 L49.4,57.6 L38.0,58.8 L36.7,55.9 L48.1,47.5 L45.2,44.4 L28.8,40.7 L10.5,48.1 L0.0,43.1 L4.2,39.2 L11.3,42.5 L7.0,32.2 L15.7,36.4 L21.8,33.4 L11.8,29.1 L17.4,27.8 L12.8,21.9 L19.1,21.6 L16.1,17.9 L18.7,14.8 L26.7,23.4 L33.3,21.5 L34.1,28.3 L37.3,26.6 L37.2,19.6 L28.0,13.5 L36.5,11.2 L24.9,8.1 L29.1,3.7 L37.5,4.1 L56.2,21.5 L56.8,33.7 L51.6,34.5 L61.3,54.2 L67.2,38.3 L73.6,41.1 L78.2,18.3 L91.3,32.6 L93.3,19.4 L103.1,14.7 L116.0,34.1 L113.2,15.9 L120.3,16.5 L126.8,24.2 L134.1,13.9 L139.9,17.2 L146.4,14.2 L145.3,3.4 L150.7,0.1 L155.5,0.5 L163.6,12.8 Z"
    },
    name: { zh: "冰岛", en: "Iceland" },
    sub: { zh: "在冰岛，寻找属于我的 25 号底片",
           en: "Looking for my own Negative No.25" },
    intro: {
      zh: "从雷克雅未克出发，沿一号公路顺时针，\n冰川与黑沙滩之间，午夜的太阳一直没有落下。\n这一次，白日梦想家决定亲自出发。",
      en: "Clockwise on Route 1 out of Reykjavík,\nbetween glaciers and black sand, under a sun that never set.\nThis time, the daydreamer went himself."
    },
    cover:    { src: "../assets/travel/iceland/iceland-02", ar: "2000/1125", cap: "Reynisfjara, Vík ♡" },
    polaroid: { src: "../assets/travel/iceland/iceland-05", ar: "2000/1334", cap: "Snæfellsnes" },
    momentsLabel: "Moments in Iceland ♡",
    strip: [
      { src: "../assets/travel/iceland/iceland-06", ar: "2000/1334", cap: { zh: "追着不落的太阳", en: "Chasing the midnight sun" } },
      { src: "../assets/travel/iceland/iceland-01", ar: "2000/1334", cap: { zh: "杰古沙龙冰河湖", en: "Jökulsárlón" } },
      { src: "../assets/travel/iceland/iceland-08", ar: "2000/1334", cap: { zh: "冰川的舌尖", en: "The glacier’s tongue" } },
      { src: "../assets/travel/iceland/iceland-03", ar: "2000/1336", cap: { zh: "黑沙滩上的钻石", en: "Diamonds on black sand" } },
      { src: "../assets/travel/iceland/iceland-04", ar: "2000/1269", cap: { zh: "斯奈菲尔的雪", en: "Snæfellsjökull" } },
      { src: "../assets/travel/iceland/iceland-07", ar: "2000/1334", cap: { zh: "迪霍拉里的晚霞", en: "Dyrhólaey at dusk" } }
    ],
    tapeLabel: { zh: "出发 · 抵达 · 醒着做梦", en: "Depart · Arrive · Dream awake" },
    diary: {
      label: { zh: "旅行日记", en: "Travel Diary" },
      place: "Snæfellsnes · Vík",
      title: { zh: "“寻找 25 号底片”", en: "“Negative No.25”" },
      date:  { zh: "2025 年 6 月 · 环岛一号公路", en: "June 2025 · Ring Road, Iceland" },
      body: {
        zh: [
          "《白日梦想家》里，沃特在杂志社洗了十六年底片，也做了十六年白日梦。直到 25 号底片失踪，他才第一次真正出发，一路跌进冰岛的公路与海。肖恩说，那张底片是“生命的精髓”。",
          "所以我也来了",
          "沿一号公路顺时针：冰川舌从山谷垂进湖里，黑沙滩的浪比电影里更响，午夜的太阳迟迟不落，把每座山都描上金边。我背着相机沿教堂前的小路往上走，风大得像要把白日梦吹醒。",
          "走到最后我大概明白了 25 号底片的谜底：它洗出来的不是风景，是那个放下犹豫、正在专注生活的人。在冰岛，我找到了属于我的那一张。"
        ],
        en: [
          "In The Secret Life of Walter Mitty, Walter develops negatives at LIFE for sixteen years, and daydreams for sixteen years too. Only when Negative 25 goes missing does he truly set out, tumbling into Iceland’s roads and seas. Sean called that frame the quintessence of life.",
          "So I came too",
          "Clockwise along Route 1: glacier tongues spilling into lagoons, waves on the black sand louder than in the film, a midnight sun that would not set, tracing every ridge in gold. I walked the little road up to the church with my camera, the wind loud enough to blow a daydream awake.",
          "By the end I think I understood Negative 25: what it develops is not a landscape, but the person who finally stopped hesitating and started living. Somewhere in Iceland, I found mine."
        ]
      },
      quote: "To see the world,\nto draw closer,\nto find each other and to feel."
    }
  }
  ,
  /* 杭州：城市页不画国界，用三潭印月石塔（邮戳）与那道彩虹（便签）作徽记 */
  hangzhou: {
    geo: {
      emblem: "hangzhou",
      vb: "4 6 184 126",
      stampTop: "HANGZHOU", stampBottom: "WEST LAKE"
    },
    name: { zh: "杭州", en: "Hangzhou" },
    sub: { zh: "两个月的夏天，像一道昙花一现的彩虹",
           en: "One summer, brief and bright as a rainbow" },
    intro: {
      zh: "从西湖边的孤单，到文一西路的夏夜，\n从把服务器弄崩，到模型成功上线，\n两个月，一道彩虹的长度。",
      en: "From lonely afternoons by West Lake to summer nights on Wenyi West Road,\nfrom crashing the server to shipping the model,\ntwo months, about the length of a rainbow."
    },
    cover:    { src: "../assets/travel/hangzhou/hangzhou-01", ar: "1080/1440", cap: "That rainbow ♡" },
    polaroid: { src: "../assets/travel/hangzhou/hangzhou-02", ar: "1619/1080", cap: "The last night" },
    momentsLabel: "That Summer in Hangzhou ♡",
    strip: [
      { src: "../assets/travel/hangzhou/hangzhou-05", ar: "1620/1080", cap: { zh: "周末的西湖，人来人往", en: "Weekends by West Lake" } },
      { src: "../assets/travel/hangzhou/hangzhou-08", ar: "1620/1080", cap: { zh: "六月的荷", en: "Lotus in June" } },
      { src: "../assets/travel/hangzhou/hangzhou-04", ar: "1619/1080", cap: { zh: "凌晨两点的文一西路", en: "Wenyi West Road, 2 a.m." } },
      { src: "../assets/travel/hangzhou/hangzhou-03", ar: "1440/1080", cap: { zh: "外滩，聊到凌晨四点", en: "The Bund, until four" } },
      { src: "../assets/travel/hangzhou/hangzhou-06", ar: "1422/1080", cap: { zh: "夏夜的火烧云", en: "Summer sky on fire" } },
      { src: "../assets/travel/hangzhou/hangzhou-07", ar: "1440/1080", cap: { zh: "散场时的晚霞", en: "Afterglow" } },
      { src: "../assets/travel/hangzhou/hangzhou-09", ar: "1131/1131", cap: { zh: "最后一天，清空这台电脑", en: "Last day, wiping the machine" } }
    ],
    tapeLabel: { zh: "迷茫 · 适应 · 怀念", en: "Lost · Settled · Missed" },
    diary: {
      label: { zh: "夏日记事", en: "Summer Notes" },
      place: "Hangzhou · West Lake",
      title: { zh: "“那道彩虹”", en: "“That Rainbow”" },
      date:  { zh: "2024 年夏 · 杭州", en: "Summer 2024 · Hangzhou" },
      body: {
        zh: [
          "离开杭州的最后一天，走在出租小屋门口的路上，不经意回头看见日落时分的天边挂着一道彩虹。散步回家，收拾完行李已经是凌晨两点。",
          "在杭州的两个月时光就像今晚的彩虹一样，点点滴滴拼凑出我略带迷茫的生活中的昙花一现。",
          "记得最开始时的迷茫，每天不知所措的在人海中徘徊，周末自己坐二十公里的地铁去西湖看着人来人往，感慨着自己的孤单和寂寞。",
          "到后来，逐渐适应了一个人在异地的生活，交到了新朋友，工作上也渐渐适应。从最开始把服务器弄崩，到自己准备数据，迁移代码，调参，训练出了喜欢的模型，并成功上线。",
          "我记得凌晨 35 度的夜和朋友骑二十公里的自行车回家，下车时腿已经没有知觉，衣服湿到可以拧出水。",
          "我记得在上海的三生石聚会，我们看着外滩的风景听着吉他和鼓声畅谈到凌晨四点。",
          "我记得淮海路的梧桐树，蝉鸣，以及夜晚的徐家汇的天主教堂。",
          "我记得开着车行驶在凌晨两点的文一西路，听着 Joji 的歌，夏夜的风呼呼地吹在脸上。",
          "我也记得最后一天的晚上，收拾完行李看着窗外的城市，感叹着自己即将离开这片刚刚熟悉的生活。",
          "不知道未来的我是否会再次想起今天傍晚的彩虹，在另一个深夜，又一次感慨，并怀念这个夏天。"
        ],
        en: [
          "On my last day in Hangzhou, walking up the lane outside my rented room, I happened to look back and found a rainbow hanging in the sunset. I strolled home; by the time the packing was done it was two in the morning.",
          "Those two months in Hangzhou were like that rainbow: a brief, bright thing pieced together from small moments, in a stretch of life I was still unsure about.",
          "At the start there was only confusion, drifting through crowds without knowing what to do, riding the metro twenty kilometres alone on weekends just to sit by West Lake and watch people come and go, feeling how alone I was.",
          "Later I settled into living by myself in a strange city, made new friends, found my footing at work. It began with me crashing the server, and ended with me preparing the data, porting the code, tuning the parameters, training a model I actually liked, and shipping it.",
          "I remember riding twenty kilometres home with a friend on a 35°C night, my legs numb when I got off the bike, my shirt wet enough to wring out.",
          "I remember the gathering at Sansheng Stone in Shanghai, the Bund in front of us, a guitar and a drum behind us, talking until four in the morning.",
          "I remember the plane trees on Huaihai Road, the cicadas, and the cathedral in Xujiahui at night.",
          "I remember driving down Wenyi West Road at two in the morning, Joji playing, the summer wind roaring against my face.",
          "I also remember that last night, the packing done, looking out at the city and knowing I was about to leave a life I had only just grown into.",
          "I wonder whether some future version of me will think of this evening's rainbow again, on another late night, and miss this summer all over again."
        ]
      },
      quote: "Some summers pass\nonly once,\nlike a rainbow."
    }
  }
  ,
  /* 卫斯理安：从大一深秋到毕业前两周（徽记＝South College 钟楼 + 便利贴墙） */
  middletown: {
    geo: {
      emblem: "wesleyan",
      vb: "2 2 196 104",
      stampTop: "WESLEYAN", stampBottom: "MIDDLETOWN"
    },
    name: { zh: "卫斯理安", en: "Wesleyan" },
    region: "Middletown, Connecticut",
    sub: { zh: "曾经觉得无聊的小村子，如今竟有些不舍",
           en: "The town I once found dull, now hard to leave" },
    intro: {
      zh: "大一的深秋，在天文台的红光里看见一颗流星；\n毕业的春天，写完 90 页论文的最后一页。\n四年，异乡的小村慢慢变成另一个故乡。",
      en: "A freshman fall: a shooting star, seen from the observatory's red light.\nA senior spring: the last page of a ninety-page thesis.\nFour years, and a town far from home slowly became home."
    },
    cover:    { src: "../assets/travel/wesleyan/wesleyan-02", ar: "1920/1080", cap: "Champagne on the lawn ♡" },
    polaroid: { src: "../assets/travel/wesleyan/wesleyan-v2-06", ar: "1080/1620", cap: "Observatory night" },
    momentsLabel: "Four Years in Middletown ♡",
    strip: [
      { src: "../assets/travel/wesleyan/wesleyan-v2-01", ar: "1620/1080", cap: { zh: "秋阳穿进宿舍的窗户", en: "Autumn sun through the dorm window" } },
      { src: "../assets/travel/wesleyan/wesleyan-v2-02", ar: "1620/1080", cap: { zh: "球场对面的小教堂", en: "The chapel across the field" } },
      { src: "../assets/travel/wesleyan/wesleyan-v2-03", ar: "1620/1080", cap: { zh: "十一月的日落", en: "A November sunset" } },
      { src: "../assets/travel/wesleyan/wesleyan-v2-04", ar: "1440/1080", cap: { zh: "红光里的望远镜", en: "The telescope in red light" } },
      { src: "../assets/travel/wesleyan/wesleyan-v2-05", ar: "1620/1080", cap: { zh: "星空下的校园", en: "Campus under the stars" } },
      { src: "../assets/travel/wesleyan/wesleyan-04", ar: "1080/1440", cap: { zh: "Boger Hall 前的春天", en: "Spring outside Boger Hall" } },
      { src: "../assets/travel/wesleyan/wesleyan-01", ar: "1440/1080", cap: { zh: "写完 90 页的那个春天", en: "The spring of ninety pages" } },
      { src: "../assets/travel/wesleyan/wesleyan-06", ar: "1346/1080", cap: { zh: "最后一节课", en: "The last class" } },
      { src: "../assets/travel/wesleyan/wesleyan-03", ar: "1440/1080", cap: { zh: "第一次也是最后一次 bar night", en: "First and last bar night" } },
      { src: "../assets/travel/wesleyan/wesleyan-08", ar: "1439/1080", cap: { zh: "朋友们的毕业礼物", en: "Gifts from friends" } }
    ],
    tapeLabel: { zh: "初见 · 星空 · 告别", en: "Arrive · Stargaze · Goodbye" },
    diary: {
      label: { zh: "小村四年", en: "Four Years in Town" },
      place: "Middletown · Wesleyan",
      title: { zh: "“异乡的小村”", en: "“A Small Town Far From Home”" },
      date:  { zh: "2021 秋 — 2025 春 · 米德尔敦", en: "Fall 2021 — Spring 2025 · Middletown, CT" },
      body: {
        zh: [
          "2021 年 11 月，大一的第一个深秋。秋日的阳光温暖地穿进宿舍的窗户，玻璃外的树叶黄得正好。那时我刚到这个小村两个多月，还常常觉得它安静得有些无聊。",
          "十一月初的一个晚上，我走过球场边的坡道去天文台看星星。圆顶裂开一道缝，红色的灯光里，望远镜正指向夜空。我透过镜筒看到了一颗流星。虽然没有来得及许愿，但想起蓝天、暖阳、即将到来的冬雪，和在这里遇到的超级好的朋友们，忽然觉得没什么好遗憾的。",
          "回宿舍的路上，星星安静地传递着百万年前的光。我渐渐开始期待起未来的日子了，即使那会是赶不完的 due 和掉不停的头发。",
          "一晃，四年过去",
          "离毕业只剩最后两周。那个曾经觉得无聊的小村子，如今竟也开始让我有些不舍。",
          "写完了 90 页的毕业论文，在熟悉的教室里上完了最后一节课，第一次、也是最后一次走进 bar night 的人群，也在春风里看见了短暂却灿烂的花开。",
          "high rise 前的花开了又谢，书桌墙上的便利贴贴满了整个春天，olin 门口草坪上飞舞着的香槟。",
          "曾以为这一切只是一段旅程。只有在快要分别时，才发现这个异乡的小村，早已成了我的另一个故乡。"
        ],
        en: [
          "November 2021, the first deep autumn of freshman year. The fall sun came warm through my dorm window, and the leaves outside the glass were exactly the right shade of gold. I had been in this little town for barely two months, and I still found it quiet to the point of boring.",
          "One night in early November, I walked up past the playing field to the observatory. The dome stood open a crack; in the red light inside, the telescope was pointing at the night sky. Through the eyepiece I caught a shooting star. There was no time to make a wish, but I thought of the blue skies, the warm sun, the winter snow on its way, and the ridiculously good friends I had met here, and suddenly there seemed to be nothing to regret.",
          "On the way back to the dorm, the stars went on quietly delivering light from a million years ago. Little by little, I began to look forward to the days ahead, even if they would be deadlines I could never finish and hair that would not stop falling.",
          "Four years passed, just like that",
          "Two weeks left before graduation. The little town I used to find so boring has, somehow, become hard to leave.",
          "I finished the ninety-page thesis. I sat through the last class in a room I knew by heart. I walked into the crowd at bar night for the first time, and the last. And in the spring wind I watched the blossoms open, brief and bright.",
          "The flowers in front of High Rise bloomed and fell. The sticky notes on my desk wall filled up the whole spring. Champagne flew over the lawn outside Olin.",
          "I used to think all of this was just a passage I was passing through. Only when it came time to leave did I realise this small town, so far from home, had quietly become another home."
        ]
      },
      quote: "Brief and bright,\nlike blossoms\nin a spring wind."
    }
  }
  ,
  /* 釜山：부산의 여름（徽记＝防波堤灯塔 + 海岸线上的天空胶囊） */
  busan: {
    geo: {
      emblem: "busan",
      vb: "0 6 190 116",
      stampTop: "BUSAN", stampBottom: "HAEUNDAE"
    },
    name: { zh: "釜山", en: "Busan" },
    sub: { zh: "부산의 여름 · 釜山的夏天",
           en: "부산의 여름 · A summer in Busan" },
    intro: {
      zh: "海云台的浪，青沙浦的红绿灯，\n沿着海岸线慢慢开的黄色小车厢，\n还有一整个夏天的蓝。",
      en: "Waves at Haeundae, a traffic light by the sea,\na little yellow car running slowly along the coast,\nand a whole summer of blue."
    },
    cover:    { src: "../assets/travel/busan/busan-07", ar: "1619/1080", cap: "Sky Capsule, No.66 ♡" },
    polaroid: { src: "../assets/travel/busan/busan-05", ar: "1619/1080", cap: "Window seat" },
    momentsLabel: "A Summer in Busan ♡",
    strip: [
      { src: "../assets/travel/busan/busan-09", ar: "1619/1080", cap: { zh: "松亭海水浴场", en: "Songjeong Beach" } },
      { src: "../assets/travel/busan/busan-01", ar: "1619/1080", cap: { zh: "栏杆边的蒲苇", en: "Pampas by the rail" } },
      { src: "../assets/travel/busan/busan-04", ar: "1619/1080", cap: { zh: "海就在马路尽头", en: "The sea at the end of the road" } },
      { src: "../assets/travel/busan/busan-03", ar: "1920/1080", cap: { zh: "渔港的午后", en: "Afternoon at the harbour" } },
      { src: "../assets/travel/busan/busan-06", ar: "1619/1080", cap: { zh: "白色的灯塔", en: "The white lighthouse" } },
      { src: "../assets/travel/busan/busan-08", ar: "1619/1080", cap: { zh: "黄昏的海上步道", en: "Skywalk at dusk" } },
      { src: "../assets/travel/busan/busan-02", ar: "1920/1080", cap: { zh: "一红一白的守夜人", en: "Two lights, keeping watch" } }
    ],
    tapeLabel: { zh: "海 · 风 · 夏天", en: "Sea · Wind · Summer" },
    diary: {
      label: { zh: "海边手记", en: "Seaside Notes" },
      place: "부산 · Haeundae",
      title: { zh: "“부산의 여름”", en: "“Busan, in Summer”" },
      date:  { zh: "2024 年 8 月 · 釜山", en: "August 2024 · Busan" },
      body: {
        zh: [
          "从海云台出发，沿着海岸线一直往东。列车开得很慢，慢到可以看清每一朵浪花碎在礁石上的样子。",
          "釜山的夏天是蓝的",
          "蒲苇沿着栏杆一整排地倒向同一个方向。风从海上来，把所有东西都吹成了同一个姿势。",
          "青沙浦的红绿灯下，人们举着相机等一列驶过的黄色小车厢。海就在马路的尽头，蓝得有点不真实。",
          "傍晚的港口安静下来，渔船靠在岸边，灯塔一红一白，像两个不说话的守夜人。",
          "回程的车厢里，夕阳正落在海平线上。有人拍照，有人打盹，我把窗户推开一点，让风灌进来。",
          "夏天大概就该是这样：慢慢地走，看海，然后被风吹一路。"
        ],
        en: [
          "We set out from Haeundae and followed the coast east. The train ran slowly, slowly enough to watch each wave break apart on the rocks.",
          "Summer here is blue",
          "Pampas grass leaned along the railing, all of it bent the same way. The wind came off the sea and pressed everything into a single posture.",
          "At the crossing in Cheongsapo, people waited with cameras for a small yellow car to pass. The sea sat at the end of the road, a blue that looked slightly unreal.",
          "In the evening the harbour went quiet, the fishing boats tied up along the pier, one lighthouse red and one white, like two watchmen who never speak.",
          "On the ride back the sun was setting right on the horizon. Someone was taking photos, someone was dozing off. I pushed the window open a little and let the wind in.",
          "Maybe this is what summer is for: going slowly, watching the sea, and being blown along by the wind the whole way."
        ]
      },
      quote: "The sea was blue,\nthe train was slow,\nand the summer was long."
    }
  }
  ,
  /* 重庆：山城夜与烟火气（徽记＝洪崖洞吊脚楼层叠 + 街边摊与坡道台阶） */
  chongqing: {
    geo: {
      emblem: "chongqing",
      vb: "0 14 190 98",
      stampTop: "CHONGQING", stampBottom: "HONGYA CAVE"
    },
    name: { zh: "重庆", en: "Chongqing" },
    sub: { zh: "霓虹尽头，是记忆深处的童年",
           en: "At the end of the neon, a childhood remembered" },
    intro: {
      zh: "洪崖洞的灯一层层亮起，\n解放碑的霓虹连成一条河，\n而巷子深处的烟火气，通向童年。",
      en: "Hongya Cave lighting up floor by floor,\nJiefangbei's neon running like a river,\nand down the alleys, the smoke of daily life leading back to childhood."
    },
    cover:    { src: "../assets/travel/chongqing/chongqing-07", ar: "1619/1080", cap: "Hongya Cave ♡" },
    polaroid: { src: "../assets/travel/chongqing/chongqing-08", ar: "1080/1619", cap: "The masked lead" },
    momentsLabel: "Neon Nights in Chongqing ♡",
    strip: [
      { src: "../assets/travel/chongqing/chongqing-02", ar: "1625/1080", cap: { zh: "千厮门大桥下的洪崖洞", en: "Hongya, under the bridge" } },
      { src: "../assets/travel/chongqing/chongqing-04", ar: "1644/1080", cap: { zh: "新楼脚下的老屋檐", en: "Old roofs, new towers" } },
      { src: "../assets/travel/chongqing/chongqing-01", ar: "1619/1080", cap: { zh: "看夜景的人", en: "Watching the skyline" } },
      { src: "../assets/travel/chongqing/chongqing-06", ar: "1619/1080", cap: { zh: "得意世界门口的出租车", en: "Taxis under the neon" } },
      { src: "../assets/travel/chongqing/chongqing-03", ar: "1080/1696", cap: { zh: "限速三十的坡道", en: "A hill road, capped at 30" } },
      { src: "../assets/travel/chongqing/chongqing-05", ar: "1080/1267", cap: { zh: "深夜的二号线出口", en: "Line 2, after midnight" } },
      { src: "../assets/travel/chongqing/chongqing-09", ar: "1639/1080", cap: { zh: "洪崖洞下的人潮", en: "The crowd below Hongya" } }
    ],
    tapeLabel: { zh: "霓虹 · 烟火 · 童年", en: "Neon · Smoke · Childhood" },
    diary: {
      label: { zh: "山城夜记", en: "Mountain City Nights" },
      place: "Chongqing · Jiefangbei",
      title: { zh: "“霓虹与烟火”", en: "“Neon and Smoke”" },
      date:  { zh: "2023 年 1 月 · 山城重庆", en: "January 2023 · Chongqing" },
      body: {
        zh: [
          "到重庆的第一晚，我站在江对岸，看洪崖洞把灯一层一层点亮。十一层吊脚楼金灿灿地叠上去，千厮门大桥横在它前面，游船拖着一身光，慢慢驶过嘉陵江。",
          "我们带了一副会发光的面具：谁戴上，谁就是那晚照片的主角。解放碑的霓虹一路亮过去，得意世界的招牌换着颜色，黄色的出租车在街口排成一列。我举着相机，快门声很快被人声淹没。",
          "深夜的二号线出口还亮着灯。我们从台阶爬上来，上坡，下坡，坡顶立着限速三十的牌子。路边的摊子冒着热气，摊主的川话，和我小时候听到的一模一样。",
          "突然在充满烟火气的街道里",
          "找回了记忆深处的童年",
          "我记得放学路上的小面摊，矮矮的塑料凳，红油的香气隔着半条街就闻得到。",
          "我记得夏天傍晚的街沿，竹椅、蒲扇、冒着白气的蒸笼，大人们摆龙门阵，一直摆到路灯亮起来。",
          "内江就在隔壁。二十年过去，我在另一座城市的街头闻到了同一种烟火气。原来它从来没有熄过，只是换了一条街，继续亮着。"
        ],
        en: [
          "On our first night in Chongqing I stood across the river and watched Hongya Cave light up floor by floor: eleven storeys of stilt houses stacked in gold, Qiansimen Bridge stretched out in front, a cruise boat trailing its lights slowly up the Jialing.",
          "We had brought a light-up mask with us: whoever wore it became the lead of that night's photos. The neon of Jiefangbei ran on and on, the signboards changing colours, yellow taxis lined up at the corner. I held the camera; the shutter was soon drowned out by the crowd.",
          "Past midnight, the Line 2 exit was still lit. We climbed the steps, uphill, downhill, past a speed-limit sign that said 30 at the top of the slope. The street stalls were steaming, and the vendors' Sichuan dialect sounded exactly like the one I grew up hearing.",
          "Then suddenly, in a street full of the smoke and warmth of everyday life,",
          "I found my childhood.",
          "I remember the noodle stall on the way home from school, the low plastic stools, the smell of chilli oil you could catch from half a street away.",
          "I remember summer evenings on the kerb: bamboo chairs, cattail fans, steamers puffing white, the grown-ups trading stories until the street lamps came on.",
          "Neijiang is just next door. Twenty years on, in another city's streets, I caught the same warm smoke of life. It had never gone out. It had only moved to a different street, and kept on glowing."
        ]
      },
      quote: "Neon for the eyes,\nsmoke for the heart,\nand a street that leads home."
    }
  }
  ,
  /* 香港：影展十一天（徽记＝双层叮叮车 + 便签上的一格胶片） */
  hongkong: {
    geo: {
      emblem: "hongkong",
      vb: "0 8 190 104",
      stampTop: "HONG KONG", stampBottom: "FILMART"
    },
    name: { zh: "香港", en: "Hong Kong" },
    sub: { zh: "十一天，仿佛穿越了整个香港电影历史",
           en: "Eleven days through the whole history of Hong Kong cinema" },
    intro: {
      zh: "从邵氏的摄影棚到银河映像的酒杯，\n从叮叮车的上层到影展的小桌子，\n十一天，像一场不愿散场的电影。",
      en: "From a soundstage at Shaw Studios to a raised glass at Milkyway,\nfrom the top deck of a tram to a small table at FILMART,\neleven days, like a film I didn’t want to end."
    },
    cover:    { src: "../assets/travel/hongkong/hongkong-01", ar: "1617/1080", cap: "FILMART ♡" },
    polaroid: { src: "../assets/travel/hongkong/hongkong-02", ar: "1617/1080", cap: "Badge, 20/3" },
    momentsLabel: "Eleven Days in Hong Kong ♡",
    strip: [
      { src: "../assets/travel/hongkong/hongkong-04", ar: "1080/1440", cap: { zh: "邵氏影城的二号摄影棚", en: "Stage 2, Shaw Studios" } },
      { src: "../assets/travel/hongkong/hongkong-03", ar: "1617/1080", cap: { zh: "《破地狱》导演对谈", en: "The Last Dance director talk" } },
      { src: "../assets/travel/hongkong/hongkong-07", ar: "1617/1080", cap: { zh: "参观 MM2", en: "Visiting mm2" } },
      { src: "../assets/travel/hongkong/hongkong-05", ar: "1617/1080", cap: { zh: "开往坚尼地城的叮叮车", en: "The ding ding to Kennedy Town" } },
      { src: "../assets/travel/hongkong/hongkong-06", ar: "1440/1080", cap: { zh: "雨天的叮叮车上层", en: "Upper deck, in the rain" } },
      { src: "../assets/travel/hongkong/hongkong-08", ar: "810/1080",  cap: { zh: "兰芳园的冻奶茶", en: "Milk tea, Lan Fong Yuen" } },
      { src: "../assets/travel/hongkong/hongkong-09", ar: "1617/1080", cap: { zh: "夜晚的富东饭店", en: "Fu Tung, after dark" } }
    ],
    tapeLabel: { zh: "电影 · 雨 · 梦", en: "Cinema · Rain · Dreams" },
    diary: {
      label: { zh: "影展手记", en: "Festival Notes" },
      place: "Hong Kong · Wan Chai",
      title: { zh: "“一帧美好的瞬间”", en: "“One Beautiful Frame”" },
      date:  { zh: "2025 年 3 月 · 香港", en: "March 2025 · Hong Kong" },
      body: {
        zh: [
          "三月的香港总在下雨。我坐在叮叮车的上层，隔着起雾的车窗，看街上的伞在黄色斑马线上开开合合。",
          "从邵氏电影制片厂到银河映像，再到 GoldenScene、MM2 以及香港国际影展，我在这短短的十一天里，仿佛穿越了整个香港电影历史。",
          "在邵氏影城，我在二号摄影棚的橘色大字底下站了很久；在 MM2 的走廊里，把墙上签了名的海报一张张认过去。手里兰芳园的冻奶茶，还剩半杯。",
          "我记得和《但愿人长久》《年少日记》《浊水漂流》《白日之下》的导演们挤在一个小桌子上，交流着作为新人导演，他们如何在迷茫中坚持初心，讲出属于自己的故事。",
          "记得受邀参加银河映像组织的聚会，和杜琪峰搂着肩喝酒，笑着喊出 “to dreams”，结果最后被朋友扶着回家。",
          "记得与韩国的导演和演员们交流时，语言不通，却靠着手势和眼神比划出热烈的电影情怀，欢笑声此起彼伏。",
          "还有在电影展上，不同的制片人和发行方听了我的故事后，温和又调侃地建议我先学计算机。",
          "我笑着说好。",
          "回想起来，这段经历就像偶然捕捉到的一帧美好的瞬间。相信很多年后回想起，也会笑着怀念着香港留给我的这份独特的回忆。"
        ],
        en: [
          "It rained and rained in Hong Kong that March. I sat on the upper deck of a ding ding tram, watching through a fogged window as umbrellas opened and closed over the yellow crossings.",
          "From the Shaw Brothers studio to Milkyway Image, then Golden Scene, mm2 and the Hong Kong FILMART. In those short eleven days, I seemed to travel through the entire history of Hong Kong cinema.",
          "At Shaw Studios I stood a long while under the big orange letters of Stage 2. In the corridor at mm2 I went down the wall of signed posters, naming them one by one. The iced milk tea from Lan Fong Yuen in my hand was still half full.",
          "I remember squeezing around one small table with the directors of Fly Me to the Moon, Time Still Turns the Pages, Drifting and In Broad Daylight, talking about how, as new directors, they held on to what they first believed through all the uncertainty, and told the stories that were theirs to tell.",
          "I remember being invited to a gathering thrown by Milkyway Image, drinking with an arm around Johnnie To’s shoulder, laughing and shouting “to dreams”, and, at the end of the night, being helped home by friends.",
          "I remember talking with Korean directors and actors: we shared no language, yet with gestures and eye contact we traced out a burning love of film, and the laughter kept rising.",
          "And at the market, producers and distributors who heard my story would suggest, gently and half in jest, that I go study computer science first.",
          "I laughed and agreed.",
          "Looking back, the whole stretch feels like one beautiful frame caught by accident. I am sure that many years from now, I will smile when it comes back to me, and miss this memory that Hong Kong left me, one of a kind."
        ]
      },
      quote: "Eleven days,\none long take,\nto dreams."
    }
  }
  ,
  /* 内江：童年故乡（徽记＝坡上的老屋与梯坎 + 暮色巷子里的灯） */
  neijiang: {
    geo: {
      emblem: "neijiang",
      noteIllustration: "../assets/travel/neijiang/homecoming.svg",
      noteLabel: { zh: "内江老屋前的梯坎一路向下，晾着的小方巾和半坡的灯头随风轻晃。",
                   en: "Stone steps lead down from an old house in Neijiang. A small towel on the line and a hanging street lamp sway in the breeze." },
      stampTop: "NEIJIANG", stampBottom: "SICHUAN"
    },
    name: { zh: "内江", en: "Neijiang" },
    sub: { zh: "回到长大的地方，一切都小了一号",
           en: "Back where I grew up, everything is one size smaller" },
    intro: {
      zh: "梯坎还是那段梯坎，灯还是那盏灯，\n炒饭的锅气飘过老街的夜，\n只是看什么，都小了一号。",
      en: "The same stone steps, the same lamp under the eaves,\nwok-breath drifting through the old town at night;\nonly everything looks one size smaller."
    },
    cover:    { src: "../assets/travel/neijiang/neijiang-01", ar: "1080/1616", cap: "The steps home ♡" },
    polaroid: { src: "../assets/travel/neijiang/neijiang-02", ar: "1616/1080", cap: "Dusk, one lamp" },
    momentsLabel: "Nights in Neijiang ♡",
    strip: [
      { src: "../assets/travel/neijiang/neijiang-04", ar: "1616/1080", cap: { zh: "梯坎下面就是街", en: "The street below the steps" } },
      { src: "../assets/travel/neijiang/neijiang-03", ar: "1616/1080", cap: { zh: "老街的夜是红的", en: "The old street glows red" } },
      { src: "../assets/travel/neijiang/neijiang-05", ar: "1616/1080", cap: { zh: "巷口的炒饭摊", en: "Fried rice on the corner" } },
      { src: "../assets/travel/neijiang/neijiang-06", ar: "1616/1080", cap: { zh: "馄饨店的晚上", en: "Evening at the wonton shop" } },
      { src: "../assets/travel/neijiang/neijiang-07", ar: "1616/1080", cap: { zh: "卤菜摊的玻璃柜", en: "The braised-food counter" } },
      { src: "../assets/travel/neijiang/neijiang-08", ar: "1616/1080", cap: { zh: "石狮子守着零食摊", en: "Snacks by the stone lions" } },
      { src: "../assets/travel/neijiang/neijiang-09", ar: "1616/1080", cap: { zh: "网咖绿光里的狗", en: "A dog in the green glow" } }
    ],
    tapeLabel: { zh: "梯坎 · 锅气 · 灯", en: "Steps · Wok-breath · Lamplight" },
    diary: {
      label: { zh: "还乡手记", en: "Homecoming Notes" },
      place: "Neijiang · Sichuan",
      title: { zh: "“小了一号的故乡”", en: "“One Size Smaller”" },
      date:  { zh: "2022 年 8 月 · 内江", en: "August 2022 · Neijiang" },
      body: {
        zh: [
          "回来的那个晚上，天刚擦黑。屋檐下的灯一盏一盏亮起来，天边还剩最后一小块橘色。我放下行李出门，去走小时候放学走的那条路。",
          "一切都小了一号。",
          "小时候觉得走不完的梯坎，几分钟就爬到了头。屋檐挨着屋檐，电线在头顶绕成一团乱麻，把暮色剪成一小格一小格。巷子的尽头，新城的楼比记忆里高出许多，亮着白色的灯。",
          "我记得这段梯坎。书包带子勒着肩膀，一级一级数着往上爬，数到一半就乱了。",
          "我记得巷口炒饭的锅气。火一旺，半条街都是蛋炒饭的香味。",
          "我记得夏天的傍晚，跟着大人在卤菜摊前排队，玻璃柜里那盏灯，把每张脸都照得黄黄的。",
          "这些摊子都还在。炒饭的师傅在铁锅前抬头看了我一眼；馄饨店里，系围裙的店员弯着腰，和坐着的婆婆说话；卤菜摊的阿姨还在玻璃柜后忙着。我说不清它们是不是当年那几家，可锅气和灯光，和记忆里的一模一样。",
          "夜深了往回走，宾馆的霓虹把人行道照成红色，摆零食摊的师傅在石狮子脚下码好最后一排泡面，一条狗跟着主人，慢悠悠走进网咖的绿光里。谁都不着急，这里的夜和小时候一样长，只有我是明天要走的那个。后来，我把这条回家的路，拍成了自己的短片。"
        ],
        en: [
          "The evening I came back, the sky had just gone dark. Under the eaves the lamps came on one by one, and a last scrap of orange still hung at the edge of the sky. I dropped my bags and went out, to walk the road I used to take home from school.",
          "One size smaller.",
          "The stone steps that once felt endless took only a few minutes to climb. Eaves leaned against eaves, wires knotted overhead, cutting the dusk into little squares. At the end of the alley, the towers of the new town stood taller than I remembered, lit white.",
          "I remember these steps. The straps of my schoolbag cutting into my shoulders, counting each one on the way up, losing count halfway.",
          "I remember the breath of the wok at the corner stall. When the fire roared, half the street smelled of egg-fried rice.",
          "I remember summer evenings, queuing with the grown-ups at the braised-food stall, the lamp in the glass case turning every face yellow.",
          "The stalls are all still there. The cook looked up at me from behind his iron wok; in the wonton shop, a woman in an apron bent down to talk with a grandmother in her chair; the auntie at the braised-food stall was still busy behind her glass case. I cannot say whether they are the same ones from back then, but the steam and the lamplight are exactly as I remember.",
          "Walking back late, hotel neon washed the pavement red; a vendor laid out the last row of instant noodles at the foot of a pair of stone lions; a dog followed its owner, unhurried, into the green glow of an internet café. Nobody here is in a hurry; the nights are as long as they were when I was small. I was the only one leaving in the morning. Later, I made this road home into a short film of my own."
        ]
      },
      quote: "Hometowns never grow up;\nthey simply wait for you,\none size smaller."
    }
  }
  ,
  /* 卡塔尔：路过多哈的一天（徽记＝Al Fanar 螺旋塔 + 黄昏海湾里的木帆船） */
  qatar: {
    geo: {
      emblem: "qatar",
      vb: "0 10 190 108",
      stampTop: "QATAR", stampBottom: "DOHA"
    },
    name: { zh: "卡塔尔", en: "Qatar" },
    region: "Doha",
    sub: { zh: "在卡塔尔，体验到一天变黑",
           en: "In Qatar, watching a day turn dark" },
    intro: {
      zh: "从帐篷屋顶下的棕榈树，到夜里亮起的老市集，\n太阳一路把人晒黑，黄昏一点点把城市调暗，\n一天，刚好看完多哈从白到黑。",
      en: "From palms under a tent roof to the old souq lighting up at night,\nthe sun tanning me all the way, dusk slowly dimming the city,\none day, just enough to watch Doha go from white to black."
    },
    cover:    { src: "../assets/travel/qatar/qatar-04", ar: "1619/1080", cap: "Dhow harbour at dusk ♡" },
    polaroid: { src: "../assets/travel/qatar/qatar-02", ar: "1080/1440", cap: "Sun-proof" },
    momentsLabel: "One Day in Doha ♡",
    strip: [
      { src: "../assets/travel/qatar/qatar-01", ar: "1440/1080", cap: { zh: "帐篷屋顶下的棕榈树", en: "Palms under a tent roof" } },
      { src: "../assets/travel/qatar/qatar-03", ar: "1619/1080", cap: { zh: "滨海大道，路灯是棕榈叶", en: "Palm-frond lamps on the Corniche" } },
      { src: "../assets/travel/qatar/qatar-05", ar: "1619/1080", cap: { zh: "沙尘里的西湾天际线", en: "West Bay behind the haze" } },
      { src: "../assets/travel/qatar/qatar-06", ar: "1619/1080", cap: { zh: "夜里亮起的螺旋塔", en: "The spiral tower, lit at night" } },
      { src: "../assets/travel/qatar/qatar-07", ar: "1619/1080", cap: { zh: "瓦其夫老市集", en: "Souq Waqif at night" } }
    ],
    tapeLabel: { zh: "烈日 · 黄昏 · 夜市", en: "Sun · Dusk · Souq" },
    diary: {
      label: { zh: "一日手记", en: "One-Day Notes" },
      place: "Doha · Corniche",
      title: { zh: "“一天变黑”", en: "“Dark in a Day”" },
      date:  { zh: "2023 年 8 月 · 路过多哈", en: "August 2023 · Doha, passing through" },
      body: {
        zh: [
          "飞机落在多哈的时候刚过正午。阳光白得发狠，我把渔夫帽压低，围脖一直拉到眼睛下面，全副武装，只留一条缝看这个陌生的国家。",
          "在卡塔尔，体验到一天变黑。",
          "正午的多哈不属于室外。商场里种着一整排真的棕榈树，帐篷一样的屋顶把太阳滤成暖黄色，冷气足得像另一个季节。",
          "下午的车开在滨海大道上，路灯全做成棕榈叶的样子，一路弯向海。西湾的玻璃高楼站在沙尘后面，轮廓淡得像一张铅笔稿。",
          "天开始变黑。",
          "黄昏把海湾调成灰蓝色。木壳的老帆船一艘挨一艘泊在岸边，桅杆安安静静；螺旋塔最先亮起来，一圈一圈的暖黄，像有人提着灯从塔顶走到塔底。",
          "夜里的瓦其夫市集刚刚醒来。粗糙的白墙、露木梁的顶、一盏接一盏的吊灯，香料和坚果堆在店门口。我跟着人流在窄巷里慢慢走，谁也不急。",
          "睡前照镜子才发现，变黑的不只是天。全副武装了一整天，我还是比早上黑了一号。不过也值：一天之内，看完一座城市从白亮走到全黑。"
        ],
        en: [
          "The plane touched down in Doha just past noon. The sunlight was a fierce white; I pulled my bucket hat low and my neck gaiter up to my eyes, fully armoured, one slit left open to look at a country I didn't know.",
          "In Qatar, I watched a day turn dark.",
          "Noon in Doha does not belong to the outdoors. Inside the mall grew a whole row of real palm trees, a tent-like roof filtering the sun into warm gold, the air-conditioning strong enough to be another season.",
          "In the afternoon the car rolled down the Corniche, where every streetlight was shaped like a palm frond, curving with the road toward the sea. The glass towers of West Bay stood behind the dust haze, their outlines faint as a pencil sketch.",
          "The day went dark.",
          "Dusk turned the bay grey-blue. The old wooden dhows moored side by side along the shore, masts quiet; the spiral tower lit up first, ring after warm ring, as if someone were carrying a lamp from the top of the tower down to the bottom.",
          "At night, Souq Waqif was just waking up. Rough white walls, timber beams overhead, hanging lamps one after another, spices and nuts piled at the shop doors. I drifted with the crowd through the narrow lanes, and nobody hurried.",
          "Only in the mirror before bed did I see that the day wasn't the only thing that had gone dark. After a whole day in full armour, I was still a shade darker than in the morning. Worth it, though: in a single day, I had watched a city go from blinding white all the way to black."
        ]
      },
      quote: "One day in Doha:\nthe city went dark,\nand so did I."
    }
  }
  ,
  /* 苏州：白天的园林与夜晚的山塘（徽记＝园中塔 + 山塘石拱桥与灯笼） */
  suzhou: {
    geo: {
      emblem: "suzhou",
      vb: "0 0 190 112",
      stampTop: "SUZHOU", stampBottom: "JIANGNAN"
    },
    name: { zh: "苏州", en: "Suzhou" },
    sub: { zh: "一步一景的白天，灯火满河的夜晚",
           en: "A scene at every step, a river of lanterns at night" },
    intro: {
      zh: "清晨的河道，午后的园林，\n漏窗里取好的景，山塘街点亮的灯，\n在苏州，一天可以走过两座城。",
      en: "A canal at dawn, gardens in the afternoon,\na view composed inside a lattice window, lanterns lit along Shantang;\nin Suzhou, one day walks through two cities."
    },
    cover:    { src: "../assets/travel/suzhou/suzhou-04", ar: "1479/1080", cap: "Through the lattice ♡" },
    polaroid: { src: "../assets/travel/suzhou/suzhou-03", ar: "1619/1080", cap: "An egret, passing" },
    momentsLabel: "A Day in Suzhou ♡",
    strip: [
      { src: "../assets/travel/suzhou/suzhou-02", ar: "1619/1080", cap: { zh: "白墙沿着河走", en: "White walls along the canal" } },
      { src: "../assets/travel/suzhou/suzhou-01", ar: "1619/1080", cap: { zh: "黛瓦上的云", en: "Clouds over the tiles" } },
      { src: "../assets/travel/suzhou/suzhou-05", ar: "1619/1080", cap: { zh: "假山下的锦鲤", en: "Koi under the rockery" } },
      { src: "../assets/travel/suzhou/suzhou-06", ar: "1619/1080", cap: { zh: "山塘的夜", en: "Night on Shantang" } },
      { src: "../assets/travel/suzhou/suzhou-07", ar: "1619/1080", cap: { zh: "夜航的游船", en: "Boats after dark" } },
      { src: "../assets/travel/suzhou/suzhou-08", ar: "1619/1080", cap: { zh: "写着「塘」的灯笼", en: "The lantern that reads ‘Tang’" } }
    ],
    tapeLabel: { zh: "园林 · 流水 · 灯火", en: "Gardens · Canals · Lanterns" },
    diary: {
      label: { zh: "姑苏手记", en: "Gusu Notes" },
      place: "Suzhou · Gusu",
      title: { zh: "“漏窗里的塔”", en: "“The Pagoda in the Lattice”" },
      date:  { zh: "2023 年 7 月 · 苏州", en: "July 2023 · Suzhou" },
      body: {
        zh: [
          "在苏州，一天是从水边开始的。清晨的河道还没有游人，白墙沿着水一路排开，树影浮在河面上，几乎不动。",
          "园林里的路是故意绕的。太湖石堆成的假山把视线挡住又放开，池水绿得发暗，锦鲤从假山的影子里游出来，一甩尾就是一团橘红。",
          "一面漏窗前排起了队。轮到我才明白：花格的缝隙正好框住远处那座塔，塔底下铺着一整池的荷叶。造园的人几百年前就把景取好了，我只需要把眼睛放上去。",
          "一步，一景。",
          "出了园子抬头，又是另一幅：黛瓦的屋脊翘向天空，云在后面慢慢挪。一只白鹭掠过山墙，在蓝得过分的天上白得发亮。",
          "天一黑，山塘街把灯全点上了。红灯笼从屋檐一直挂到水边，石拱桥上站满了人，游船从桥洞里钻出来，把一河的灯火搅碎又拼好。",
          "回去的路上又看了一眼：灯笼上写着一个「塘」字，被风吹得轻轻晃。原来白天和夜晚是两座苏州，我都见过了。"
        ],
        en: [
          "In Suzhou the day begins at the water. In the early morning the canal is still empty of visitors; whitewashed walls file along the bank, and the trees float on the river, barely moving.",
          "Paths in the gardens wander on purpose. Rockeries of Taihu stone block the view and then release it; the pond is a deep, dark green, and koi slide out of the rockery’s shadow, a flick of orange with every turn.",
          "A queue had formed at one lattice window. When my turn came I understood: the gaps in the stone tracery frame a distant pagoda, with a whole pond of lotus leaves spread beneath it. The garden-makers composed this shot centuries ago; all I had to do was put my eyes to it.",
          "One step, one scene.",
          "Outside the garden I looked up into another picture: ridgelines of dark tiles curling toward the sky, clouds inching past behind them. A white egret crossed over a gable, impossibly bright against all that blue.",
          "The moment it got dark, Shantang Street switched on everything it had. Red lanterns ran from the eaves down to the water, the stone arch bridge filled with people, and tour boats slid out from under it, stirring a river of lights apart and back together.",
          "On the way back I turned for one more look: a lantern swayed in the wind, a single character on it: Tang, for Shantang. Suzhou is two cities, one by day and one by night, and I had seen them both."
        ]
      },
      quote: "Centuries ago,\nsomeone composed this view,\nand left it waiting for me."
    }
  }
  ,
  /* 新疆·赛里木湖：在赛里木湖收集每一片粉红色的云朵（徽记＝雪山湖面上的一朵云 + 收集云朵的玻璃罐） */
  xinjiang: {
    geo: {
      emblem: "xinjiang",
      vb: "0 0 190 120",
      stampTop: "SAYRAM LAKE", stampBottom: "XINJIANG"
    },
    name: { zh: "赛里木湖", en: "Sayram Lake" },
    region: "Xinjiang",
    sub: { zh: "在赛里木湖收集每一片粉红色的云朵",
           en: "Collecting every pink cloud at Sayram Lake" },
    intro: {
      zh: "出口 145，驶往赛里木湖方向，\n雪山把整面湖染成蓝色，\n云朵在傍晚变成粉红色。",
      en: "Exit 145, toward Sayram Lake;\nsnow mountains turning the water blue,\nclouds turning pink at dusk."
    },
    cover:    { src: "../assets/travel/xinjiang/xinjiang-05", ar: "1619/1080", cap: "Sayram Lake ♡" },
    polaroid: { src: "../assets/travel/xinjiang/xinjiang-02", ar: "1619/1080", cap: "A pink cloud, collected" },
    momentsLabel: "Clouds over Sayram ♡",
    strip: [
      { src: "../assets/travel/xinjiang/xinjiang-03", ar: "1619/1080", cap: { zh: "出口 145，赛里木湖方向", en: "Exit 145, to Sayram Lake" } },
      { src: "../assets/travel/xinjiang/xinjiang-07", ar: "1920/1080", cap: { zh: "开往草原深处", en: "Into the grasslands" } },
      { src: "../assets/travel/xinjiang/xinjiang-01", ar: "1619/1080", cap: { zh: "湖边的小木屋", en: "Cabins by the lake" } },
      { src: "../assets/travel/xinjiang/xinjiang-04", ar: "1619/1080", cap: { zh: "雪山前的滑翔伞", en: "Paramotors over the lake" } },
      { src: "../assets/travel/xinjiang/xinjiang-08", ar: "1920/1080", cap: { zh: "河湾里的马群", en: "Horses in the shallows" } },
      { src: "../assets/travel/xinjiang/xinjiang-06", ar: "1920/1080", cap: { zh: "远山粉紫色的雨", en: "A curtain of pink rain" } },
      { src: "../assets/travel/xinjiang/xinjiang-09", ar: "1692/1080", cap: { zh: "湖边的银河", en: "The Milky Way" } }
    ],
    tapeLabel: { zh: "公路 · 湖 · 云朵", en: "Road · Lake · Clouds" },
    diary: {
      label: { zh: "湖边手记", en: "Lakeside Notes" },
      place: "Sayram Lake · Xinjiang",
      title: { zh: "“收集粉红色的云朵”", en: "“Collecting Pink Clouds”" },
      date:  { zh: "2022 年 8 月 · 赛里木湖", en: "August 2022 · Sayram Lake, Xinjiang" },
      body: {
        zh: [
          "导航说，前方出口 145，驶往赛里木湖方向。连霍高速一路向西，雪山从挡风玻璃的尽头一点点升起来。",
          "湖比天更蓝",
          "草原一直铺到水边。湖边立着几座小木屋，屋顶是干草的颜色；几顶滑翔伞拖着橘红色的伞翼，从雪山前面慢慢飘过去。",
          "河湾在草原上分成好几股，亮得像镜子。一群马站在浅水里饮水，风把云的影子吹过草地，它们一动也不动。",
          "傍晚，雨在很远的山前落下来，没有走到我们这边。落日把整幅雨幕染成粉紫色，像天边挂了一层纱。",
          "在赛里木湖，收集每一片粉红色的云朵。",
          "夜里云都散了。银河从湖的这一头横到那一头，我们关掉车灯，星星多得像要溢出来。",
          "回程的路上我想，云大概是带不走的。但没关系，它们都被收在这一页里了。"
        ],
        en: [
          "The navigation said: Exit 145 ahead, toward Sayram Lake. The Lianhuo Expressway ran west, and the snow mountains rose, little by little, at the end of the windshield.",
          "Bluer than the sky",
          "The grassland ran all the way to the water. A few wooden cabins stood by the lake, their roofs the colour of dry grass; paramotors trailed their orange wings, drifting slowly past the snow mountains.",
          "Out on the plain the river split into bright braids, like mirrors. A herd of horses stood drinking in the shallows; the wind pushed cloud-shadows across the grass, and they never moved.",
          "In the evening, rain fell against the far mountains and never reached us. The sunset dyed the whole curtain of it pink and violet, like a veil hung at the edge of the sky.",
          "At Sayram Lake, collecting every pink cloud.",
          "By night the clouds were gone. The Milky Way stretched from one end of the lake to the other; we turned off the headlights, and the stars felt close to overflowing.",
          "On the road back I thought: you can't really take a cloud with you. But that's all right: they are all kept here, on this page."
        ]
      },
      quote: "The clouds turned pink\nonly for a moment,\nlong enough to keep."
    }
  }
  ,
  /* 66 号公路：美国西南公路旅行（徽记＝通往消失点的公路 + 电线杆陪着的荒原公路） */
  route66: {
    geo: {
      emblem: "route66",
      vb: "0 18 190 102",
      stampTop: "ROUTE 66", stampBottom: "MOTHER ROAD"
    },
    name: { zh: "66 号公路", en: "Route 66" },
    region: "Arizona · Utah",
    sub: { zh: "一路向西，大地开阔，时间变慢",
           en: "Heading west, where the land opens and time slows" },
    intro: {
      zh: "雨后的柏油路一直伸向天边，\n峡谷裂开，河流转弯，巨石站成街道，\n最后，荒原用一道彩虹送我们离开。",
      en: "Wet asphalt running to the horizon,\ncanyons cracking open, a river turning, stones standing like a street,\nand at the end, the desert saw us off with a rainbow."
    },
    cover:    { src: "../assets/travel/route66/route66-04", ar: "1619/1080", cap: "The open road ♡" },
    polaroid: { src: "../assets/travel/route66/route66-03", ar: "1080/1619", cap: "Under the arch" },
    momentsLabel: "Along Route 66 ♡",
    strip: [
      { src: "../assets/travel/route66/route66-01", ar: "1619/1080", cap: { zh: "被水和风磨出的波浪", en: "Waves in the sandstone" } },
      { src: "../assets/travel/route66/route66-05", ar: "1080/1619", cap: { zh: "羚羊谷的那束光", en: "The beam in the canyon" } },
      { src: "../assets/travel/route66/route66-02", ar: "1857/1080", cap: { zh: "大峡谷的云影", en: "Cloud shadows, Grand Canyon" } },
      { src: "../assets/travel/route66/route66-06", ar: "1619/1080", cap: { zh: "马蹄湾", en: "Horseshoe Bend" } },
      { src: "../assets/travel/route66/route66-08", ar: "1619/1080", cap: { zh: "石头的街道", en: "A street of stone" } },
      { src: "../assets/travel/route66/route66-07", ar: "1163/1081", cap: { zh: "小镇黄昏的火烧云", en: "Clouds on fire at dusk" } },
      { src: "../assets/travel/route66/route66-09", ar: "1619/1080", cap: { zh: "荒原上的双彩虹", en: "A double rainbow" } }
    ],
    tapeLabel: { zh: "公路 · 荒原 · 光", en: "Road · Desert · Light" },
    diary: {
      label: { zh: "公路手记", en: "Road Notes" },
      place: "Route 66 · Arizona",
      title: { zh: "“一直往西”", en: "“Keep Driving West”" },
      date:  { zh: "2023 年 8 月 · 美国西南", en: "August 2023 · The American Southwest" },
      body: {
        zh: [
          "沿着 66 号公路往西，出发那天刚下过雨。柏油路还亮着水光，黄色的分道线一直伸向天边，路的尽头浮着几座青灰色的山。很长一段路上，只有电线杆陪着我们。",
          "大地开阔得没有回声。",
          "羚羊谷像大地裂开的一道缝。光从头顶漏下来，砂岩被水和风磨成波浪的形状；有一束光正好停在岩壁中间的一截枯木上，像有人替它打了一盏追光。",
          "大峡谷的边缘站满了云的影子。岩层一层压着一层，谷底的科罗拉多河细得像一根线。我举着相机站了很久，才按下第一张。有些尺度，取景框其实装不下。",
          "在马蹄湾，河水绕着一整块岩石转了一个近乎完整的圆，然后不慌不忙地继续往前。原来河也会绕路。绕完这一圈，它还是那条河。",
          "拱门国家公园里，红色的巨石排成一条街道。有人沿着岩坡爬到拱门底下，站在一朵云旁边，变成一个很小的剪影。在那里，人小得刚刚好。",
          "傍晚开回镇上，餐馆屋檐的霓虹先亮了，山背后的云还烧着最后一点落日。我把车停在路边，看那堆火一点点暗下去，谁也没有催谁。",
          "离开荒原的那天下了一场太阳雨，两道彩虹落在彩绘沙漠上，一道很清楚，一道很淡，底下只有一根孤零零的电线杆。我把车开得很慢。路还长，但我忽然不着急了。"
        ],
        en: [
          "We set out west along Route 66, just after the rain. The asphalt was still shining, the yellow line ran all the way to the horizon, and a few grey-blue mountains floated at the end of the road. For long stretches, the telephone poles were our only company.",
          "Too wide for echoes.",
          "Antelope Canyon is a crack the earth opened. Light leaked in from above, over sandstone that water and wind had worn into waves; one beam rested exactly on a dead log lodged in the rock, as if someone had aimed a spotlight at it.",
          "At the rim of the Grand Canyon, cloud shadows drifted across the strata, and the Colorado at the bottom thinned to a single thread. I stood with the camera raised for a long while before taking the first frame. Some scales simply don’t fit in a viewfinder.",
          "At Horseshoe Bend the river wraps around one great rock, drawing an almost perfect circle, then moves on, unhurried. So rivers take detours too. After the whole long loop, it is still the same river.",
          "In Arches the red monoliths line up like a street. Someone climbed the slope to stand beneath the arch, next to a single cloud, and became a very small silhouette. Out there, feeling small is exactly the right size.",
          "In the evening we drove back into town. The neon along the diner’s roofline came on first, while the clouds behind the mountains still burned with the last of the sunset. I parked by the road and watched the fire go out slowly, and nobody hurried anybody.",
          "On the day we left the badlands it sun-showered, and a double rainbow dropped onto the Painted Desert: one arc sharp, one faint, nothing beneath them but a lone telephone pole. I slowed the car right down. The road was still long, and suddenly I was in no hurry at all."
        ]
      },
      quote: "The road was long,\nthe land was wide,\nand nobody was in a hurry."
    }
  }
  ,
  /* 黄金海岸：十六岁的放映（徽记＝冲浪海岸天际线 + 观景台玻璃前的少年） */
  goldcoast: {
    geo: {
      emblem: "goldcoast",
      vb: "0 2 190 110",
      stampTop: "GOLD COAST", stampBottom: "QUEENSLAND"
    },
    name: { zh: "黄金海岸", en: "Gold Coast" },
    region: "Queensland",
    sub: { zh: "十六岁那年，故事开始的地方",
           en: "Sixteen, and the beginning of the story" },
    intro: {
      zh: "因为一个视频，第一次飞过赤道，\n在陌生的市政厅看自己的画面亮起，\n南半球的春天，故事从这里开始。",
      en: "One video, and a first flight across the equator;\nmy own frames lighting up in an unfamiliar city hall;\nspring in the southern hemisphere, where the story begins."
    },
    cover:    { src: "../assets/travel/goldcoast/goldcoast-01", ar: "2000/1334", cap: "Surfers Paradise ♡" },
    polaroid: { src: "../assets/travel/goldcoast/goldcoast-02", ar: "2000/1334", cap: "Sixteen, looking out" },
    momentsLabel: "Spring on the Gold Coast ♡",
    strip: [
      { src: "../assets/travel/goldcoast/goldcoast-03", ar: "2000/1334", cap: { zh: "在水上写字的快艇", en: "A boat writing on the water" } },
      { src: "../assets/travel/goldcoast/goldcoast-04", ar: "2000/1334", cap: { zh: "弯进城市的内河", en: "The river bending through the city" } },
      { src: "../assets/travel/goldcoast/goldcoast-05", ar: "2000/1334", cap: { zh: "起风的内湾", en: "A windy bay" } },
      { src: "../assets/travel/goldcoast/goldcoast-06", ar: "2000/1334", cap: { zh: "海边的六边形石柱", en: "Hexagons by the sea" } },
      { src: "../assets/travel/goldcoast/goldcoast-07", ar: "2000/1334", cap: { zh: "红黄旗下的海滩", en: "Under the red-and-yellow flag" } }
    ],
    tapeLabel: { zh: "十六岁 · 放映 · 海", en: "Sixteen · A screening · The sea" },
    diary: {
      label: { zh: "少年手记", en: "Notes at Sixteen" },
      place: "Gold Coast · Surfers Paradise",
      title: { zh: "“十六岁的放映”", en: "“A Screening at Sixteen”" },
      date:  { zh: "2019 年 10 月 · 黄金海岸的春天", en: "October 2019 · Springtime on the Gold Coast" },
      body: {
        zh: [
          "2019 年，因为一个视频比赛获得了成都市第一名，和一群高中生踏上了黄金海岸文化交流大使的路程。那年我十六岁，第一次飞到赤道的另一边。十月的黄金海岸，正是春天。",
          "我们去到了黄金海岸市政厅，见到了市长，他还在市政厅播放了我的视频。放映之前，我坐在台下，手心一直在出汗。",
          "灯暗下来，屏幕亮起。",
          "那几分钟长得不像话。我听着自己剪进去的音乐在陌生的大厅里响起来，看着字幕滚到最后一行，掌声从身后传过来。我不太敢回头，只是把背悄悄挺直了一点。",
          "我们住在了黄金海岸当地的一对老夫妻的家里。清晨的厨房里有烤面包的香味，他们把我们的中文名字念得磕磕绊绊，又一遍一遍地练；晚饭后摊开地图，指给我们看明天要去的海。",
          "我记得观景台的玻璃前，整条海岸线弯成一道长长的弧，楼的影子落在沙滩上；内河里有快艇拖出雪白的水线，像在蓝绿色的水面上写字。",
          "我记得清晨的海滩，雾还没散，救生员把红黄两色的旗子插进沙里，孩子们已经先跑进了浪里。也记得海角上那些六边形的黑色石柱，一根挨着一根，被海浪打得发亮。",
          "回程的飞机往北飞，海岸线在舷窗外慢慢收成一条金线。懵懂的我，对大洋彼岸的世界多了一份了解。",
          "很多年后回头看，故事大概就是从市政厅那个下午开始的。十六岁的我还不知道什么是电影节，也没见过真正的片场，只是模模糊糊地想：也许可以一直拍下去。",
          "后来我真的去拍电影了"
        ],
        en: [
          "In 2019, a video contest brought me first place in the whole city of Chengdu, and put me on the road to the Gold Coast with a group of high-school students, as young ambassadors of cultural exchange. I was sixteen, flying across the equator for the first time. October on the Gold Coast, and it was spring.",
          "We visited Gold Coast City Hall and met the mayor, and there, in City Hall, he played my video. Before the screening I sat in the audience, my palms sweating the whole time.",
          "Lights down, screen up.",
          "Those few minutes felt impossibly long. I listened to the music I had cut into the film ring through an unfamiliar hall, watched the credits roll to the last line, and heard the applause arrive from behind me. I didn't quite dare to turn around; I only straightened my back, a little.",
          "We stayed in the home of an elderly local couple. In the mornings their kitchen smelled of toast; they stumbled over our Chinese names and practised them again and again, and after dinner they would spread out a map and point to the sea we were going to see tomorrow.",
          "I remember standing at the glass of the observation deck: the whole coastline bent into one long arc, tower shadows lying on the sand, and down in the canals a speedboat trailing a snow-white wake, like handwriting on blue-green water.",
          "I remember the beach in the early morning, the haze not yet lifted, lifeguards planting red-and-yellow flags in the sand while the children had already run into the waves. And I remember the black hexagonal columns on the headland, packed one against another, polished bright by the sea.",
          "On the flight home we turned north, and the coastline outside the window slowly narrowed into a thin gold line. Naive as I was, I came away knowing a little more about the world on the far side of the ocean.",
          "Looking back years later, I suppose the story began on that afternoon in City Hall. At sixteen I didn't know what a film festival was, and I had never seen a real set. I only had a vague thought: maybe I could keep filming.",
          "Later, I really did."
        ]
      },
      quote: "The film was short,\nthe ocean was wide,\nand the story had just begun."
    }
  }
  ,
  /* 南非：十一岁的冬天（徽记＝桌山上的滑翔伞 + 好望角指向全世界的路牌） */
  southafrica: {
    geo: {
      emblem: "southafrica",
      vb: "0 0 190 120",
      stampTop: "CAPE TOWN", stampBottom: "TABLE MOUNTAIN"
    },
    name: { zh: "南非", en: "South Africa" },
    region: "Cape Town",
    sub: { zh: "第一次飞起来，也第一次知道家有多远",
           en: "The first time I flew, and the first time I knew how far home was" },
    intro: {
      zh: "南半球的八月，桌山顶上的风，\n滑翔伞把十一岁的我端上天空，\n而北京，在 12933 公里之外。",
      en: "August in the southern hemisphere, the wind on Table Mountain,\na paraglider lifting my eleven-year-old self into the sky,\nand Beijing, 12,933 kilometres away."
    },
    cover:    { src: "../assets/travel/southafrica/southafrica-01", ar: "2000/1335", cap: "Camps Bay ♡" },
    polaroid: { src: "../assets/travel/southafrica/southafrica-02", ar: "2000/1500", cap: "First flight" },
    momentsLabel: "Moments in South Africa ♡",
    strip: [
      { src: "../assets/travel/southafrica/southafrica-03", ar: "2000/1335", cap: { zh: "系好装备，等风来", en: "Geared up, waiting for wind" } },
      { src: "../assets/travel/southafrica/southafrica-04", ar: "2000/1335", cap: { zh: "压在小镇头顶的岩壁", en: "The wall above the town" } },
      { src: "../assets/travel/southafrica/southafrica-05", ar: "1805/1205", cap: { zh: "冬天的海也很蓝", en: "Blue, even in winter" } },
      { src: "../assets/travel/southafrica/southafrica-06", ar: "1805/1205", cap: { zh: "穿过葡萄园的林荫道", en: "An oak avenue through the vineyards" } },
      { src: "../assets/travel/southafrica/southafrica-07", ar: "2000/2000", cap: { zh: "北京，在 12933 公里外", en: "Beijing, 12,933 km away" } },
      { src: "../assets/travel/southafrica/southafrica-08", ar: "2000/1335", cap: { zh: "晨光里的白犀牛", en: "White rhinos in the first light" } }
    ],
    tapeLabel: { zh: "起飞 · 海角 · 草原", en: "Takeoff · Cape · Savanna" },
    diary: {
      label: { zh: "童年手记", en: "Childhood Notes" },
      place: "Cape Town · Cape Point",
      title: { zh: "“12933 公里”", en: "“12,933 Kilometres”" },
      date:  { zh: "2014 年 8 月 · 开普敦的冬天", en: "August 2014 · A Cape Town winter" },
      body: {
        zh: [
          "2014 年 8 月，我十一岁。家里正是最热的暑假，十几个小时的飞机，却把我们送进了南半球的冬天。开普敦的冬天不下雪，草是绿的，风很大，太阳晃眼。",
          "在桌山上第一次滑翔伞，去到了好望角。",
          "起飞场上摊着几顶粉红色的伞翼，风一阵一阵掀起它们的角。教练替我扣好银色的头盔，把每一道背带都收紧，说：一直往前跑，别停。跑出去几步，脚下忽然一空，白色的房子缩成一粒一粒，沿着海岸线排开，大西洋在脚下摊开，蓝得没有边。风呼呼地从耳边过，像有人在身后轻轻推着秋千。我不敢喊，也舍不得喊。",
          "原来这就是飞。",
          "落地之后的几天，我们沿着海慢慢开。十二使徒岩一字排开，把白房子的小镇拢在山脚下；冬天的葡萄园只剩下光秃秃的枝条，两排老橡树夹着一条路，笔直地伸向山的方向。",
          "去好望角那天风很大。木头柱子上钉满了指向全世界的箭头：里约热内卢、柏林、巴黎、纽约。我一眼就认出了最亮的那块：beijing，居然在12933km外。十一岁的我对一万两千公里没有什么概念，只是站在牌子底下想：原来我已经离家这么远了。",
          "看了纪录片里的非洲大草原。清晨的草浪是金色的，两头白犀牛从灌木后面慢慢踱出来，低着头吃草，谁也不抬眼看我们。那是我在电视里看过无数遍的画面，忽然就在眼前呼吸。",
          "很多年后翻出这些照片，那阵风还在。它教我的事情很简单：往前跑，别停。脚下一空的时候，就是飞起来的时候。"
        ],
        en: [
          "August 2014. I was eleven. Back home it was the hottest stretch of the summer holidays, but a dozen hours of flying dropped us into a southern-hemisphere winter. Winter in Cape Town has no snow: the grass stays green, the wind blows hard, and the sun is bright enough to squint at.",
          "On Table Mountain I flew a paraglider for the first time, and we made it to the Cape of Good Hope.",
          "Pink wings lay spread out on the launch field, the wind flipping up their corners again and again. The instructor buckled a silver helmet onto my head, pulled every strap tight, and said: keep running, don't stop. A few steps out, the ground was suddenly gone. White houses shrank into little grains strung along the coastline, and the Atlantic opened out beneath my feet, blue without an edge. The wind roared past my ears like someone behind me, gently, steadily pushing a swing. I didn't dare shout, and I didn't want to.",
          "So this is flying.",
          "In the days that followed we drove slowly along the sea. The Twelve Apostles stood in a long row, holding a town of white houses at their feet; the winter vineyards were down to bare vines, and two lines of old oaks held a road that ran straight toward the mountains.",
          "The wind was strong the day we reached the Cape of Good Hope. A wooden post stood studded with arrows pointing to everywhere in the world: Rio de Janeiro, Berlin, Paris, New York. I picked out the brightest blade at once: BEIJING, somehow 12,933 km away. At eleven I had no real sense of what twelve thousand kilometres meant. I just stood under the sign and thought: so this is how far from home I've come.",
          "And I saw the African savanna from the documentaries. The grass ran gold in the early light; two white rhinos ambled out from behind the bushes, heads down, grazing, never once looking up at us. A scene I had watched countless times on television was suddenly breathing right in front of me.",
          "Many years later, going back through these photos, that wind is still there. What it taught me is simple: keep running, don't stop. The moment the ground lets go is the moment you begin to fly."
        ]
      },
      quote: "Keep running, don't stop.\nWhen the ground lets go,\nyou are flying."
    }
  }
  ,
  /* 新西兰：一个人、一台望远镜（徽记＝暗夜里的望远镜与星 + 雪山湖上空的降落伞） */
  newzealand: {
    geo: {
      emblem: "newzealand",
      vb: "0 8 190 110",
      stampTop: "TEKAPO", stampBottom: "DARK SKY"
    },
    name: { zh: "新西兰", en: "New Zealand" },
    region: "Tekapo · Queenstown",
    sub: { zh: "一个人，一台望远镜，和整个南半球的星空",
           en: "One person, one telescope, and the whole southern sky" },
    intro: {
      zh: "背着 20 公斤的望远镜降落在南半球，\n白天沿着雪山与冰川湖赶路，\n夜里，把镜筒对准银河。",
      en: "Landing in the southern hemisphere with a twenty-kilo telescope,\ndriving between snowy peaks and glacial lakes by day,\nand pointing the tube at the Milky Way by night."
    },
    cover:    { src: "../assets/travel/newzealand/newzealand-01", ar: "2000/1234", cap: "Dawn over the Remarkables ♡" },
    polaroid: { src: "../assets/travel/newzealand/newzealand-02", ar: "750/1001", cap: "My 20kg companion" },
    momentsLabel: "Under the Southern Sky ♡",
    strip: [
      { src: "../assets/travel/newzealand/newzealand-03", ar: "2000/1335", cap: { zh: "普卡基湖尽头的库克山", en: "Aoraki at the end of Lake Pukaki" } },
      { src: "../assets/travel/newzealand/newzealand-04", ar: "2000/1351", cap: { zh: "好牧羊人教堂的窗", en: "The Good Shepherd's window" } },
      { src: "../assets/travel/newzealand/newzealand-05", ar: "2000/1335", cap: { zh: "约翰山顶的热巧克力", en: "Hot chocolate on Mt John" } },
      { src: "../assets/travel/newzealand/newzealand-06", ar: "2000/1335", cap: { zh: "雪线上最后一点晚霞", en: "Last light on the snowline" } },
      { src: "../assets/travel/newzealand/newzealand-07", ar: "1001/750",  cap: { zh: "一万英尺上的一跃", en: "The leap at ten thousand feet" } },
      { src: "../assets/travel/newzealand/newzealand-08", ar: "2000/1567", cap: { zh: "舷窗里的雪山", en: "Snow mountains in a porthole" } },
      { src: "../assets/travel/newzealand/newzealand-09", ar: "2000/1335", cap: { zh: "阴天的夏尔", en: "The Shire on a grey day" } }
    ],
    tapeLabel: { zh: "独行 · 仰望 · 坠落", en: "Solo · Skyward · Freefall" },
    diary: {
      label: { zh: "南半球手记", en: "Southern Notes" },
      place: "Tekapo · Queenstown",
      title: { zh: "“仰望与坠落”", en: "“Looking Up, Falling Down”" },
      date:  { zh: "2016 年 8 月 · 新西兰的冬天", en: "August 2016 · A New Zealand winter" },
      body: {
        zh: [
          "一个人背着20kg的望远镜，去到了蒂卡波湖旁的暗夜星空保护区看星星，从皇后镇10000英尺上空跳下。",
          "出发那天，三脚架和赤道仪塞进了托运的箱子，镜筒被我抱在怀里过安检。有人问里面装的是什么，我说：望远镜。",
          "在蒂卡波的小屋里，我先把它在客厅架了起来。窗外就是湖，湖对岸是雪山；天一黑，头顶就是整个南半球，那些在北半球永远升不上地平线的星星，都在那里等我。",
          "冬天的夜来得很早。",
          "暗夜保护区里没有一盏路灯。我把望远镜支在湖边，呵出的气在寻星镜上结了霜。银河从雪山背后升起来，横过整个天顶；大小麦哲伦云像两小片擦不掉的雾，南十字就挂在湖的那一头。快门一次次打开，我在一旁跺着脚，不敢开白光的头灯。",
          "白天沿着湖慢慢走。好牧羊人教堂的窗框住十字架，也框住远处的雪线；约翰山顶就是天文台，白色圆顶一座挨着一座，我捧着一杯热巧克力，把方位盘上山峰的名字一个个认过去。普卡基湖蓝得不太真实，湖的尽头站着库克山。",
          "到皇后镇的那个清晨，天边烧了起来，卓越山脉压着一湖紫红色的光。后来的一个上午，机舱门在一万英尺打开，脚下是云，云下面是雪山和湖。我们坠了三十几秒，那点时间不够想任何事，只够看。",
          "现在回想，那趟旅行是两种姿势：整夜的仰望，和一次很短的坠落。百万年前出发的星光落到湖面，人从一万英尺回到地面只要几分钟。望远镜和降落伞之间，其实是同一片天空，我只是换了一头，去看了看它。"
        ],
        en: [
          "Alone, with a twenty-kilogram telescope on my back, I went to the dark-sky reserve beside Lake Tekapo to watch the stars, and jumped from ten thousand feet above Queenstown.",
          "On the day I left, the tripod and the equatorial mount went into the checked suitcase; the tube I carried through security in my arms. Someone asked what was inside. A telescope, I said.",
          "In the little house at Tekapo I set it up in the living room first. The lake was right outside, snow-covered peaks on the far shore; once night fell, overhead hung the entire southern hemisphere: stars that never climb above the horizon back north, all waiting there for me.",
          "Winter nights come early.",
          "There is not a single streetlamp in the dark-sky reserve. I planted the telescope by the lake, my breath frosting over the finder scope. The Milky Way rose behind the snow-covered peaks and arched overhead; the two Magellanic Clouds sat like smudges of fog that would not wipe away, and the Southern Cross hung low over the far end of the lake. The shutter opened again and again while I stamped my feet beside it, not daring to switch on a white light.",
          "By day I walked the lakeshore. The window of the Church of the Good Shepherd framed a cross, and behind it the snowline; the summit of Mt John belongs to the observatory, white domes standing shoulder to shoulder, and I held a hot chocolate up there, reading the names of the peaks off the direction plate one by one. Lake Pukaki was a blue that did not look quite real, and at the end of it stood Aoraki, Mount Cook.",
          "On the morning I reached Queenstown the sky caught fire, the Remarkables pressing down on a lake of violet light. Then, on a later morning, the cabin door opened at ten thousand feet: below were clouds, and below the clouds, snowy peaks and lakes. We fell for some thirty seconds, not enough time to think anything, only enough to look.",
          "Looking back, that trip was two postures: a whole night of looking up, and one short fall. Starlight that set out a million years ago settles on the lake; a person falls from ten thousand feet back to earth in a few minutes. Between the telescope and the parachute is one and the same sky. I had only gone around to its other side, to see it."
        ]
      },
      quote: "A whole night looking up,\nthirty seconds falling down,\nthe same southern sky."
    }
  }
};
;
/* sequence.js */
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
;
/* descriptions.js */
/* Alternative text describes the photographs. Printed captions and the
   words of the journals are kept separately, in the author's own voice.
   Each list follows [cover, second print, ...strip], not the layout order. */
(() => {
  'use strict';
  const { byId, labels, prints } = window.Book;
  const descriptions = {
    neijiang: [
      [
        '电线交错的窄巷里，一条石阶通向亮着灯的小店。',
        'Wires cross above a stepped alley leading to a little shop with its lights on.'
      ],
      [
        '两侧的屋檐把天边最后一点橙光夹在中间。',
        'The last orange light of dusk appears between dark eaves.'
      ],
      [
        '从昏暗的楼梯间往下看，出口是一条窄街。',
        'Looking down through a dark stairwell to the street outside.'
      ],
      [
        '夜色中的人行道被店铺的红色霓虹照亮。',
        'Red neon from a storefront spills onto the pavement after dark.'
      ],
      [
        '巷口的小摊上挂着红色菜牌，师傅站在炒锅旁。',
        'A cook stands beside a wok under the red menu at a street stall.'
      ],
      [
        '店员站在玻璃柜后，旁边坐着一位客人。',
        'A vendor behind the glass counter, with a seated customer beside it.'
      ],
      ['摊位的暖灯照着一盘盘卤菜。', 'Warm stall lights fall on trays of braised food behind glass.'],
      [
        '台阶边，石狮子旁摆满袋装零食。',
        'Bags of snacks are laid out beside a stone lion at the foot of the steps.'
      ],
      ['一条狗走过绿光照亮的路口。', 'A dog passes a corner washed in green light.']
    ],
    hangzhou: [
      [
        '一小段彩虹从暮色的云缝伸向楼顶。',
        'A short rainbow descends through evening clouds toward the rooftops.'
      ],
      [
        '夜里的窗玻璃上，远处的灯光和室内倒影重叠。',
        'Room reflections overlap distant lights in a window at night.'
      ],
      [
        '人群的剪影在树荫下，湖面闪着碎银色的光。',
        'Silhouettes under trees in front of the glittering surface of West Lake.'
      ],
      ['西湖岸边，荷叶一直铺到水边。', 'A broad bed of lotus leaves on the shore of West Lake.'],
      [
        '俯看夜色里的十字路口，路灯映在湿路面上。',
        'Streetlights reflected on a wet crossroads, seen from above.'
      ],
      ['隔着黄浦江望向陆家嘴亮着灯的楼群。', 'The lit towers of Lujiazui across the Huangpu River.'],
      [
        '橙粉色的云压在青蓝的天幕与黑色楼影之间。',
        'Peach clouds between a teal sky and dark silhouettes of apartment blocks.'
      ],
      [
        '林荫路尽头聚着人群，天空满是粉红的晚霞。',
        'People gather at the end of a tree-lined road beneath a pink sky.'
      ],
      ['电脑屏幕停在系统重置的确认窗口。', 'A computer display on the system reset confirmation screen.']
    ],
    middletown: [
      ['草坪上，香槟泡沫从人群间喷起。', 'A spray of champagne over a gathering on the lawn.'],
      ['天文台的白色圆顶与校园夜空。', 'The pale dome of the observatory under the night sky.'],
      [
        '秋天的阳光穿过宿舍的格窗，在床沿落下光晕。',
        'Autumn sun spills through a dormitory window onto the bed.'
      ],
      ['球场对面的一排校园建筑在斜阳里。', 'Campus buildings across the field in the low sun.'],
      [
        '太阳快落到树梢下，建筑轮廓映着蓝天。',
        'The sun sets behind the trees and buildings of the campus.'
      ],
      [
        '红色灯光下，望远镜从天文台圆顶的开口伸向天际。',
        'A telescope in red light points through the opening of an observatory dome.'
      ],
      ['星光下，操场尽头的楼群亮着一排灯。', 'A line of lights across the field beneath the stars.'],
      ['春天的大树和砖楼，前景是一片草坪。', 'A broad tree and brick building beyond a spring lawn.'],
      ['夜里的书桌上，显示器和电脑屏幕还亮着。', 'Computer screens glowing on a desk after dark.'],
      ['一群师生在教室里并排合影。', 'A class posing together in their classroom.'],
      [
        '聚会现场，一群朋友靠在一起合影。',
        'A group of friends huddled together for a photograph at a party.'
      ],
      [
        '桌上摆着纸袋、礼盒和一只橙色游戏手柄。',
        'Paper bags, small gifts and an orange game controller on a desk.'
      ]
    ],
    busan: [
      [
        '一节黄色小车厢沿高架轨道驶来，后面是逆光的海岸。',
        'A yellow rail car approaches above the coast in the late afternoon sun.'
      ],
      [
        '车厢里，靠窗的人望向海上的夕阳。',
        'A passenger looks out of the carriage at the sunset over the sea.'
      ],
      ['沙滩上的人群和海湾对岸的楼房。', 'Beachgoers and buildings across the bay at Songjeong.'],
      ['一排浅色的蒲苇在蓝天下向同一侧倾斜。', 'Pale grass plumes leaning together under a deep blue sky.'],
      [
        '马路在红绿灯前向下倾斜，海就出现在路的尽头。',
        'A street slopes past traffic lights toward the sea.'
      ],
      ['渔船停在有蓝色护栏的港湾里。', 'Fishing boats moored behind blue railings in the harbour.'],
      ['白色灯塔立在浅灰色礁石上，周围是碧蓝的海。', 'A white lighthouse on pale rocks in a blue sea.'],
      ['傍晚时分，海上步道的弧线伸向桥塔。', 'A curving walkway across the sea at dusk.'],
      ['两座小灯塔隔着港口遥遥相对。', 'Two tiny lighthouses facing each other across the harbour.']
    ],
    chongqing: [
      [
        '灯火通明的洪崖洞依山层层叠起。',
        'The stacked buildings of Hongya Cave lit up against the hillside.'
      ],
      [
        '一个背影站在蓝色与粉红色的霓虹招牌之间。',
        'A figure seen from behind between blue and pink neon signs.'
      ],
      ['大桥下的灯光在江面上拉出长长的倒影。', 'Long reflections on the river beneath the bridge.'],
      ['老屋檐上方耸立着发光的高层建筑。', 'Lit towers rise above the eaves of an older building.'],
      [
        '有人站在江边，背后铺开大桥与楼群的灯火。',
        'A figure beside the river, with lights from a bridge and high-rises behind.'
      ],
      ['出租车排在挂着彩色灯牌的路口。', 'Taxis at an intersection framed by illuminated signs.'],
      [
        '山城坡道的尽头，有路人和一块限速标志。',
        'A pedestrian and a speed sign at the end of an uphill street.'
      ],
      ['地铁出口的白灯照着深夜的楼梯。', 'A fluorescent stairwell at the metro exit late at night.'],
      ['从高处看去，游客挤在灯光下的街道上。', 'Looking down on a crowd filling the brightly lit street.']
    ],
    hongkong: [
      [
        '香港国际影视展入口，一名访客经过紫红色的展板。',
        'A visitor passes a purple sign at the entrance to FILMART.'
      ],
      ['手中举着影视展的通行证。', 'A hand holding a film market pass.'],
      ['摄影棚外墙上漆着橙色的数字 2。', 'An orange number two on the outer wall of a soundstage.'],
      [
        '放映厅舞台上，嘉宾坐成一排与观众对谈。',
        'A panel of guests speaking to an audience in a screening room.'
      ],
      ['长廊的两面墙上挂满电影海报。', 'Film posters lining both sides of a corridor.'],
      [
        '一辆红色双层电车停在街边，人们正在等车。',
        'A red double-decker tram beside a group of waiting passengers.'
      ],
      [
        '从电车的上层望出去，雨伞正穿过黄色斑马线。',
        'Umbrellas cross yellow road markings below the upper deck of a tram.'
      ],
      ['手里握着插了吸管的绿纸杯。', 'A green cup of tea with a straw, held up in one hand.'],
      ['入夜后，人们聚在亮着灯的饭店门口。', 'People gathered outside a brightly lit restaurant at night.']
    ],
    qatar: [
      [
        '黄昏时分，木船停在多哈湾，岸边的灯刚刚亮起。',
        'Wooden boats at dusk, with lights beginning to appear on the Doha waterfront.'
      ],
      ['阳光下，戴帽子的人用布遮着口鼻。', 'A person in a sun hat with a cloth over their face.'],
      ['室内的棕榈树伸向帐篷形状的高屋顶。', 'Indoor palm trees beneath a high canopy roof.'],
      ['从车里看出去，海滨公路通向高楼。', 'A waterfront road leading toward high-rises, seen from a car.'],
      ['隔着灰蒙蒙的海湾，远处楼群只剩轮廓。', 'A hazy skyline on the far side of the bay.'],
      ['一座螺旋形的塔在夜色里发着金色的光。', 'A spiral tower illuminated in gold after dark.'],
      ['市场的长廊里，人们从一排灯下走过。', 'People walking under a row of lamps in a covered market.']
    ],
    suzhou: [
      [
        '透过园林漏窗，远处的一座红塔落在窗格正中。',
        'A distant red pagoda centred in the opening of a garden lattice.'
      ],
      ['一只白鹭飞过江南的白墙黛瓦。', 'An egret flies over a white wall and tiled roofs.'],
      [
        '运河两侧的白墙和树荫倒映在水里。',
        'The white walls and trees along a canal reflected in the water.'
      ],
      ['一角灰色屋顶衬着树影、蓝天和白云。', 'Dark roof tiles framed by leaves and white clouds.'],
      ['假山与亭子掩映在池塘后的树丛里。', 'A rock garden and pavilion behind a shaded pond.'],
      ['暮色中的小河，两岸亮起一串串灯。', 'Strings of lights along a canal at dusk.'],
      ['夜航的小船驶过倒映在水里的橙色灯光。', 'A boat passes through orange reflections after dark.'],
      ['一盏红灯笼挂在热闹的巷口。', 'A red lantern at the entrance to a busy lane.']
    ],
    xinjiang: [
      [
        '蓝色湖水与远山之间浮着一排白云。',
        'A bank of white clouds above the blue lake and distant mountains.'
      ],
      ['黑色的云被晚霞染出粉红的边缘。', 'Dark clouds edged with pink at sunset.'],
      [
        '车内导航屏幕上显示着即将抵达的高速出口。',
        'A car navigation display showing the approaching exit.'
      ],
      [
        '公路笔直穿过绿坡，云影在山谷里交替明暗。',
        'A straight road through green hills striped with cloud shadows.'
      ],
      [
        '湖边小屋露出红色屋顶，远处山坡笼在薄雾里。',
        'A red roof by the lake, with mountain slopes fading into haze.'
      ],
      ['两顶滑翔伞在雪山前方的空中飘过。', 'Paragliders in front of snowy mountains.'],
      [
        '河道在草甸上转弯，水边散落着几匹马。',
        'A bend in a river through pasture, with horses near the water.'
      ],
      ['远处的雨幕被夕阳照成粉紫色。', 'Pink and violet light through a distant curtain of rain.'],
      ['银河斜穿过湖边的夜空。', 'The Milky Way stretches diagonally across the sky by the lake.']
    ],
    route66: [
      [
        '湿漉漉的公路从两侧红色的山岩间向前延伸。',
        'Wet asphalt stretching away between red rock formations.'
      ],
      [
        '红色巨岩围出一块蓝天，远处有一个小小的人影。',
        'Red rock framing a patch of sky and a distant human silhouette.'
      ],
      ['砂岩被磨成层层波浪，缝隙里露出一道天光。', 'Sinuous sandstone walls framing a strip of daylight.'],
      ['一束橙光照亮了幽暗的峡谷深处。', 'Orange light entering the dark interior of a slot canyon.'],
      ['大片的云影掠过大峡谷层叠的岩壁。', 'Cloud shadows across the layered walls of the Grand Canyon.'],
      ['从高处俯瞰一条河在岩石间绕成马蹄形。', 'A horseshoe bend in the river, viewed from the rim.'],
      ['两列红色的石墙围出一条空旷的通道。', 'A wide passage between tall walls of red rock.'],
      ['日落时分，房顶和山背后升起一团发亮的云。', 'A glowing cloud behind rooftops and hills at sunset.'],
      ['两道彩虹越过沙漠公路上的电线杆。', 'A double rainbow over a utility pole beside a desert road.']
    ],
    goldcoast: [
      [
        '从高楼上俯看金色沙滩与蓝色海面间漫长的海岸线。',
        'A long curve of sand between tall buildings and blue water, seen from above.'
      ],
      [
        '少年站在落地玻璃前，朝着海岸线望去。',
        'A teenager looking out over the coastline through a floor-to-ceiling window.'
      ],
      [
        '快艇在城市水道上留下一道弯曲的白色尾迹。',
        'A speedboat leaving a curved white wake through a city waterway.'
      ],
      ['河流绕过半岛和沿岸密集的建筑。', 'An inlet winding through a cluster of waterfront buildings.'],
      ['风吹出细碎的浪，远处是内湾尽头的城市。', 'A rippled inlet with the city in the distance.'],
      ['浅蓝色的浪花涌向一片六角形石柱。', 'Pale blue waves against a shelf of hexagonal rocks.'],
      [
        '雾中的沙滩上，有人沿海边的红黄色旗帜走过。',
        'Walkers on a misty beach marked with red and yellow flags.'
      ]
    ],
    southafrica: [
      ['开普敦的山脉横在海湾和白色房屋后面。', 'Mountains behind a bay and white houses in Cape Town.'],
      ['从滑翔伞上看，城市街道和海岸线都在脚下。', 'A paraglider above city streets and the coast.'],
      [
        '两个人穿戴好滑翔装备，坐在起飞场的草地上。',
        'Two people in paragliding harnesses on the grassy launch site.'
      ],
      ['大片灰色岩壁压在小镇的屋顶之上。', 'A sheer grey rock face rises above the roofs of the town.'],
      ['蓝色海湾的远端是一道棱角分明的山脊。', 'A jagged mountain ridge on the far side of a blue bay.'],
      ['路两旁的树排成两行，直指远处的山坡。', 'Two rows of trees lining a long straight road.'],
      [
        '蓝天下，木杆上钉着一组指向不同城市的路标。',
        'Direction signs on a wooden post point toward cities around the world.'
      ],
      ['犀牛低着头走在灌木和枯草间。', 'Rhinos among shrubs and dry grass.']
    ],
    newzealand: [
      ['群山与湖水之间，天边的云被染成紫红色。', 'A band of crimson cloud across a mountain lake.'],
      ['一台望远镜架在客厅的三脚架上。', 'A telescope on a tripod in a living room.'],
      ['一道白色航迹横过蓝天，湖对面是雪山。', 'A contrail above a blue lake and snow-covered mountains.'],
      [
        '教堂的十字架与窗外的雪线重叠在一起。',
        'A cross silhouetted against a distant snow line through a church window.'
      ],
      [
        '一杯热饮放在栏杆旁，远处是湖面与群山。',
        'A hot drink on a ledge overlooking a lake and mountains.'
      ],
      [
        '粉灰色的天空与群山倒映在安静的湖面上。',
        'A pink-grey sky and dark mountain ridge reflected in a still lake.'
      ],
      ['双人跳伞的一刻，身下是云层。', 'A tandem skydiving pair in midair above the clouds.'],
      [
        '圆形舷窗框住了蓝色湖水与连绵的雪山。',
        'A round porthole framing a blue lake and snow-covered peaks.'
      ],
      ['低矮的房门藏在绿草覆盖的小丘中。', 'Low doorways set into a grassy hillside.']
    ],
    iceland: [
      [
        '穿橙色外套的摄影者站在黑沙滩上，望着海中的礁石。',
        'A photographer in an orange jacket looks out at the sea stacks from a black sand beach.'
      ],
      [
        '一条小路穿过草地，尽头是一座红顶白教堂。',
        'A narrow road across a grassy hill leads to a white church with a red roof.'
      ],
      ['金色的太阳悬在层层叠叠的山脊上方。', 'A low golden sun above overlapping mountain silhouettes.'],
      ['浅蓝的浮冰散落在冰河湖的水面。', 'Pale blue icebergs scattered across a glacial lagoon.'],
      ['冰川从两侧黑色的山壁之间流向谷底。', 'A glacier descends between dark mountain walls.'],
      ['透明的冰块散落在黑色沙滩上。', 'Pieces of clear ice on black sand.'],
      ['一片云悬在被夕阳照亮的雪峰上。', 'A cloud hovers over sunlit, snowy peaks.'],
      ['一朵粉色云悬在海岸和黑色断崖上方。', 'A pink cloud over a dark headland and a stretch of beach.']
    ],
    norway: [
      ['俯瞰罗弗敦群岛，白色房屋散落在峡湾两侧。', 'An aerial view over the houses and inlets of Lofoten.'],
      ['红色的小木屋沿着陡峭的山脚排成一列。', 'Red cabins beneath a steep-sided mountain.'],
      [
        '船尾的白浪向后延伸，消失在灰蓝色的地平线。',
        'The wake of a ferry receding toward a grey-blue horizon.'
      ],
      [
        '鸟瞰碧绿色的浅海与沿岸蜿蜒的公路。',
        'Turquoise shallows and a winding coastal road, viewed from above.'
      ],
      [
        '靠在船栏旁的电子书屏幕上是一页中文。',
        'A page of Chinese text on an e-reader beside the ferry rail.'
      ],
      ['露台上的木长椅对着峡湾和群山。', 'A wooden bench on a deck facing a fjord and mountains.'],
      ['阳光斜照进木屋，灶台上正在煮火锅。', 'Slanting sun in a cabin kitchen, with hotpot on the stove.'],
      [
        '海面上只有一艘小帆船，身后是隐约的山。',
        'A single sailboat on a silver sea, with distant mountains in the haze.'
      ]
    ]
  };
  for (const [id, rows] of Object.entries(descriptions)) {
    rows.forEach(([zh, en], n) => (byId[id].prints[n].alt = labels(zh, en)));
  }
  const exhibition = [
    [
      '暮色中的东京，车灯沿一条弯曲的大路穿过密集楼群。',
      'Headlights trace a curved road through the buildings of Tokyo at dusk.'
    ],
    [
      '从暗色的舷窗里望出去，太阳落在云海边缘。',
      'The sun sets at the edge of a sea of clouds, framed by a dark aircraft window.'
    ],
    [
      '蓝天下，一只白鹭飞过江南的白墙黛瓦。',
      'An egret crosses a blue sky above white walls and grey tiled roofs.'
    ],
    [
      '巨大的红色岩壁夹着一小片蓝天，一名行人站在坡上。',
      'A person on a slope beneath a vast arch of red sandstone.'
    ],
    [
      '一层层建筑轮廓隐没在纽约的金色晨雾里。',
      'Silhouettes of the New York skyline recede into golden haze.'
    ]
  ];
  exhibition.forEach((row, i) => (prints[i].alt = labels(...row)));
  const artwork = {
    birthday: [
      [
        '《生日礼物》海报。小女孩沿纸一样的阶梯向上走，脚下叠着人像。',
        'Birthday Present poster. A child walks up a paper staircase above overlapping portraits.'
      ],
      [
        '《生日礼物》剧照。一条长长的石阶从老街的房屋和电线之间向上伸去。',
        'Birthday Present still. A steep flight of stone steps between buildings and overhead wires.'
      ]
    ],
    doubleblind: [
      [
        '《双盲》海报。一道竖直的窄缝透出蓝色暮光。',
        'Double Blind poster. A vertical slit in a dark field reveals the blue light of dusk.'
      ],
      [
        '《双盲》剧照。酒吧暖色灯光下，一名女子低头坐在桌边。',
        'Double Blind still. A woman sits at a table under warm bar lights.'
      ],
      [
        '《双盲》片名在左侧亮起，右边是暗处的人影。',
        'The title of Double Blind glows in blue beside a figure in shadow.'
      ],
      [
        '《双盲》剧照。玻璃后的室内景象被一道白光隔开。',
        'Double Blind still. A white strip of light divides an interior seen through glass.'
      ]
    ],
    suisui: [
      [
        '《岁岁平安》海报。一个孩子站在深蓝色夜空下，抬头看着亮光。',
        'The Last New Year’s Eve poster. A child stands beneath distant lights in a blue night sky.'
      ]
    ],
    guiqi: [
      [
        '《归栖》海报。绿色列车从画面中横穿而过，草地上站着一个人。',
        'Finding Home poster. A lone figure in a field faces a passing green train.'
      ]
    ]
  };
  for (const [id, [poster, ...frames]] of Object.entries(artwork)) {
    const film = byId[id];
    film.poster.alt = labels(...poster);
    frames.forEach((words, i) => (film.stills[i].alt = labels(...words)));
    if (!frames.length) film.picture.alt = film.poster.alt;
  }

  const illustrations = {
    neijiang: [
      '内江。交错的电线下，路灯照亮梯坎和巷口的蛋炒饭招牌。',
      'Neijiang. Below a tangle of wires, a lamp lights the steps and a sign for egg fried rice.'
    ],
    hangzhou: [
      '杭州。西湖边有荷花和塔，晚霞里挂着一道彩虹。',
      'Hangzhou. A rainbow above West Lake, a pagoda and pink lotus flowers.'
    ],
    middletown: [
      '卫斯理安。流星划过天文台敞开的圆顶，路旁是红叶。',
      'Wesleyan. A meteor passes the open observatory dome above the autumn trees.'
    ],
    busan: [
      '釜山。黄色 66 号车厢沿着海岸拐弯，远处一红一白两座灯塔。',
      'Busan. Yellow car 66 rounds the coast past two lighthouses, one red, one white.'
    ],
    chongqing: [
      '重庆。红桥横过金色的吊脚楼，一艘船驶过嘉陵江。',
      'Chongqing. A red bridge, the golden lights of Hongya Cave and a boat crossing the Jialing River.'
    ],
    hongkong: [
      '香港。从叮叮车上层望出去，雨伞穿过黄色的斑马线。',
      'Hong Kong. Umbrellas on a yellow crossing, seen from the upper deck of a tram.'
    ],
    qatar: [
      '多哈。木帆船停在黄昏的海湾，螺旋塔的灯亮起来。',
      'Doha. Dhows below the illuminated spiral tower as the sun sets over the water.'
    ],
    suzhou: [
      '苏州。透过八角漏窗，一只白鹭正飞过塔和黛瓦。',
      'Suzhou. An egret, a pagoda and tiled eaves framed by an octagonal garden window.'
    ],
    xinjiang: [
      '赛里木湖。粉红色的云下，马群停在浅水里。',
      'Sayram Lake. Horses in the shallows beneath a pink rain cloud.'
    ],
    route66: [
      '美国西南。雨后的 66 号公路沿着电线杆通向红色的山。',
      'The American Southwest. Telephone poles follow Route 66 towards red cliffs after rain.'
    ],
    goldcoast: [
      '黄金海岸。背书包的少年站在玻璃前，看着海岸线转弯。',
      'Gold Coast. A boy with a backpack stands at a high window above the curve of the beach.'
    ],
    southafrica: [
      '开普敦。滑翔伞飞过桌山，路牌上写着北京 12933 公里。',
      'Cape Town. A paraglider above Table Mountain and a sign pointing to Beijing, 12,933 km away.'
    ],
    newzealand: [
      '蒂卡波湖。望远镜指向银河，雪山下的湖面映着晚霞。',
      'Lake Tekapo. A telescope points at the Milky Way above the last glow on the water.'
    ],
    iceland: [
      '冰岛。一条小路绕过山坡，通向红顶教堂。',
      'Iceland. A winding path leads up a hill to a red-roofed church.'
    ],
    norway: [
      '罗弗敦群岛。红色木屋立在岸边，远处一叶白帆。',
      'Lofoten. Red cabins on stilts and a white sail beneath the peaks.'
    ]
  };
  for (const [id, words] of Object.entries(illustrations)) byId[id].letter.alt = labels(...words);
})();
;
/* light.js */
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
;
/* poster.js */
/* One reusable sheet on a reading table. The photograph and poster
   viewer still use the original image. No canvas is needed to read a page. */
(() => {
  'use strict';
  const { min, max, round, abs, sqrt, exp } = Math;
  const clamp = (v, lo, hi) => max(lo, min(hi, v));
  const reduced = Print.prefers;
  const signs = {
    birthday: [2.25, -1, 0.44, 0.77, 0.65],
    doubleblind: [-2.16, 1, 0.38, -0.56, 0.72],
    guiqi: [2.91, -1, 0.51, 0.75, 0.51],
    suisui: [-2.26, 1, 0.405, -0.58, 0.71]
  };
  const vertex = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 vertex;
  uniform highp int pass;
  uniform vec2 size;
  uniform vec4 sheet;
  uniform vec3 touch;
  uniform vec3 drift;
  uniform vec2 windowAt;
  out vec2 uv;
  out vec2 local;
  out vec3 point;
  out vec3 normal;
  out float height;
  out float side;
  out vec2 raster;

  mat2 angle(float r){
    float c=cos(r),s=sin(r);
    return mat2(c,s,-s,c);
  }
  void main(){
    vec2 box=size*.5;
    local=(vertex-.5)*(size+float(pass<2)*.39);
    vec2 p=clamp(local,-box,box);
    vec2 margin=local-p;
    uv=p/size+.5;
    vec2 plane=vec2(p.x,-p.y);

    // Bend a corner around a cylinder. Preserving the length along
    // its arc keeps the letters on the paper the right size.
    vec2 axis=normalize(vec2(.792*sheet.y,-.614));
    float d=max(0.,dot(plane,axis)-dot(box,abs(axis))+.487);
    float stiffness=sheet.z+touch.z*(.185+.234*max(0.,dot(touch.xy,axis)))+.31*drift.z;
    float theta=d*stiffness;
    plane+=axis*(sin(theta)/stiffness-d);
    float rise=(1.-cos(theta))/stiffness;
    float warp=.007+.007*uv.y*uv.y;
    vec3 n=normalize(vec3(-axis*sin(theta)+vec2(0.,.014*uv.y/size.y),cos(theta)));
    vec3 pos=vec3(plane,rise+warp);

    float a=touch.z*touch.y*.092+drift.y*.122;
    float b=touch.z*touch.x*.135+drift.x*.176;
    float travel=max(1.,length(vec2(a*size.y,b))/.219);
    a/=travel;b/=travel;
    mat2 pitch=angle(a),yaw=angle(b);
    mat2 bearing=angle(-sheet.x-.058*drift.x+.061*drift.y);
    pos.yz=pitch*pos.yz; pos.xz=yaw*pos.xz; pos.xy=bearing*pos.xy;
    n.yz=pitch*n.yz; n.xz=yaw*n.xz; n.xy=bearing*n.xy;
    vec2 slide=drift.xy*.046+touch.z*touch.xy*.009;
    pos.xy+=slide;
    pos.z+=abs(sin(a))*box.y+abs(sin(b))*box.x+.008*drift.z+.012*touch.z;
    point=pos;
    normal=n;
    side=0.;
    height=pos.z;
    if(pass<2){
      vec2 incline=pass==0?vec2(.036,.061):windowAt*(1.-.55*smoothstep(.067,.304,pos.z));
      pos.xy+=bearing*vec2(margin.x,-margin.y)-incline*pos.z;
      pos.z=0.;
    }else if(pass==2) {
      pos.xy-=.0026*windowAt;
      pos.z-=.002;
      side=1.;
    }
    float near=1.-.11*pos.z;
    raster=pos.xy*2./(size*vec2(1.79,1.64));
    gl_Position=vec4(raster,0.,near);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  uniform highp int pass;
  uniform sampler2D paper;
  uniform vec2 size,windowAt;
  uniform vec4 sheet;
  uniform vec3 touch;
  in vec2 uv;
  in vec2 local;
  in vec3 point;
  in vec3 normal;
  in float height;
  in float side;
  in vec2 raster;
  out vec4 colour;

  float signedBox(vec2 p,vec2 b){
    vec2 d=abs(p)-b;return min(max(d.x,d.y),0.)+length(max(d,0.));
  }
  void main(){
    if(pass<2){
      // Light from the window casts a longer diffuse shadow where
      // the sheet rises. Ambient occlusion stays next to the paper.
      float g=signedBox(local,.5*size);
      float radius=pass==0?.016+height*.481:.0056+height*.289;
      float a=1.-smoothstep(-radius,radius,g);
      if(pass==0)a*=.295*exp(-14.*height);
      else a*=.218*exp(-2.11*height);
      a*=mix(1.,1.84,sheet.w);
      a*=1.-smoothstep(.876,.997,max(abs(raster.x),abs(raster.y)));
      colour=vec4(mix(vec3(.126,.068,.044),vec3(.003,.008,.018),sheet.w)*a,a);
      return;
    }
    if(side>.5){
      colour=vec4(mix(vec3(.712,.626,.513),vec3(.316,.353,.394),sheet.w),1.);
      return;
    }
    vec3 ink=texture(paper,uv,-.443).rgb;
    vec3 n=normalize(normal);
    vec3 eye=normalize(vec3(0.,0.,9.09)-point);
    vec3 reflected=reflect(-eye,n);
    vec3 light=normalize(vec3(windowAt,1.));
    float localLight=clamp(dot(n,light)-light.z,-.32,.34);
    float brightness=1.+.229*localLight;
    vec2 floorImage=reflected.xy;
    float line=floorImage.x-.229*floorImage.y-.238*sign(windowAt.x)+.08*touch.x;
    float shine=.081*exp(-line*line*195.)+.044*exp(-line*line*28.);
    shine*=.22+.78*touch.z+.52*smoothstep(.017,.21,height);
    float sky=.0087*max(.0,1.-uv.y)+.087*(1.-max(.0,n.z));
    vec3 tint=mix(vec3(1.,.981,.951),vec3(.842,.931,1.),sheet.w);
    vec3 display=ink*brightness+tint*(shine+sky)*(1.-.68*ink);
    colour=vec4(display,1.);
  }`;

  function makeSurface() {
    const canvas = document.createElement('canvas');
    canvas.className = 'print-surface';
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [source, kind] of [
      [vertex, gl.VERTEX_SHADER],
      [fragment, gl.FRAGMENT_SHADER]
    ]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const cols = 46,
      rows = 70;
    const grid = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const x = (j % 2 === 0 ? i : cols - i) / cols;
        grid.push(x, j / rows, x, (j + 1) / rows);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const locations = Object.fromEntries(
      ['size', 'pass', 'sheet', 'touch', 'drift', 'windowAt'].map((k) => [
        k,
        gl.getUniformLocation(program, k)
      ])
    );
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    function put(image) {
      const source = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, source);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform2f(locations.size, 1, image.naturalHeight / image.naturalWidth);
      return source;
    }
    function resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return false;
      const ratio = min(max(devicePixelRatio || 1, 1.18), 2, sqrt(2400000 / (w * h)));
      const width = round(w * ratio),
        height = round(h * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      return true;
    }
    function draw(style, pose, dark) {
      const [x, y, hover, dx, dy, drag] = pose;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(locations.sheet, (style[0] * Math.PI) / 180, style[1], style[2], dark ? 1 : 0);
      gl.uniform3f(locations.touch, x, y, hover);
      gl.uniform3f(locations.drift, dx, dy, drag);
      gl.uniform2f(locations.windowAt, style[3] - 0.18 * x, style[4] - 0.11 * y);
      for (let k = 0; k < 4; k++) {
        gl.uniform1i(locations.pass, k);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, grid.length / 2);
      }
    }
    function release(tex) {
      if (tex) gl.deleteTexture(tex);
      canvas.remove();
      canvas.width = canvas.height = 1;
    }
    return { canvas, put, resize, draw, release, available: () => !gl.isContextLost() };
  }

  let shared;
  function mount(button, entry) {
    const image = button.querySelector('img');
    const style = signs[entry.id];
    const dark = button.closest('#reader').classList.contains('deep');
    const controller = new AbortController();
    const signal = controller.signal;
    const on = (node, name, fn, options) => node.addEventListener(name, fn, { ...options, signal });
    const pose = [0, 0, 0, 0, 0, 0],
      target = pose.slice();
    let texture = null,
      active = null,
      frame = 0,
      was = 0,
      resize,
      visible = true,
      ready = false;
    let press = null,
      suppress = false;
    function contextLost() {
      if (shared === active) shared = null;
      stop();
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = was = 0;
      button.classList.remove('modelled', 'lifted');
      resize?.disconnect();
      press = null;
      suppress = false;
      pose.fill(0);
      target.fill(0);
      active?.canvas.removeEventListener('webglcontextlost', contextLost);
      active?.release(texture);
      active = texture = null;
      ready = false;
    }
    function wake() {
      if (!active || !visible || frame || document.hidden || reduced.matches || signal.aborted) return;
      frame = requestAnimationFrame(render);
    }
    function render(now) {
      frame = 0;
      if (!active || signal.aborted || !visible || document.hidden) return;
      const dt = was ? min(0.05, max(0.004, (now - was) * 0.001)) : 1 / 60;
      was = now;
      let moving = false;
      for (let i = 0; i < pose.length; i++) {
        const d = target[i] - pose[i];
        if (abs(d) < 0.00053) pose[i] = target[i];
        else {
          pose[i] += d * (1 - exp(-dt * (press ? 21 : 12.6)));
          moving = true;
        }
      }
      if (!ready) ready = active.resize();
      if (ready) {
        active.draw(style, pose, dark || document.documentElement.dataset.theme === 'dark');
        button.classList.add('modelled');
      }
      if (moving) wake();
      else was = 0;
    }
    async function start() {
      if (
        !style ||
        reduced.matches ||
        active ||
        signal.aborted ||
        (location.protocol === 'file:' && !window.personalAssets)
      )
        return;
      try {
        await image.decode();
        if (signal.aborted || active || reduced.matches || !button.isConnected) return;
        if (!shared?.available()) shared = makeSurface();
        if (!shared) return;
        active = shared;
        texture = active.put(image);
        button.appendChild(active.canvas);
        on(active.canvas, 'webglcontextlost', contextLost, { once: true });
        resize = new ResizeObserver(() => {
          ready = false;
          wake();
        });
        resize.observe(button);
        wake();
      } catch {
        if (!signal.aborted && active) stop();
      }
    }
    function aim(e) {
      const r = button.getBoundingClientRect();
      if (!r.width || !r.height) return;
      target[0] = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      target[1] = clamp(1 - ((e.clientY - r.top) / r.height) * 2, -1, 1);
      target[2] = press ? 0.82 : 0.54;
      wake();
    }
    function rest() {
      target.fill(0);
      press = null;
      button.classList.remove('lifted');
      wake();
    }
    const table = button.closest('.programme');
    let lamp = 0;
    on(table, 'pointermove', (e) => {
      if (reduced.matches || e.pointerType !== 'mouse' || lamp) return;
      lamp = requestAnimationFrame(() => {
        lamp = 0;
        const x = clamp(1 - (2 * e.clientX) / window.innerWidth, -1, 1);
        const y = clamp(1 - (2 * e.clientY) / window.innerHeight, -1, 1);
        table.style.setProperty('--ray-x', x * 14 + 'px');
        table.style.setProperty('--ray-y', y * 9 + 'px');
      });
    });
    on(table, 'pointerleave', () => {
      cancelAnimationFrame(lamp);
      lamp = 0;
      table.style.removeProperty('--ray-x');
      table.style.removeProperty('--ray-y');
    });
    on(button, 'pointerdown', (e) => {
      if (!active || e.button !== 0 || !e.isPrimary) return;
      suppress = false;
      button.setPointerCapture(e.pointerId);
      press = { x: e.clientX, y: e.clientY, id: e.pointerId };
      aim(e);
    });
    on(button, 'pointermove', (e) => {
      if (!active || !e.isPrimary) return;
      if (!press) {
        if (e.pointerType === 'mouse') aim(e);
        return;
      }
      if (e.pointerId !== press.id) return;
      const x = e.clientX - press.x,
        y = e.clientY - press.y;
      if (!suppress && Math.hypot(x, y) < 7) return;
      if (!suppress) {
        suppress = true;
        button.setPointerCapture(e.pointerId);
        button.classList.add('lifted');
      }
      target[3] = Math.tanh(x / 145);
      target[4] = -Math.tanh(y / 145);
      target[5] = 1;
      aim(e);
    });
    on(button, 'pointerleave', () => {
      if (!press) rest();
    });
    on(button, 'pointerup', (e) => {
      if (e.pointerId === press?.id) rest();
    });
    on(button, 'pointercancel', rest);
    on(button, 'lostpointercapture', rest);
    on(
      button,
      'click',
      (e) => {
        if (suppress && e.detail) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
        suppress = false;
      },
      { capture: true }
    );
    on(button, 'focus', () => {
      if (!button.matches(':focus-visible')) return;
      target[0] = 0.4;
      target[1] = 0.2;
      target[2] = 0.5;
      wake();
    });
    on(button, 'blur', rest);
    on(window, 'paperchange', wake);
    on(document, 'visibilitychange', () => {
      was = 0;
      if (!document.hidden) wake();
    });
    const sight = new IntersectionObserver((entries) => {
      visible = entries.at(-1).isIntersecting;
      if (visible) wake();
      else rest();
    });
    sight.observe(button);
    on(reduced, 'change', () => {
      if (reduced.matches) {
        cancelAnimationFrame(lamp);
        lamp = 0;
        table.style.removeProperty('--ray-x');
        table.style.removeProperty('--ray-y');
        stop();
      } else start();
    });
    start();
    return () => {
      controller.abort();
      cancelAnimationFrame(lamp);
      sight.disconnect();
      stop();
    };
  }
  window.Poster = { mount };
})();
;
/* pages.js */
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
;
/* street.js */
/* The tram at the Kennedy Town stop, from frame 17. In its Hong Kong letter,
   the picture is briefly readable as twenty-five rows of measurements. */
(() => {
  'use strict';
  // Photometer · c211d292aed7256d479eb8f78dcdb465c53265f12d495290decc885a46e71721
  const readings =
    'U1VYXl5QUE5TUJicwcKSv3yTfpGpj4mrlLGuucTDw8TExLtVQ0dES1JejKKadj9RgoiGj1k8OjU6OH9pODUvMS4sKikqKzZQ' +
    'pm1PWTcxLzE0NTM2Oz1ARUtSVFxcV11fV2JfWVtZU05MS0pLTFFQfadmaGpscId9hJKgrbrDxMTDxcTFxsa9m4d6g3uOkIWP' +
    'lJuTk489MHKdVJSisbW8qri4tqG8qbmvnKurssbHx8fHx7NXSE5GU19/qre3hkl6uLu5nHNsZllZUYxsRUA4Pzw3NS4wQFFx' +
    'rXJXbU05NThEQj89Ozc0NTc2NjQ4PD9FRkpPUlRWV15iYWNkX1xnmq1pZ2dobIqQgYF5dnJ5iJeot77Fxsa9mIV5f3SMioKM' +
    'OTdFgJc0M4eXQ5urw8HAu767u7q0uLW5vbi7xsfHx8fHx7d8b21hWHSXsLy6g1+bw8bFopWXnpWbm6iblI6FgHlvZllVY3OH' +
    'sG5VdVxLSEhLR0VFQz4+SEhIRkdCNjQzMy8yNDQ3Oj1CRElNUlZZWqxpZWZpaKC+t7F5b3BwcpGHg4iOj42MgoB0fWV9hoCE' +
    'IiIjLk0wOIiaSJyww8TExMTExMTFxMXHx8fHx8fHx8jKysCinJuTdZSptb28hnGnx8jHillRVFlkbKOJhZCao6Wzubu4try9' +
    'v6+tvJVqaGZpZGdkXldPU09NTVFLQkA9OTEwMDEuLjIxNjtFPzdJcrBsZWR9irDKysqHcm5yhYmGi5COi3hpdnV2fWl8gHp9' +
    'mZWOiIJ8dnSDcZ+2xMTFxcXGx8fHx8fHx8fHx8fIycrLy8GqoaaagoZ/mby9hXqnv8PAkTpJSUpHPJRcSk5PX5m8wsTEwbiu' +
    'qqyqnXZ5gHB0dnuOjIN5e4F/Zm9nYV1dU0M9OTc8QElETFJfR1uGiJ1rg22QnrPCxMSPhm54goeFlHCIi35semxzeVx6dHRz' +
    'oqGhoqOjpKOjpKO8xsbGx8fHx8jJycfHycrIx8rKy8vLzLmSj5SRhY5zgKCFcHSZvsO/kEVFP0B9eHR+nIZ9fXyHj5OWo6GM' +
    'fHV2cGxvek9SUVdUTF1pdHBsaG1sc29ueHx7d3NyUVJGTVpjUHuXla96fYmjqLW/xMahqYp7fo6XjHiCgX55iGdteGOChXFq' +
    'o6Ojo6OkpKOkpKS/xcbGx8fHyMnLy8jJy8vLy8rLzMzOzbFkSF5YYI1zX2Y2MDAwbpqwfmNiXF2IQXBYgVdDOkRGSUlJSVJ4' +
    'VVZXYmxydkxRYFxaRUdQVldTPjpHRkhQS0xOWmBoa2xmaG93b4WRnatmWltfY4egp7STmaGVbWpkX2Z2f3+TinFreVl7iHNs' +
    'pKSkpKSkpaWlpqaAfoKIjpSZnaKsr7GxsrO2tqOXmZGoq6WCal1AOo50Pz00MDAwmLWbfJ6tta6vT5GamGWOUVJccGpWTlCY' +
    'Tk1QU1ZNe1Y/NStPO0VYSjQ8UzVMTlXNcVdZVlRRT1dQU1hdZ2VLS1ZXWltdZGxvdXpvZ2BgX2JmaWdnb4RtiFlkdGF5hm5m' +
    'pqamp6eoqKiop6eig4d/kYN8eXl3dnp+hISCgYOCgH9/f4BSNjs0NI50PUk1MDAxW4WThZeemZWzj6mvrKCmjIeRp4l3hZmw' +
    'r66ssq+yt5hdPzc6T6q5qZqcUT5LNl7QdU9PTExMS0pLYGRMTUlOU1JPTUlKR01RcbG+xsnBu7WkmZ2YnaF6al1edGR2hm9o' +
    'oKOorK+ytLSzsayrm6+cs6SWj5mUkZqat7a2tra1tLKxr61rTFdFOI5zLUE6NTQ0M1F6h4yKiYeYmaXAtr6wpqWinKGhmoeK' +
    'nae3tbSyooVHREJGV5KIlXp2TU9NSkbNgE1MTEtKSktQgoprY11ha11eXGJiUUZFRURDQ0hOUFNaYGduc3l8hIdxanB0fWVd' +
    'R0pMc2ROakaXpaqhpaeqraqxtLe0s7a5vr2+vr2+vb29vb69s6Z5b49xPWVETFxgbJe9vby7ureoqaKam2t0b25vbWVubXya' +
    'nZqkusG3vYeRmJ2fqqmtpKeioJ+bmanIo4h+dmxlZ2VgXWFVVVBQT1FOUE5RTEZGRkZGR0RETlBQT01KQ0FAT19QQlhQS1BF' +
    'MzA/cGo2Ykl0b2ZBRkZHSUpLS1BUV1tlZGZpbnF0d3t9gICEh6G8voxyg7jDrp+foaSrr7S1tLamn4yNh3trdIKLk5eanamz' +
    'sbjFwsHCw6/Y29vZ2dnY2djX1tTQzsrEvbSomo6SkW5hb4SEhYiIhoN/fHl1cG5raGRfXFxdVlRTT0tHR0NBX1lJU2hNRVY/' +
    'Ny5KWHYzhXSrqk80ODgzNUlGOTZBOEM8PTs7QT49PTw8PDw+l5eaqI53Z7q7wXE+LipPX3FrUFptQlA/Q392Wl9TU2JotFNM' +
    'S1JSSEdbxZI4LCkvKjAwMjg9Pk5dZXN7aVVtdlRDamNqcn5/gIGDhIWGhoSCgH5+fn5+fX6BgYOAgoWHhX95dnNxcHBubm5q' +
    'NzNvZXE+eYmsqkU4ODcqYouDZlB/XIhwfpVhgVh6fUtEOjUueLGpropwfMfDlEg7MSo1QlNJR05yM1s6UJhvPElAQ0VAqVIv' +
    'NUBCNjtLYWcxKSM6JTM5NCgqJysuMTA+eH+AdEEtKzEzLDJDWlBKR0lKSklMT1hhZWdmZWRlZWVnamReYGJpa21yd3h2eHZz' +
    'KS6CZGFRaJmrpDw4NjIuMzs7LzM8PUNGSkhEREZveqm1rpBvXT1NZIhxUlBBPz4+KiYnN297a02aOHNiaVd7b2VjaWdelXaN' +
    'fFM7MTRLglA0OTNPVlg4QSslI0E6JiM1hJmdiUYqKS41MDFHaVxZT1RTTUlMT1xdY2FdYmFfXFZMO0E0LS9QUFBSU1VWV0c4' +
    'NTSOa01lXKOqmEFPTlZZPC0zcYuXp6iqloGDiY6jeoOOjo2Hf21BO4t2Sj1APT48Lic2RlZbYGWHhIeDdnzCZFVapKpWlnU1' +
    'mKiQemp3W1FteVNaT2ZAgXs6YXpMWFxBmbCzmkwqKCszLzFSdmZnY2ZmZltVV2huZmdnZWZnQVBJMkVJMTBYVFpYWFxPRUtA' +
    'MDqHeD10VaeoiDtJVlVmPjY4TVBZYVyRsZiKlHlXaY6Sj4V6WE42MHp5TD5TXkw4MC4tS7zY3Nra2rZxXYqkpqmno4hgaz41' +
    'PFN4Sy5Kvo1NSTNjSEdWo6doL1ODY5p5nLS7oU4pKCswKzFceW1vamJhcG5kb3V2cG90cWlmOkZINTZFQzVjWlldX2FLUVhN' +
    'KkNxgC97VqalloyGfmlgYEU9PkBDTGxwenV7WmR4jIyQjId9cEMrNmxwTDs7NztCRS8ifdjQyNHPuGVWVU1xk5qamIE3PjMv' +
    'MjQ/OzCNuo2EXC1pLUlMZGlTPiMkNkA1apV2cEwpKCwyLDFdgmprbGdpcntxfXhtZmdua2ZqQFFMUD46PUJqZWRnaGtebmVo' +
    'KVVgfip8XKKig1psaW5ubIBhT1NScoB+f4GCgoGFhoZ1U01XY2NYW2RkYWlfXk5DMS1qwbq9xdXNrDo4QUE6fpqepZ4tKzA6' +
    'PSpCXTtJUEVGPkRWLDgqLjE3MSIhIiIzdpxsYk4oKSorKC5egIGCgYB/f4KBgnloVFddXlhcRFxGQT83NzhgXl9eXl9fYmJi' +
    'KGVUbzFwaJ6Cd3p9goKCgoOEhIiKjIyNjY2Njo6OkYNxQlhukI+QjV9ahJeanZ6ionBEQEOvtaeBhHhAWVxfZ4GSn5NIL0VC' +
    'LiUuRyQlOlhZR0NdMTQsKCorLCIiJyQsao9hXlAtLSwqJSpYgYSEhIOEg4KAfmRNSEZFQTw8OTg0NTQyMDE9PDs8PDw/QURG' +
    'J3FRWzxcbIkuaJ2cnqCioqOjo6KipKSlpqempqmbl4Wbel15mqenomFckqh5b3J0bWA5LSqsv7l+l40taWWDgJWeqIxQKDI3' +
    'QUtLUytPgYRNWGJcTjJGO1hAMSY5PjQxU2xPUkkyNDUyMTQ/TUtIREBBP0A+QENGSlFZXWJma3J4fICHjZSZn6Snqq6xs7W1' +
    'W2NOZGJQe24qjK2urq6trrCvsLGwsK2sqqqrq6iMe3ugfU5kmKampWRaj6GchGBbSDMsNCprsrCCjYtCYiQiNWRbW10rLzYy' +
    'S11oYFNeVFdSUFVaVFVjRTs7PD9CRUhLTU9SVlthZ3B7g4qNjpKWm5+jpqirrq+wsbO0tLW2tra1tbSysa6sq6iopaGgoaGh' +
    'jIuLjY+RlJKNl5manZ2bmJSRkZGTk5GYmJqTg2tXX21zVEpUg5CRj313g4mHhIKAhHxjXWN3lpFzdWlcXneVnZqTinBeZmZl' +
    'd4WFhoKEfH6DipCUnaGin6Wqqay0trS1tK+npKKemZSXnpqgo6SjoJ2ak5aWjo2Oj46OjI2SlJSYmJiUkpOXmZuamJeYmZiW' +
    'TVZga3N8goiSnKKlpqinp6mooqSZl3+Fh4eGgn6CfXh1dHNuX15lYWFja3d4eXhvcmtlbXZ/hYuJkJagpqmvtru7uLawsK+y' +
    'tbSzt7e9vbm3tbGrqaSin56dm5mWmJeeqKefnp2al5iUk5CNi4iDgoSJkJaanZ+lqrGytba2saqkm5OKg4GCh4Z+fHp3e4WO' +
    'r6mfoKCgo6WnrK6ur7Cvr66urKysqainqKqnrKqnpKm1vLy8vry+vr27u7u6ubu6vLy3ubrAwL28ubi5vcDExcTAvby1r6yn' +
    'pKmjoqSnrKilpqKfnZubnKCflo6MjI6XoKGlpqqtq6WmpaitrrG1u767uLy4r6ulnpaRjoqGhYGFiIeIi5ScoKits7iyqZ2W';
  // End of readings

  const rows = 25,
    columns = 144;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => x * x * (3 - 2 * x);
  function mount(figure) {
    const film = figure.querySelector('img'),
      layer = figure.querySelector('canvas');
    const link = figure.closest('button');
    const motion = Print.prefers;
    const ink = layer.getContext('2d');
    if (!ink) return () => {};
    let visible = false,
      frame = 0,
      prev = '',
      width = 0,
      height = 0,
      light,
      blue,
      values;
    let position,
      last = 0;
    const resources = new AbortController();
    const { signal } = resources;
    function wake() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(printRows);
    }
    function refresh() {
      width = 0;
      prev = '';
      position = undefined;
      wake();
    }
    function measure(r) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = r.width;
      height = r.height;
      layer.width = Math.max(1, Math.round(width * dpr));
      layer.height = Math.max(1, Math.round(height * dpr));
      ink.setTransform(layer.width / width, 0, 0, layer.height / height, 0, 0);
      const style = getComputedStyle(figure);
      light = style.getPropertyValue('--paper').trim();
      blue = style.color;
      values ??= Uint8Array.from(atob(readings), (s) => s.charCodeAt(0));
    }
    function printRows(now) {
      frame = 0;
      if (!visible || signal.aborted || document.hidden) return;
      const r = figure.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const arrived = Math.min(innerHeight * 0.48, Math.max(0, innerHeight - r.height - 16));
      const start = innerHeight * 0.94;
      const control = motion.matches || link.matches(':focus-visible') || !film.naturalWidth;
      const goal = control ? 1 : clamp((start - r.top) / Math.max(1, start - arrived));
      // Smooth wheel notches without intercepting native scrolling.
      const dt = Math.min(42, now - last || 17);
      last = now;
      if (control || position === undefined || Math.abs(goal - position) > 0.82) position = goal;
      else position += (goal - position) * (1 - Math.exp(-dt / 78));
      if (Math.abs(position - goal) < 0.0008) position = goal;
      else wake();
      const progress = position;
      if (progress >= 1 || r.bottom < 0) {
        layer.hidden = true;
        prev = '';
        return;
      }
      if (!width) measure(r);
      const key = progress.toFixed(4);
      if (prev === key) return;
      prev = key;
      const reveal = ease(progress);
      const from = width * (0.168 + 0.833 * reveal);
      const delta = height / rows;
      const step = width / (columns - 1);
      ink.clearRect(0, 0, width, height);
      // The moving edge is an aperture over one intact, uncropped image.
      // Bring each sample back to the baseline at the edge of the aperture.
      ink.fillStyle = light;
      ink.fillRect(from, 0, width - from, height);
      ink.strokeStyle = blue;
      ink.lineJoin = 'round';
      ink.lineWidth = Math.max(0.8, Math.min(1.35, width / 472));
      ink.globalAlpha = 0.87;
      const first = Math.max(1, Math.ceil(from / step));
      const shoulder = Math.max(1, width * 0.116);
      ink.beginPath();
      for (let j = 0; j < rows; j++) {
        const zero = delta * (j + 0.5);
        ink.moveTo(from, zero);
        for (let n = first; n < columns; n++) {
          const x = step * n;
          const sample = values[j * columns + n] / 255;
          const wave = ease(clamp((x - from) / shoulder)) * (1 - 0.66 * reveal);
          ink.lineTo(x, zero + (0.5 - sample) * delta * 1.04 * wave);
        }
      }
      ink.stroke();
      ink.globalAlpha = 1;
      layer.hidden = false;
    }
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (signal.aborted) return;
        visible = entry.isIntersecting;
        if (visible) {
          window.addEventListener('scroll', wake, { passive: true, signal });
          refresh();
        } else {
          window.removeEventListener('scroll', wake);
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { rootMargin: '180px 0px' }
    );
    const resize = new ResizeObserver(refresh);
    watcher.observe(figure);
    resize.observe(figure);
    for (const event of ['focus', 'blur']) link.addEventListener(event, wake, { signal });
    document.addEventListener('visibilitychange', refresh, { signal });
    window.addEventListener('resize', refresh, { signal });
    window.addEventListener('paperchange', refresh, { signal });
    motion.addEventListener('change', refresh, { signal });
    film.addEventListener('load', refresh, { signal });
    return () => {
      resources.abort();
      watcher.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }
  window.Tram = { mount };
})();
;
/* research.js */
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
;
/* camera.js */
/* A walk from the lakeshore to the side-mounted ocular.
   Metres, Y up. The line through the lake (-Z) is at azimuth 281°.
   The survey, object, moving witness and final optical axis share this frame. */
(() => {
  'use strict';
  const T = (window.Tekapo = {});
  T.graphics = window.StudioGraphics;
  const { min, max, cos, sin, atan2, asin, abs, PI } = Math;
  const radians = PI / 180;
  const tau = PI * 2;
  const clamp = (x, l = 0, h = 1) => max(l, min(x, h));
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const mix = (x, y, k) => x + (y - x) * k;
  const xAxis = [1, 0, 0],
    yAxis = [0, 1, 0],
    zAxis = [0, 0, 1];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const scale = (a, t) => [a[0] * t, a[1] * t, a[2] * t];
  const move = (p, n, t) => [p[0] + n[0] * t, p[1] + n[1] * t, p[2] + n[2] * t];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (v) => scale(v, 1 / (Math.hypot(...v) || 1));
  const perpendicular = (n, r) => unit(move(r, n, -dot(n, r)));
  const rotate = (v, n, a) =>
    add(move(scale(v, cos(a)), n, dot(n, v) * (1 - cos(a))), scale(cross(n, v), sin(a)));
  const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const basis = (axis, side) => {
    const z = unit(axis);
    const x = perpendicular(z, side || (abs(z[1]) < 0.77 ? yAxis : xAxis));
    return [x, cross(z, x), z];
  };
  const offset = (o, [x, y, z], a, b, c) => move(move(move(o, x, a), y, b), z, c);
  const RNG = (n) => () => {
    n |= 0;
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const matrix = (x, y, z, translate = [0, 0, 0]) =>
    new Float32Array([...x, 0, ...y, 0, ...z, 0, ...translate, 1]);
  T.math = {
    radians,
    tau,
    clamp,
    smooth,
    mix,
    add,
    sub,
    scale,
    move,
    dot,
    cross,
    unit,
    perpendicular,
    rotate,
    between,
    basis,
    offset,
    xAxis,
    yAxis,
    zAxis,
    RNG,
    matrix
  };

  // Reference instant in a moonless August sky at lake latitude. The
  // tube is aimed into the window in the Milky Way at 18h17m -18°29′.
  // Both the wide sky and the field of the telescope use this rotation.
  const celestial = [
    [0.6908419609, 0.717597959, -0.0882641167],
    [0.1597925872, -0.0324814576, 0.9866160773],
    [0.7051267363, -0.695699737, -0.1371063883]
  ];
  const P = unit([-0.706237904, 0.694532811, 0.137303302]);
  const tube = unit([-0.326085369, 0.30167811, -0.895912189]);
  const D = unit(cross(tube, P));
  const eye = rotate(D, tube, -1.929);
  const head = [0, 0.927, 0.014];
  const pivot = move(head, P, 0.139);
  const cradle = move(pivot, D, 0.174);
  const shell = move(pivot, D, 0.297);
  const focus = move(shell, tube, 0.201);
  // Front glass vertex. The Newtonian diagonal sends the beam to the
  // observer on the side of the tube. It turns both axes of the image.
  const rim = move(focus, eye, 0.249);
  const eyecup = 0.0234;
  const optical = basis(eye, unit(cross(yAxis, eye)));
  const diagonal = unit(sub(eye, tube));
  const ra = 274.25 * radians,
    dec = -18.48 * radians;
  const atlasRight = [-sin(ra), cos(ra), 0];
  const atlasDown = [cos(ra) * sin(dec), sin(ra) * sin(dec), -cos(dec)];
  const atlas = optical.slice(0, 2).flatMap((v) => {
    const tangent = move(v, diagonal, -2 * dot(v, diagonal));
    const sky = celestial.map((axis) => dot(axis, tangent));
    return [dot(atlasRight, sky), dot(atlasDown, sky)];
  });
  const relief = 0.015135591;
  // Centre of the shielded observing lamp on the shingle. The light
  // bake reads this same point, in metres, along with the geometry.
  const lamp = [0.248, 0.064, 0.423];
  T.rig = {
    lamp,
    P,
    D,
    tube,
    head,
    pivot,
    cradle,
    shell,
    focus,
    rim,
    eye,
    eyecup,
    optical,
    celestial,
    atlas,
    relief
  };

  // Monotone cubic interpolation. Waypoints set the composition, not
  // a sequence of stops. The end tangents are held by the adjacent view.
  function track(keys, t) {
    const n = keys.length;
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (keys[i + 1][0] < t) i++;
    const [x0, y0] = keys[i],
      [x1, y1] = keys[i + 1];
    const h = x1 - x0,
      u = (t - x0) / h;
    const tangent = (j) => {
      if (j === 0 || j === n - 1) return 0;
      const a = keys[j - 1],
        b = keys[j],
        c = keys[j + 1];
      const s1 = (b[1] - a[1]) / (b[0] - a[0]);
      const s2 = (c[1] - b[1]) / (c[0] - b[0]);
      if (s1 * s2 <= 0) return 0;
      return (2 * s1 * s2) / (s1 + s2);
    };
    return (
      y0 + (y1 - y0) * u * u * (3 - 2 * u) + h * u * (u - 1) * ((u - 1) * tangent(i) + u * tangent(i + 1))
    );
  }
  // A tangent beyond either end prevents an extra easing at each end
  // of the rail. Keep nearly half the hand movement for the last 10 cm.
  const stride = [
    [-0.1, -0.142],
    [0, 0],
    [0.154, 0.217],
    [0.332, 0.464],
    [0.444, 0.596],
    [0.548, 0.682],
    [0.684, 0.776],
    [0.795, 0.832],
    [0.887, 0.877],
    [0.95, 0.932],
    [1, 1],
    [1.04, 1.047]
  ];
  T.distanceAlongRail = (p) => track(stride, clamp(p));
  function camera(t, aspect, landing, look = [0, 0, 0], dusk = 0) {
    const upright = 1 - smooth(0.64, 1.28, aspect);
    const narrow = 1 - smooth(0.48, 0.92, aspect);
    const wide = smooth(1.84, 3.5, aspect);
    // The film gate fixes the apparent field. Never zoom the star chart
    // as the observer moves, including during the last part of the walk.
    const goal = landing || [0.5, 0.5, min(0.914 * aspect, 0.895)];
    const fStart = 0.5 / Math.tan((46.1 + upright * 3.77 + 4.5 * narrow - 2.84 * wide) * radians * 0.5);
    const fEnd = (0.5 * goal[2]) / Math.tan(25 * radians);
    // The eye stays in place when the light source changes from the
    // astronomical field to a photographic plate at the focal plane.
    const f = mix(fStart, fEnd, smooth(0.18, 0.58, t));
    const fovy = (2 * Math.atan(0.5 / f)) / radians;
    const begin = 3.057 + 0.079 * upright + 0.206 * wide + max(0, 0.447 - aspect) * 1.76;
    const adjust = (x) => Math.log(x);
    const retreat = smooth(0.55, 0.84, t);
    const eyeShift = [look[0] || 0, look[1] || 0, look[2] || 0];
    const depth = eyeShift[2] * 0.001 * retreat;
    const distance = max(
      0.010045,
      depth +
        Math.exp(
          track(
            [
              [0, adjust(begin)],
              [0.12, adjust(begin * 0.863)],
              [0.24, adjust(1.978)],
              [0.346, adjust(1.117)],
              [0.46, adjust(0.515)],
              [0.554, adjust(0.229)],
              [0.633, adjust(0.112)],
              [0.714, adjust(0.065)],
              [0.813, adjust(0.0345)],
              [0.9, adjust(0.0212)],
              [0.964, adjust(0.01713)],
              [1, adjust(relief + 0.00113)]
            ],
            t
          )
        )
    );
    // Walk around the counterweight, turn into the viewing axis, let
    // the line of sight settle before the pupil moves into the beam.
    const an = atan2(eye[0], eye[2]),
      el = asin(eye[1]);
    const yaw = track(
      [
        [0, (-3.5 + 9.7 * upright + 2.2 * narrow) * radians],
        [0.127, (-10.5 + 8.9 * upright) * radians],
        [0.25, (-23.2 + 3.6 * upright) * radians],
        [0.37, -39.7 * radians],
        [0.473, -53.6 * radians],
        [0.566, an + 0.058],
        [0.653, an]
      ],
      t
    );
    const pitch = track(
      [
        [0, (-7.58 - 0.12 * upright) * radians],
        [0.156, -2.89 * radians],
        [0.303, 4.97 * radians],
        [0.432, 10.76 * radians],
        [0.571, el - 0.0373],
        [0.662, el]
      ],
      t
    );
    const orbit = [sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)];
    const forward = scale(orbit, -1);
    const right = unit(cross(forward, yAxis));
    const up = unit(cross(right, forward));
    const aim = track(
      [
        [0, 0],
        [0.172, 0.138],
        [0.27, 0.482],
        [0.386, 0.85],
        [0.5, 0.981],
        [0.608, 1]
      ],
      t
    );
    const startTarget = [0, 0.919 + 0.023 * upright, 0];
    let target = between(startTarget, rim, aim);
    // First sight of the lake, before the walking shot. Lower the
    // camera past the shingle while taking up position at the shore.
    if (dusk > 0) {
      const side = 0.763 + (0.371 * aspect * begin) / f;
      const travel = smooth(0.054, 0.926, dusk);
      target = move(target, right, -side * travel);
      target = move(target, yAxis, 1.89 * smooth(0.19, 0.9, dusk));
    }
    const bow = Math.pow(Math.sin(PI * clamp(t / 0.6)), 2);
    target = move(target, tube, -0.111 * bow);
    // Millimetres. There is a small lateral search for eye relief,
    // deliberately a little off centre before the pupil finds its place.
    const ax = track(
      [
        [0, 0],
        [0.438, 1.1],
        [0.597, 4.94],
        [0.695, 3.02],
        [0.814, 1.03],
        [0.91, -0.42],
        [0.985, 0]
      ],
      t
    );
    const ay = track(
      [
        [0, 0],
        [0.427, -0.7],
        [0.582, -2.1],
        [0.709, -1.45],
        [0.861, 0.45],
        [0.985, 0]
      ],
      t
    );
    const xy = retreat + 8.3 * (1 - smooth(0.05, 0.568, t));
    const origin = move(
      move(move(target, orbit, distance), right, 0.001 * (ax + eyeShift[0] * xy)),
      up,
      0.001 * (ay + eyeShift[1] * xy)
    );
    const gx = track(
      [
        [0, 0.695 + 0.021 * wide - 0.132 * upright],
        [0.239, 0.639 - 0.117 * upright],
        [0.458, mix(0.531 - 0.033 * upright, goal[0], 0.647)],
        [0.638, goal[0]]
      ],
      t
    );
    const gy = track(
      [
        [0, 0.479 + 0.024 * upright],
        [0.241, 0.493],
        [0.45, 0.501],
        [0.634, goal[1]]
      ],
      t
    );
    const n = clamp(distance * 0.077, 0.00041, 0.155),
      far = 36,
      span = far - n;
    const pupil = optical.map((axis) => dot(axis, sub(origin, rim)) * 1000);
    const row = (v, off = 0) => [...v, -dot(v, origin) + off];
    const M = [
      row(add(scale(right, (2 * f) / aspect), scale(forward, 2 * gx - 1))),
      row(add(scale(up, 2 * f), scale(forward, 1 - 2 * gy))),
      row(scale(forward, (far + n) / span), (-2 * far * n) / span),
      row(forward)
    ];
    const VP = new Float32Array(M.flatMap((_, k) => M.map((r) => r[k])));
    function project(v) {
      const d = sub(v, origin),
        z = dot(d, forward);
      return [gx + (f * dot(d, right)) / z / aspect, gy - (f * dot(d, up)) / z, z];
    }
    return {
      VP,
      origin,
      forward,
      right,
      up,
      dist: distance,
      project,
      aspect,
      fovy,
      ray: [gx, 1 - gy, aspect / f, 1 / f],
      upright,
      aim,
      t,
      goal,
      heading: yaw,
      tilt: pitch,
      focus: distance,
      pupil
    };
  }
  T.camera = camera;
})();
;
/* dusk.js */
/* In the visitor's hand, New Zealand is a photograph at the foot of
   the table. On the next page its snowline becomes the horizon. Neither
   the selected place nor the positions of the cards change at dusk. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { abs, exp, min, max, round } = Math;
  const { smooth, mix } = T.math;
  const ivory = [
    [247, 248, 246],
    [232, 219, 209],
    [156, 139, 144],
    [71, 67, 77],
    [28, 29, 45],
    [9, 13, 17]
  ];
  const parchment = [[236, 232, 220], ...ivory.slice(1)];
  const charcoal = [
    [20, 20, 19],
    [33, 31, 32],
    [36, 33, 40],
    [17, 22, 31],
    [9, 13, 17]
  ];
  const dark = [[36, 34, 31], ...charcoal.slice(1)];
  const px = (v) => round(v * 1000) * 0.001 + 'px';
  function set(el, name, val) {
    if (el.style.getPropertyValue(name) !== val) el.style.setProperty(name, val);
  }
  function dusk(root, listen, wake) {
    const bar = Print.header;
    const table = document.getElementById('travel');
    const stage = root.querySelector('.lake-stage');
    const members = [table, bar, root];
    let last = -1;
    function rest() {
      if (last < 0) return;
      last = -1;
      for (const el of members) el.classList.remove('twilight');
      root.classList.remove('ashore', 'approachable');
      for (const name of [
        '--rim',
        '--reach',
        '--earth-ink',
        '--paper-ink',
        '--last-light',
        '--paper-low',
        '--last-page',
        '--paper-blue',
        '--paper-shadow',
        '--paper-chrome'
      ])
        table.style.removeProperty(name);
      for (const name of [
        '--shore-top',
        '--shore-height',
        '--dark',
        '--late-print',
        '--print-veil'
      ])
        root.style.removeProperty(name);
      for (const name of ['--twilight', '--sundown']) bar.style.removeProperty(name);
    }
    function darken(distance, h, dt, still = false) {
      if (distance >= -3.1 || distance <= 1 - h || h <= 1) {
        rest();
        return 0;
      }
      const target = 1 + distance / h;
      // Keep the still layout's document height while its stage crosses
      // the page edge. The moving version already has an explicit rail.
      if (still) set(root, '--shore-height', px(stage.getBoundingClientRect().height));
      if (last < 0) for (const el of members) el.classList.add('twilight');
      const jump = abs(target - last);
      let p = target;
      if (last >= 0 && jump < 0.33 && jump > 0.00028 && target > 0.021 && target < 0.981) {
        p = mix(last, target, 1 - exp(-dt * 21));
        wake();
      }
      last = p;
      const night = Print.theme() === 'dark';
      const phase = smooth(0.194, 0.921, p);
      const ground = Passage.grade(night ? dark : parchment, phase);
      const paper = Passage.grade(night ? charcoal : ivory, phase);
      const end = Passage.grade(night ? dark : parchment, smooth(0.103, 0.816, p));
      const hFade = max(
        2,
        min(0.405 * h, 370) * (0.531 + 0.469 * smooth(0.03, 0.418, p)) * (1 - smooth(0.556, 1, p))
      );
      const safe = night ? 1 : smooth(0.023, 0.186, abs(ground.luma - 0.184));
      set(table, '--rim', px(hFade));
      set(table, '--reach', px(h * 0.12 * (1 - smooth(0.0, 0.159, p))));
      const ochre = night ? '#e5ceab' : ground.luma > 0.513 ? '#70412c' : ground.low;
      set(table, '--earth-ink', ochre);
      set(table, '--paper-ink', ground.ink);
      set(table, '--last-light', end.back);
      set(table, '--paper-low', ground.low);
      set(table, '--last-page', ground.back);
      set(table, '--paper-blue', ground.accent);
      set(table, '--paper-shadow', String(safe * (1 - smooth(0.26, 0.62, p))));
      set(table, '--paper-chrome', String(1 - (night ? 0.29 : 0.43) * smooth(0.315, 0.871, p)));
      set(bar, '--twilight', paper.back);
      set(bar, '--sundown', paper.ink);
      root.classList.toggle('ashore', p > 0.767);
      root.classList.toggle('approachable', p > 0.606);
      // One viewport position, rather than a scrolling position plus an
      // inverse transform. WebKit can composite the former scroll offset
      // before JS updates the latter, producing a visible one-frame bounce.
      const origin = still ? bar.getBoundingClientRect().bottom : bar.offsetHeight;
      set(
        root,
        '--shore-top',
        px(origin - distance * (1 - mix(0.325, 1, smooth(0.317, 0.818, p))))
      );
      set(root, '--dark', String(smooth(0.639, 0.897, p)));
      // The still version uses the published image itself while the
      // moving scene uses that same negative in the landscape shader.
      if (still) {
        set(
          root,
          '--late-print',
          'url("' + new URL(Print.imageURL(Book.byId.newzealand.picture), document.baseURI).href + '")'
        );
        set(root, '--print-veil', String(1 - smooth(0.383, 0.774, p)));
      }
      return 1 - smooth(0.332, 0.974, p);
    }
    listen(root, 'focusin', (e) => {
      if (last < 0 || !e.target.matches(':focus-visible')) return;
      rest();
      root.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    return { darken, rest, distant: () => last >= 0 && last <= 0.606 };
  }
  T.dusk = dusk;

  // A second route, available only by choosing the small print which
  // signs off Looking Up, Falling Down. Its subject is known in advance.
  function letter(root, prepare, wake) {
    let projection = null,
      request = 0;
    function uncover() {
      const film = projection?.layer;
      if (!film) return;
      film.remove();
      projection.layer = null;
    }
    function stop() {
      if (!projection) return;
      cancelAnimationFrame(request);
      uncover();
      projection.cancel.abort();
      projection = null;
      root.classList.remove('entering-tek', 'in-position');
      for (const v of ['--reflection', '--late-print', '--print-veil']) root.style.removeProperty(v);
      wake();
    }
    function start(photo, enter) {
      if (!photo.naturalWidth || document.hidden || Print.prefers.matches) return false;
      const old = Print.pictureBox(photo);
      if (old.width < 2 || old.height < 2) return false;
      stop();
      const layer = document.createElement('div');
      layer.className = 'letter-projection';
      layer.setAttribute('aria-hidden', 'true');
      const gate = document.createElement('div');
      gate.className = 'projection-window';
      const image = photo.cloneNode();
      image.loading = 'eager';
      image.alt = '';
      image.style.width = px(old.width);
      image.style.height = px(old.height);
      gate.append(image);
      layer.append(gate);
      document.body.append(layer);
      const bounds = gate.getBoundingClientRect();
      const w = bounds.width,
        h = bounds.height;
      const origin = [old.left - bounds.left + 0.5 * old.width, old.top - bounds.top + 0.5 * old.height];
      const end = max(w / old.width, h / old.height) * 1.014;
      const edge = parseFloat(getComputedStyle(photo.parentElement).paddingTop);
      const cancel = new AbortController();
      const opts = { signal: cancel.signal, capture: true, passive: true };
      const film = (projection = { layer, cancel, arrived: false, clock: 0 });
      function skip() {
        const waiting = !film.arrived;
        stop();
        if (waiting) enter();
      }
      // Reading, a second navigation and a change of orientation all
      // take precedence. We never trap or synthesise a wheel gesture.
      for (const event of ['pointerdown', 'wheel', 'keydown', 'touchstart', 'resize', 'beforetranslation'])
        window.addEventListener(event, skip, opts);
      document.addEventListener('visibilitychange', skip, opts);
      Print.prefers.addEventListener('change', skip, opts);
      const open = performance.now();
      function rise(now) {
        if (projection !== film) return;
        const u = smooth(0, 769, now - open);
        const centre = smooth(0, 704, now - open);
        const factor = Math.exp(Math.log(end) * (1 - Math.pow(1 - u, 1.23)));
        const x = mix(origin[0], 0.5 * w, centre) - 0.5 * old.width;
        const y = mix(origin[1], 0.5 * h, centre) - 0.5 * old.height;
        layer.style.background = 'rgb(9 13 17 / ' + smooth(0, 0.907, u) + ')';
        image.style.setProperty('--edge', px(edge / factor));
        image.style.transform = `translate3d(${px(x)},${px(y)},0) rotate(${(1 - u) * old.angle}rad) scale(${factor})`;
        if (u < 1) {
          request = requestAnimationFrame(rise);
          return;
        }
        film.arrived = true;
        root.classList.add('entering-tek');
        if (!enter()) {
          stop();
          return;
        }
        wake();
        // If the document is suspended before its first measurement the
        // ordinary, still entrance remains available.
        const due = setTimeout(stop, 2320);
        cancel.signal.addEventListener('abort', () => clearTimeout(due), { once: true });
      }
      rise(open);
      prepare();
      return true;
    }
    function light(time, still) {
      if (!projection?.arrived) return 0;
      if (!projection.clock) projection.lit = 0;
      else projection.lit += Math.min(69, Math.max(0, time - projection.clock));
      projection.clock = time;
      const t = Math.min(1, projection.lit / 1280);
      if (t === 1) {
        stop();
        return 0;
      }
      if (still) {
        set(
          root,
          '--late-print',
          'url("' + new URL(Print.imageURL(Book.byId.newzealand.picture), document.baseURI).href + '")'
        );
        set(root, '--print-veil', String(1 - smooth(0.08, 0.79, t)));
      }
      set(root, '--reflection', String(smooth(0.56, 1, t)));
      root.classList.toggle('in-position', t > 0.685);
      if (t > 0.043) uncover();
      wake();
      return 1 - t;
    }
    // Let the scene take a first exposure when the final spread is
    // reached. The paper can then move on the first frame of a click.
    function expect(print) {
      if (!print || Print.prefers.matches || !window.IntersectionObserver || navigator.connection?.saveData)
        return;
      const meter = new IntersectionObserver(
        (entries) => {
          if (!entries[0]?.isIntersecting || !print.isConnected) return;
          meter.disconnect();
          prepare();
        },
        { rootMargin: '710px 0px' }
      );
      meter.observe(print);
      return () => meter.disconnect();
    }
    return {
      get active() {
        return !!projection?.arrived;
      },
      start,
      stop,
      light,
      expect
    };
  }
  T.invitation = letter;
})();
;
/* chapters.js */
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
;
/* place.js */
/* Remember a place in the work, independently of a page's pixel height.
   The same bookmark serves Back, a change of language and a new layout.
   Measurements and selectors stay local to the active edition. */
(() => {
  'use strict';
  const { abs, max, min } = Math;
  const { byId, header } = Print;
  const rect = (element) => element.getBoundingClientRect();
  const margin = (element) => parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  const span = (gallery) => parseFloat(getComputedStyle(gallery, '::after').height) || 0;
  const under = () => rect(header).bottom;
  const height = () => max(1, innerHeight - under());
  const limit = () => max(0, document.documentElement.scrollHeight - innerHeight);
  const clamp = (x) => max(0, min(1, x));
  const book = ['about', 'research', 'films', 'photographs', 'travel', 'astro'];
  function chapter(id) {
    return { kind: 'chapter', id };
  }
  function block(element, bar, region) {
    const frame = rect(element);
    const y = frame.y - bar;
    return {
      kind: 'line',
      id: element.id,
      place: element.dataset.place,
      order: element.dataset.order,
      y,
      depth: y < 0 ? clamp(-y / max(1, frame.height)) : 0,
      fallback: region
    };
  }
  function line(nodes, bar, reach, region, preferred = null) {
    let best = null,
      score = Infinity;
    for (const item of nodes) {
      const r = rect(item);
      if (!r.width || r.top > bar + reach || r.bottom < bar - 1) continue;
      // A paragraph inside a spread is more precise than the whole
      // spread. A keyboard reader's open record wins a two-column tie.
      const stub = Math.min(30, r.height * 0.012);
      const bias = item.contains(document.activeElement)
        ? -111
        : item.dataset.place === preferred
          ? -78
          : item.querySelector('details[open]')
            ? -36
            : item.matches('p[data-place]')
              ? -25
              : 0;
      const d = abs(r.top - bar) + stub + bias;
      if (d <= score) {
        best = item;
        score = d;
      }
    }
    return best ? block(best, bar, region) : null;
  }
  function skyPlace(sky, bar) {
    const distance = max(0, bar - rect(sky).top);
    const stage = sky.querySelector('.lake-stage');
    const { rail, stride } = Tekapo.stops(sky.querySelector('.walk-measure'));
    if (!rail || !stride) {
      const frame = sky.classList.contains('in-album')
        ? Number(sky.querySelector('.exposure-count b').textContent)
        : 0;
      const step = rect(sky.querySelector('.high-country')).height;
      return { kind: 'still', frame, fraction: distance / max(1, step) };
    }
    const remaining = rect(sky).height - rect(stage).height;
    if (distance > remaining + 0.25) {
      return {
        kind: 'footer',
        fraction: clamp((distance - remaining) / max(1, rect(byId('closing')).height))
      };
    }
    return distance <= rail
      ? { kind: 'walk', fraction: distance / rail }
      : { kind: 'plate', step: (distance - rail) / stride };
  }
  function read() {
    if (!innerWidth || !innerHeight || document.hidden) return null;
    const mode = document.body.dataset.mode;
    const bar = under(),
      room = height(),
      reach = min(136, 0.182 * room);
    if (scrollY <= 1.2) return { kind: 'start' };
    if (mode === 'entry') {
      if (scrollY >= limit() - 1.55) return { kind: 'end' };
      const article = byId('reader');
      const plate = Book.skyPosition(location.hash.slice(1));
      const items = article.querySelectorAll('[data-place]');
      return line(items, bar, reach, null, 'exposure-' + plate);
    }
    if (mode !== 'book' && mode !== 'sheet') return null;
    const sections = book.map(byId);
    if (sections.some((el) => !el)) return null;
    for (const part of sections) {
      if (abs(rect(part).top - margin(part)) < 2.1) return chapter(part.id);
    }
    const [about, research, films, gallery, atlas, sky] = sections;
    if (scrollY >= limit() - 1.55 && sky.classList.contains('walking')) return { kind: 'end' };
    if (rect(sky).top <= bar + 1) return skyPlace(sky, bar);
    const toTable = rect(atlas).top - bar;
    if (toTable <= 2) {
      // Extra paper on a short phone is still the desk. If a new screen
      // fits it in full, show all fifteen photographs from the top.
      const sheet = rect(sky).top - rect(atlas).top;
      const spill = max(0, sheet - room);
      if (-toTable < spill + 2) return { kind: 'table', fraction: clamp(-toTable / max(1, spill)) };
      return { kind: 'dusk', fraction: clamp((room + bar - rect(sky).top) / room) };
    }
    if (rect(gallery).top <= bar) {
      const length = span(gallery);
      if (length && toTable < length) return { kind: 'fold', fraction: toTable / length };
      return block(gallery, bar, 'photographs');
    }
    if (rect(films).top <= bar) return block(films, bar, 'films');
    if (rect(research).top <= bar) {
      const items = research.querySelectorAll('.publications li[id],#career li[id]');
      return line(items, bar, reach, 'research') || block(research, bar, 'research');
    }
    if (rect(about).top <= bar) return block(about, bar, 'about');
    if (mode === 'sheet') {
      const items = byId('all').querySelectorAll('[data-order]');
      return line(items, bar, reach, 'all') || block(byId('all'), bar, 'all');
    }
    return { kind: 'reel', fraction: scrollY / max(1, rect(about).top + scrollY - bar) };
  }
  function destination(mark) {
    if (!mark) return null;
    const bar = under();
    const page = (target) => rect(target).top + scrollY;
    const chapterY = (id) => page(byId(id)) - margin(byId(id));
    switch (mark.kind) {
      case 'start':
        return 0;
      case 'end':
        return limit();
      case 'chapter':
        return chapterY(mark.id);
      case 'reel':
        return mark.fraction * chapterY('about');
      case 'table':
        return (
          chapterY('travel') + mark.fraction * max(0, page(byId('astro')) - page(byId('travel')) - height())
        );
      case 'dusk':
        return max(chapterY('travel'), chapterY('astro') - (1 - mark.fraction) * height());
      case 'fold': {
        const length = span(byId('photographs'));
        return length
          ? chapterY('travel') - mark.fraction * length
          : chapterY(mark.fraction > 0.5 ? 'photographs' : 'travel');
      }
      case 'footer':
        return limit() - (1 - mark.fraction) * rect(byId('closing')).height;
      case 'walk':
      case 'plate':
      case 'still': {
        const sky = byId('astro');
        const first = chapterY('astro');
        const { rail, stride } = Tekapo.stops(sky.querySelector('.walk-measure'));
        if (!rail || !stride) {
          const slide =
            mark.kind === 'walk' ? (mark.fraction > 0.73 ? 1 : 0) : mark.kind === 'still' ? mark.fraction : 1;
          const frame = mark.frame ?? max(0, Math.floor((mark.step || 0) - 0.05));
          Tekapo.restorePlate?.(frame);
          return first + slide * rect(sky.querySelector('.high-country')).height;
        }
        if (mark.kind === 'still')
          return first + (mark.fraction > 0.46 ? rail + stride * (mark.frame ? mark.frame + 0.55 : 0) : 0);
        return first + (mark.kind === 'walk' ? rail * mark.fraction : rail + stride * mark.step);
      }
      case 'line': {
        const item = mark.place
          ? byId('reader').querySelector('[data-place="' + CSS.escape(mark.place) + '"]')
          : mark.order
            ? byId('all').querySelector('[data-order="' + CSS.escape(mark.order) + '"]')
            : byId(mark.id);
        if (!item || !item.getClientRects().length) return mark.fallback ? chapterY(mark.fallback) : null;
        const delta = mark.y < 0 ? -mark.depth * rect(item).height : min(mark.y, height() * 0.28);
        return page(item) - bar - delta;
      }
    }
    return null;
  }
  function restore(mark, backup = 0) {
    const top = destination(mark) ?? backup;
    if (Number.isFinite(top) && abs(top - scrollY) > 0.35)
      scrollTo({ top: max(0, top), behavior: 'instant' });
  }

  // Safari delivers the new width, the toolbar layout and the final
  // orientation on different frames. A size change may use the same
  // bookmark briefly. A real input always wins, including during that
  // interval. A sliding address bar alone never resets the scroll.
  function watch(version) {
    const coarse = matchMedia('(pointer:coarse)');
    let remembered = null,
      active = null,
      queued = 0;
    // A moving browser toolbar changes innerHeight, usually without
    // changing the page. A cold toolbar can also change 100svh itself.
    // The cover measures that layout in the same book as the eyepiece.
    const cover = () => byId('top')?.offsetHeight || 0;
    const changed = (s) =>
      s.w !== innerWidth ||
      (s.h !== innerHeight &&
        (!coarse.matches || abs(s.h - innerHeight) > s.h * 0.26 || s.cover !== cover()));
    function memo() {
      if (!innerWidth || !innerHeight || document.hidden || active) return;
      if (remembered?.v === version() && changed(remembered)) {
        realign();
        return;
      }
      if (remembered?.v === version() && abs(scrollY - remembered.settled) < 1.6) return;
      const mark = read();
      if (mark) remembered = { mark, w: innerWidth, h: innerHeight, cover: cover(), v: version() };
    }
    function later() {
      if (!queued)
        queued = requestAnimationFrame(() => {
          queued = 0;
          memo();
        });
    }
    function cancel() {
      if (!active) return;
      active.abort();
      active = null;
      remembered = null;
      later();
    }
    function realign() {
      if (!innerWidth || !innerHeight || document.hidden) return;
      if (!remembered || remembered.v !== version()) {
        later();
        return;
      }
      if (!changed(remembered) && !active) return;
      const place = remembered;
      active?.abort();
      active = new AbortController();
      const { signal } = active;
      let settled;
      function align() {
        if (signal.aborted) return;
        if (place.v !== version()) {
          cancel();
          return;
        }
        restore(place.mark);
        settled = scrollY;
      }
      const opts = { capture: true, passive: true, signal };
      for (const action of [
        'wheel',
        'pointerdown',
        'touchstart',
        'keydown',
        'popstate',
        'beforetranslation',
        'hashchange'
      ])
        window.addEventListener(action, cancel, opts);
      align();
      requestAnimationFrame(align);
      setTimeout(align, 78);
      setTimeout(
        () => {
          if (signal.aborted) return;
          if (place.v !== version() || abs(scrollY - settled) > 1.5) {
            cancel();
            return;
          }
          // A picture and a paragraph can trade sides at the next width.
          // Keep the original line until the visitor has actually moved.
          active.abort();
          active = null;
          remembered = { ...place, w: innerWidth, h: innerHeight, cover: cover(), settled: scrollY };
        },
        coarse.matches ? 306 : 162
      );
    }
    window.addEventListener('resize', realign, { capture: true, passive: true });
    // This bookmark only serves a future reflow. Don't force a full
    // paragraph/layout scan on every 120 Hz scroll frame. Navigation
    // still calls read() synchronously and the final position is exact.
    let sampled = -Infinity, trailing = 0;
    function sample() {
      clearTimeout(trailing);
      trailing = 0;
      sampled = performance.now();
      later();
    }
    function onScroll() {
      const wait = 48 - (performance.now() - sampled);
      if (wait <= 0) sample();
      else if (!trailing) trailing = setTimeout(sample, wait);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scrollend', sample, { passive: true });
    for (const event of ['load', 'pageshow', 'translation', 'paperchange'])
      window.addEventListener(event, later);
    document.addEventListener('visibilitychange', later);
    later();
    return later;
  }
  window.ReadingPlace = { read, restore, watch };
})();
