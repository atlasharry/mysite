/* Local scene, one colour pipeline. All lens coordinates and the far
   landscape use the same camera and viewport. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const fullScreen = `#version 300 es
    precision highp float;
    out vec2 uv;
    void main(){
      uv=vec2(float((gl_VertexID << 1) & 2),float(gl_VertexID & 2));
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }
  `;

  function build(gl, vertex, fragment) {
    const program = gl.createProgram();
    for (const [kind, src] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment]
    ]) {
      const s = gl.createShader(kind);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        const message = gl.getShaderInfoLog(s);
        gl.deleteShader(s);
        gl.deleteProgram(program);
        throw Error('Lake scene: ' + message);
      }
      gl.attachShader(program, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const message = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      throw Error('Lake program: ' + message);
    }
    const u = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(program, i).name;
      u[name] = gl.getUniformLocation(program, name);
    }
    return {
      program,
      u,
      clear() {
        gl.deleteProgram(program);
      }
    };
  }

  async function photograph(file, resolve) {
    const img = new Image();
    img.decoding = 'async';
    img.fetchPriority = 'high';
    img.src = resolve(file);
    await img.decode();
    return img;
  }
  function texture(gl, unit, src, profile = false) {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (profile) {
      const heights = Uint8Array.from(atob(src.height), (c) => c.charCodeAt(0));
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, src.w, 1, 0, gl.RED, gl.UNSIGNED_BYTE, heights);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    } else if (src.bytes) {
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        src.mono ? gl.R8 : gl.RGBA8,
        src.width,
        src.height,
        0,
        src.mono ? gl.RED : gl.RGBA,
        gl.UNSIGNED_BYTE,
        src.bytes
      );
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.generateMipmap(gl.TEXTURE_2D);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, profile ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    return tex;
  }
  async function create(canvas, resolve, options = {}) {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      // The actual scene is multisampled by the lens. The final
      // context receives one full-screen resolve.
      antialias: !T.lens,
      depth: true,
      stencil: false,
      premultipliedAlpha: true
    });
    if (!gl) return null;
    const limit = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
    // Archives can also run on hardware with a 2048-pixel limit.
    // Resolve an oversized source once on such devices.
    function fit(img) {
      if (!img.width || !img.height || img.bytes || Math.max(img.width, img.height) <= limit) return img;
      const scale = limit / Math.max(img.width, img.height);
      const copy = document.createElement('canvas');
      copy.width = Math.max(1, Math.round(img.width * scale));
      copy.height = Math.max(1, Math.round(img.height * scale));
      const c = copy.getContext('2d');
      c.imageSmoothingQuality = 'high';
      c.drawImage(img, 0, 0, copy.width, copy.height);
      return copy;
    }
    const compact = options.web && (limit < 4096 || options.compact);
    const sky = compact ? 'art/proof/' : 'art/light/';
    // Confirm a working context before transferring the telescope bake.
    const sources = await Promise.all([
      photograph('assets/astro/astro-02.webp', resolve),
      photograph(T.ridge.source, resolve),
      photograph(sky + 'm24.webp', resolve),
      photograph(sky + 'sky-dome.webp', resolve),
      photograph(T.spur.source, resolve),
      options.lightMap?.(compact)
    ]);
    const plates = new Map();
    function plate(name, img, profile) {
      const number = plates.size,
        map = texture(gl, number, profile ? img : fit(img), profile);
      plates.set(name, { number, map });
    }
    plate('stars', sources[0]);
    plate('rangePlate', sources[1]);
    plate('edgeOfSnow', T.ridge, true);
    plate('cluster', sources[2]);
    plate('nightDome', sources[3]);
    plate('spurPlate', sources[4]);
    plate('edgeOfSpur', T.spur, true);

    let width = 0,
      height = 0;
    function setSize(w, h, pixelRatio = 1) {
      // Four samples of colour and depth are retained per pixel.
      // Avoid large invisible buffers on ultra-wide and Retina screens.
      pixelRatio = Math.min(pixelRatio, limit / Math.max(w, h), Math.sqrt(3380000 / (w * h)));
      width = Math.max(1, Math.round(w * pixelRatio));
      height = Math.max(1, Math.round(h * pixelRatio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    }
    function use(shader, cam) {
      const { program, u } = shader;
      gl.useProgram(program);
      if (u.station) gl.uniform3fv(u.station, cam.origin);
      if (u.forward) gl.uniform3fv(u.forward, cam.forward);
      if (u.east) gl.uniform3fv(u.east, cam.right);
      if (u.zenith) gl.uniform3fv(u.zenith, cam.up);
      if (u.viewProjection) gl.uniformMatrix4fv(u.viewProjection, false, cam.VP);
      if (u.field) gl.uniform4fv(u.field, cam.ray);
      if (u.viewport) gl.uniform2f(u.viewport, width, height);
      if (u.progress) gl.uniform1f(u.progress, cam.t);
      if (u.dusk) gl.uniform1f(u.dusk, cam.dusk || 0);
      if (u.portrait) gl.uniform1f(u.portrait, cam.upright);
      if (u.eyePoint) gl.uniform3fv(u.eyePoint, cam.pupil);
      if (u.eyeDistance) gl.uniform1f(u.eyeDistance, cam.dist);
      for (const [name, { number, map }] of plates) {
        if (!u[name]) continue;
        gl.activeTexture(gl.TEXTURE0 + number);
        gl.bindTexture(gl.TEXTURE_2D, map);
        gl.uniform1i(u[name], number);
      }
    }
    const compile = (vertex, fragment) => build(gl, vertex, fragment);
    // A filtered reflection of the very sky seen through this camera.
    // Keep the mip levels so a rough casting, a polished bezel and an
    // out-of-focus reflection can integrate different solid angles.
    function hemisphere() {
      const size = compact ? 1024 : 2048,
        number = plates.size;
      const map = gl.createTexture();
      const target = gl.createFramebuffer();
      const light = compile(fullScreen, T.panorama);
      gl.activeTexture(gl.TEXTURE0 + number);
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size / 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw Error('Missing environment texture');
      gl.viewport(0, 0, size, size / 2);
      gl.disable(gl.DEPTH_TEST);
      use(light, T.camera(0, 2));
      if (light.u.viewport) gl.uniform2f(light.u.viewport, size, size / 2);
      if (light.u.field) gl.uniform4f(light.u.field, 0.5, 0.5, 2 * Math.PI, Math.PI);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.activeTexture(gl.TEXTURE0 + number);
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.deleteFramebuffer(target);
      light.clear();
      plates.set('panorama', { number, map });
    }
    hemisphere();
    // Two physical slots, current and incoming. Only swap in decoded
    // prints. The active textures are distinct from the simulation.
    const prints = [null, null];
    function place(slot, img) {
      if (prints[slot]?.src === img) return;
      const map = texture(gl, 13 + slot, fit(img));
      if (prints[slot]) gl.deleteTexture(prints[slot].map);
      prints[slot] = { map, src: img };
    }
    function loadPrints(u, cam) {
      if (!u.archive) return;
      const pair = cam.pair;
      gl.uniform3f(u.archive, pair?.album || 0, pair?.mix || 0, pair?.blur || 0);
      for (let j = 0; j < 2; j++) {
        const key = j ? 'imageB' : 'imageA';
        const sample = j ? pair?.to : pair?.from;
        const slot = sample?.slot ?? 0;
        const id = prints[slot];
        if (id) {
          gl.activeTexture(gl.TEXTURE0 + 13 + slot);
          gl.bindTexture(gl.TEXTURE_2D, id.map);
        }
        gl.uniform1i(u[key], id ? 13 + slot : plates.get('cluster').number);
        gl.uniform4fv(u[key + 'Rect'], sample?.rect || [0, 0, 1, 1]);
      }
    }
    const horizon = compile(fullScreen, T.landProgram);
    const layers = [];
    const context = { gl, plate, compile, use, resolve, fullScreen, loadPrints };
    if (T.fabricate) layers.push(await T.fabricate(context));
    const lens = T.lens?.(context);
    function expose(cam) {
      lens?.begin(width, height);
      gl.viewport(0, 0, width, height);
      gl.clearColor(0.012, 0.026, 0.04, 1);
      gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(null);
      use(horizon, cam);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST);
      for (const layer of layers) layer.draw(cam);
      gl.bindVertexArray(null);
      lens?.end(cam);
    }
    function draw(t, landing, look, pair, dusk = 0) {
      const cam = T.camera(t, width / height, landing, look, dusk);
      cam.dusk = dusk;
      cam.pair = pair;
      expose(cam);
      return cam;
    }
    function close() {
      for (const layer of layers) layer.close();
      for (const slide of prints) if (slide) gl.deleteTexture(slide.map);
      for (const { map } of plates.values()) gl.deleteTexture(map);
      lens?.close();
      horizon.clear();
      canvas.width = canvas.height = 1;
    }
    return { setSize, draw, expose, place, close };
  }
  T.create = create;
})();
