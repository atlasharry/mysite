/* Development-only generator, exported by tools/build_cosmos_art.cjs.
   Quiet, deterministic celestial textures. Built once; the camera only scales
   and projects these ordinary Canvas2D bitmaps, including on mobile Safari. */
(function(){
  "use strict";
  var cached = {};

  function canvas(size){
    var el = document.createElement("canvas");
    el.width = el.height = size;
    return el;
  }
  function random(seed){
    return function(){
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }
  function smooth(a, b, value){
    var t = Math.max(0, Math.min(1, (value - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function galaxy(size){
    var result = canvas(size), ctx = result.getContext("2d");
    var resolution = 640, fog = canvas(resolution), fc = fog.getContext("2d");
    var pixels = fc.createImageData(resolution, resolution), data = pixels.data;
    var rng = random(180417), noise = new Float32Array(128 * 128);
    for(var ni = 0; ni < noise.length; ni++) noise[ni] = rng();
    function cloud(x, y){
      x = Math.max(0, Math.min(126.99, x));
      y = Math.max(0, Math.min(126.99, y));
      var ix = x | 0, iy = y | 0, tx = x - ix, ty = y - iy;
      tx *= tx * (3 - 2 * tx); ty *= ty * (3 - 2 * ty);
      var a = noise[iy * 128 + ix], b = noise[iy * 128 + ix + 1];
      var c = noise[(iy + 1) * 128 + ix], d = noise[(iy + 1) * 128 + ix + 1];
      return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
    }
    /* A luminous stellar disc connects every arm. Its structure comes mainly
       from interleaved absorption lanes and mottled star clouds, rather than
       bright isolated spiral strokes surrounded by transparent gaps. */
    for(var y = 0; y < resolution; y++){
      for(var x = 0; x < resolution; x++){
        var dx = (x - 319.5) / 294.4, dy = (y - 319.5) / 294.4;
        var r = Math.sqrt(dx * dx + dy * dy);
        if(r >= 1) continue;
        var broad = cloud(x / 34 + 18, y / 34 + 23);
        var grain = cloud(x / 10 + 8, y / 10 + 5);
        var fine = cloud(x / 5.3 + 3, y / 5.3 + 3);
        var phase = Math.atan2(dy, dx) - 3.8 * Math.log(r + .21) + (broad - .5) * .38 + (grain - .5) * .12;
        var wave = .5 + .5 * Math.cos(phase * 2);
        var arms = Math.pow(wave, 2.4);
        var dust = Math.pow(.5 + .5 * Math.cos(phase * 2 - .70), 10);
        var filaments = Math.pow(.5 + .5 * Math.cos(phase * 4 - .3 + (fine - .5) * .4), 16);
        var edge = 1 - smooth(.58, 1, r);
        var core = Math.exp(-r * r * 39);
        var light = core * .67 + Math.exp(-r * 2.65) * .23;
        light += arms * .13 * Math.exp(-r * 1.1) * smooth(.04, .20, r);
        light *= 1 - (dust * .38 + filaments * .13) * smooth(.10, .27, r);
        var structure = (.65 + broad * .26 + grain * .17 + fine * .17);
        light *= (1 + (structure - 1) * smooth(.025, .22, r)) * edge;
        var warm = Math.exp(-r * 5), at = (y * resolution + x) * 4;
        data[at] = 185 + warm * 48;
        data[at + 1] = 192 + warm * 37;
        data[at + 2] = 201 + warm * 18;
        data[at + 3] = Math.min(255, light * 255);
      }
    }
    fc.putImageData(pixels, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if("imageSmoothingQuality" in ctx) ctx.imageSmoothingQuality = "high";
    ctx.drawImage(fog, 0, 0, size, size);

    /* Subpixel grains remain fine at the final display size. Most light comes
       from the continuous field above; isolated bright stars are deliberately rare. */
    rng = random(80423);
    var radius = size * .46, count = size > 1024 ? 26000 : 17000;
    for(var i = 0; i < count; i++){
      var r2 = Math.pow(rng(), 1.12) * .96;
      var arm = i % 2 ? Math.PI : 0;
      var angle = arm + 3.8 * Math.log(r2 + .21) + (rng() - .5) * (.65 + r2 * .7);
      if(i % 3 === 0 || r2 < .14) angle = rng() * Math.PI * 2;
      var sx = size / 2 + Math.cos(angle) * r2 * radius;
      var sy = size / 2 + Math.sin(angle) * r2 * radius;
      var diameter = (.42 + Math.pow(rng(), 3) * 1.06) * size / 1536;
      ctx.globalAlpha = (.14 + rng() * .36) * (1 - smooth(.68, .98, r2));
      ctx.fillStyle = r2 < .22 ? "#e2dccc" : i % 4 ? "#ced2d4" : "#b4c3d0";
      ctx.fillRect(sx, sy, diameter, diameter);
    }
    /* Rare individual stars sit within the continuous stellar population. */
    for(var j = 0; j < 36; j++){
      var rr = (.13 + rng() * .73) * radius, aa = rng() * Math.PI * 2;
      var px = size / 2 + Math.cos(aa) * rr, py = size / 2 + Math.sin(aa) * rr;
      var sr = (.5 + rng() * .6) * size / 1536;
      ctx.globalAlpha = .35 + rng() * .32;
      ctx.fillStyle = "#eeece4";
      ctx.beginPath(); ctx.arc(px, py, sr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    return result;
  }

  function sun(){
    var result = canvas(256), ctx = result.getContext("2d"), centre = 128;
    var light = ctx.createRadialGradient(centre, centre, 0, centre, centre, 128);
    light.addColorStop(0, "rgba(255,251,231,1)");
    light.addColorStop(.14, "rgba(255,246,214,1)");
    light.addColorStop(.16, "rgba(249,233,194,.98)");
    light.addColorStop(.19, "rgba(242,220,175,.40)");
    light.addColorStop(.26, "rgba(228,211,178,.14)");
    light.addColorStop(.44, "rgba(217,209,188,.038)");
    light.addColorStop(.72, "rgba(210,207,195,.007)");
    light.addColorStop(1, "rgba(210,207,195,0)");
    ctx.fillStyle = light; ctx.fillRect(0, 0, 256, 256);
    return result;
  }

  function halo(){
    var result = canvas(512), ctx = result.getContext("2d");
    var rim = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
    rim.addColorStop(0, "rgba(164,183,198,0)");
    rim.addColorStop(.79, "rgba(164,183,198,0)");
    rim.addColorStop(.835, "rgba(164,183,198,.022)");
    rim.addColorStop(.852, "rgba(191,204,212,.09)");
    rim.addColorStop(.860, "rgba(230,231,219,.21)");
    rim.addColorStop(.871, "rgba(177,197,211,.075)");
    rim.addColorStop(.90, "rgba(159,179,198,.014)");
    rim.addColorStop(.97, "rgba(159,179,198,0)");
    rim.addColorStop(1, "rgba(159,179,198,0)");
    ctx.fillStyle = rim; ctx.fillRect(0, 0, 512, 512);
    return result;
  }

  window.CosmosArt = {
    create: function(options){
      var key = options && options.compact ? "compact" : "full";
      if(!cached[key]) cached[key] = { galaxy: galaxy(key === "compact" ? 1024 : 1536), sun: sun(), halo: halo() };
      return cached[key];
    }
  };
})();
