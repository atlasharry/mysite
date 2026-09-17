/* 宇宙缩放序列：滚动驱动的一镜到底
   真实旅行地图（当前视野）-> 缩成完整世界 -> 卷成地球 -> 连续拉远：
   地球退入轨道、太阳滑入、太阳系凝成一点、群星聚成侧斜的银河
   -> 银河下落，与星空章节第一张照片重合后淡出
   实现：position:sticky 定幕 + 单 canvas；相机 = 对数缩放 + 目标点漂移（地球->太阳->银心） */
(function(){
  var wrap = document.getElementById("cosmos");
  var cv = document.getElementById("cosmosCanvas");
  var cap = document.getElementById("cosmosCap");
  var cue = document.getElementById("cosmosCue");
  var photoGrid = document.getElementById("astroGrid"), photoShift=0,photoShiftX=0,photoScale=1;
  if(!wrap || !cv || !window.WORLD_GLOBE) return;
  var ctx = cv.getContext("2d");
  var stage = cv.parentElement;
  document.documentElement.classList.add("cosmos-enhanced");
  var motion = matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = motion.matches;
  var W = 0, H = 0, spin = 0, gal = 0, visible = false, lastP = 0;   /* spin 从 0 起：卷曲保持地图正面 */
  var RAD = Math.PI / 180, TILT = 16 * RAD;

  /* ---- 世界模型（艺术比例，非真实尺度），太阳在原点 ----
     所有天体共用一个侧斜视角：先压扁（SQ）再旋转（ROT），近侧大而亮 */
  var SQ = 0.52, ROT = 0.36;   /* 长轴左上->右下，对齐星空章节首图（仙女座）的倾角 */
  var ORB  = [0.14, 0.22, 0.31, 0.41, 0.57, 0.72, 0.86, 1];
  var OANG = [0.7, 3.5, 0.72, 5.2, 2.35, 5.85, 1.6, 3.8];
  var OSZ  = [2.1, 2.8, 2.9, 2.4, 8.5, 6.8, 4.7, 4.4];
  var RSCALE = 16 / ORB[2];                    /* 地球轨道 = 16 个地球半径 */
  var RG = RSCALE * 46;                        /* 银河半径 */

  function w2(r, a){                           /* 平面极坐标 -> 侧斜世界坐标 */
    var x = Math.cos(a) * r, y = Math.sin(a) * r * SQ;
    var c = Math.cos(ROT), s = Math.sin(ROT);
    return [x * c - y * s, x * s + y * c];
  }
  var EARTH = w2(16, OANG[2]);
  var GCEN = (function(){ var v = w2(RG * 0.60, 0.72); return [-v[0], -v[1]]; })();

  var pageY=0;
  function readPageScroll(){
    return document.body.style.position==="fixed" ? -(parseFloat(document.body.style.top)||0) : window.scrollY;
  }
  var art = null, sky = null, artPending=false, artRetryAt=0;
  var preparedPhotos=new WeakSet();
  function preparePhotography(){
    if(!photoGrid)return;
    var active=photoGrid.querySelector(".swiper-slide-active");
    if(!active)return;
    var images=Array.from(photoGrid.querySelectorAll(".vw-th"));
    [active.previousElementSibling,active,active.nextElementSibling].forEach(function(slide){
      var img=slide && slide.querySelector("img");if(img)images.push(img);
    });
    images.forEach(function(img){
      if(preparedPhotos.has(img))return;
      preparedPhotos.add(img);img.decoding="async";img.loading="eager";
      /* Download completion alone can still leave raster decoding for the
         first visible frame. Prepare nearby photography without blocking scroll. */
      if(typeof img.decode==="function")img.decode().catch(function(){preparedPhotos.delete(img);});
    });
  }
  function prepareArt(){
    if(art || artPending || !window.CosmosArt || performance.now()<artRetryAt)return;
    artPending=true;
    if(window.drawSolarBody)drawSolarBody.prewarm();
    CosmosArt.load({compact:W<760}).then(function(textures){
      art=textures;artPending=false;
      if(reduced)renderCompact();wake();
    }).catch(function(){artPending=false;artRetryAt=performance.now()+30000;});
  }
  function makeSky(){
    sky = document.createElement("canvas"); sky.width = W; sky.height = H;
    var c = sky.getContext("2d"), seed = 29;
    function random(){ seed = seed * 16807 % 2147483647; return seed / 2147483647; }
    for(var i = 0; i < Math.min(1400, W * H / 830); i++){
      var x = random() * W, y = random() * H, bright=random(), r = .2 + bright * bright * .95;
      c.fillStyle = "rgba("+(i%5===0 ? "208,223,239," : "237,229,211,") + (.13 + bright * .55) + ")";
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      if(bright>.987){
        c.fillStyle="rgba(220,229,238,.09)";c.beginPath();c.arc(x,y,r*3.4,0,Math.PI*2);c.fill();
        c.strokeStyle="rgba(230,234,242,.22)";c.lineWidth=.5;c.beginPath();c.moveTo(x-r*3,y);c.lineTo(x+r*3,y);c.moveTo(x,y-r*3);c.lineTo(x,y+r*3);c.stroke();
      }
    }
  }

  var LABELS = [
    { zh: "地球", en: "Earth" },
    { zh: "太阳系", en: "The Solar System" },
    { zh: "银河系", en: "The Milky Way" }
  ];

  function seg(p, a, b){ return Math.max(0, Math.min(1, (p - a) / (b - a))); }
  function ease(t){ return t * t * (3 - 2 * t); }
  function lerp(a, b, t){ return a + (b - a) * t; }

  /* 调色板按「入夜进度」插值：暗色主题恒为夜（d=1）；
     明亮主题随滚动从纸白入夜——从世界地图到银河的路上，天慢慢黑下来 */
  var C = null, nightD = 0, lastCd = -1;
  function mixc(a, b, t){ return Math.round(a + (b - a) * t); }
  function mixrgba(a, b, t){
    return "rgba(" + mixc(a[0],b[0],t) + "," + mixc(a[1],b[1],t) + "," + mixc(a[2],b[2],t) + "," +
      (a[3] + (b[3] - a[3]) * t).toFixed(3) + ")";
  }
  function nightNow(){
    return document.documentElement.dataset.theme === "light" ? nightD : 1;
  }
  function colors(){
    var d = nightNow();
    var contrast = d < .575 ? [38,42,42] : [223,229,228];
    lastCd = d;
    C = {
      line:  "rgba(" + contrast.join(",") + ",.68)",
      faint: "rgba(" + contrast.join(",") + ",.14)",
      star:  mixrgba([20,20,19,.75],  [250,249,245,.92], d),
      warm:  mixrgba([156,124,71,1],  [235,219,188,1],   d),
      dim:   mixrgba([156,124,71,.45],[235,219,188,.4],  d),
      mapFill: mixrgba([201,189,166,1], [52,48,42,1], d),
      mapStroke: mixrgba([55,49,40,.48], [250,249,245,.38], d),
      mapBackground: mixrgba([226,221,211,1], [32,29,26,1], d),
      grid: mixrgba([41,44,39,.07], [250,249,245,.07], d),
      gridMajor: mixrgba([41,44,39,.12], [250,249,245,.12], d),
      paper: mixrgba([245,243,237,1], [20,20,19,1], d),
      ink: mixrgba([41,44,39,1], [250,249,245,1], d),
      mapAccent: mixrgba([123,99,71,1], [235,219,188,1], d),
      panel: mixrgba([245,243,237,1], [23,22,20,1], d),
      glow:  "rgba(" + mixc(156,235,d) + "," + mixc(124,219,d) + "," + mixc(71,188,d) + ","
    };
  }
  /* Only paint the visible background and navigation. Inherited root theme
     tokens stay untouched: a scroll frame must not restyle the entire site. */
  var nav = document.getElementById("nav"), astro = document.getElementById("astro");
  var lastBgD = -1, lastNavMode = "", lastLabel = "", lastLabelAlpha = -1;
  function applyNightBg(){
    var light = document.documentElement.dataset.theme === "light";
    var d = light ? nightD : 0;
    if(nav)nav.classList.toggle("cosmos-active",light && d>0);
    if(Math.abs(d - lastBgD) < .0002 && lastBgD >= 0) return;
    lastBgD = d;
    if(!light || d === 0){
      document.body.style.backgroundColor = "";
      if(nav){ nav.style.backgroundColor = ""; nav.style.removeProperty("--cosmos-nav-ink");nav.style.removeProperty("--cosmos-control-bg"); }
      document.documentElement.classList.remove("cosmic-night");
      lastNavMode = "";
      return;
    }
    var bg = mixrgba([245,243,237,1], [20,20,19,1], d);
    document.body.style.backgroundColor = bg;
    if(nav){
      nav.style.backgroundColor = bg;
      var mode = d < .56 ? "#292c27" : "#e8e9e3";
      if(mode !== lastNavMode){
        nav.style.setProperty("--cosmos-nav-ink", mode);
        nav.style.setProperty("--cosmos-control-bg",d<.56 ? "#f5f3ed" : "#141413");
        lastNavMode = mode;
      }
    }
    document.documentElement.classList.toggle("cosmic-night", d >= .5);
  }

  /* ---- 真实地图交接：接管瞬间捕获视野/轮廓/图钉；
     替身的屏幕位置通过缓存的文档坐标和当前滚动位置换算，
     因此任何滚动速度/方向下交接都严丝合缝 ---- */
  var hand = null, took = false;
  function capture(){
    var hk = window.__MAPHOOK;
    if(!hk || !hk.rect()){
      hand = { v: { x: 0, y: 0, w: 1000, h: 500 }, d: window.WORLD_MAP_PATH || "", marks: [] };
      return;
    }
    var rect = hk.rect();
    hand = { v: hk.view(), d: hk.path(), marks: hk.markers(), decoration: hk.decoration ? hk.decoration() : null,
      rect: { x: rect.left, y: rect.top + pageY, w: rect.width, h: rect.height } };
  }
  function liveBox(fallback){
    if(!hand || !hand.rect) return fallback;
    var stageTop = Math.max(geometry.top - pageY, Math.min(0, geometry.top + geometry.total - pageY));
    return { x: hand.rect.x, y: hand.rect.y - pageY - stageTop, w: hand.rect.w, h: hand.rect.h };
  }

  var P2D = {};
  function pathFor(d){ var k = d.length; if(!P2D[k]) P2D[k] = new Path2D(d); return P2D[k]; }

  /* 平铺地图渲染进离屏位图（每种轮廓/主题只画一次），
     滚动帧只做一次 drawImage——移动端逐帧矢量填充是卡顿根源 */
  var OFF = null, offKey = "";
  function buildOff(d){
    var unit = hand && hand.decoration ? hand.v.w / hand.decoration.w : 1;
    var key = d.length + "|" + document.documentElement.dataset.theme + "|" + unit;
    if(OFF && offKey === key) return;
    OFF = OFF || document.createElement("canvas");
    OFF.width = W < 760 ? 1400 : 2048; OFF.height = OFF.width / 2;
    var c2 = OFF.getContext("2d");
    c2.scale(OFF.width / 1000, OFF.height / 500);
    for(var x = 0; x <= 1000; x += 125){
      c2.strokeStyle = x % 250 === 0 ? C.gridMajor : C.grid;
      c2.lineWidth = (x % 250 === 0 ? .7 : .55) * unit;
      c2.beginPath(); c2.moveTo(x, 0); c2.lineTo(x, 500); c2.stroke();
    }
    for(var y = 0; y <= 500; y += 125){
      c2.strokeStyle = y % 250 === 0 ? C.gridMajor : C.grid;
      c2.lineWidth = (y % 250 === 0 ? .7 : .55) * unit;
      c2.beginPath(); c2.moveTo(0, y); c2.lineTo(1000, y); c2.stroke();
    }
    var P = pathFor(d);
    c2.fillStyle = C.mapFill; c2.fill(P);
    c2.strokeStyle = C.mapStroke; c2.lineWidth = .75 * unit; c2.lineJoin = "round"; c2.stroke(P);
    offKey = key;
  }

  function drawFlat(box, v, d, alpha, frameAlpha){
    if(alpha <= .01) return;
    buildOff(d);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
    ctx.fillStyle = C.mapBackground;
    ctx.globalAlpha = alpha * frameAlpha;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.globalAlpha = alpha;
    /* Drawing the whole world into the padded view avoids cropping negative
       viewBox coordinates on wide and portrait screens. */
    ctx.drawImage(OFF, box.x - v.x * box.w / v.w, box.y - v.y * box.h / v.h,
      1000 * box.w / v.w, 500 * box.h / v.h);
    ctx.restore();
    var deco = hand && hand.decoration;
    if(!deco || frameAlpha < .01) return;
    ctx.save();
    ctx.translate(box.x, box.y); ctx.scale(box.w / deco.w, box.h / deco.h);
    ctx.globalAlpha = alpha * frameAlpha;
    ctx.strokeStyle = "#c5c4b5"; ctx.lineWidth = .65;
    ctx.strokeRect(.5, .5, deco.w - 1, deco.h - 1);
    ctx.strokeRect(10, 10, deco.w - 20, deco.h - 20);
    var bar = deco.toolbar;
    ctx.fillStyle = C.paper; ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
    ctx.strokeRect(bar.x, bar.y, bar.w, bar.h);
    deco.texts.forEach(function(text){
      if(!text.visible) return;
      ctx.font = text.font; ctx.fillStyle = text.button ? C.mapAccent : C.line;
      if("letterSpacing" in ctx) ctx.letterSpacing = text.spacing + "px";
      ctx.textAlign = text.button ? "center" : "left";
      ctx.textBaseline = text.button ? "middle" : "top";
      ctx.fillText(text.text, text.x + (text.button ? text.w / 2 : 0), text.y + (text.button ? text.h / 2 : 0));
      if(text.button){ ctx.strokeStyle = C.faint; ctx.strokeRect(text.x, text.y, text.w, text.h); }
    });
    ctx.restore();
  }

  function drawMarks(box, v, alpha){
    if(!hand || alpha <= .01) return;
    var kx = box.w / v.w, ky = box.h / v.h;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for(var i = 0; i < hand.marks.length; i++){
      var mk = hand.marks[i];
      var px = box.x + (mk.x - v.x) * kx, py = box.y + (mk.y - v.y) * ky;
      if(px < box.x || px > box.x + box.w || py < box.y || py > box.y + box.h) continue;
      ctx.globalAlpha = alpha;
      if(mk.n > 1){
        ctx.fillStyle = C.paper; ctx.strokeStyle = C.mapAccent; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(px, py, 13 * mk.s * kx, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = C.ink;
        ctx.font = "600 " + (11 * mk.s * kx).toFixed(1) + "px -apple-system,BlinkMacSystemFont,sans-serif";
        ctx.fillText(mk.n, px, py);
      } else {
        ctx.fillStyle = C.mapAccent; ctx.strokeStyle = C.mapBackground; ctx.lineWidth = 1.5 * mk.s * kx;
        ctx.beginPath(); ctx.arc(px, py, 4 * mk.s * kx, 0, 7); ctx.fill(); ctx.stroke();
      }
    }
  }

  /* Subpixel coastlines share the map's softened geometry. Merge visible
     segments into one path; the shaded disc supplies depth without a 3D engine. */
  var globeRings = WORLD_GLOBE.map(function(ring){
    return ring.map(function(q){ return [q[0] * RAD, q[1] * RAD, Math.sin(q[1] * RAD), Math.cos(q[1] * RAD)]; });
  });
  function drawLand(m, R, cx, cy, alpha, mw){
    if(alpha <= .005 || R < 1.2) return;
    var mm = Math.max(m, .0001), Rf = mw / (2 * Math.PI) * (1 - m) + R * m;
    var Rm = Rf / mm, sp = spin * m * RAD, T = TILT * m;
    var cT = Math.cos(T), sT = Math.sin(T), out = [0,0,0];
    function point(lon, lat, sinLat, cosLat){
      var lam = lon + sp, cw = 1 - m + m * cosLat;
      var y = -Rm * Math.sin(mm * lat);
      var z = Rm * (Math.cos(mm * lam) - 1) * cw + Rm * (Math.cos(mm * lat) - 1) + Rf;
      out[0] = cx + Rm * Math.sin(mm * lam) * cw;
      out[1] = cy + y * cT + z * sT;
      out[2] = (-y * sT + z * cT) / Rf;
    }
    var volume = ease(seg(m, .95, 1)) * alpha;
    if(volume > .001){
      ctx.globalAlpha = volume;
      var surface = ctx.createRadialGradient(cx - R*.32, cy - R*.38, R*.05, cx+R*.2, cy+R*.15, R*1.2);
      surface.addColorStop(0, "#3d474a"); surface.addColorStop(.5, "#252e32"); surface.addColorStop(1, "#101516");
      ctx.fillStyle = surface; ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.fill();
      if(art){ ctx.globalAlpha = volume*.7; var hs = R/.43; ctx.drawImage(art.halo,cx-hs/2,cy-hs/2,hs,hs); }
    }
    ctx.globalAlpha = alpha; ctx.strokeStyle = C.line;
    ctx.lineWidth = Math.max(.5, Math.min(.85, R / 250));
    ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.beginPath();
    function curve(points){
      if(points.length < 4) return;
      ctx.moveTo(points[0],points[1]);
      for(var k=2;k<points.length-2;k+=2) ctx.quadraticCurveTo(points[k],points[k+1],(points[k]+points[k+2])/2,(points[k+1]+points[k+3])/2);
      ctx.lineTo(points[points.length-2],points[points.length-1]);
    }
    globeRings.forEach(function(ring){
      var points=[];
      for(var k=0;k<=ring.length;k++){
        var q=ring[k % ring.length]; point(q[0],q[1],q[2],q[3]);
        if(out[2]>.005){ points.push(out[0],out[1]); }
        else { curve(points); points=[]; }
      }
      curve(points);
    });
    ctx.stroke();
    if(m > .25 && R > 20){
      ctx.globalAlpha = alpha * ease(seg(m,.25,1)) * .6;
      ctx.strokeStyle = C.faint; ctx.lineWidth = .55; ctx.beginPath();
      function gridLine(fixed, horizontal){
        var pen=false;
        for(var a=-180;a<=180;a+=4){
          var lon=(horizontal ? a : fixed)*RAD, lat=(horizontal ? fixed : a/2)*RAD;
          point(lon,lat,Math.sin(lat),Math.cos(lat));
          if(out[2]>.025){ if(pen)ctx.lineTo(out[0],out[1]);else ctx.moveTo(out[0],out[1]);pen=true; }else pen=false;
        }
      }
      for(var lat=-60;lat<=60;lat+=30) gridLine(lat,true);
      for(var lon=-180;lon<180;lon+=30) gridLine(lon,false);
      ctx.stroke();
    }
    if(volume>.001){
      ctx.globalAlpha = volume*.45; ctx.strokeStyle = "#c9d6d5"; ctx.lineWidth=.65;
      ctx.beginPath();ctx.arc(cx,cy,R,-Math.PI*.94,-Math.PI*.08);ctx.stroke();
      ctx.globalAlpha = volume*.12;ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);ctx.stroke();
    }
  }

  /* Monotone cubic interpolation in log scale. Shared, nonzero tangents
     keep zoom moving through every stage instead of easing to a stop at cuts. */
  function scaleAt(p, keys){
    if(p<=keys[0][0])return keys[0][1];
    var n=keys.length, ys=keys.map(function(k){return Math.log(k[1]);});
    var slopes=[],spans=[];
    for(var j=0;j<n-1;j++){spans[j]=keys[j+1][0]-keys[j][0];slopes[j]=(ys[j+1]-ys[j])/spans[j];}
    function tangent(i){
      if(i===0)return slopes[0];if(i===n-1)return slopes[n-2];
      if(slopes[i-1]*slopes[i]<=0)return 0;
      var a=2*spans[i]+spans[i-1],b=spans[i]+2*spans[i-1];
      return (a+b)/(a/slopes[i-1]+b/slopes[i]);
    }
    for(var i=1;i<n;i++)if(p<=keys[i][0]){
      var h=spans[i-1],t=(p-keys[i-1][0])/h,t2=t*t,t3=t2*t;
      return Math.exp((2*t3-3*t2+1)*ys[i-1]+(t3-2*t2+t)*h*tangent(i-1)+(-2*t3+3*t2)*ys[i]+(t3-t2)*h*tangent(i));
    }
    return keys[n-1][1];
  }

  function draw(p){
    if(!C || Math.abs(nightNow() - lastCd) > 0.02) colors();
    ctx.clearRect(0, 0, W, H);
    var cx = W / 2, cy = H<540 && cap ? geometry.navHeight+(H-geometry.navHeight)*.43 : H*.46;
    var fade = 1 - ease(seg(p, .88, 1));
    var R0 = Math.min(W * .245, H * .225);
    if(sky && p>.16){ ctx.globalAlpha=ease(seg(p,.16,.50))*.82*fade; ctx.drawImage(sky,0,0,W,H);ctx.globalAlpha=1; }
    var mw1 = Math.min(W * 0.72, H * 1.05, 900);
    var solarScale = Math.min(W*.43,H*.34)/RSCALE;
    var photo=geometry.photo,fit=photo ? photo.fit : {x:.5,y:.5,r:.427,angle:.553,squash:.47};
    var photoRadius=photo ? photo.w*fit.r : Math.min(W*.38,H*.30);
    var galaxyScale=photoRadius/RG;
    var s=scaleAt(p,[[.18,mw1/2.4],[.38,R0],[.60,solarScale],[.79,galaxyScale*2.05],[1,galaxyScale]]);

    /* —— 第一幕：真实地图原位接管（p>0.05 才接手，保留可交互余量），收缩到完整世界 —— */
    var th = seg(p, 0.05, 0.18);
    var xf = seg(p, 0.18, 0.23);          /* 贝塞尔轮廓 -> 环线 交叉淡化 */
    var m  = ease(seg(p, 0.23, 0.38));    /* 卷球 */
    if(p < 0.38 && hand && took){
      var flatW=2.4*s;
      var tb = { x: cx - flatW / 2, y: cy - flatW / 4, w: flatW, h: flatW / 2 };
      var lb2 = liveBox(tb);
      var box = { x: lerp(lb2.x, tb.x, th), y: lerp(lb2.y, tb.y, th),
                  w: lerp(lb2.w, tb.w, th), h: lerp(lb2.h, tb.h, th) };
      box.y+=Math.max(0,geometry.navHeight+12-box.y)*ease(seg(p,.06,.14));
      var v = { x: lerp(hand.v.x, 0, th), y: lerp(hand.v.y, 0, th),
                w: lerp(hand.v.w, 1000, th), h: lerp(hand.v.h, 500, th) };
      drawFlat(box, v, hand.d, (1 - xf) * fade, 1 - seg(p, .05, .17));
      drawMarks(box, v, (1 - seg(p, 0.06, 0.13)) * fade);
    }
    var c1=ease(seg(p,.38,.60)), c2=ease(seg(p,.62,.79));
    var Tx=lerp(lerp(EARTH[0],0,c1),GCEN[0],c2);
    var Ty=lerp(lerp(EARTH[1],0,c1),GCEN[1],c2);
    var csx=cx,csy=cy, hb=ease(seg(p,.85,1));
    if(hb>0 && photo){
      csx=lerp(cx,photo.x+photo.w*fit.x,hb);
      csy=lerp(cy,photo.y-geometry.top-geometry.total+photo.h*fit.y,hb);
    }
    if(cap && photoGrid){
      var shift=0,shiftX=0;
      if(p>.85 && p<1 && photo){
        var stageTop=Math.max(geometry.top-pageY,Math.min(0,geometry.top+geometry.total-pageY));
        shift=csy-(photo.y-pageY-stageTop+photo.h*fit.y);
        shiftX=csx-(photo.x+photo.w*fit.x);
      }
      if(Math.abs(shift-photoShift)>.01){photoShift=shift;photoGrid.style.setProperty("--cosmos-photo-shift",shift.toFixed(3)+"px");}
      if(Math.abs(shiftX-photoShiftX)>.01){photoShiftX=shiftX;photoGrid.style.setProperty("--cosmos-photo-shift-x",shiftX.toFixed(3)+"px");}
      var nextScale=p>.85 && p<1 ? s/galaxyScale : 1;
      if(nextScale!==photoScale){photoScale=nextScale;photoGrid.style.setProperty("--cosmos-photo-scale",photoScale);}
    }
    function SX(wx){return csx+(wx-Tx)*s;}
    function SY(wy){return csy+(wy-Ty)*s;}

    /* A cached dust disc supplies continuous tonal structure; no per-frame
       particle paths, no large confetti dots, and no oversized galaxy crop. */
    var galA=ease(seg(p,.66,.82))*fade;
    if(galA>.001 && art){
      var galaxySize=RG*s/.46;
      ctx.save();ctx.translate(SX(GCEN[0]),SY(GCEN[1]));ctx.rotate(lerp(ROT,fit.angle,hb));
      ctx.scale(1,lerp(SQ,fit.squash,hb));ctx.rotate(gal+seg(p,.65,1)*.9);ctx.globalAlpha=galA;
      ctx.drawImage(art.galaxy,-galaxySize/2,-galaxySize/2,galaxySize,galaxySize);
      ctx.restore();
    }

    /* 太阳系：轨道与行星随拉远同步收进画面（无独立分幕） */
    var sunX = SX(0), sunY = SY(0);
    var orbA = ease(seg(p,.40,.54)) * (1-ease(seg(p,.70,.79))) * fade;
    if(orbA > .01){
      ctx.strokeStyle = "#c5c4b5"; ctx.lineWidth = .65;
      for(var i2 = 0; i2 < ORB.length; i2++){
        var orr = ORB[i2] * RSCALE * s;
        if(orr < 2 || orr > 3.5 * Math.max(W, H)) continue;
        ctx.globalAlpha = orbA * .30;
        ctx.beginPath();
        ctx.ellipse(sunX, sunY, orr, orr * SQ, ROT, 0, 7);
        ctx.stroke();
        ctx.globalAlpha=orbA*.15;ctx.beginPath();
        ctx.ellipse(sunX,sunY,orr,orr*SQ,ROT,0,Math.PI);ctx.stroke();
      }
      ctx.fillStyle = C.star;
      for(var j2 = 0; j2 < ORB.length; j2++){
        if(j2===2) continue;
        var orbitAngle=OANG[j2]+spin*RAD*3.8/(1+j2*.38)+seg(p,.40,.79)*.55/(.65+j2*.3);
        var pw2 = w2(ORB[j2] * RSCALE, orbitAngle);
        var ppx = SX(pw2[0]), ppy = SY(pw2[1]);
        if(ppx < -30 || ppx > W + 30 || ppy < -30 || ppy > H + 30) continue;
        ctx.globalAlpha = orbA * .9;
        var pr=Math.max(.65,Math.min(12,OSZ[j2]*Math.pow(s/solarScale,.65)));
        drawSolarBody(ctx,ppx,ppy,pr,j2,orbA*.96);
      }
    }

    /* Soft, pre-rendered photosphere instead of an expanding bright blob. */
    if(p>.45 && fade>.001 && art && sunX>-100 && sunX<W+100 && sunY>-100 && sunY<H+100){
      var sunR=Math.min(19,Math.max(.7,10*Math.pow(s/solarScale,.65)));
      var sunSize=sunR/.08;
      ctx.globalAlpha=ease(seg(p,.45,.53))*fade;
      ctx.drawImage(art.sun,sunX-sunSize/2,sunY-sunSize/2,sunSize,sunSize);
    }

    /* 地球：屏幕半径 = s（世界半径 1），大时是线框球，小了化作星点 */
    var ex = SX(EARTH[0]), ey = SY(EARTH[1]);
    if(s > 6){
      /* Curvature changes shape, not zoom: constrain the visible equatorial
         envelope so rolling the map cannot temporarily grow or stop shrinking. */
      var envelope=s*(1.2-.2*m);
      var bend=m<.0001 ? Math.PI : Math.sin(Math.min(Math.PI*m,Math.acos(1-m)))/m;
      var surfaceR=envelope/bend;
      drawLand(m, surfaceR, ex, ey, xf * fade, surfaceR*Math.PI*2);
    } else {
      var dA = (1 - seg(p,.69,.78)) * fade;
      if(dA > .01 && ex > -20 && ex < W + 20 && ey > -20 && ey < H + 20){
        drawSolarBody(ctx,ex,ey,Math.max(.7,2.9*Math.pow(s/solarScale,.65)),2,dA);
      }
    }
    ctx.globalAlpha = 1;

    /* Captions stay close to each composition and only change text at a cut. */
    if(cap){
      var lab=null,o=0,labelX=cx,labelY=cy+s+42;
      if(p>.34 && p<.49){lab=LABELS[0];o=ease(seg(p,.34,.38))*(1-ease(seg(p,.46,.49)));labelX=ex;labelY=ey+s+34;}
      else if(p>.54 && p<.71){lab=LABELS[1];o=ease(seg(p,.54,.58))*(1-ease(seg(p,.67,.71)));labelX=sunX;labelY=sunY+RSCALE*s*.63+34;}
      else if(p>.77 && p<.94){lab=LABELS[2];o=ease(seg(p,.77,.81))*(1-ease(seg(p,.90,.94)));labelX=csx;labelY=csy+RG*s*.68+36;}
      var text=lab ? (document.documentElement.lang.indexOf("zh")===0 ? lab.zh : lab.en) : "";
      if(text!==lastLabel){cap.textContent=text;lastLabel=text;}
      if(o!==lastLabelAlpha){cap.style.opacity=o;lastLabelAlpha=o;}
      cap.style.transform="translate3d("+(labelX-cx).toFixed(2)+"px,"+Math.min(H*.83,labelY).toFixed(2)+"px,0)";
    }
  }

  var frameId=0,lastTime=0,targetP=0,initialized=false,layoutFrame=0;
  var geometry={top:0,total:1,height:1,navHeight:84,photo:null},compact=null,compactCanvases=[];
  var arrivalStyles={};
  function arrivalStyle(name,value){
    if(astro && arrivalStyles[name]!==value){astro.style.setProperty(name,value);arrivalStyles[name]=value;}
  }

  function renderCompact(){
    prepareArt();
    var saved={ctx:ctx,W:W,H:H,cap:cap,d:nightD};cap=null;
    compactCanvases.forEach(function(canvas,index){
      W=canvas.clientWidth;H=canvas.clientHeight;
      var d=Math.min(devicePixelRatio||1,2);canvas.width=W*d;canvas.height=H*d;
      ctx=canvas.getContext("2d");ctx.setTransform(d,0,0,d,0,0);nightD=1;C=null;
      draw([.41,.61,.85][index]);
      canvas.nextElementSibling.textContent=document.documentElement.lang.indexOf("zh")===0?LABELS[index].zh:LABELS[index].en;
    });
    ctx=saved.ctx;W=saved.W;H=saved.H;cap=saved.cap;nightD=saved.d;C=null;
  }
  function setMotionMode(){
    reduced=motion.matches;wrap.classList.toggle("cosmos-reduced",reduced);
    if(reduced){
      wrap.removeAttribute("aria-hidden");
      if(!compact){
        compact=document.createElement("div");compact.className="cosmos-stills";
        LABELS.forEach(function(){
          var figure=document.createElement("figure"),canvas=document.createElement("canvas"),caption=document.createElement("figcaption");
          canvas.setAttribute("aria-hidden","true");figure.appendChild(canvas);figure.appendChild(caption);
          compact.appendChild(figure);compactCanvases.push(canvas);
        });wrap.appendChild(compact);
      }
      compact.hidden=false;wrap.style.marginTop="";
      if(took && window.__MAPHOOK) window.__MAPHOOK.hide(false);
      took=false;hand=null;
    }else{
      wrap.setAttribute("aria-hidden","true");if(compact)compact.hidden=true;
    }
    initialized=false;queueLayout();
  }
  function layout(){
    layoutFrame=0;pageY=readPageScroll();
    W=stage.clientWidth;H=stage.clientHeight || innerHeight;
    geometry.navHeight=nav ? nav.clientHeight : 0;
    if(window.CosmosArt && CosmosArt.load)prepareArt();
    if(visible)preparePhotography();
    if(!reduced){
      var map=document.getElementById("mapWrap");
      if(map){
        var wr=wrap.getBoundingClientRect(),mr=map.getBoundingClientRect();
        var margin=parseFloat(wrap.style.marginTop)||0;
        var desired=mr.top+mr.height/2-H/2;
        var next=margin+desired-wr.top;
        if(Math.abs(next-margin)>.25)wrap.style.marginTop=next+"px";
      }
      var d=Math.min(devicePixelRatio||1,W<760?1.75:2);
      var cw=Math.round(W*d),ch=Math.round(H*d);
      if(cv.width!==cw || cv.height!==ch){cv.width=cw;cv.height=ch;ctx.setTransform(d,0,0,d,0,0);makeSky();}
    }
    var r=wrap.getBoundingClientRect();
    geometry.top=r.top+pageY;geometry.height=r.height;geometry.total=Math.max(1,r.height-H);
    /* A track starts D before the copy's original position and ends at the
       same place in document flow. Sticky releases exactly at the photo's
       arrival, without counter-scrolling the text from JavaScript. */
    document.querySelectorAll(".astro-copy-track").forEach(function(track){
      var previousLead=parseFloat(track.style.getPropertyValue("--cosmos-copy-lead"))||0;
      var naturalTop=track.getBoundingClientRect().top+pageY+previousLead;
      var lead=reduced?0:geometry.total*.20;
      var top=naturalTop-(geometry.top+geometry.total);
      track.style.setProperty("--cosmos-copy-lead",lead.toFixed(3)+"px");
      track.style.setProperty("--cosmos-copy-top",reduced?"auto":top.toFixed(3)+"px");
    });
    var img=document.querySelector("#astroGrid .swiper-slide-active img");
    if(img){
      var fit=img.parentElement.cosmosFit || {x:.5,y:.5,r:.36,angle:ROT,squash:SQ};
      img.style.transformOrigin=(fit.x*100)+"% "+(fit.y*100)+"%";
      var ir=img.getBoundingClientRect();
      var iw=ir.width/photoScale,ih=ir.height/photoScale;
      /* Cache the untransformed photograph, including when a locale, slide or
         viewport changes partway through the longer, scale-matched dissolve. */
      geometry.photo={x:ir.left-photoShiftX+iw*(photoScale-1)*fit.x,
        y:ir.top+pageY-photoShift+ih*(photoScale-1)*fit.y,w:iw,h:ih,fit:fit};
    }
    if(took)capture();
    if(reduced)renderCompact();
    targetP=progress();lastP=targetP;initialized=true;wake();
  }
  function queueLayout(){if(!layoutFrame)layoutFrame=requestAnimationFrame(layout);}
  function progress(){
    return reduced ? seg(innerHeight-(geometry.top-pageY),0,innerHeight+geometry.height*.3) : seg(pageY-geometry.top,0,geometry.total);
  }
  function wake(){if(!frameId && !document.hidden)frameId=requestAnimationFrame(update);}
  function update(now){
    frameId=0;
    if(document.hidden || !initialized)return;
    pageY=readPageScroll();
    var dt=lastTime?Math.min(now-lastTime,48):16.67;lastTime=now;
    targetP=progress();
    var locked=document.body.style.position==="fixed";
    var onstage=pageY+innerHeight>=geometry.top && pageY<=geometry.top+geometry.height;
    /* Scale is a direct function of native scroll position in both directions.
       No extra inertia or staged holds between astronomical scales. */
    lastP=targetP;
    if(!reduced){
      if(lastP>.05 && !took && window.__MAPHOOK){capture();window.__MAPHOOK.hide(true);took=true;}
      else if(lastP<=.05 && took){window.__MAPHOOK.hide(false);took=false;hand=null;spin=0;gal=0;}
    }
    nightD=reduced?lastP:ease(seg(lastP,.10,.50));
    var alpha=reduced?1:ease(seg(lastP,.88,1));
    var textAlpha=reduced?1:ease(seg(lastP,.82,.90));
    var introAlpha=reduced?1:ease(seg(lastP,.86,.95));
    var detailsAlpha=reduced?1:ease(seg(lastP,.95,1));
    if(photoGrid && (photoShift || photoShiftX) && (reduced || lastP<=.85 || lastP>=1)){
      photoShift=0;photoShiftX=0;
      photoGrid.style.setProperty("--cosmos-photo-shift","0px");photoGrid.style.setProperty("--cosmos-photo-shift-x","0px");
    }
    if(photoGrid){
      photoGrid.inert=!reduced && lastP<.97;
      if(photoScale!==1 && (reduced || lastP<=.85 || lastP>=1)){
        photoScale=1;photoGrid.style.setProperty("--cosmos-photo-scale","1");
      }
    }
    if(cue){
      cue.style.opacity=reduced?1:ease(seg(lastP,.075,.12))*(1-ease(seg(lastP,.23,.30)));
      cue.style.color=nightNow()<.53 ? "#303630" : "#dfded5";
    }
    arrivalStyle("--cosmos-text-arrival",textAlpha);
    arrivalStyle("--cosmos-intro-arrival",introAlpha);
    arrivalStyle("--cosmos-arrival",alpha);
    arrivalStyle("--cosmos-details-arrival",detailsAlpha);
    arrivalStyle("--cosmos-sky-arrival",reduced?1:ease(seg(lastP,.86,.99)));
    applyNightBg();
    wrap.dataset.progress=lastP.toFixed(4);
    if(!reduced && onstage && !locked){
      prepareArt();
      if(lastP>.36 && lastP<1){spin+=dt*.0016;gal+=dt*.000015;}
      draw(lastP);
    }
    if(!reduced && onstage && !locked && lastP>.36 && lastP<1)wake();
    else lastTime=0;
  }
  addEventListener("scroll",wake,{passive:true});
  addEventListener("resize",function(){
    if(reduced || stage.clientWidth!==W || stage.clientHeight!==H)queueLayout();
  });
  addEventListener("mapready",queueLayout);addEventListener("mapresize",queueLayout);
  addEventListener("load",queueLayout);
  if(astro)astro.addEventListener("viewerchange",function(){if(visible)preparePhotography();queueLayout();});
  addEventListener("themechange",function(){lastBgD=-1;C=null;offKey="";if(reduced)renderCompact();wake();});
  motion.addEventListener("change",setMotionMode);
  document.addEventListener("visibilitychange",function(){
    if(document.hidden){if(frameId)cancelAnimationFrame(frameId);frameId=0;lastTime=0;}
    else wake();
  });
  function cueCopy(){if(cue)cue.querySelector("small").textContent=document.documentElement.lang.indexOf("zh")===0?"Now, let’s look up.":"FROM THE EARTH TO THE STARS";}
  new MutationObserver(function(){lastLabel="";cueCopy();if(reduced)renderCompact();queueLayout();}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  new IntersectionObserver(function(entries){
    visible=entries[0].isIntersecting;if(visible){prepareArt();preparePhotography();wake();}
  },{rootMargin:"100% 0px"}).observe(wrap);
  if(window.ResizeObserver){
    var ro=new ResizeObserver(queueLayout);
    if(astro)ro.observe(astro);
    var travel=document.getElementById("travel");if(travel)ro.observe(travel);
  }
  if(document.fonts && document.fonts.ready)document.fonts.ready.then(queueLayout);
  cueCopy();setMotionMode();
})();
