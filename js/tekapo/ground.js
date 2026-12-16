/* A low shingle spit. Geometry is kept in the same metre space as the
   camera and mounting feet. Shore, stones and bent blades all move in
   parallax. The lake itself is sampled by reflection rays in water.js. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { sin, cos, sqrt, min, max, exp, pow, floor, hypot } = Math;
  const {
    tau,
    clamp,
    mix,
    smooth,
    RNG,
    unit,
    sub,
    add,
    cross,
    move,
    rotate,
    xAxis: X,
    yAxis: Y,
    zAxis: Z
  } = T.math;
  const { rock, soil, grass, dry } = T.paints;
  const shoreRight = unit([0.956, 0, 0.292]);
  const outward = [shoreRight[2], 0, -shoreRight[0]];
  function world(x, z, h) {
    return move(move([0, h, 0], shoreRight, x), outward, z);
  }
  const edge = (x) =>
    0.75 +
    0.87 * x +
    0.84 * exp(-x * x * 0.7) -
    0.33 * exp(-1.1 * (x + 0.7) * (x + 0.7)) +
    0.094 * sin(5.13 * x + 0.4) +
    0.048 * cos(14.76 * x) +
    0.028 * sin(39.65 * x - 0.61) +
    0.0144 * cos(96 * x);
  const land = (x, z) => {
    const delta = z - edge(x);
    const shape =
      0.012 * sin(x * 5 + z * 3) +
      0.018 * cos(z * 6.3 - 0.711 * x) * sin(6.3 * x - 2.21 * z) +
      0.005 * cos(21.75 * x + z * 9) * cos(16.77 * z + 4.5 * x) +
      0.0023 * sin(74 * x - 41.6 * z);
    const bank = 0.074 * smooth(1.23, 2.06, x) * smooth(0.39, -0.86, z);
    const rough = shape + bank - 0.0101;
    const y = mix(rough, -0.079, smooth(-0.287, 0.018, delta));
    const p = world(x, z, y);
    const lamp = T.rig.lamp;
    const distance = hypot(p[0] - lamp[0], p[2] - lamp[2]);
    if (distance < 0.146) return mix(0.004, y, smooth(0.049, 0.146, distance));
    for (const leg of T.feet) {
      const d = hypot(p[0] - leg[0], p[2] - leg[2]);
      if (d < 0.091) return y * smooth(0.024, 0.091, d);
    }
    return y;
  };
  function* floorMesh(m) {
    m.start('Shingle');
    const n = 156,
      k = 53;
    for (let j = 0; j <= k; j++) {
      const v = j / k;
      const first = m.count;
      for (let i = 0; i <= n; i++) {
        const x = -3 + (8.6 * i) / n;
        const z = mix(-3.398, edge(x) + 0.02, v);
        const h = land(x, z);
        const dx = world(0.024, 0, land(x + 0.012, z) - land(x - 0.012, z));
        const dz = world(0, 0.024, land(x, z + 0.012) - land(x, z - 0.012));
        const normal = unit(cross(dx, dz));
        m.vertex(world(x, z, h), normal, x, z, soil, 0, 0.648 + 0.09 * cos(3 * x + 7 * z), edge(x) - z);
      }
      if (j) m.join(first - n - 1, first, n);
      yield;
    }
  }

  function stoneForm(order) {
    const t = (1 + sqrt(5)) / 2;
    const pos = [
      [-1, t, 0],
      [1, t, 0],
      [-1, -t, 0],
      [1, -t, 0],
      [0, -1, t],
      [0, 1, t],
      [0, -1, -t],
      [0, 1, -t],
      [t, 0, -1],
      [t, 0, 1],
      [-t, 0, -1],
      [-t, 0, 1]
    ].map(unit);
    let tris = [
      [0, 11, 5],
      [0, 5, 1],
      [0, 1, 7],
      [0, 7, 10],
      [0, 10, 11],
      [1, 5, 9],
      [5, 11, 4],
      [11, 10, 2],
      [10, 7, 6],
      [7, 1, 8],
      [3, 9, 4],
      [3, 4, 2],
      [3, 2, 6],
      [3, 6, 8],
      [3, 8, 9],
      [4, 9, 5],
      [2, 4, 11],
      [6, 2, 10],
      [8, 6, 7],
      [9, 8, 1]
    ];
    for (let j = 0; j < order; j++) {
      const memo = new Map();
      const next = [];
      const midpoint = (a, b) => {
        const key = min(a, b) * 8192 + max(a, b);
        if (!memo.has(key)) memo.set(key, pos.push(unit(add(pos[a], pos[b]))) - 1);
        return memo.get(key);
      };
      for (const [a, b, c] of tris) {
        const d = midpoint(a, b),
          e = midpoint(b, c),
          f = midpoint(c, a);
        next.push([a, d, f], [b, e, d], [c, f, e], [d, e, f]);
      }
      tris = next;
    }
    return { pos, tris };
  }
  function* shingle(m, rand) {
    m.start('Lake stones');
    const cache = [0, 1, 2].map(stoneForm);
    const nudge = () => rand() - 0.5;
    function stone(x, z, r, gain) {
      const grade = r > 0.104 ? 2 : r > 0.026 ? 1 : 0;
      const { pos, tris } = cache[grade];
      const h = land(x, z);
      const az = rand() * tau;
      const rY = r * (0.31 + 0.39 * rand()),
        rZ = r * (0.47 + 0.42 * rand());
      const side = unit([cos(az), 0.417 * nudge(), sin(az)]);
      const chord = unit(cross(side, Y));
      const up = unit(cross(chord, side));
      const jolt = 0.28 * nudge(),
        smoothness = 0.045 + 0.08 * rand();
      const colour = rand();
      const o = world(x, z, h + rY * mix(-0.096, 0.25, rand()));
      const vertices = pos.map(([a, b, c]) => {
        // An oblique fracture plane and a broad worn top, each different.
        const g = 1 + smoothness * nudge() + jolt * a * c;
        const a1 = clamp(g * a, -0.902, 0.788 + 0.196 * b);
        const b1 = min(g * b, 0.769 - jolt * a - 0.064 * c);
        const c1 = clamp(g * c, -0.76 - 0.232 * a, 0.912);
        return move(move(move(o, side, r * a1), up, rY * b1), chord, rZ * c1);
      });
      const normals = pos.map(() => [0, 0, 0]);
      const first = m.count;
      for (const [a, b, c] of tris) {
        const n = unit(cross(sub(vertices[b], vertices[a]), sub(vertices[c], vertices[a])));
        for (const i of [a, b, c]) normals[i] = add(normals[i], n);
        m.tri(first + a, first + b, first + c);
      }
      m.gain = gain;
      for (let i = 0; i < pos.length; i++) {
        const v = vertices[i],
          t = clamp(0.4 + ((v[1] - h) / rY) * 0.9);
        m.vertex(v, unit(normals[i]), pos[i][0], pos[i][2], rock, 0, mix(0.197, 0.911, t), colour);
      }
      m.gain = 1;
    }
    const seen = new Map();
    const bin = (x, z) => x * 4096 + z;
    // A broad distribution of sizes, with low stones overlapping at
    // the waterline. Keep a shallow, level patch around each rubber foot.
    function place(x, z, r, gain) {
      if (z > edge(x) + r * 0.31) return;
      const p = world(x, z, 0);
      if (hypot(p[0] - T.rig.lamp[0], p[2] - T.rig.lamp[2]) < 0.041 + 0.88 * r) return;
      if (T.feet.some((f) => hypot(p[0] - f[0], p[2] - f[2]) < 0.023 + r * 0.835)) return;
      const i = floor(x / 0.12),
        j = floor(z / 0.12);
      for (let u = i - 2; u <= i + 2; u++)
        for (let v = j - 2; v <= j + 2; v++) {
          const group = seen.get(bin(u, v));
          if (!group) continue;
          for (const [sx, sz, sr] of group) {
            const d2 = (x - sx) ** 2 + (z - sz) ** 2;
            if (d2 < (0.716 * (r + sr)) ** 2) return;
          }
        }
      const key = bin(i, j);
      if (!seen.has(key)) seen.set(key, []);
      seen.get(key).push([x, z, r]);
      stone(x, z, r, gain);
    }
    for (const [x, z, r] of [
      [0.816, 1.54, 0.158],
      [1.24, 1.52, 0.191],
      [0.885, 0.38, 0.097],
      [-0.86, 0.07, 0.128],
      [-0.725, 0.04, 0.075],
      [-1.2, -0.417, 0.133],
      [-0.585, -0.72, 0.108],
      [0.618, -0.59, 0.134],
      [1.76, 2.42, 0.217]
    ]) {
      place(x, z, r, 0.55);
    }
    for (let i = 0; i < 152; i++) {
      const x = mix(-1.88, 3.62, rand());
      place(x, edge(x) - 0.225 * rand(), 0.045 + rand() ** 2 * 0.083, mix(0.29, 1.22, rand()));
      if (i % 32 === 31) yield;
    }
    for (let j = 0; j < 4; j++) {
      const count = [223, 842, 2791, 5420][j];
      for (let i = 0; i < count; i++) {
        const x = mix(-1.69, 2.38, rand());
        const z = mix(-1.36, min(edge(x), 2.67), rand());
        const size = [0.056, 0.027, 0.012, 0.005][j] * mix(0.85, 1.94, rand());
        place(x, z, size, 0.179 + 1.13 * rand() ** 1.16);
        if (i % 64 === 63) yield;
      }
    }
  }
  function* blades(m, rand) {
    m.start('Tussocks');
    function* patch(x, z, h, count, type) {
      const o = world(x, z, land(x, z) - 0.024);
      const lean = rotate(X, Y, -0.28 + rand() * 0.4);
      for (let j = 0; j < count; j++) {
        const phi = tau * rand();
        const side = [cos(phi), 0, sin(phi)];
        const tangent = cross(Y, side);
        const variant = rand(),
          long = variant < 0.09;
        const density = rand() ** 0.67;
        const root = move(o, side, density * h * 0.205 * rand());
        const aim = unit(move(side, tangent, (rand() - 0.5) * 0.65));
        const length = h * (long ? 1.17 : 0.53 + 0.46 * rand());
        const lift = length * (1 - 0.258 * density);
        const width = h * mix(0.0043, 0.0125, rand()) * (long ? 0.47 : 1);
        const bend = long ? 0.29 : mix(0.25, 1.03, density);
        const wave = rand() * tau;
        const tone = rand();
        const winding = rand() - 0.5;
        const k = h < 0.1 ? 4 : 7;
        m.gain = 0.26 + tone * 0.824;
        const blade = (u) => {
          let p = move(root, Y, lift * (u - 0.785 * bend * u * u));
          p = move(p, aim, length * (0.203 * u + bend * 0.722 * u * u));
          p = move(p, lean, u * u * length * 0.16);
          return move(p, tangent, sin(5.14 * u + wave) * 0.0191 * length);
        };
        for (let i = 0; i <= k; i++) {
          const u = i / k;
          const centre = blade(u);
          const f = unit(sub(blade(u + 0.062), blade(u - 0.062)));
          const n = unit(rotate(tangent, f, winding * (3 * u + 0.76)));
          const e = cross(f, n);
          const r = width * pow(1 - u, 0.725);
          const first = m.count;
          for (const l of [-1, 1]) {
            m.vertex(
              move(centre, e, l * r),
              unit(move(n, e, l * 0.463)),
              (l + 1) / 2,
              u,
              type && tone > 0.28 ? dry : grass,
              0,
              0.19 + smooth(0, 0.8, u) * 0.78,
              tone
            );
          }
          if (i) m.quad(first - 2, first - 1, first + 1, first);
        }
        m.gain = 1;
        if (j % 24 === 23) yield;
      }
    }
    const patches = [
      [-1.04, -0.413, 0.164, 175, 1],
      [-0.946, -0.303, 0.109, 117, 0],
      [-0.758, -0.658, 0.138, 199, 1],
      [-0.691, -0.81, 0.222, 226, 1],
      [-0.624, -0.78, 0.155, 182, 0],
      [-0.566, -0.645, 0.092, 90, 0],
      [0.965, 0.349, 0.303, 425, 1],
      [1.12, 0.548, 0.218, 407, 0],
      [1.235, 0.51, 0.251, 342, 1],
      [0.846, 0.264, 0.184, 212, 1],
      [0.735, 0.344, 0.116, 123, 0],
      [0.749, -0.301, 0.257, 281, 1],
      [0.638, -0.376, 0.123, 167, 0],
      [0.52, -0.526, 0.084, 109, 1],
      [0.91, -0.8, 0.35, 359, 1],
      [0.724, -0.809, 0.286, 291, 0],
      [1.506, 0.954, 0.181, 247, 1],
      [1.75, 1.267, 0.266, 298, 0],
      [2.117, 1.766, 0.222, 316, 0],
      [2.46, 1.946, 0.195, 173, 1]
    ];
    for (const params of patches) yield* patch(...params);
    for (let i = 0; i < 56; i++) {
      const x = mix(-1.72, 2.72, rand()),
        z = mix(-1.24, edge(x) - 0.31, rand());
      if (hypot(x, z) < 0.49) continue;
      yield* patch(x, z, 0.042 + rand() * 0.069, 18 + floor(rand() * 28), rand() > 0.5);
    }
  }
  // Hooded field lamp with a low cylindrical diffuser, rubber bottom,
  // three upright guards and a wire loop folded against the top.
  function nightLight(m) {
    const p = T.rig.lamp;
    const { black, charcoal, rubber, steel, ruby } = T.paints;
    m.start('Observing lamp');
    m.sleeve(p, Y, -0.064, -0.043, 0.0362, rubber, 48, 0.00193);
    m.sleeve(p, Y, -0.049, -0.013, 0.0326, charcoal, 84, 0.0023, 0, { ribs: 28, depth: 0.00073 });
    m.sleeve(p, Y, -0.018, -0.014, 0.035, steel, 64, 0.0008);
    m.sleeve(p, Y, -0.015, 0.021, 0.0298, ruby, 80, 0.0023);
    m.turn(
      p,
      Y,
      [
        [0.018, 0.0299],
        [0.017, 0.0363],
        [0.017, 0.0391],
        [0.019, 0.0402],
        [0.021, 0.04],
        [0.025, 0.033],
        [0.029, 0.031],
        [0.033, 0.03],
        [0.034, 0.028],
        [0.034, 0]
      ],
      black,
      64
    );
    m.sleeve(p, Y, 0.032, 0.037, 0.028, rubber, 60, 0.0012);
    m.sleeve(p, Y, 0.035, 0.043, 0.0107, steel, 40, 0.0018);
    m.sleeve(p, Y, 0.042, 0.045, 0.0082, rubber, 40, 0.00079);
    for (let j = 0; j < 3; j++) {
      const a = 0.8 + (tau * j) / 3;
      const post = [cos(a), 0, sin(a)];
      m.sleeve(move(p, post, 0.03132), Y, -0.016, 0.021, 0.00165, black, 12, 0.00031);
    }
    const handle = [0.962, 0, 0.273];
    const hi = move(p, Y, 0.025);
    const mid = move(move(hi, Z, 0.018), Y, 0.05);
    m.cord(
      move(hi, handle, -0.03),
      move(mid, handle, -0.044),
      move(mid, handle, 0.044),
      move(hi, handle, 0.03),
      0.00136,
      steel
    );
  }
  T.shoreSteps = function* (m) {
    const rand = RNG(198771);
    yield* floorMesh(m);
    yield* shingle(m, rand);
    yield* blades(m, rand);
    nightLight(m);
    yield;
  };
  T.shore = (m) => {
    for (const step of T.shoreSteps(m)) {
      /* Identical geometry for the still renders. */
    }
  };
})();
