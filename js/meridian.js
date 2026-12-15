/* The same globe on a two-dimensional canvas, for browsers without a
   WebGL context. Intersect each sightline with the curling map. The
   relief, pin projection, lens, polar inclination and drag all come from
   the live atlas. No substitute pictures of another part of the world. */
(() => {
  'use strict';
  const { PI, cos, sin, abs, sqrt, min, max, round, asin, atan2 } = Math;
  const clamp = (x) => min(1, max(0, x));
  const soft = (t) => {
    const u = clamp(t);
    return u * u * (3 - 2 * u);
  };
  const line = (x) => abs(x - round(x));

  // The instrument passes behind the globe near the south pole. Test each
  // engraved segment against the circle of tangency, in camera coordinates.
  function meridian(ctx, view, state, factor, orbit, eye) {
    const a = soft((view.curve - 0.73) / 0.204);
    if (a <= 0) return;
    const r = view.r * factor;
    const m = orbit(0, state.lat, state.roll);
    const tangency = 1 / (1 - 1 / (eye * eye));
    function project(u, v, z = 0) {
      const depth = m[2] * u + m[5] * v + m[8] * z;
      const k = 1 / (1 - depth / eye);
      const x = (m[0] * u + m[3] * v + m[6] * z) * k;
      const y = -(m[1] * u + m[4] * v + m[7] * z) * k;
      return { x: r * x, y: r * y, seen: depth > 1 / eye || x * x + y * y >= tangency };
    }
    ctx.save();
    ctx.translate(view.cx * factor, view.cy * factor);
    ctx.globalAlpha = a;
    ctx.lineJoin = 'round';
    const brass = ctx.createLinearGradient(-r * 0.85, -r * 0.93, r * 0.06, r * 0.9);
    const ink = [
      '#55391d',
      '#ab8149',
      '#ebc988',
      '#bb8951',
      '#92643b',
      '#c79a57',
      '#a07339',
      '#725232',
      '#bd864a'
    ];
    for (let i = 0; i < ink.length; i++) brass.addColorStop(i / (ink.length - 1), ink[i]);
    function band(radius, width, colour) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = max(width * r, 0.54);
      ctx.beginPath();
      let active = false;
      for (let j = 0; j <= 256; j++) {
        const v = (PI * j) / 256;
        const pt = project(-sin(v) * radius, cos(v) * radius);
        if (pt.seen && active) ctx.lineTo(pt.x, pt.y);
        else if (pt.seen) ctx.moveTo(pt.x, pt.y);
        active = pt.seen;
      }
      ctx.stroke();
    }
    band(1.094, 0.065, '#50341c');
    band(1.094, 0.052, brass);
    band(1.118, 0.008, '#ebcd90');
    band(1.098, 0.003, '#f4cd8d');
    ctx.lineWidth = max(0.0029 * r, 0.64);
    ctx.strokeStyle = '#462e18dc';
    ctx.beginPath();
    for (let j = 0; j <= 180; j += 2) {
      const t = (j * PI) / 180,
        d = j % 10 ? 1.087 : 1.109;
      const u = project(-1.069 * sin(t), 1.069 * cos(t));
      const v = project(-d * sin(t), d * cos(t));
      if (!u.seen && !v.seen) continue;
      ctx.moveTo(u.x, u.y);
      ctx.lineTo(v.x, v.y);
    }
    ctx.stroke();
    const studs = [
      [0.995, 0.036],
      [1, 0.054],
      [1.006, 0.057],
      [1.019, 0.049],
      [1.022, 0.022],
      [1.082, 0.018],
      [1.102, 0.041],
      [1.118, 0.043],
      [1.126, 0.022],
      [1.134, 0.034],
      [1.149, 0.032],
      [1.164, 0.019],
      [1.168, 0.005]
    ];
    for (const side of [-1, 1]) {
      const u = project(0, side * 1.104);
      if (!u.seen) continue;
      const A = project(-0.045, side * 1.105),
        B = project(0.046, side * 1.105);
      const grad = ctx.createLinearGradient(A.x, A.y, B.x, B.y);
      const vals = ['#3e2814', '#875322', '#f0d495', '#a87e42', '#583516', '#896439'];
      for (let j = 0; j < vals.length; j++) grad.addColorStop(j / (vals.length - 1), vals[j]);
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#63411d';
      ctx.lineWidth = 0.37;
      ctx.beginPath();
      for (const sign of [-1, 1])
        for (let j = 0; j < studs.length; j++) {
          const [z, s] = studs[sign < 0 ? j : studs.length - 1 - j];
          const v = project(s * sign, z * side);
          if (sign === -1 && j === 0) ctx.moveTo(v.x, v.y);
          else ctx.lineTo(v.x, v.y);
        }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function build(canvas, field, projection) {
    const { layout, orbit, eye } = projection;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return null;
    canvas.dataset.engine = 'canvas';
    const { width: cols, height: rows, data } = field;
    let w = 1,
      h = 1,
      frame;
    const resize = (width, height) => {
      w = width;
      h = height;
    };
    const dispose = () => {
      canvas.width = 1;
      canvas.height = 1;
      frame = null;
    };
    function draw(state) {
      const view = layout(w, h, state);
      const { rotation: m, curve: a } = view;
      const pixels = max(1, w * h);
      const factor = min(max(1.16, devicePixelRatio || 1), sqrt(197000 / pixels));
      const W = max(1, round(w * factor)),
        H = max(1, round(h * factor));
      if (!frame || frame.width !== W || frame.height !== H) {
        canvas.width = W;
        canvas.height = H;
        frame = ctx.createImageData(W, H);
      }
      const dst = frame.data;
      dst.fill(0);
      const R = view.r * factor,
        cx = view.cx * factor,
        cy = view.cy * factor;
      // Undo the instrument's rotation and vertical squash, then cast
      // the same sightline through the bent map in the unit sphere's
      // coordinates. The smaller root is its visible face.
      const flat = a < 0.0008;
      const poles = a + 0.9 * a * (1 - a);
      const vertical = flat ? 1 : sin(poles * PI * 0.5) / sin(a * PI * 0.5);
      const ox = m[2] * a * eye,
        oy = m[5] * a * eye * vertical,
        oz = m[8] * a * eye + 1 - a * a;
      const C = ox * ox + oy * oy + oz * oz - 1;
      const night = state.dark;
      const dark = night ? 0.98 : 0.72;
      const lightness = 1 - 0.74 * (1 - soft((a - 0.014) / 0.246));
      const sample = max(1, min(4, round((cols / (2 * PI * R)) * 0.63)));
      const rowStep = sample * cols;
      const edge0 = cols - 1.000001;
      const width = 0.93 / max(1, view.r);
      const Lx = -0.55,
        Ly = 0.611,
        Lz = 0.568;
      const eastX = m[0] * Lx + m[1] * Ly + m[2] * Lz;
      const eastY = m[3] * Lx + m[4] * Ly + m[5] * Lz;
      const eastZ = m[6] * Lx + m[7] * Ly + m[8] * Lz;
      for (let row = 0; row < H; row++) {
        const sy = (cy - row - 0.5) / R;
        for (let col = 0; col < W; col++) {
          const sx = (col + 0.5 - cx) / R;
          let nx = 0,
            ny = 0,
            nz = 1,
            angle = sx,
            lat = sy,
            front = 1;
          let xx = 0,
            yy = 0,
            zz = 1;
          if (!flat) {
            const vx = m[0] * sx + m[1] * sy - m[2] * eye;
            const vy = (m[3] * sx + m[4] * sy - m[5] * eye) * vertical;
            const vz = m[6] * sx + m[7] * sy - m[8] * eye;
            const D = vx * vx + vy * vy + vz * vz;
            const B = -(vx * ox + vy * oy + vz * oz);
            const delta = B * B - C * D;
            if (delta <= 0 || B < 0) continue;
            const root = C / (B + sqrt(delta));
            xx = ox + vx * root;
            yy = oy + vy * root;
            zz = oz + vz * root;
            nx = m[0] * xx + m[3] * yy + m[6] * zz;
            ny = m[1] * xx + m[4] * yy + m[7] * zz;
            nz = m[2] * xx + m[5] * yy + m[8] * zz;
            lat = asin(min(1, max(-1, yy))) / poles;
            angle = atan2(xx, zz) / a;
            front = sqrt(delta / D);
          }
          if (abs(angle) > PI || abs(lat) > PI * 0.5) continue;
          const u = angle / (2 * PI) + 0.5,
            v = 0.5 - lat / PI;
          const X = min(edge0, max(0, u * cols - 0.5)),
            Y = max(0, min(rows - 1.00001, v * rows - 0.5));
          const i = X | 0,
            j = Y | 0,
            idx = j * cols + i;
          const tx = X - i,
            ty = Y - j;
          const north = data[idx] + tx * (data[idx + 1] - data[idx]);
          const south = data[idx + cols] + tx * (data[idx + cols + 1] - data[idx + cols]);
          const el = north + ty * (south - north);
          // Downsample the relief, preserving pale shorelines and islands.
          const coast = soft((el - 110) / 34);
          const depth = clamp((89 - el) * 0.0122);
          const high = soft((el - 178) / 67);
          const shore = max(0, 1 - abs(127 - el) * 0.019);
          const contrast = 1 - 0.23 * shore;
          const arc = max(0.064, sqrt(max(0, 1 - yy * yy)));
          let uLight = Lx * nx + Ly * ny + Lz * nz;
          if (
            !flat &&
            idx >= rowStep &&
            idx < data.length - rowStep &&
            el > 161 &&
            i >= sample &&
            i < cols - sample
          ) {
            // Opposing slopes perpendicular to the east and north tangents.
            const gain = 0.0191 * soft((el - 161) / 18) * soft(front / 0.46);
            const sx = (max(161, data[idx - sample]) - max(161, data[idx + sample])) * gain;
            const sy = (max(161, data[idx + rowStep]) - max(161, data[idx - rowStep])) * gain;
            const along = (eastX * zz - eastZ * xx) / arc;
            const across = eastY * arc - (yy * (eastX * xx + eastZ * zz)) / arc;
            uLight = (uLight + along * sx + across * sy) / sqrt(1 + sx * sx + sy * sy);
          }
          const diffuse = soft((uLight + 0.635) / 1.605),
            bounce = 0.067 * max(0, -ny);
          const grazing = (1 - front) * (1 - front);
          const d = min(line(u * 24) * arc, line(v * 12));
          const thin = min(line(u * 72) * arc, line(v * 36)) / 3;
          const groove = (width * 3.818) / max(0.27, front);
          const hair = soft(1 - d / (groove * 0.88));
          const extra = soft(1 - thin / (groove * 0.431));
          const equator = soft(1 - (abs(v - 0.5) * 12) / (groove * 1.17));
          const grid = (night ? 0.47 : 0.34) * min(1, hair + extra * 0.15 + 0.52 * equator);
          const br = night ? 199 : 206,
            bg = night ? 149 : 193,
            bb = night ? 76 : 158;
          const seaR = night ? 37 - 30 * depth : 47 - 31 * depth;
          const seaG = night ? 67 - 43 * depth : 99 - 43 * depth;
          const seaB = night ? 86 - 49 * depth : 120 - 39 * depth;
          let red = seaR * (1 - coast) + coast * (br + (night ? 55 : 22) * high);
          let green = seaG * (1 - coast) + coast * (bg + (night ? 81 : 27) * high);
          let blue = seaB * (1 - coast) + coast * (bb + (night ? 81 : 51) * high);
          const strength = grid * (1 - 0.51 * coast);
          red += strength * (219 * (1 - coast) - red);
          green += strength * (194 * (1 - coast) - green);
          blue += strength * (141 * (1 - coast) - blue);
          const metallic = clamp(-0.305 * nx + 0.346 * ny + 0.887 * nz);
          const glint = (night ? 54 : 23) * metallic ** 34 * (1 - 0.54 * coast);
          const ambient = 1 - lightness;
          const radial = a > 0 ? grazing * dark * lightness : 0;
          const grain = (((i * 73) ^ (j * 4297) ^ ((i + j) * 391)) & 255) * 0.018 - 2.3;
          const lit = ambient * 0.961 + bounce * lightness;
          const pos = 4 * (row * W + col);
          dst[pos] =
            red * contrast * (lit + (0.247 + 0.854 * diffuse) * lightness) + 53 * radial + glint + grain;
          dst[pos + 1] =
            green * contrast * (lit + (0.345 + 0.789 * diffuse) * lightness) +
            72 * radial +
            glint * 0.96 +
            grain;
          dst[pos + 2] =
            blue * contrast * (lit + (0.397 + 0.714 * diffuse) * lightness) +
            80 * radial +
            glint * 0.84 +
            grain;
          dst[pos + 3] = 255 * min(1, (front * front * R * 0.534) / max(0.06, a));
        }
      }
      ctx.putImageData(frame, 0, 0);
      if (a > 0.3) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        ctx.translate(cx + R * 0.158, cy + R * 1.055);
        ctx.scale(R, 0.229 * R);
        ctx.globalAlpha = soft((a - 0.3) / 0.66) * (night ? 0.51 : 0.34);
        const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.176);
        shade.addColorStop(0, '#0e1413');
        shade.addColorStop(0.39, '#13141355');
        shade.addColorStop(1, '#16161600');
        ctx.fillStyle = shade;
        ctx.fillRect(-1.18, -1.18, 2.36, 2.36);
        ctx.restore();
      }
      meridian(ctx, view, state, factor, orbit, eye);
      return view;
    }
    return { draw, resize, dispose, software: true };
  }
  window.PaperGlobe = { build };
})();
