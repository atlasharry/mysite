/* Film is one surface, parameterised in frame lengths. All navigation,
   the projected hit areas and the contact sheet share that coordinate. */
(() => {
  'use strict';
  const { abs, exp, sin, cos, sqrt, hypot, min, max, floor, ceil, round } = Math;
  const clamp = (n, a, b) => max(a, min(n, b));
  const mod = (x, n) => ((x % n) + n) % n;
  const pitch = 1.52,
    gate = 0.077;
  const step = 108,
    reach = 14;
  const count = step * reach * 2 + 1;
  const aperture = (0.974 * pitch) / (1 - 2 * gate);

  const wide = {
    eye: 5.762,
    x: 0.505,
    y: 0.606,
    angle: [0.238, 0.134],
    size: [0.276, 0.396],
    points: [
      [-10.4, -1.99],
      [-6.12, -1.991],
      [-3.75, -1.436],
      [-2.65, -0.99],
      [-1.685, -0.775],
      [-0.943, -0.228],
      [0, 0],
      [0.656, -0.026],
      [1.39, -0.301],
      [1.878, -0.715],
      [1.953, -1.256],
      [1.724, -1.919],
      [1.155, -2.319],
      [0.637, -2.624],
      [0.363, -3.181],
      [0.515, -3.876],
      [1.382, -4.594],
      [2.967, -4.699],
      [4.136, -4.062],
      [5.613, -3.39],
      [7.621, -3.06],
      [12, -3.13]
    ]
  };
  const narrow = {
    eye: 4.48,
    x: 0.519,
    y: 0.588,
    angle: [0.406, 0.133],
    size: [0.471, 0.239],
    points: [
      [-11, -0.24],
      [-6, -0.11],
      [-5.2, -0.57],
      [-3.4, -1.6],
      [-2.15, -1.25],
      [-1.43, -0.83],
      [-0.765, -0.268],
      [0, 0],
      [0.668, -0.121],
      [1.034, -0.49],
      [1.12, -1.119],
      [0.802, -1.82],
      [0.255, -2.467],
      [0.148, -3.076],
      [0.532, -3.59],
      [1.47, -3.83],
      [2.41, -3.7],
      [3.85, -3.04],
      [8.7, -2.66]
    ]
  };

  // Resample the centre line at constant arc length. The film can move
  // past the gate without having to deform or re-upload the mesh each tick.
  // A natural spline, parameterised by chord length. Matching curvature
  // where two spans meet keeps a travelling highlight from catching there.
  function track(points) {
    const size = points.length;
    const h = points.slice(1).map(([x, z], k) => hypot(x - points[k][0], z - points[k][1]));
    const coeffs = [0, 1].map((axis) => {
      const v = points.map((p) => p[axis]);
      const q = new Float64Array(size);
      const f = new Float64Array(size);
      for (let i = 1; i < size - 1; i++) {
        const a = h[i - 1],
          b = h[i];
        const d = 2 * (a + b) - a * q[i - 1];
        q[i] = b / d;
        f[i] = (6 * ((v[i + 1] - v[i]) / b - (v[i] - v[i - 1]) / a) - a * f[i - 1]) / d;
      }
      for (let i = size - 2; i > 0; i--) f[i] -= q[i] * f[i + 1];
      return f;
    });
    return (i, t) => {
      const a = 1 - t;
      const g = (h[i] * h[i]) / 6;
      return coeffs.map(
        (f, j) =>
          points[i][j] * a + points[i + 1][j] * t + ((a * a * a - a) * f[i] + (t * t * t - t) * f[i + 1]) * g
      );
    };
  }

  function path(points) {
    const curve = track(points);
    const list = [];
    let distance = 0,
      zero = 0,
      prev;
    for (let i = 0; i < points.length - 1; i++) {
      const b = points[i];
      for (let j = 0; j < 64; j++) {
        const p = curve(i, j / 64);
        if (prev) distance += hypot(p[0] - prev[0], p[1] - prev[1]);
        if (b[0] === 0 && b[1] === 0 && j === 0) zero = distance;
        list.push([distance, ...p]);
        prev = p;
      }
    }
    return (u) => {
      const s = u * pitch + zero;
      let i = 0,
        j = list.length - 1;
      if (s < 0) return [points[0][0] + s, points[0][1]];
      if (s > distance) return [prev[0] + s - distance, prev[1]];
      while (j > i + 1) {
        const mid = (j + i) >> 1;
        if (list[mid][0] > s) j = mid;
        else i = mid;
      }
      const a = list[i],
        b = list[j],
        t = (s - a[0]) / (b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    };
  }

  function mesh(rig) {
    const point = path(rig.points),
      data = new Float32Array(count * 16);
    for (let k = 0; k < count; k++) {
      const u = k / step - reach,
        [x, z] = point(u),
        prev = point(u - 0.008),
        next = point(u + 0.008);
      const nx = prev[1] - next[1],
        nz = next[0] - prev[0],
        len = hypot(nx, nz);
      const offset = k * 16;
      data.set([x, 0.5, z, nx / len, 0, nz / len, u, 0, x, -0.5, z, nx / len, 0, nz / len, u, 1], offset);
    }
    return data;
  }

  // A pull changes the tangent angles. Integrating the rotated links
  // from the gate towards both ends preserves the arc length of every
  // print, including during a fast reversal. Picking uses this same mesh.
  function stripMotion(vertices, rig) {
    const rest = vertices.slice();
    const angles = new Float32Array(count);
    const scale = rig === narrow ? 0.768 : 1;
    const lobe = (v, s) => exp(-((v / s) ** 2));
    const origin = reach * step;
    for (let k = 0; k < count; k++) {
      const u = (k - origin) / step;
      const a = u / scale;
      angles[k] =
        scale *
        (-0.087 * lobe(a + 1.23, 0.61) +
          0.061 * lobe(a - 0.21, 0.81) -
          0.168 * lobe(a - 1.41, 0.64) +
          0.139 * lobe(a - 2.45, 0.72) -
          0.078 * lobe(a - 3.57, 0.74) +
          0.047 * lobe(a - 4.39, 0.69));
    }
    let last = 0;
    return (bend) => {
      if (abs(bend - last) < 0.00028 && (bend !== 0 || last === 0)) return false;
      last = bend;
      if (!bend) {
        vertices.set(rest);
        return true;
      }
      for (let direction = -1; direction <= 1; direction += 2) {
        let x = 0,
          z = 0,
          ca = 1,
          sa = 0;
        for (let k = origin; k >= 0 && k < count; k += direction) {
          const j = k * 16;
          const angle = angles[k] * bend;
          const c = cos(angle),
            s = sin(angle);
          if (k !== origin) {
            const i = j - 16 * direction;
            const dx = rest[j] - rest[i],
              dz = rest[j + 2] - rest[i + 2];
            x += 0.5 * ((c + ca) * dx - (s + sa) * dz);
            z += 0.5 * ((c + ca) * dz + (s + sa) * dx);
          }
          const nx = rest[j + 3],
            nz = rest[j + 5];
          vertices[j] = vertices[j + 8] = x;
          vertices[j + 2] = vertices[j + 10] = z;
          vertices[j + 3] = vertices[j + 11] = c * nx - s * nz;
          vertices[j + 5] = vertices[j + 13] = c * nz + s * nx;
          ca = c;
          sa = s;
        }
      }
      return true;
    };
  }

  function matrix(pitch, yaw, roll) {
    const sx = sin(pitch),
      sy = sin(yaw),
      sz = sin(roll);
    const cx = cos(pitch),
      cy = cos(yaw),
      cz = cos(roll);
    return [
      cz * cy - sz * sx * sy,
      sz * cy + cz * sx * sy,
      -cx * sy,
      -sz * cx,
      cz * cx,
      sx,
      cz * sy + sz * sx * cy,
      sz * sy - cz * sx * cy,
      cx * cy
    ];
  }
  // Three existing photographs. Match the constant deceleration of
  // the short opening, with even light and no simulated shutter pulses.
  const duration = 1000, travel = 2;
  function leader(initial, t) {
    const remaining = 1 - clamp(t, 0, 1);
    const speed = (2 * travel * remaining) / (duration / 1000);
    return {
      frame: initial - travel * remaining * remaining,
      shutter: (speed / 118) * min(1, t * 14),
      beam: 0.32 * remaining * remaining,
      running: remaining * 0.68
    };
  }
  function project(rig, state, w, h) {
    const { mouseX = 0, mouseY = 0, bend = 0, draw = 0, scroll = 0 } = state;
    // Keep the high, far end clear of the navigation on panoramic
    // displays. A rotation around the optical axis keeps the frame intact.
    const bank = clamp(Math.atan2(w / h - 2.24, 15), 0, 0.074);
    const turn = matrix(
      rig.angle[0] + mouseY * 0.009 + draw * 0.005 - 0.038 * scroll,
      mouseX * 0.024 + bend * 0.011 - draw * 0.007,
      rig.angle[1] - bank + mouseX * 0.0036 - bend * 0.005 + 0.048 * scroll
    );
    let scale = min(rig.size[0] * w, rig.size[1] * h);
    scale *= 1 + draw * 0.018 + scroll * 0.063 + 0.23 * (state.passage?.advance || 0);
    const cx = w * (rig.x - 0.002 * draw),
      cy = h * (rig.y + 0.003 * draw);
    return {
      turn,
      scale,
      cx,
      cy: cy - (state.passage?.offset || 0),
      eye: rig.eye,
      w,
      h,
      passage: state.passage,
      frame: state.frame
    };
  }
  function pointAt(data, i, { turn: m, scale, cx, cy, eye, passage, frame }) {
    const x = data[i],
      y = data[i + 1],
      z = data[i + 2];
    const px = x * m[0] + y * m[3] + z * m[6],
      py = x * m[1] + y * m[4] + z * m[7],
      pz = x * m[2] + y * m[5] + z * m[8];
    if (passage) {
      // Use the same homogeneous blend as the vertex shader. At every
      // scroll position a tap still lands on the picture under the finger.
      const t = passage.amount,
        a = 1 - t,
        depth = a * (1 - pz / eye) + t;
      const u = data[i + 6] + frame - passage.index + 0.487;
      const sx = (u / 0.974 - 0.5) * passage.width;
      const sy = ((data[i + 7] - gate) / (1 - 2 * gate) - 0.5) * passage.height;
      const ca = cos(passage.angle),
        sa = sin(passage.angle);
      const sheetX = passage.left + 0.5 * passage.width + sx * ca - sy * sa;
      const sheetY = passage.top + 0.5 * passage.height + sx * sa + sy * ca;
      return [
        cx + (a * scale * px + t * (sheetX - cx)) / depth,
        cy + (-a * scale * py + t * (sheetY - cy)) / depth,
        (pz * a) / depth
      ];
    }
    const k = scale / (1 - pz / eye);
    return [cx + k * px, cy - k * py, pz];
  }
  function pick(mesh, view, at, x, y) {
    if (!view) return null;
    let nearest = -Infinity,
      frame = null;
    for (let i = 0; i < count - 1; i++) {
      const j = i * 16;
      const m = view.turn,
        dx = mesh[j] * m[0] + mesh[j + 2] * m[6];
      const dz = mesh[j] * m[2] + mesh[j + 2] * m[8];
      if (!view.passage && abs(view.cx + (view.scale * dx) / (1 - dz / view.eye) - x) > view.scale * 0.24)
        continue;
      const a = pointAt(mesh, j, view),
        b = pointAt(mesh, j + 8, view);
      const c = pointAt(mesh, j + 16, view),
        d = pointAt(mesh, j + 24, view);
      for (const [p, q, r] of [
        [a, b, c],
        [d, c, b]
      ]) {
        const ux = q[0] - p[0],
          uy = q[1] - p[1],
          vx = r[0] - p[0],
          vy = r[1] - p[1];
        const det = ux * vy - vx * uy;
        if (abs(det) < 1e-6) continue;
        const s = ((x - p[0]) * vy - (y - p[1]) * vx) / det;
        const t = (ux * (y - p[1]) - uy * (x - p[0])) / det;
        if (s < 0 || t < 0 || s + t > 1) continue;
        const z = p[2] + s * (q[2] - p[2]) + t * (r[2] - p[2]);
        if (z > nearest) {
          nearest = z;
          frame = round(at + (i + (p === a ? t : 1 - t)) / step - reach);
        }
      }
    }
    if (view.passage && view.passage.loose < 0.16 && frame !== view.passage.index) return null;
    return frame;
  }

  function typeForFilm(items, colour = '#fff') {
    const cv = document.createElement('canvas'),
      c = cv.getContext('2d');
    cv.width = 1536;
    cv.height = items.length * 128;
    c.fillStyle = '#000';
    c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = colour;
    c.textAlign = 'center';
    c.font = '600 17px Menlo, Consolas, monospace';
    for (const [i, it] of items.entries()) {
      c.save();
      c.translate(0, i * 128);
      c.fillText('H·YU', 120, 38);
      c.fillText(it.type === 'print' ? 'PHOTO' : it.type.toUpperCase(), 375, 38, 72);
      c.fillText(it.year ? String(it.year).slice(0, 4) : '', 248, 38);
      c.fillText(it.no, 760, 38);
      c.fillText(it.no, 1400, 38);
      c.fillText('HY', 1017, 38);
      c.fillText(it.no, 742, 102);
      c.fillText(it.no, 1382, 102);
      for (let x of [761, 1401]) {
        c.beginPath();
        c.moveTo(x, 90);
        c.lineTo(x + 14, 96);
        c.lineTo(x, 102);
        c.fill();
      }
      // Wide and narrow ticks encode a 12-bit year and 5-bit frame.
      // A zero year marks an undated exposure.
      const code = ((parseInt(it.year, 10) || 0) << 5) | Number(it.no);
      c.fillRect(44, 110, 4, 10);
      for (let bit = 16; bit >= 0; bit--) {
        const x = 54 + (16 - bit) * 10;
        c.fillRect(x, 110, code & (1 << bit) ? 6 : 3, 10);
      }
      c.fillRect(226, 110, 5, 10);
      c.restore();
    }
    return cv;
  }

  const vertex = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 position;
  layout(location=1) in vec3 normal;
  layout(location=2) in vec2 coord;
  layout(location=3) in vec4 energy;
  out vec4 lightPath;
  uniform mat3 turn;
  uniform vec2 lens,origin;
  uniform vec4 contact;
  uniform vec2 tilt;
  uniform float eye,start,flatness;
  out vec3 P;
  out vec3 N;
  out float along;
  out vec2 uv;
  uniform highp int layer;
  uniform vec4 lamp;
  uniform float height;
  out vec3 table;
  out float spread;
  out float headOn;
  // Local Y is the vertical of the strip on the viewing table. A single
  // world-space contact line anchors the cast, reflected and printed image.
  vec3 positionForPass(vec3 pos, vec3 norm){
    vec3 f=pos;
    headOn=1.;
    spread=0.;
    if (layer==1) {
      // Fall-off perpendicular to the edge. MAX blend chooses the closest
      // section where the curved bands meet.
      float distance=(uv.y-.5)*1.6;
      f=vec3(pos.x+norm.x*distance,-.5-height,pos.z+norm.z*distance);
      spread=distance;
    } else if (layer==2){
      // The shadow projection extends beyond the edge to contain the
      // soft penumbra of the rectangular source. The holes use the very
      // same SDF and frame coordinate as the emulsion above them.
      uv.y=mix(-.46,1.047,coord.y);
      vec3 point=vec3(pos.x,.5-uv.y,pos.z);
      vec3 ray=point-lamp.xyz;
      float drop=1.+height-uv.y;
      f=point-ray*(drop/ray.y);
      float distance=abs(dot(norm,ray));
      headOn=distance/max(1.,length(ray));
      spread=lamp.w*max(.0,drop)/max(1.28,distance);
    } else if(layer==3){
      f.y=-1.-height*2.-pos.y;
      spread=1.+height-uv.y;
    }
    table=f;
    return f;
  }

  void main(){
    along=coord.x;
    uv=vec2(coord.x-start,coord.y);
    lightPath=energy;
    P=turn*positionForPass(position,normal);
    N=turn*normal;
    float k=1.-P.z/eye;
    vec4 film=vec4(P.xy*lens+origin*k,-P.z/7.,k);
    vec4 sheet=vec4(contact.xy+contact.zw*uv+tilt*(uv.yx-.5),0.,1.);
    gl_Position=mix(film,sheet,flatness);
    if(layer==2) gl_Position*=lamp.y-.5+uv.y;
  }`;
  const fragment = `#version 300 es
  precision highp float;
  in vec3 P;
  in vec3 N;
  in float along;
  in vec2 uv;
  uniform sampler2D photo;
  uniform sampler2D inscription;
  uniform vec2 crop,focus;
  uniform vec3 mount;
  uniform mat3 turn;
  uniform float seam,start,protect;
  uniform float eye,gate,pitch,number,total,flatness,sweep,alpha,openFrame;
  out vec4 outputColor;

  float rect(vec2 p,vec2 b,float r){
    vec2 d=abs(p)-b+r;
    return min(max(d.x,d.y),0.)+length(max(d,0.))-r;
  }
  float cover(float d){
    float aa=max(fwidth(d)*.56,.0001);
    return 1.-smoothstep(-aa,aa,d);
  }
  float windowLight(float x,float center,float size){
    float t=abs((x-center)/size);
    return exp(-t*t);
  }
  float random(vec2 v){
    vec3 p=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  uniform highp int layer;
  uniform vec4 lamp;
  uniform float night;
  uniform vec3 intensity;
  in vec3 table;
  in vec4 lightPath;
  uniform float mouseSlant;
  in float spread;
  in float headOn;

  float punched(vec2 f){
    float y=.5-abs(f.y-.5);
    float band=1.-max(0.,protect);
    return rect(vec2((fract((f.x+.006)*12.)-.5)*pitch/12.,y-gate*(1.-.49*band)),
      vec2(.0176,.0161)*band,.0042*band);
  }
  vec4 wash(vec3 rgb,float opacity){
    float a=clamp(opacity*alpha,0.,1.);
    return vec4(rgb*a,a);
  }
  uniform sampler2D roomRoll;
  uniform float filmAt, shutter;
  uniform vec2 projector;
  vec3 bounce(float u,float y,float blur){
    return textureLod(roomRoll,vec2((filmAt+.5+u)/total,y),blur).rgb;
  }
  vec4 ground(){
    float deep=1.-smoothstep(-4.8,-.28,table.z);
    float falloff=1.-smoothstep(.165,1.17,table.z);
    vec3 tone=mix(vec3(.084,.111,.161),vec3(.003,.002,.001),night);
    if (layer==1){
      float g=abs(spread);
      float weight=.36*exp(-10.8*g)+.64*exp(-15.5*g*g);
      float a=intensity.y*weight*falloff*(1.-.4*deep);
      return wash(tone,a*mix(1.,1.94,night));
    }
    if (layer==2){
      float d=punched(uv);
      float radius=clamp(spread*1.61+fwidth(uv.y)*.58+.024,.019,.447);
      radius=mix(radius,min(.026,radius),smoothstep(.65,.92,uv.y));
      float mask=smoothstep(-radius,radius,uv.y)*smoothstep(-radius,radius,1.-uv.y);
      float halo=spread*.805+fwidth(d)*.36+.0019;
      float light=(1.-smoothstep(-halo,halo,d))*min(1.,.020*.020/(halo*halo+.000009));
      float a=intensity.x*mask*falloff*(1.-deep*.82)*(1.-light*.967);
      a*=smoothstep(.029,.32,headOn);
      float diff=exp(-.46*max(0.,table.z));
      a*=diff*(.37+.63*smoothstep(-.25,.84,uv.y));
      if(night>.5){
        vec3 gold=vec3(.947,.848,.68);
        float w=light*mask*falloff;
        return wash(mix(tone,gold,w),mix(a*1.875,.163,w));
      }
      return wash(tone,a);
    }
    // A rough, grazing reflection, computed in the mirrored camera from
    // the current photo, with increasing blur as it leaves the contact line.
    float dist=spread;
    float level=clamp(log2(64.*(.036+.51*dist)),1.15,5.87);
    vec3 reflected=bounce(uv.x,clamp(uv.y,.06,.868),level);
    float angle=abs(dot(normalize(vec3(0.,0.,eye)-P),N));
    float a=intensity.z*exp(-7.7*dist*dist)*smoothstep(.048,.217,dist);
    a*=smoothstep(.032,.523,angle)*(1.-.79*deep);
    a*=mix(.49,1.93,night);
    return wash(reflected,a);
  }

  float shadowLine(float v){
    float edge=.5-abs(.5-v);
    return smoothstep(.0,.004,edge)*(.5+.5*sin(edge*104.));
  }
  vec3 emulsion(vec3 base, float inFrame, float pen, float edge, float punchedLip, float grain){
    // Transform the view and normal back into the same room as the lamp.
    vec3 v=transpose(turn)*normalize(vec3(0.,0.,eye)-P);
    vec3 n=normalize(transpose(turn)*N);
    vec3 across=vec3(n.z,0.,-n.x);
    float u=uv.x+start;
    float b=uv.y-.5;
    // The emulsion never has a completely flat clear surface across its width.
    float ripple=.0028*sin(uv.x*18.85+b*2.145)+.00087*sin(uv.x*69.11-b*1.4);
    n=normalize(n+across*ripple+vec3(0.,b*(.015+.018*cos(u*6.8))+.002*sin(uv.y*7.+u*11.),0.));
    vec3 r=reflect(-v,n);
    float angle=clamp(abs(dot(n,v)),.001,1.);
    float back=gl_FrontFacing?0.:1.;
    float deep=1.-smoothstep(-4.65,-.1,table.z);
    float centre=1.-smoothstep(.17,.57,abs(b));
    float onto=mix(lightPath.x,lightPath.y,back);
    float behind=mix(lightPath.y,lightPath.x,back);
    float ambient=1.-deep*.156-back*(.21-.149*uv.y);
    float field=onto*.46+behind*.23;
    ambient*=1.-field*(.6+.4*centre);
    float flags=1.-.27*(1.-angle);
    vec3 brightness=vec3(1.024,1.022,1.016)*ambient*flags;
    brightness+=mix(vec3(.015,.007,.003),vec3(.003,.007,.022),smoothstep(-1.6,1.2,table.x));
    brightness*=1.-.036*b+.035*night;
    // A large pale bounce below, a fine vertical strip on the right and
    // a black flag over the lens. The angle of reflection moves with the film.
    float sky=smoothstep(-.65,.15,r.y);
    float k=atan(r.x,r.z)+sweep*.594;
    float a=windowLight(k+r.y*.13,-.905,.253);
    float c=windowLight(k-r.y*.17,1.12,.311);
    float silver=windowLight(k-.2*r.y,1.065,.083);
    float warm=windowLight(k+.185*r.y,-.851,.064);
    float fill=windowLight(k+.09*r.y,-1.94,.49);
    float card=windowLight(k,2.13,.24);
    float height=smoothstep(-.788,-.104,r.y);
    float f=.047+.794*pow(1.-angle,5.);
    vec3 room=mix(vec3(.243,.267,.29),vec3(.06,.085,.111),sky)*mix(.72,.38,night);
    room*=.24+.76*smoothstep(.05,.7,abs(k));
    vec3 white=vec3(.791,.898,1.);
    room+=white*((1.03*c+.74*a+1.35*silver+.245*fill+.51*card)*(.17+.768*height)*(.98-.78*b));
    room+=vec3(1.,.889,.743)*(1.115*warm*(1.36-height*.72)*(.93+.88*b));
    room*=.83+.17*smoothstep(-.42,.73,table.x);
    vec3 rim=mix(vec3(.736,.879,1.),vec3(.88,.971,1.),height);
    room+=rim*(.17+night*.16)*windowLight(abs(k),2.971,.32);
    room*=1.-.17*deep-.53*back;
    // Where one return faces the next, the colour in the gloss belongs
    // to the other frame on this roll. Fade into the floor at its edge.
    float travel=lightPath.w;
    float row=uv.y-travel*r.y/max(.2,length(r.xz));
    float reflection=(1.-smoothstep(.28,.69,abs(.5-row)))
      *(1.-smoothstep(2.,4.7,travel))*smoothstep(.045,.22,travel);
    vec3 other=bounce(lightPath.z+mouseSlant*travel,clamp(row,.01,.99),min(5.88,1.4+travel*1.76));
    room=mix(room,other*other*.885,reflection*.875);

    vec3 rail=vec3(.034,.044,.053)*(1.+.4*shadowLine(uv.y));
    rail+=vec3(.011,.007,.004)*(.5+.5*b);
    rail=mix(rail,vec3(.93,.705,.406),pen*.92);
    rail+=white*.266*punchedLip;
    vec3 c0=mix(rail,base,inFrame);
    vec3 received=c0*brightness;
    vec3 linear=received*received*(1.-.42*f)+room*f;
    vec3 lit=sqrt(max(linear,vec3(0.)));
    lit+=white*edge*.279;
    lit+=grain*(.012+pen*.008);
    return mix(lit,c0,flatness);
  }

  void main(){
    if(layer>0){
      outputColor=ground();
      return;
    }
    vec2 p=(uv-vec2(.013,gate))/vec2(.974,1.-2.*gate);
    vec2 coord=(p-.5)*crop+focus;
    if(mount.r<=0.)coord=mix(coord,p,openFrame);
    float matteEdge=1.;
    vec3 col=texture(photo,coord).rgb;
    // Integrate the moving photograph along the film, before lighting.
    // The curve, reflected room and horizontal edges remain in focus.
    if(shutter>.0009 && mount.r<=0.){
      vec2 du=vec2(shutter*crop.x/(.974*6.),0.);
      float bias=max(.36,log2(shutter*46.));
      vec3 pair1=texture(photo,coord-du,bias).rgb+texture(photo,coord+du,bias).rgb;
      vec3 pair2=texture(photo,coord-2.*du,bias).rgb+texture(photo,coord+2.*du,bias).rgb;
      vec3 pair3=texture(photo,coord-3.*du,bias).rgb+texture(photo,coord+3.*du,bias).rgb;
      col=.18*col+.18*pair1+.155*pair2+.075*pair3;
    }
    if(mount.r>0.){
      float border=rect((coord-.5)*vec2(1.,1.47),vec2(.5,.735),.0);
      float shade=exp(-max(0.,border)*14.);
      vec3 matte=mount*(1.12-.21*p.y-.115*p.x-.38*shade);
      matteEdge=cover(border);col=mix(matte,col,matteEdge);
    }
    vec2 q=(uv-.5)*vec2(pitch,1.);
    float frame=cover(rect(q,vec2(.487*pitch,.5-gate),.008));
    float y=.5-abs(uv.y-.5);
    vec3 v=transpose(turn)*normalize(vec3(0.,0.,eye)-P);
    vec3 n=normalize(transpose(turn)*N);
    vec3 side=vec3(n.z,0.,-n.x);
    vec2 delta=vec2(dot(v,side)/pitch,-v.y)*.00142 / max(.096,abs(dot(n,v)))*(1.-flatness);
    float front=punched(uv+delta),far=punched(uv-delta);
    float hole=max(front,far);
    float perforation=cover(hole);
    // The image and its sprockets advance together. Integrating the two
    // lips prevents a fast row of perforations from appearing to reverse.
    if(shutter>.0009 && y<gate){
      float u=(fract((uv.x+.006)*12.)-.5)/12.;
      float r=max(0.,.0176/pitch-abs(delta.x));
      float a=min(u+shutter*.5,r)-max(u-shutter*.5,-r);
      float openY=1.-smoothstep(.014,.018,abs(y-.51*gate)+abs(delta.y));
      float density=mix(max(0.,a)/shutter,24.*r,smoothstep(.03,.058,shutter));
      perforation=mix(perforation,density*openY,smoothstep(.001,.01,shutter));
    }
    float bevel=((cover(front)-cover(hole))+.7*cover(abs(hole-.0007)-.00074))*(1.-smoothstep(.003,.018,shutter));
    float lip=max(1.-smoothstep(.0,.00237,y),.22*(1.-smoothstep(.0,.0018,abs(y-gate+.007))));
    float row=uv.y<.5?uv.y/gate*.5:1.-(1.-uv.y)/gate*.5;
    vec2 inkUV=vec2(uv.x,(number+clamp(row,.002,.998))/total);
    float ink=texture(inscription,inkUV).r*(1.-step(gate,y))*(1.-smoothstep(0.,.298,protect));
    float grain=random(floor(uv*vec2(1184.,783.)))-.5;
    vec3 c=emulsion(col,frame,ink,lip,bevel,grain);
    if(projector.x>.0001){
      // A circular condenser lights the strip from behind. Its radial
      // coordinate belongs to the fixed gate, not to a passing image.
      vec2 offset=vec2(along*pitch,uv.y-.5);
      float radius=length(offset);
      float gateLight=1.-smoothstep(.492,.576,radius);
      float fall=exp(-1.78*radius*radius);
      float fringe=exp(-pow(abs(radius-.534)*50.,2.));
      vec3 tungsten=vec3(1.,.86,.627);
      // Compress the extremes between successive negatives. The lamp
      // stays on during pull-down, with no black or white flash frames.
      // Meter the low-resolution image already used for the reflection.
      // Balance dark and pale frames during the fast pull only. Contrast
      // and colour return to the original as the strip comes to rest.
      vec3 meter=textureLod(roomRoll,vec2((number+.5)/total,.5),5.).rgb;
      float gain=clamp(.41-dot(meter,vec3(.2126,.7152,.0722)),-.29,.29);
      vec3 balanced=c*.757+vec3(.081,.077,.075)+frame*gain*.536;
      vec3 printLight=mix(c,max(balanced,vec3(.026)),projector.y);
      float transmission=.45+.34*gateLight+.235*fall;
      vec3 through=printLight*transmission;
      through+=tungsten*(.072*gateLight+.043*fringe+.067*fall);
      through+=.11*tungsten*pow(fall,3.)*mix(.56,1.,night);
      c=mix(c,through,projector.x);
    }
    float visible=1.-perforation;
    if(visible<mix(.35,.005,smoothstep(.002,.012,shutter))||along<start||along>=start+1.)discard;
    float coverage=mix(visible,frame*matteEdge,smoothstep(.19,.83,openFrame));
    if(protect>0.){
      float across=min(uv.x,1.-uv.x);
      float ends=cover(.013*protect-across);
      float rims=cover(gate*protect-y);
      coverage=visible*ends*rims;
    } else if(protect==0.) coverage=visible;
    coverage*=1.-smoothstep(seam+.037,seam+.357,along);
    outputColor=wash(c,coverage);
  }`;

  const color = (hex) => (hex ? [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) : [0, 0, 0]);
  function fitPhoto(entry) {
    const pic = entry.picture,
      [w, h] = pic.ar.split('/').map(Number),
      aspect = w / h;
    // Preserve the entire original poster in the two frames with no stills.
    const crop = pic.mount
      ? [(aperture / aspect) * 1.065, 1.065]
      : [min(1, aperture / aspect), min(1, aspect / aperture)];
    const focus = pic.mount
      ? [0.5, 0.5]
      : (entry.gatePosition || [50, 50]).map((x, k) => crop[k] * 0.5 + ((1 - crop[k]) * x) / 100);
    return { crop, focus, mount: color(pic.mount) };
  }

  // The film curls entirely behind the focal plane in one turn. Develop
  // that far loop and the soft table light at a lower sampling rate, then
  // draw the near frames and all their edge lettering at screen resolution.
  const glassPair = [
    `#version 300 es
      out vec2 p;
      void main(){
        p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
        gl_Position=vec4(p*2.-1.,0.,1.);
      }`,
    `#version 300 es
      precision highp float;
      uniform sampler2D plate;
      uniform vec2 lens;
      uniform float horizon;
      in vec2 p;
      out vec4 result;
      void main(){
        float y=(p.y-horizon)/max(.001,lens.y);
        vec2 radius=lens*mix(.0035,.0052,smoothstep(.37,.89,y));
        // 3-by-3 sampling of the low-frequency field. Every bilinear tap
        // reaches four texels. Everything remains premultiplied.
        vec2 dx=vec2(radius.x,0.),dy=vec2(0.,radius.y);
        vec4 near=texture(plate,p);
        vec4 next=texture(plate,p+dx)+texture(plate,p-dx)+
                  texture(plate,p+dy)+texture(plate,p-dy);
        vec4 diagonal=texture(plate,p+dx+dy)+texture(plate,p+dx-dy)+
                      texture(plate,p-dx+dy)+texture(plate,p-dx-dy);
        result=(near*4.+next*2.+diagonal)*.0625;
      }`
  ];
  function groundGlass(gl, canvas, link) {
    const pass = link(glassPair);
    const lens = gl.getUniformLocation(pass, 'lens'),
      horizon = gl.getUniformLocation(pass, 'horizon');
    const target = gl.createFramebuffer(),
      colour = gl.createTexture(),
      depth = gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D, colour);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null);
    let w = 0,
      h = 0,
      ready = false;
    function prepare() {
      const reduce = min(1, sqrt(1280000 / (canvas.width * canvas.height)));
      const width = round(canvas.width * reduce),
        height = round(canvas.height * reduce);
      if (w === width && h === height) return;
      w = width;
      h = height;
      gl.bindTexture(gl.TEXTURE_2D, colour);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.bindRenderbuffer(gl.RENDERBUFFER, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colour, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
      ready = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    function begin() {
      if (!ready) return false;
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      return true;
    }
    function finish({ w, h, scale, cy }, f) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(pass);
      gl.bindTexture(gl.TEXTURE_2D, colour);
      gl.disable(gl.DEPTH_TEST);
      gl.uniform1f(horizon, 1 - cy / h);
      gl.uniform2f(lens, (f * scale) / w, (f * scale) / h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST);
      gl.bindTexture(gl.TEXTURE_2D, null);
    }
    function release() {
      gl.deleteRenderbuffer(depth);
      gl.deleteTexture(colour);
      gl.deleteFramebuffer(target);
      gl.deleteProgram(pass);
    }
    return { prepare, begin, finish, release };
  }

  // Each photo also lights the surface it stands on. A narrow strip of
  // diffuse colours lets the reflection sweep continuously across a splice.
  function reflectionRoll(gl, items) {
    const w = 64,
      h = 40;
    const light = gl.createTexture();
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, light);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w * items.length, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE0);
    const swatch = document.createElement('canvas');
    swatch.width = w;
    swatch.height = h;
    const ctx = swatch.getContext('2d', { alpha: false });
    let stale = true;
    function colour(i, source, fit) {
      const width = w / fit.crop[0],
        height = h / fit.crop[1];
      ctx.fillStyle = items[i].picture.mount || '#12191c';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(source, w * 0.5 - width * fit.focus[0], h * 0.5 - height * fit.focus[1], width, height);
      gl.activeTexture(gl.TEXTURE2);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, w * i, 0, gl.RGBA, gl.UNSIGNED_BYTE, swatch);
      gl.activeTexture(gl.TEXTURE0);
      stale = true;
    }
    function publish() {
      if (!stale) return;
      stale = false;
      gl.activeTexture(gl.TEXTURE2);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.activeTexture(gl.TEXTURE0);
    }
    return { colour, publish, release: () => gl.deleteTexture(light) };
  }

  // A 2D integral is enough for a vertically extruded strip. Integrate the
  // light exchanged with a segment of unit height and trace the centre of
  // its reflection cone. Only the two camera layouts need to be sampled.
  function incoming(vertices, rig) {
    const start = (reach - 5) * step,
      finish = (reach + 8) * step;
    const fields = new Float32Array(count * 8);
    const eye = rig.eye * cos(rig.angle[0]);
    const seg = 6;
    for (let i = start; i <= finish; i += 2) {
      const k = i * 16,
        x = vertices[k],
        z = vertices[k + 2];
      const nx = vertices[k + 3],
        nz = vertices[k + 5];
      const vx = -x,
        vz = eye - z;
      const d = nx * vx + nz * vz;
      const inv = 1 / hypot(vx, vz);
      const rx = (2 * d * nx - vx) * inv,
        rz = (2 * d * nz - vz) * inv;
      let nearest = 7,
        image = 0,
        inside = 0,
        outside = 0;
      for (let j = start; j < finish; j += seg) {
        const f = j * 16;
        const dx = vertices[f] - x,
          dz = vertices[f + 2] - z;
        const ex = vertices[f + 16 * seg] - vertices[f],
          ez = vertices[f + 16 * seg + 2] - vertices[f + 2];
        const det = rx * ez - rz * ex;
        const side = dx * rz - dz * rx;
        const signed = dx * ez - dz * ex;
        if (side * det >= 0 && side * det < det * det) {
          const distance = signed / det;
          if (distance > 0.067 && distance < nearest) {
            nearest = distance;
            image = (j + (seg * side) / det) / step - reach;
          }
        }
        const wx = dx + 0.5 * ex,
          wz = dz + 0.5 * ez;
        const l = wx * wx + wz * wz;
        if (l < 0.012 || l > 14) continue;
        const r = sqrt(l);
        const weight =
          ((nx * wx + nz * wz) * abs(signed) * (0.5 / (l + 0.25) + Math.atan(0.5 / r) / r)) / (Math.PI * l);
        if (weight < 0) inside -= weight;
        else outside += weight;
      }
      const at = i * 8;
      for (let f = at; f < at + 16; f += 4) {
        fields[f] = min(0.95, outside);
        fields[f + 1] = min(0.95, inside);
        fields[f + 2] = image;
        fields[f + 3] = nearest;
      }
      if (i > start)
        for (let c = 0; c < 4; c++) {
          const value = (fields[at + c] + fields[at + c - 16]) * 0.5;
          fields[at + c - 8] = fields[at + c - 4] = value;
        }
    }
    return fields;
  }

  function driver(canvas) {
    const graphics = window.StudioGraphics;
    if (graphics?.software) return null;
    const gl = canvas.getContext('webgl2', {
      failIfMajorPerformanceCaveat: true,
      antialias: true,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: 'low-power'
    });
    if (!gl || graphics?.remember(gl)) return null;
    return gl;
  }
  const projectorPair = [vertex, fragment];
  function compile(gl, pair) {
    const program = gl.createProgram();
    for (const [i, type] of [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].entries()) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, pair[i]);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    return program;
  }
  function linked(gl, program) {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log =
        gl.getProgramInfoLog(program) ||
        gl
          .getAttachedShaders(program)
          ?.map((shader) => gl.getShaderInfoLog(shader))
          .join(' ');
      gl.deleteProgram(program);
      throw Error(log || 'Film program unavailable');
    }
    return program;
  }
  async function prepare(canvas) {
    const gl = driver(canvas);
    if (!gl) return { gl };
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    const pairs = [projectorPair, glassPair];
    const programs = new Map(pairs.map((pair) => [pair, compile(gl, pair)]));
    const pending = Array.from(programs.values());
    // Link status can force a blocking wait even if the effect is offscreen.
    // Poll only the nonblocking flag and keep the page interactive.
    if (parallel) {
      while (pending.some((p) => !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR))) {
        if (gl.isContextLost()) throw Error('Film context lost while preparing');
        await new Promise((done) => setTimeout(done, document.hidden ? 100 : 12));
      }
    } else {
      await new Promise((done) => setTimeout(done, 0));
    }
    return { gl, programs };
  }
  function gpu(canvas, items, setup) {
    const gl = setup ? setup.gl : driver(canvas);
    if (!gl || gl.isContextLost()) return null;
    function link(pair) {
      const ready = setup?.programs?.get(pair);
      if (ready) setup.programs.delete(pair);
      return linked(gl, ready || compile(gl, pair));
    }
    const program = link(projectorPair);
    const lensPass = groundGlass(gl, canvas, link);
    gl.useProgram(program);
    const u = {};
    for (const key of [
      'turn',
      'photo',
      'inscription',
      'origin',
      'eye',
      'lens',
      'focus',
      'crop',
      'gate',
      'pitch',
      'number',
      'total',
      'mount',
      'start',
      'contact',
      'tilt',
      'flatness',
      'sweep',
      'alpha',
      'mouseSlant',
      'filmAt',
      'shutter',
      'projector',
      'roomRoll',
      'protect',
      'seam',
      'height',
      'layer',
      'lamp',
      'night',
      'intensity',
      'openFrame'
    ]) {
      u[key] = gl.getUniformLocation(program, key);
    }
    gl.uniform1i(u.photo, 0);
    gl.uniform1i(u.inscription, 1);
    gl.uniform1i(u.roomRoll, 2);
    const colours = reflectionRoll(gl, items);
    gl.uniform1f(u.pitch, pitch);
    gl.uniform1f(u.gate, gate);
    gl.uniform1f(u.total, items.length);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clearColor(0, 0, 0, 0);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const maxAnisotropy = aniso ? min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const k of [0, 1, 2]) {
      gl.enableVertexAttribArray(k);
      gl.vertexAttribPointer(k, k === 2 ? 2 : 3, gl.FLOAT, false, 32, k * 12);
    }
    const occlusion = gl.createBuffer();
    let previousMesh;
    gl.bindBuffer(gl.ARRAY_BUFFER, occlusion);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 16, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    function texture(image) {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxAnisotropy);
      return t;
    }
    // The frame lettering lives on the film, not in screen space.
    gl.activeTexture(gl.TEXTURE1);
    const rebate = texture(typeForFilm(items));
    gl.activeTexture(gl.TEXTURE0);
    const stock = document.createElement('canvas');
    stock.width = stock.height = 4;
    const cc = stock.getContext('2d');
    cc.fillStyle = '#242d30';
    cc.fillRect(0, 0, 4, 4);
    const blank = texture(stock);
    const plates = items.map(() => null),
      fits = items.map(fitPhoto);

    function upload(i, source) {
      const plate = texture(source);
      if (plates[i]) gl.deleteTexture(plates[i]);
      colours.colour(i, source, fits[i]);
      plates[i] = plate;
    }
    function prepare(vertices, rig) {
      if (previousMesh !== vertices) {
        previousMesh = vertices;
        gl.bindBuffer(gl.ARRAY_BUFFER, occlusion);
        gl.bufferData(gl.ARRAY_BUFFER, incoming(vertices, rig), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      lensPass.prepare();
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
    }
    function update(vertices) {
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices);
    }
    let cleared = false;
    function render(view, state) {
      if (state.passage?.alpha === 0) {
        if (!cleared) gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        cleared = true;
        return;
      }
      cleared = false;
      const { turn, scale, cx, cy, eye, w, h } = view;
      const { frame, flatness = 0, rects, mouseX = 0, bend = 0, draw = 0 } = state;
      colours.publish();
      gl.uniform1f(u.mouseSlant, 0.03 * mouseX + 0.019 * bend);
      gl.uniform1f(u.filmAt, mod(frame, items.length));
      gl.uniform1f(u.shutter, state.shutter || 0);
      gl.uniform2f(u.projector, state.beam || 0, state.running || 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(u.turn, false, turn);
      gl.uniform2f(u.origin, (2 * cx) / w - 1, 1 - (2 * cy) / h);
      gl.uniform2f(u.lens, (2 * scale) / w, (2 * scale) / h);
      gl.uniform1f(u.eye, eye);
      gl.uniform1f(u.sweep, 0.117 * mouseX + 0.046 * bend - 0.141 * draw);
      const { cut, passage } = state;
      gl.uniform1f(u.flatness, flatness);
      gl.uniform2f(u.tilt, 0, 0);
      gl.uniform1f(u.alpha, cut ? max(0, 1 - 3.7 * cut.t) : 1);
      gl.uniform1f(u.openFrame, 0);
      gl.uniform1f(u.protect, passage ? passage.aperture : -1);
      const center = round(frame),
        half = items.length >> 1;
      const change = cut?.t ?? flatness;
      const open = 1 - min(1, change * 7.5);
      const defocus = open > 0 && lensPass.begin();
      const floorMix = 1 - min(1, (cut?.t ?? flatness) * 3.4);
      gl.uniform1i(u.layer, 0);
      const night = document.documentElement.dataset.theme === 'dark';
      gl.uniform1f(u.night, night ? 1 : 0);
      if (floorMix > 0) {
        gl.uniform1f(u.height, 0.063 + draw * 0.021);
        gl.uniform4f(u.lamp, -0.975 + mouseX * 0.12, 5.91, -4.19, 0.391);
        gl.uniform3f(u.intensity, 0.199, 0.092, 0.143);
        gl.uniform1f(u.alpha, floorMix);
        gl.uniform1f(u.flatness, 0);
        gl.uniform1f(u.start, -frame % 1);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.blendEquation(gl.MAX);
        const from = (reach - 7) * step * 2,
          len = 18 * step * 2;
        for (const layer of [1, 2]) {
          gl.uniform1i(u.layer, layer);
          gl.drawArrays(gl.TRIANGLE_STRIP, from, len);
        }
        gl.blendEquation(gl.FUNC_ADD);
        gl.uniform1i(u.layer, 3);
        gl.uniform1f(u.start, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, from, len);
        gl.disable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        gl.uniform1i(u.layer, 0);
        gl.uniform1f(u.alpha, cut ? max(0, 1 - 3.7 * cut.t) : 1);
        gl.uniform1f(u.flatness, flatness);
      }

      const left = flatness && !passage ? center - half : center - (w / h > 2.7 ? 7 : 5);
      const right = flatness && !passage ? center + half : center + (w / h > 2.23 ? 11 : 8);
      const seam = round((reach + (eye === narrow.eye ? 1.085 : 1.68)) * step);
      const join = round(0.39 * step);
      function filmRun(from, to, includeActive, soften) {
        gl.uniform1f(u.seam, soften ? seam / step - reach : 100);

        // When the gate opens, render the chosen frame last. The outer
        // rebate fades while the full, uncropped source meets the new page.
        for (let k = left; k <= right + (cut && includeActive ? 1 : 0); k++) {
          const chosen = k > right;
          if (cut && !chosen && (k === center || cut.t > 0.272)) continue;
          const j = chosen ? center : k;
          const i = mod(j, items.length),
            fit = fits[i];
          const start = j - frame - 0.5;
          const first = max(from, floor((start + reach) * step) - 1);
          const end = min(to, ceil((start + 1 + reach) * step) + 2);
          if (end <= first) continue;
          if (passage) {
            const delta = j - passage.index;
            if (delta && passage.loose <= 0) continue;
            const width = passage.width / 0.974,
              height = passage.height / (1 - 2 * gate);
            const c = cos(passage.angle),
              s = sin(passage.angle);
            const cx = passage.left + passage.width * 0.5 + width * delta * c;
            const cy = passage.top + passage.height * 0.5 + width * delta * s;
            gl.uniform4f(
              u.contact,
              (2 * cx - width * c) / w - 1,
              1 - (2 * cy - height * c) / h,
              (2 * width * c) / w,
              (-2 * height * c) / h
            );
            gl.uniform2f(u.tilt, (-2 * height * s) / w, (-2 * width * s) / h);
            gl.uniform1f(u.openFrame, delta ? 0 : passage.amount);
            gl.uniform1f(u.alpha, delta ? passage.loose : passage.alpha);
          } else if (chosen) {
            const { rect: r, t } = cut;
            const fw = (r.width / 0.974) * (fit.mount[0] ? fit.crop[0] : 1);
            const fh = (r.height / (1 - 2 * gate)) * (fit.mount[0] ? fit.crop[1] : 1);
            // Resolve both axes in CSS pixels before projection. This keeps
            // the slant of a loose print independent of the viewport ratio.
            const a = r.angle || 0,
              c = cos(a),
              s = sin(a);
            gl.uniform4f(
              u.contact,
              (2 * r.left + r.width - fw * c) / w - 1,
              1 - (2 * r.top + r.height - fh * c) / h,
              (2 * fw * c) / w,
              (-2 * fh * c) / h
            );
            gl.uniform2f(u.tilt, (-2 * fh * s) / w, (-2 * fw * s) / h);
            gl.uniform1f(u.flatness, t);
            gl.uniform1f(u.openFrame, t);
            gl.uniform1f(u.alpha, 1);
            gl.depthFunc(gl.ALWAYS);
          } else if (flatness && rects) {
            // Only the chosen section unfolds into the work index.
            // Neighbouring frames stay curved as the strip recedes.
            const r = rects[i];
            if (!r && flatness > 0.38) continue;
            gl.uniform1f(u.alpha, r ? 1 : max(0, 1 - 2.64 * flatness));
            gl.uniform1f(u.flatness, r ? flatness : 0);
            if (r) {
              gl.uniform4f(
                u.contact,
                (2 * r.left) / w - 1,
                1 - (2 * r.top) / h,
                (2 * r.width) / w,
                (-2 * r.height) / h
              );
            }
          }
          gl.bindTexture(gl.TEXTURE_2D, plates[i] || blank);
          gl.uniform1f(u.number, i);
          gl.uniform1f(u.start, start);
          gl.uniform2fv(u.crop, fit.crop);
          gl.uniform2fv(u.focus, fit.focus);
          gl.uniform3fv(u.mount, fit.mount);
          gl.drawArrays(gl.TRIANGLE_STRIP, first * 2, (end - first) * 2);
          if (chosen) gl.depthFunc(gl.LEQUAL);
        }
      }
      if (defocus) {
        filmRun(seam, count, false, false);
        lensPass.finish(view, open);
        gl.useProgram(program);
        gl.enable(gl.BLEND);
        filmRun(0, seam + join, true, true);
        gl.disable(gl.BLEND);
      } else {
        filmRun(0, count, true, false);
      }
    }
    function release() {
      gl.deleteBuffer(occlusion);
      colours.release();
      lensPass.release();
      for (const plate of [...plates, blank, rebate]) if (plate) gl.deleteTexture(plate);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    }
    return { prepare, update, render, upload, release };
  }

  // CPU projection keeps the same controls and the same path even when
  // WebGL is disabled. Cache the print; never reprocess a photograph on drag.
  // Canvas fallback for the viewing table. Sweep successive soft bands
  // beneath the front edge and cut the same twelve pinholes per frame.
  function paperLight() {
    const panel = document.createElement('canvas');
    const paint = panel.getContext('2d');
    const temp = [0, 0, 0];
    return (ctx, data, view, state) => {
      const { w, h, scale } = view;
      const quality = min(0.48, 668 / w);
      const width = ceil(w * quality),
        height = ceil(h * quality);
      if (panel.width !== width || panel.height !== height) {
        panel.width = width;
        panel.height = height;
      }
      paint.setTransform(quality, 0, 0, quality, 0, 0);
      paint.clearRect(0, 0, w, h);
      const dark = document.documentElement.dataset.theme === 'dark';
      const ground = 0.063 + 0.021 * (state.draw || 0);
      const start = -6,
        stop = view.eye === narrow.eye ? 1.08 : 1.65;
      const lampX = -0.975 + (state.mouseX || 0) * 0.12;
      function floorPoint(u, v) {
        const p = (u + reach) * step;
        const a = floor(p) * 16,
          k = p - floor(p);
        const x = data[a] + k * (data[a + 16] - data[a]);
        const z = data[a + 2] + k * (data[a + 18] - data[a + 2]);
        const d = (ground + 1 - v) / (5.41 + v);
        temp[0] = x + (x - lampX) * d;
        temp[1] = -0.5 - ground;
        temp[2] = z + (z + 4.19) * d;
        return pointAt(temp, 0, view);
      }
      const lines = ceil((stop - start) * 12);
      function trace(v, forward) {
        for (let j = 0; j <= lines; j++) {
          const u = forward ? start + j / 12 : stop - j / 12;
          const fraction = clamp((stop - u) * 3, 0, 1);
          const [x, y] = floorPoint(u, 1 - (1 - v) * fraction);
          paint.lineTo(x, y);
        }
      }
      paint.fillStyle = dark ? '#000305' : '#1e2c39';
      paint.globalAlpha = dark ? 0.016 : 0.0076;
      for (let band = 0; band < 26; band++) {
        paint.beginPath();
        trace(1, true);
        trace(0.112 + 0.0334 * band, false);
        paint.closePath();
        paint.fill();
      }
      const cycle = (state.frame + 0.006) * 12;
      paint.globalAlpha = dark ? 0.095 : 0.66;
      paint.fillStyle = '#dceaff';
      paint.globalCompositeOperation = dark ? 'source-over' : 'destination-out';
      paint.beginPath();
      for (let j = ceil(start * 12 + cycle); j < stop * 12 + cycle; j++) {
        const u = (j + 0.5 - cycle) / 12;
        const [x, y] = floorPoint(u, 1 - gate * 0.51);
        if (x < -12 || x > w + 12) continue;
        const [x2, y2] = floorPoint(u + 0.014, 1 - gate * 0.51);
        paint.moveTo(x, y);
        paint.ellipse(x, y, 0.018 * scale, 0.0055 * scale, Math.atan2(y2 - y, x2 - x), 0, Math.PI * 2);
      }
      paint.fill();
      paint.globalAlpha = 1;
      paint.globalCompositeOperation = 'source-over';
      paint.globalCompositeOperation = 'destination-in';
      const fade = paint.createLinearGradient(0, view.cy + 0.28 * scale, 0, view.cy + 0.872 * scale);
      fade.addColorStop(0, '#000');
      fade.addColorStop(0.46, '#000');
      fade.addColorStop(1, '#0000');
      paint.fillStyle = fade;
      paint.fillRect(0, 0, w, h);
      paint.globalCompositeOperation = 'source-over';
      ctx.save();
      if ('filter' in ctx) ctx.filter = 'blur(' + max(0.9, scale * 0.0056).toFixed(1) + 'px)';
      ctx.drawImage(panel, 0, 0, w, h);
      ctx.restore();
    };
  }

  function cpu(canvas, items) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const plates = new Map(),
      lit = new Map();
    const meter = document.createElement('canvas');
    meter.width = 12;
    meter.height = 8;
    const sensor = meter.getContext('2d', { willReadFrequently: true });
    const gain = new Float32Array(items.length);
    let running = 0;
    const ink = typeForFilm(items, '#efb26c');
    const illuminate = paperLight();
    let vertices;
    function upload(i, image) {
      const width = clamp(image.width || image.naturalWidth, 384, 1024),
        height = round(width / pitch);
      const entry = items[i],
        fit = fitPhoto(entry);
      const tex = document.createElement('canvas');
      tex.width = width;
      tex.height = height;
      const c = tex.getContext('2d');
      c.fillStyle = '#11161b';
      c.fillRect(0, 0, width, height);
      c.globalCompositeOperation = 'screen';
      c.globalAlpha = 0.91;
      c.drawImage(ink, 0, i * 128, 1536, 64, 0, 0, width, gate * height);
      c.drawImage(ink, 0, i * 128 + 64, 1536, 64, 0, (1 - gate) * height, width, gate * height);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
      for (let k = 0; k < 12; k++) {
        const x = width * ((k + 0.5) / 12 - 0.006);
        for (const y of [gate * 0.51, 1 - gate * 0.51]) {
          c.clearRect(x - 0.0176 * height, (y - 0.0161) * height, 0.0352 * height, 0.0322 * height);
        }
      }
      const fw = 0.974 * width,
        fh = (1 - 2 * gate) * height;
      c.save();
      c.translate(width * 0.013, height * gate);
      c.beginPath();
      c.rect(0, 0, fw, fh);
      c.clip();
      c.fillStyle = entry.picture.mount || '#293235';
      c.fillRect(0, 0, fw, fh);
      const dw = fw / fit.crop[0],
        dh = fh / fit.crop[1];
      c.drawImage(image, fw * 0.5 - dw * fit.focus[0], fh * 0.5 - dh * fit.focus[1], dw, dh);
      c.restore();
      plates.set(i, tex);
      lit.delete(i);
      // Sample the same crop as the projector. A restricted canvas can
      // omit the exposure correction without disabling the artwork.
      try {
        sensor.drawImage(tex, width * 0.013, height * gate, fw, fh, 0, 0, meter.width, meter.height);
        const pixels = sensor.getImageData(0, 0, meter.width, meter.height).data;
        let sum = 0;
        for (let p = 0; p < pixels.length; p += 4)
          sum += 0.2126 * pixels[p] + 0.7152 * pixels[p + 1] + 0.0722 * pixels[p + 2];
        const average = sum / (meter.width * meter.height * 255);
        gain[i] = clamp(((0.41 - average) * 0.63) / (average < 0.41 ? 1 - average : average), -0.34, 0.32);
      } catch {
        gain[i] = 0;
      }
    }
    function prepare(data) {
      vertices = data;
      lit.clear();
    }
    // Shade the entire emulsion before slicing it. Painting a translucent
    // layer over each triangle separately leaves hairlines at the joins.
    function litPlate(i, relative, view) {
      const source = plates.get(i);
      if (!source) return;
      const phase = round(relative * 62);
      const existing = lit.get(i);
      const angle = round(view.turn[2] * 24);
      if (existing?.phase === phase && existing.angle === angle && existing.running === running)
        return existing.sheet;
      const sheet = existing?.sheet || document.createElement('canvas');
      if (!existing) {
        sheet.width = source.width;
        sheet.height = source.height;
        if (lit.size >= (view.w / view.h > 2.4 ? 14 : 9)) lit.delete(lit.keys().next().value);
      }
      const ctx = sheet.getContext('2d');
      const lamp = ctx.createLinearGradient(0, 0, sheet.width, 0);
      for (let k = 0; k <= 40; k++) {
        const x = k / 40;
        const n = clamp(round((phase / 62 + x - 0.5 + reach) * step), 0, count - 1) * 16;
        const nx = vertices[n + 3],
          nz = vertices[n + 5],
          depth = -vertices[n + 2];
        const rx = view.turn[2] * view.eye - vertices[n];
        const rz = view.turn[8] * view.eye + depth;
        const border = 2 * Math.atan2(nx, nz) - Math.atan2(rx, rz);
        const incidence = abs((nx * rx + nz * rz) / hypot(rx, rz));
        const area = (v, t) => exp(-(v * v) / (t * t));
        const gloss =
          0.09 * area(border + 0.86, 0.21) +
          0.132 * area(border - 1.09, 0.185) +
          0.105 * area(1 - incidence, 0.24);
        const shade = clamp(0.052 * depth + 0.093 * (1 - incidence) + 0.043 * (1 - nz) - gloss, -0.18, 0.51);
        const ink = shade > 0 ? '9,18,23' : '203,225,245';
        lamp.addColorStop(x, 'rgba(' + ink + ',' + abs(shade).toFixed(4) + ')');
      }
      ctx.globalCompositeOperation = 'copy';
      ctx.drawImage(source, 0, 0);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, sheet.width, sheet.height);
      if (running && gain[i]) {
        ctx.fillStyle = gain[i] > 0 ? '#fdf6ec' : '#131318';
        ctx.globalAlpha = abs(gain[i]) * running;
        ctx.fillRect(
          0.013 * sheet.width,
          gate * sheet.height,
          0.974 * sheet.width,
          (1 - 2 * gate) * sheet.height
        );
        ctx.globalAlpha = 1;
      }
      lit.set(i, { sheet, phase, angle, running });
      return sheet;
    }
    function render(view, state) {
      const { frame } = state,
        { w, h } = view;
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      ctx.clearRect(0, 0, w, h);
      illuminate(ctx, vertices, view, state);
      running = state.running || 0;
      const segments = [],
        inc = view.w < 700 ? 6 : 4;
      // Each quad is split along its diagonal. Drawing rear-facing quads
      // first leaves the perforations clear through every turn.
      const extra = view.w / view.h > 2.23 ? 3 : 0;
      for (let k = step * (reach - 4 - extra); k < step * (reach + 8 + extra); k += inc) {
        const n = k * 16;
        const a = pointAt(vertices, n, view),
          b = pointAt(vertices, n + 8, view);
        const c = pointAt(vertices, n + inc * 16, view),
          d = pointAt(vertices, n + inc * 16 + 8, view);
        if (min(a[0], b[0], c[0], d[0]) > w + 2 || max(a[0], b[0], c[0], d[0]) < -2) continue;
        const pos = k / step - reach + frame + 0.5;
        segments.push({ a, b, c, d, pos, z: (a[2] + b[2] + c[2] + d[2]) * 0.25 });
      }
      segments.sort((a, b) => a.z - b.z);
      function span(p, q, r, s, u0, u1) {
        const k = floor(u0 + 1e-8);
        const plate = litPlate(mod(k, items.length), k - frame, view);
        if (!plate) return;
        const base = (u0 - floor(u0 + 1e-8)) * plate.width,
          len = (u1 - u0) * plate.width;
        if (len < 0.001) return;
        function tri(a, b, c, rev) {
          // Clip to a slightly expanded triangle; the normal of a long
          // sloped edge is not the vector to the triangle's centroid.
          const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
          if (abs(area) < 0.0001) return;
          const signOut = area > 0 ? 1 : -1;
          function out(v, u) {
            const dx = u[1] - v[1],
              dy = v[0] - u[0],
              r = signOut / (hypot(dx, dy) || 1);
            return [dx * r, dy * r];
          }
          const e = out(a, b),
            f = out(b, c),
            g = out(c, a);
          function corner(v, p, q) {
            const k = min(350, 0.86 / max(0.0001, 1 + p[0] * q[0] + p[1] * q[1]));
            ctx.lineTo(v[0] + k * (p[0] + q[0]), v[1] + k * (p[1] + q[1]));
          }
          ctx.save();
          ctx.beginPath();
          corner(a, g, e);
          corner(b, e, f);
          corner(c, f, g);
          ctx.closePath();
          ctx.clip();
          const sign = rev ? -1 : 1;
          ctx.transform(
            ((b[0] - a[0]) / len) * sign,
            ((b[1] - a[1]) / len) * sign,
            ((c[0] - a[0]) / plate.height) * sign,
            ((c[1] - a[1]) / plate.height) * sign,
            a[0],
            a[1]
          );
          const xp = -base - (rev ? len : 0),
            yp = rev ? -plate.height : 0;
          if (base < 0.01) ctx.drawImage(plate, 0, 0, 1, plate.height, xp - 2, yp, 2.3, plate.height);
          if (plate.width - base - len < 0.01)
            ctx.drawImage(
              plate,
              plate.width - 1,
              0,
              1,
              plate.height,
              xp + plate.width - 0.3,
              yp,
              2.3,
              plate.height
            );
          ctx.drawImage(plate, xp, yp);
          ctx.restore();
        }
        tri(p, r, q, false);
        tri(s, q, r, true);
      }
      for (const { a, b, c, d, pos } of segments) {
        const next = pos + inc / step,
          threshold = floor(pos) + 1;

        if (next > threshold) {
          const mix = (p, q) => p.map((v, i) => v + ((q[i] - v) * (threshold - pos)) / (next - pos));
          const t = mix(a, c),
            u = mix(b, d);
          span(a, b, t, u, pos, threshold);
          span(t, u, c, d, threshold, next);
        } else span(a, b, c, d, pos, next);
      }
      if (state.beam > 0) {
        const { cx, cy, scale } = view;
        ctx.save();
        ctx.globalCompositeOperation = 'source-atop';
        ctx.globalAlpha = state.beam;
        const cone = ctx.createRadialGradient(cx, cy, 0, cx, cy, 0.968 * scale);
        cone.addColorStop(0, '#ffebc742');
        cone.addColorStop(0.49, '#ffe9b51f');
        cone.addColorStop(0.545, '#ffe8bb31');
        cone.addColorStop(0.6, '#15121051');
        cone.addColorStop(1, '#0a0c1294');
        ctx.fillStyle = cone;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }
    return {
      prepare,
      upload,
      render,
      release: () => {
        plates.clear();
        lit.clear();
      }
    };
  }

  function create(canvas, items, force2D = false, setup = null) {
    let renderer,
      flat = false;
    if (!force2D) {
      try {
        renderer = gpu(canvas, items, setup);
      } catch (error) {
        console.warn('Film renderer:', error.message);
      }
    }
    if (!renderer) {
      flat = true;
      if (canvas.getContext('2d') === null) return null;
      renderer = cpu(canvas, items);
    }
    let rig = null,
      vertices,
      flex,
      w = 0,
      h = 0,
      lastView,
      lastFrame;
    function resize() {
      const width = canvas.clientWidth,
        height = canvas.clientHeight;
      if (!width || !height) return false;
      const small = width / height < 0.8;
      const budget = flat ? 1850000 : small ? 1800000 : 4300000;
      const ratio = min(devicePixelRatio || 1, flat ? 1.36 : 2, sqrt(budget / (width * height)));
      const nw = round(width * ratio),
        nh = round(height * ratio);
      if (w === width && h === height && canvas.width === nw && canvas.height === nh) return true;
      w = width;
      h = height;
      canvas.width = nw;
      canvas.height = nh;
      const layout = small ? narrow : wide;
      if (layout !== rig) {
        rig = layout;
        vertices = mesh(rig);
        flex = stripMotion(vertices, rig);
      }
      renderer.prepare(vertices, rig);
      if (lastFrame == null) lastFrame = items.length - 1;
      lastView = project(rig, {}, w, h);
      return true;
    }
    function draw(state) {
      if (!rig && !resize()) return;
      lastView = project(rig, state, w, h);
      if (flex(clamp(state.bend || 0, -1, 1))) renderer.update?.(vertices);
      lastFrame = state.frame;
      renderer.render(lastView, state);
    }
    return {
      resize,
      draw,
      flat,
      release: renderer.release,
      upload: renderer.upload,
      get span() {
        return lastView?.scale * pitch || w * 0.4;
      },
      subtitle(n) {
        if (
          !lastView ||
          !vertices ||
          lastView.passage ||
          w < 770 ||
          h < 445 ||
          abs(n - lastFrame) > 1.1 ||
          abs(n - lastFrame) < 0.85
        )
          return null;
        const points = [];
        // Interpolate the two edges of the same bent strip used for
        // picking. Do not project lettering through a nearer exposure.
        for (let i = -44; i <= 44; i += 4) {
          const base = round((reach + n - lastFrame) * step + i) * 16;
          const a = pointAt(vertices, base, lastView);
          const b = pointAt(vertices, base + 8, lastView);
          const y = b[1] * 0.793 + a[1] * 0.207;
          const x = b[0] * 0.793 + a[0] * 0.207;
          if (x > 9 && x < w - 9) points.push([x, y]);
        }
        if (points.length < 5) return null;
        const width = points.at(-1)[0] - points[0][0];
        if (width < 114) return null;
        const [x, y] = points[floor(points.length * 0.5)];
        if (pick(vertices, lastView, lastFrame, x, y) !== n) return null;
        const path = points.map((pair) => pair.map((v) => v.toFixed(2)).join(' '));
        return { width, d: 'M' + path.join('L') };
      },
      hit(x, y) {
        return pick(vertices, lastView, lastFrame, x, y);
      }
    };
  }
  // A first visit can already show a complete photograph while its
  // neighbours are decoding. Reuse the very same geometry to pick it.
  function pickPrint(rect, initial, x, y, opening = false) {
    const rig = rect.width / rect.height < 0.8 ? narrow : wide;
    const state = opening ? leader(initial, 0) : { frame: initial };
    const data = mesh(rig);
    const view = project(rig, state, rect.width, rect.height);
    return pick(data, view, state.frame, x - rect.left, y - rect.top);
  }
  window.Projection = {
    create,
    fitPhoto,
    pickPrint,
    leader,
    leadTime: duration,
    prepare
  };
})();
