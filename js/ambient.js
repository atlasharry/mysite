/* ===== 首屏下滑引导：在顶部时显示，滚动即隐；闲置 7 秒轻微提亮 ===== */
(function(){
  var timer = null;
  function hero(){ return document.querySelector(".hero"); }
  function arm(){
    clearTimeout(timer);
    timer = setTimeout(function(){ var h = hero(); if(h) h.classList.add("cue-urge"); }, 7000);
  }
  function update(){
    var h = hero(); if(!h) return;
    var top = scrollY < 60;
    h.classList.toggle("cue-on", top);
    h.classList.remove("cue-urge");
    if(top) arm(); else clearTimeout(timer);
  }
  addEventListener("scroll", update, { passive: true });
  document.addEventListener("DOMContentLoaded", function(){
    setTimeout(update, 1400);   /* 稍晚于首访开关引导亮起，避免同时抢注意力 */
  });
})();

/* ===== 首访引导：高亮右上角语言/主题开关，一次性 ===== */
(function(){
  var KEY = "site-onboarded-restored";
  try { if(localStorage.getItem(KEY)) return; } catch(e){}
  document.addEventListener("DOMContentLoaded", function(){
    var ob = document.getElementById("onboard");
    if(!ob) return;
    var done = false;
    /* 按两个开关按钮的实际位置摆放光圈/光洞/提示语 */
    function place(){
      var t = document.getElementById("themeToggle"), l = document.getElementById("langToggle");
      var ring = ob.querySelector(".onboard-ring"), tip = ob.querySelector(".onboard-tip");
      if(!t || !l || !ring || !tip) return;
      var r1 = t.getBoundingClientRect(), r2 = l.getBoundingClientRect();
      var left = Math.min(r1.left, r2.left) - 14, right = Math.max(r1.right, r2.right) + 14;
      var top = Math.min(r1.top, r2.top) - 10, bottom = Math.max(r1.bottom, r2.bottom) + 10;
      ring.style.left = left + "px"; ring.style.top = top + "px";
      ring.style.width = (right - left) + "px"; ring.style.height = (bottom - top) + "px";
      ob.style.setProperty("--obx", ((left + right) / 2) + "px");
      ob.style.setProperty("--oby", ((top + bottom) / 2) + "px");
      tip.style.top = (bottom + 16) + "px";
      tip.style.right = Math.max(10, innerWidth - right) + "px";
    }
    addEventListener("resize", place);
    function dismiss(){
      if(done) return;
      done = true;
      try { localStorage.setItem(KEY, "1"); } catch(e){}
      ob.classList.remove("show");
      setTimeout(function(){ ob.hidden = true; }, 750);
    }
    /* 首屏光效谢幕后再出场（同台会打架）；光效缺席/异常时兜底延时出现 */
    var revealed = false;
    function reveal(){
      if(revealed || done) return;
      revealed = true;
      setTimeout(function(){
        if(done) return;
        ob.hidden = false;
        place();
        requestAnimationFrame(function(){ ob.classList.add("show"); });
        setTimeout(dismiss, 9000);
      }, 500);
    }
    addEventListener("wispdone", reveal, { once: true });
    setTimeout(reveal, 9000);
    document.addEventListener("pointerdown", dismiss, { once: true });
    addEventListener("scroll", dismiss, { passive: true, once: true });
    ["langToggle", "themeToggle"].forEach(function(id){
      var btn = document.getElementById(id);
      if(btn) btn.addEventListener("click", dismiss);
    });
  });
})();

/* ===== 颗粒桥：胶片颗粒 -> 数据星点（唯一特殊转场） ===== */
(function(){
  var cv = document.getElementById("grainCanvas");
  if(!cv) return;
  var ctx = cv.getContext("2d");
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, parts = [], running = false;
  var N = 140, COLS = 14;

  function resize(){
    var d = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    parts = [];
    var rows = Math.ceil(N / COLS);
    for(var i = 0; i < N; i++){
      var col = i % COLS, row = (i / COLS) | 0;
      parts.push({ gx: (col + 1)/(COLS + 1)*W, gy: (row + 1.5)/(rows + 2)*H,
        rx: Math.random()*W, ry: Math.random()*H, j: Math.random()*9 });
    }
    draw();
  }
  function ease(p){ return p < .5 ? 2*p*p : 1 - Math.pow(-2*p + 2, 2)/2; }
  function progress(){
    var r = cv.getBoundingClientRect();
    return Math.max(0, Math.min(1, (innerHeight - r.top)/(innerHeight + r.height)));
  }
  function draw(){
    var light = document.documentElement.dataset.theme === "light";
    var base = light ? "rgba(20,20,19,0.75)" : "#faf9f5";
    var warm = light ? "#9c7c47" : "#ebdbbc";
    var e = ease(reduced ? 1 : progress());
    ctx.clearRect(0, 0, W, H);
    for(var i = 0; i < parts.length; i++){
      var q = parts[i];
      var jx = (1 - e) * Math.sin(q.j*37 + performance.now()*0.004) * 6;
      q._x = q.rx + (q.gx - q.rx)*e + jx;
      q._y = q.ry + (q.gy - q.ry)*e;
      ctx.globalAlpha = .3 + .55*e;
      ctx.fillStyle = e > .7 ? warm : base;
      var s = e > .7 ? 1.7 : 1.1;
      ctx.fillRect(q._x, q._y, s, s);
    }
    if(e > .6){
      ctx.globalAlpha = (e - .6)/.4*.25; ctx.strokeStyle = warm; ctx.beginPath();
      for(var k = 0; k < parts.length - 1; k++){
        if(k % COLS < COLS - 1){ ctx.moveTo(parts[k]._x, parts[k]._y); ctx.lineTo(parts[k+1]._x, parts[k+1]._y); }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  var frameId = 0, lastFrame = 0;
  function loop(now){
    frameId = 0;
    if(!running || document.hidden) return;
    if(now - lastFrame >= 33){ draw(); lastFrame = now; }
    frameId = requestAnimationFrame(loop);
  }
  function sync(){
    if(running && !document.hidden && !frameId) frameId = requestAnimationFrame(loop);
    else if((!running || document.hidden) && frameId){ cancelAnimationFrame(frameId); frameId = 0; }
  }
  document.addEventListener("visibilitychange", sync);
  resize();
  addEventListener("resize", resize);
  addEventListener("themechange", draw);
  if(!reduced){
    new IntersectionObserver(function(en){
      var vis = en[0].isIntersecting;
      running = vis; sync();
    }, { threshold: 0 }).observe(cv);
  }
})();

/* ===== 画展 → 地图：飞机从右下飞向左上，留尾迹云 ===== */
(function(){
  var bridge = document.getElementById("travelBridge");
  if(!bridge) return;
  var flight = document.getElementById("flight");
  if(!flight || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var flightOn = false;
  function onScroll(){
    var r = bridge.getBoundingClientRect(), vh = innerHeight;
    var p = (vh - r.top) / (vh + r.height);
    if(p < 0 || p > 1){
      if(flightOn){ flight.style.opacity = 0; flightOn = false; }
      return;
    }
    flightOn = true;
    var sx = innerWidth + 120, sy = r.height * 0.96;   /* 右下入场 */
    var ex = -160,             ey = r.height * 0.02;   /* 左上离场 */
    var x = sx + (ex - sx) * p;
    var y = sy + (ey - sy) * p;
    var ang = Math.atan2(ey - sy, ex - sx) * 180 / Math.PI;  /* 机头沿航向 */
    flight.style.opacity = Math.min(1, Math.sin(p * Math.PI) * 1.5) * .95;
    flight.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + ang.toFixed(1) + "deg)";
  }
  var flightTick = false;
  addEventListener("scroll", function(){
    if(flightTick) return;
    flightTick = true;
    requestAnimationFrame(function(){ flightTick = false; onScroll(); });
  }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();
})();

/* Fine stars between the original chapters. */
document.addEventListener("DOMContentLoaded", function(){
  document.querySelectorAll(".fade-band").forEach(function(band){
    var stars = document.createElement("canvas"); band.appendChild(stars);
    createStarfield(stars, { density: 10000 });
  });
});
