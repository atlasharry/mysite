'use strict';
// Shared capability evidence for the film, globe and observatory. Call
// remember(gl) once an existing context is created; probe() then reuses it
// without creating another context. A cold direct entry gets one temporary
// worker, terminated as soon as it reports or an existing context wins.
window.StudioGraphics = (() => {
  let software = null,
    pending,
    finishProbe;
  const isSoftware = (name) => /SwiftShader|llvmpipe|softpipe|Software Rasterizer/i.test(name);
  function hint(value) {
    if (typeof value !== 'boolean') return;
    software = value;
    finishProbe?.(value);
  }
  function remember(gl) {
    if (!gl || gl.isContextLost()) return false;
    try {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const name = gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '';
      if (name) hint(isSoftware(name));
    } catch {
      /* The context can be lost between the two queries. */
    }
    return software === true;
  }
  function probe() {
    if (software !== null) return Promise.resolve(software);
    if (pending) return pending;
    if (!window.Worker || !window.OffscreenCanvas) return Promise.resolve(false);
    // Starting a CPU WebGL driver can itself block for seconds. Check
    // away from the page thread; unsupported worker WebGL or a restrictive
    // archive simply leaves the ordinary context check in place.
    pending = new Promise((resolve) => {
      let worker,
        url,
        timeout,
        done = false;
      const finish = (value = null) => {
        if (done) return;
        done = true;
        if (typeof value === 'boolean') software = value;
        clearTimeout(timeout);
        worker?.terminate();
        if (url) URL.revokeObjectURL(url);
        finishProbe = null;
        resolve(software === true);
      };
      finishProbe = finish;
      try {
        url = URL.createObjectURL(
          new Blob(
            [
              `onmessage = () => {
          try {
            const gl = new OffscreenCanvas(1, 1).getContext('webgl2', {
              alpha: false, antialias: false, failIfMajorPerformanceCaveat: true
            });
            const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
            const name = gl ? gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) : '';
            if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext();
            postMessage(name ? /SwiftShader|llvmpipe|softpipe|Software Rasterizer/i.test(name) : null);
          } catch { postMessage(null); }
        };`
            ],
            { type: 'text/javascript' }
          )
        );
        worker = new Worker(url);
        worker.onmessage = (event) => finish(event.data);
        worker.onerror = (event) => {
          event.preventDefault();
          finish();
        };
        timeout = setTimeout(finish, 8000);
        worker.postMessage(null);
      } catch {
        finish();
      }
    });
    return pending;
  }
  async function linked(gl, vertex, fragment) {
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    const program = gl.createProgram();
    for (const [type, code] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment]
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (parallel) {
      while (!gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
        if (gl.isContextLost()) throw Error('Lost chart context');
        await new Promise((done) => setTimeout(done, 12));
      }
    } else await new Promise((done) => setTimeout(done, 0));
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const message = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      throw Error(message);
    }
    return program;
  }
  return {
    linked,
    remember,
    probe,
    hint,
    get software() {
      return software;
    }
  };
})();
