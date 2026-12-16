/* Lift the folded map from the museum bench, unfold it about two real
   creases and hand its projection to the operating globe. Dimensions of
   the closed programme and camera match tools/room.py. */
(() => {
  'use strict';
  const { PI, min, max, sin } = Math;
  const { clamp, smooth, mix } = Tekapo.math;
  const height = 0.229 / 0.166,
    chart = 0.812;
  const vertex = `#version 300 es
    precision highp float;
    const int cols=288,rows=20;
    const float height=${height};
    uniform vec2 fold,stage,scale,axis;
    uniform vec3 angle;
    uniform float curvature,flex;
    out vec2 st;
    out vec3 position;
    out vec2 arc;
    out float wing;
    void main(){
      int cell=gl_VertexID/6, v=gl_VertexID-cell*6;
      int col=cell%cols, row=cell/cols;
      int ix=col+((v==0||v==3||v==5)?0:1);
      int iy=row+((v==0||v==1||v==3)?0:1);
      st=vec2(float(ix)/float(cols),float(iy)/float(rows));
      float x=(st.x-.5)*3.;
      float y=(st.y-.5)*height;
      float side=sign(x),d=max(.0,abs(x)-.5);
      float a=x<0.?fold.x:fold.y;
      float rad=mix(.019,.005,smoothstep(.25,3.12,a));
      float turn=min(a,d/rad);
      float free=max(.0,d-rad*turn);
      float u=min(abs(x),.5)+rad*sin(turn)+free*cos(turn);
      float z=-side*(rad*(1.-cos(turn))+free*sin(turn));
      wing=side*d;
      arc=vec2(d,turn);
      // The small radius along each spine keeps the length of the
      // paper constant as its straight part runs around the bend.
      vec3 p=vec3(side*u,y,z);
      p.z+=flex*(.038*(p.x*p.x-.17)+.028*(y*y-.29)+.017*sin(4.41*p.x+2.4*y)*y);
      p.z+=side*free*free*.037*sin(a)*sin(4.2*y+.3);
      vec3 s=sin(angle),c=cos(angle);
      p.xy=mat2(c.z,s.z,-s.z,c.z)*p.xy;
      p.yz=mat2(c.x,s.x,-s.x,c.x)*p.yz;
      p.xz=mat2(c.y,-s.y,s.y,c.y)*p.xz;
      float w=1.-p.z*curvature;
      gl_Position=vec4(stage+scale*p.xy+axis*(w-1.),-.19*p.z,w);
      position=p;
    }`;
  const fragment = `#version 300 es
    precision highp float;
    in vec2 st;
    in vec3 position;
    in vec2 arc;
    in float wing;
    uniform sampler2D cover,atlas;
    uniform vec2 fold;
    uniform vec4 light;
    uniform vec2 towns[15];
    uniform float night;
    out vec4 pixel;
    float square(float t){return t*t;}
    float hash(vec2 a) {
      vec3 h=fract(a.xyx*vec3(.1031,.103,.0973));
      h+=dot(h,h.yzx+33.33);
      return fract((h.x+h.y)*h.z);
    }
    float noise(vec2 a){
      vec2 p=floor(a),m=fract(a);
      m=m*m*(3.-2.*m);
      return mix(mix(hash(p),hash(p+vec2(1,0)),m.x),
                 mix(hash(p+vec2(0,1)),hash(p+1.),m.x),m.y);
    }
    void main(){
      const vec2 windowSize=vec2(${chart},${(1.5 * chart) / height});
      vec3 n=normalize(cross(dFdx(position),dFdy(position)));
      vec2 uv=(st-.5)/windowSize+.5;
      vec2 edge=min(uv,1.-uv)*vec2(2.,1.);
      float extent=min(edge.x,edge.y);
      float pixelSize=clamp(fwidth(extent),.0002,.041);
      vec2 d=min(st,1.-st)*vec2(2.17467,1.);
      float mask=min(d.x,d.y);
      vec2 grain=st*vec2(1211.,554.);
      float pulp=.034*(noise(grain)-.5)+.046*(hash(floor(grain*3.3))-.5);
      pulp+=.013*(noise(grain*.156)-.55);
      vec3 fibre=mix(vec3(.923,.901,.84),vec3(.158,.149,.137),night);
      vec3 stock=fibre+vec3(pulp);
      vec3 ink=mix(vec3(.204,.246,.251),vec3(.893,.811,.691),night);
      if(gl_FrontFacing) {
        float tail=1.-smoothstep(.0,.876,light.z);
        float tick=1.-smoothstep(.00015,.0013+pixelSize*.71,abs(extent+.0125));
        float trim=1.-smoothstep(.00165,.0029+pixelSize*.63,abs(extent+.0053));
        stock=mix(stock,ink,(tick*.81+trim*.92)*tail);
        float face=smoothstep(-.49*pixelSize,.46*pixelSize,extent)*(1.-step(.999,light.z));
        vec3 cartography=texture(atlas,uv).rgb;
        // Printed marks follow the same coordinates as the living pins.
        float pin=1.;
        for(int i=0;i<15;i++)
          pin=min(pin,length((uv-towns[i])*vec2(2.,1.)));
        float edgePin=1.-smoothstep(.008,.009+pixelSize,pin);
        float middle=1.-smoothstep(.0061,.0069+pixelSize,pin);
        vec3 dots=mix(vec3(.981,.93,.762),vec3(.644,.16,.091),middle);
        cartography=mix(cartography,dots,edgePin*tail);
        stock=mix(stock,cartography+.57*pulp,face);
      } else if(wing<-.00001) {
        // The obverse of the first leaf is the illustrated cover.
        vec2 at=vec2(1.-3.*st.x,1.-st.y);
        stock=texture(cover,at).rgb+vec3(pulp);
      }
      float line=abs(abs(st.x-.5)-1./6.);
      float valley=exp(-line*146.);
      float emboss=exp(-line*368.);
      vec3 boxLight=normalize(vec3(-.43,.73,.84));
      float key=max(.0,dot(n,boxLight));
        float rotation=st.x<.5?fold.x:fold.y;
      float reach=abs(sin(.5*rotation));
      float seam=exp(-line*20.2)*reach;
      float ambient=1.-.157*valley+.113*emboss-.29*seam;
      ambient*=1.-.184*exp(-mask*312.);
      if(gl_FrontFacing&&abs(wing)<.0001&&st.x<.502)
        ambient*=1.-.54*smoothstep(1.13,3.14,rotation)*
          (1.-smoothstep(.0,.32,line));
      if(!gl_FrontFacing)ambient=mix(ambient,.981,.48*reach);
      float edgeGlint=exp(-square((mask-.0028)/.0016));
      vec3 colour=stock*ambient*(.59+key*.565);
      colour+=vec3(.039,.036,.029)*edgeGlint;
      float pool=.065*cos((st.x-.28)*5.43)-.035*st.y;
      colour*=light.x+pool;
      colour=mix(colour,stock,light.z);
      // Once the ink leaves the sheet, soften the paper's far edge as
      // the whole table comes into focus in the same field of light.
      float border=max(.0001,.223*light.w);
      float coverage=light.y*smoothstep(-.00014,border,mask);
      pixel=vec4(colour*coverage,coverage);
    }`;

  async function program(gl) {
    const job = await window.StudioGraphics.linked(gl, vertex, fragment);
    gl.useProgram(job);
    const u = {};
    for (const key of [
      'fold',
      'stage',
      'scale',
      'axis',
      'angle',
      'curvature',
      'flex',
      'cover',
      'atlas',
      'light',
      'night',
      'towns[0]'
    ])
      u[key] = gl.getUniformLocation(job, key);
    const towns = Book.journals.flatMap(({ location: v }) => [0.5 + v.lon / 360, 0.5 + v.lat / 180]);
    gl.uniform2fv(u['towns[0]'], towns);
    return { job, u };
  }
  function texture(gl, index, image, buffer) {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (image) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    else gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, buffer.w, buffer.h, 0);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
  }

  function paperPose({ w, h, origin }, p) {
    const fold = smooth(0.308, 0.618, p);
    const prepare = smooth(0.006, 0.354, p);
    const front = smooth(0.018, 0.343, p);
    const card = min(0.463 * h, 0.293 * w + 0.27 * w * (1 - smooth(0.62, 1.43, w / h)));
    const unfolded = min(mix(0.985, 0.818, smooth(0.74, 1.46, w / h)) * w, h * 1.49);
    const rest = max(0.001, origin.size);
    const s = mix(mix(rest, card, prepare ** 1.571), unfolded / 3, fold);
    const page = mix(s, max(w * 0.398, h * 0.817), smooth(0.642, 0.789, p));
    const roll = mix(origin.rotation, -0.108, front) * (1 - fold);
    const x = mix(origin.x, w * (0.51 - 0.042 * fold + 0.032 * fold * fold), front);
    const y = mix(origin.y, h * (0.512 - 0.024 * fold), front) - sin(PI * front) * h * 0.054;
    const flat = smooth(0.559, 0.63, p);
    return { x, y, s, page, roll, fold, prepare, front, flat };
  }

  // Keep the same lift and reading order on a machine without WebGL.
  // The cover opens into the actual vector chart and dissolves onto the
  // live table. This path has no network or terrain prerequisite.
  function flatPaper(canvas) {
    let pen = canvas.getContext('2d');
    if (!pen) {
      canvas = document.createElement('canvas');
      pen = canvas.getContext('2d');
    }
    if (!pen) return null;
    canvas.className = 'fold-scene';
    canvas.setAttribute('aria-hidden', 'true');
    let cover, sheet, edition;
    function resetCover() {
      edition = '';
    }
    function draw(info, p) {
      const { w, h, map } = info;
      const key = Print.lang() + Print.theme();
      if (edition !== key) {
        edition = key;
        cover = Pocket.cover();
        sheet = Pocket.sheet();
      }
      const density = min(1.6, devicePixelRatio || 1);
      const width = Math.round(w * density),
        high = Math.round(h * density);
      if (canvas.width !== width || canvas.height !== high) {
        canvas.width = width;
        canvas.height = high;
      }
      pen.setTransform(density, 0, 0, density, 0, 0);
      pen.clearRect(0, 0, w, h);
      const pose = paperPose(info, p);
      const docking = smooth(0.61, 0.814, p);
      const x = mix(pose.x, map.left + map.w / 2, docking);
      const y = mix(pose.y, map.top + map.h / 2, docking);
      const s = mix(pose.s, map.w / 3, docking);
      const opening = smooth(0.33, 0.618, p);
      const pitch = mix(-PI / 2, -0.063, pose.front) * (1 - pose.flat);
      pen.save();
      pen.globalAlpha = smooth(0.006, 0.052, p) * (1 - smooth(0.704, 0.814, p));
      pen.translate(x, y);
      pen.rotate(-pose.roll);
      pen.scale(1, max(0.025, Math.cos(pitch)));
      const across = s * (1 + 2 * opening),
        deep = s * height;
      if (opening > 0) {
        pen.drawImage(sheet, -across / 2, -deep / 2, across, deep);
        pen.strokeStyle = 'rgba(51,39,20,0.22)';
        pen.lineWidth = 1;
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.moveTo((side * across) / 6, -deep / 2);
          pen.lineTo((side * across) / 6, deep / 2);
          pen.stroke();
        }
      }
      const turn = smooth(0.363, 0.562, p);
      if (turn < 1) {
        const face = s * Math.cos((turn * PI) / 2);
        pen.drawImage(cover, -s / 2 - opening * s, -deep / 2, face, deep);
      }
      pen.restore();
      return { x, y, width: across, height: deep };
    }
    return { canvas, flat: true, draw, resetCover, close() {} };
  }

  async function build(canvas) {
    let sky;
    try {
      if (window.WebGL2RenderingContext && window.DecompressionStream)
        sky = await Globe.imprint(canvas, Pocket.terrain());
    } catch {
      // A refused shader is equivalent to an unavailable GPU here.
    }
    if (!sky) return flatPaper(canvas);
    const { rig, state, layout } = sky;
    const gl = canvas.getContext('webgl2');
    let ink;
    try {
      ink = await program(gl);
    } catch {
      rig.dispose();
      return flatPaper(canvas);
    }
    const { u, job } = ink;
    let print,
      face,
      mode = '',
      locale = '';
    function paint() {
      const tone = Print.theme(),
        language = Print.lang();
      if (locale !== language) {
        locale = language;
        if (face) gl.deleteTexture(face);
        face = texture(gl, 1, window.Pocket.cover());
      }
      if (mode === tone) return;
      mode = tone;
      // Print directly into the texture. Reallocating the whole drawing
      // buffer twice at the start of the gesture used to block the first pull.
      const w = innerWidth < 720 ? 1024 : 1536,
        h = w / 2;
      const target = gl.createFramebuffer();
      if (print) gl.deleteTexture(print);
      print = gl.createTexture();
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, print);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, print, 0);
      gl.viewport(0, 0, w, h);
      rig.draw({
        ...state(),
        t: 0,
        printing: { w, h },
        density: w / 1000,
        frame: { cx: w / 2, cy: h / 2, r: w / (2 * PI) }
      });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(target);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, print);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    function resetCover() {
      locale = '';
    }
    const sqrtBudget = (w, h) => Math.sqrt(3250000 / (w * h));
    function draw(info, p) {
      const { w, h, origin, map } = info;
      if (sky.refine() && p < 0.31) mode = '';
      paint();
      rig.resize(w, h, min(sky.density(), sqrtBudget(w, h)));
      const { x, y, s, page, roll, fold, prepare, front, flat } = paperPose(info, p);
      const open = clamp((p - 0.642) / 0.296);
      // After the projection has lifted, the backing paper moves beyond
      // the sides of the view. Its front becomes the new floor of light.
      const offsetX = (2 * x) / w - 1,
        offsetY = 1 - (2 * y) / h;
      const width = (2 * page) / w;
      const appear = smooth(0.006, 0.052, p);
      const peel = 1 - smooth(0.704, 0.814, p);
      const facePlate = smooth(0.61, 0.639, p);
      const turn = smooth(0.363, 0.562, p);
      const other = smooth(0.364, 0.618, p);
      const sun = mix(0.362, 1.02, smooth(0.064, 0.353, p));
      gl.disable(gl.BLEND);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (peel > 0) {
        gl.useProgram(job);
        gl.enable(gl.DEPTH_TEST);
        gl.uniform1i(u.cover, 1);
        gl.uniform1i(u.atlas, 2);
        gl.uniform2f(u.fold, PI * (1 - turn), PI * (1 - other));
        gl.uniform2f(u.stage, offsetX, offsetY);
        gl.uniform2f(u.scale, width, (page * 2) / h);
        gl.uniform2f(u.axis, 0, (1 - (2 * origin.horizon) / h) * (1 - front));
        const pitch = mix(-PI / 2, -0.063, front) * (1 - flat);
        const yaw = (-0.093 * sin(PI * front) + 0.151 * sin(PI * fold)) * (1 - flat);
        gl.uniform3f(u.angle, pitch, yaw, roll);
        gl.uniform1f(u.curvature, mix(origin.perspective, 0.33, front) * (1 - 0.61 * fold));
        gl.uniform1f(u.flex, (1 - flat) * (0.71 * sin(PI * prepare) + 0.93 * sin(PI * fold)));
        gl.uniform4f(u.light, sun, peel * appear, facePlate, smooth(0.636, 0.763, p));
        gl.uniform1f(u.night, state().dark ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 288 * 20 * 6);
      }
      if (p > 0.609) {
        const normal = { ...state(), t: 1 };
        const docked = layout(map.w, map.h, normal);
        const move = smooth(0.636, 0.927, p);
        const start = (3 * s * chart) / (2 * PI);
        const r = mix(start, docked.r, smooth(0.685, 0.928, p));
        const frame = { cx: mix(x, map.left + docked.cx, move), cy: mix(y, map.top + docked.cy, move), r };
        const coverage = facePlate * (1 - smooth(0.954, 0.992, p));
        rig.draw({ ...normal, frame, t: open, overlay: true, coverage });
      }
      return { x, y, width: s * (1 + 2 * fold), height: s * height };
    }
    function close() {
      if (face) gl.deleteTexture(face);
      if (print) gl.deleteTexture(print);
      gl.deleteProgram(job);
      rig.dispose();
    }
    return {
      draw,
      resetCover,
      close,
      prepare() {
        sky.refine();
        paint();
      },
      onChange: sky.onChange,
      get refining() {
        return rig.refining;
      }
    };
  }
  window.AtlasFold = { build };
})();
