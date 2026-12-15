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
