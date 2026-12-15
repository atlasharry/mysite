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
