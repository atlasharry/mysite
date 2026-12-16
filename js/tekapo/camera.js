/* A walk from the lakeshore to the side-mounted ocular.
   Metres, Y up. The line through the lake (-Z) is at azimuth 281°.
   The survey, object, moving witness and final optical axis share this frame. */
(() => {
  'use strict';
  const T = (window.Tekapo = {});
  T.graphics = window.StudioGraphics;
  const { min, max, cos, sin, atan2, asin, abs, PI } = Math;
  const radians = PI / 180;
  const tau = PI * 2;
  const clamp = (x, l = 0, h = 1) => max(l, min(x, h));
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const mix = (x, y, k) => x + (y - x) * k;
  const xAxis = [1, 0, 0],
    yAxis = [0, 1, 0],
    zAxis = [0, 0, 1];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const scale = (a, t) => [a[0] * t, a[1] * t, a[2] * t];
  const move = (p, n, t) => [p[0] + n[0] * t, p[1] + n[1] * t, p[2] + n[2] * t];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (v) => scale(v, 1 / (Math.hypot(...v) || 1));
  const perpendicular = (n, r) => unit(move(r, n, -dot(n, r)));
  const rotate = (v, n, a) =>
    add(move(scale(v, cos(a)), n, dot(n, v) * (1 - cos(a))), scale(cross(n, v), sin(a)));
  const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const basis = (axis, side) => {
    const z = unit(axis);
    const x = perpendicular(z, side || (abs(z[1]) < 0.77 ? yAxis : xAxis));
    return [x, cross(z, x), z];
  };
  const offset = (o, [x, y, z], a, b, c) => move(move(move(o, x, a), y, b), z, c);
  const RNG = (n) => () => {
    n |= 0;
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const matrix = (x, y, z, translate = [0, 0, 0]) =>
    new Float32Array([...x, 0, ...y, 0, ...z, 0, ...translate, 1]);
  T.math = {
    radians,
    tau,
    clamp,
    smooth,
    mix,
    add,
    sub,
    scale,
    move,
    dot,
    cross,
    unit,
    perpendicular,
    rotate,
    between,
    basis,
    offset,
    xAxis,
    yAxis,
    zAxis,
    RNG,
    matrix
  };

  // Reference instant in a moonless August sky at lake latitude. The
  // tube is aimed into the window in the Milky Way at 18h17m -18°29′.
  // Both the wide sky and the field of the telescope use this rotation.
  const celestial = [
    [0.6908419609, 0.717597959, -0.0882641167],
    [0.1597925872, -0.0324814576, 0.9866160773],
    [0.7051267363, -0.695699737, -0.1371063883]
  ];
  const P = unit([-0.706237904, 0.694532811, 0.137303302]);
  const tube = unit([-0.326085369, 0.30167811, -0.895912189]);
  const D = unit(cross(tube, P));
  const eye = rotate(D, tube, -1.929);
  const head = [0, 0.927, 0.014];
  const pivot = move(head, P, 0.139);
  const cradle = move(pivot, D, 0.174);
  const shell = move(pivot, D, 0.297);
  const focus = move(shell, tube, 0.201);
  // Front glass vertex. The Newtonian diagonal sends the beam to the
  // observer on the side of the tube. It turns both axes of the image.
  const rim = move(focus, eye, 0.249);
  const eyecup = 0.0234;
  const optical = basis(eye, unit(cross(yAxis, eye)));
  const diagonal = unit(sub(eye, tube));
  const ra = 274.25 * radians,
    dec = -18.48 * radians;
  const atlasRight = [-sin(ra), cos(ra), 0];
  const atlasDown = [cos(ra) * sin(dec), sin(ra) * sin(dec), -cos(dec)];
  const atlas = optical.slice(0, 2).flatMap((v) => {
    const tangent = move(v, diagonal, -2 * dot(v, diagonal));
    const sky = celestial.map((axis) => dot(axis, tangent));
    return [dot(atlasRight, sky), dot(atlasDown, sky)];
  });
  const relief = 0.015135591;
  // Centre of the shielded observing lamp on the shingle. The light
  // bake reads this same point, in metres, along with the geometry.
  const lamp = [0.248, 0.064, 0.423];
  T.rig = {
    lamp,
    P,
    D,
    tube,
    head,
    pivot,
    cradle,
    shell,
    focus,
    rim,
    eye,
    eyecup,
    optical,
    celestial,
    atlas,
    relief
  };

  // Monotone cubic interpolation. Waypoints set the composition, not
  // a sequence of stops. The end tangents are held by the adjacent view.
  function track(keys, t) {
    const n = keys.length;
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (keys[i + 1][0] < t) i++;
    const [x0, y0] = keys[i],
      [x1, y1] = keys[i + 1];
    const h = x1 - x0,
      u = (t - x0) / h;
    const tangent = (j) => {
      if (j === 0 || j === n - 1) return 0;
      const a = keys[j - 1],
        b = keys[j],
        c = keys[j + 1];
      const s1 = (b[1] - a[1]) / (b[0] - a[0]);
      const s2 = (c[1] - b[1]) / (c[0] - b[0]);
      if (s1 * s2 <= 0) return 0;
      return (2 * s1 * s2) / (s1 + s2);
    };
    return (
      y0 + (y1 - y0) * u * u * (3 - 2 * u) + h * u * (u - 1) * ((u - 1) * tangent(i) + u * tangent(i + 1))
    );
  }
  // A tangent beyond either end prevents an extra easing at each end
  // of the rail. Keep nearly half the hand movement for the last 10 cm.
  const stride = [
    [-0.1, -0.142],
    [0, 0],
    [0.154, 0.217],
    [0.332, 0.464],
    [0.444, 0.596],
    [0.548, 0.682],
    [0.684, 0.776],
    [0.795, 0.832],
    [0.887, 0.877],
    [0.95, 0.932],
    [1, 1],
    [1.04, 1.047]
  ];
  T.distanceAlongRail = (p) => track(stride, clamp(p));
  function camera(t, aspect, landing, look = [0, 0, 0], dusk = 0) {
    const upright = 1 - smooth(0.64, 1.28, aspect);
    const narrow = 1 - smooth(0.48, 0.92, aspect);
    const wide = smooth(1.84, 3.5, aspect);
    // The film gate fixes the apparent field. Never zoom the star chart
    // as the observer moves, including during the last part of the walk.
    const goal = landing || [0.5, 0.5, min(0.914 * aspect, 0.895)];
    const fStart = 0.5 / Math.tan((46.1 + upright * 3.77 + 4.5 * narrow - 2.84 * wide) * radians * 0.5);
    const fEnd = (0.5 * goal[2]) / Math.tan(25 * radians);
    // The eye stays in place when the light source changes from the
    // astronomical field to a photographic plate at the focal plane.
    const f = mix(fStart, fEnd, smooth(0.18, 0.58, t));
    const fovy = (2 * Math.atan(0.5 / f)) / radians;
    const begin = 3.057 + 0.079 * upright + 0.206 * wide + max(0, 0.447 - aspect) * 1.76;
    const adjust = (x) => Math.log(x);
    const retreat = smooth(0.55, 0.84, t);
    const eyeShift = [look[0] || 0, look[1] || 0, look[2] || 0];
    const depth = eyeShift[2] * 0.001 * retreat;
    const distance = max(
      0.010045,
      depth +
        Math.exp(
          track(
            [
              [0, adjust(begin)],
              [0.12, adjust(begin * 0.863)],
              [0.24, adjust(1.978)],
              [0.346, adjust(1.117)],
              [0.46, adjust(0.515)],
              [0.554, adjust(0.229)],
              [0.633, adjust(0.112)],
              [0.714, adjust(0.065)],
              [0.813, adjust(0.0345)],
              [0.9, adjust(0.0212)],
              [0.964, adjust(0.01713)],
              [1, adjust(relief + 0.00113)]
            ],
            t
          )
        )
    );
    // Walk around the counterweight, turn into the viewing axis, let
    // the line of sight settle before the pupil moves into the beam.
    const an = atan2(eye[0], eye[2]),
      el = asin(eye[1]);
    const yaw = track(
      [
        [0, (-3.5 + 9.7 * upright + 2.2 * narrow) * radians],
        [0.127, (-10.5 + 8.9 * upright) * radians],
        [0.25, (-23.2 + 3.6 * upright) * radians],
        [0.37, -39.7 * radians],
        [0.473, -53.6 * radians],
        [0.566, an + 0.058],
        [0.653, an]
      ],
      t
    );
    const pitch = track(
      [
        [0, (-7.58 - 0.12 * upright) * radians],
        [0.156, -2.89 * radians],
        [0.303, 4.97 * radians],
        [0.432, 10.76 * radians],
        [0.571, el - 0.0373],
        [0.662, el]
      ],
      t
    );
    const orbit = [sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)];
    const forward = scale(orbit, -1);
    const right = unit(cross(forward, yAxis));
    const up = unit(cross(right, forward));
    const aim = track(
      [
        [0, 0],
        [0.172, 0.138],
        [0.27, 0.482],
        [0.386, 0.85],
        [0.5, 0.981],
        [0.608, 1]
      ],
      t
    );
    const startTarget = [0, 0.919 + 0.023 * upright, 0];
    let target = between(startTarget, rim, aim);
    // First sight of the lake, before the walking shot. Lower the
    // camera past the shingle while taking up position at the shore.
    if (dusk > 0) {
      const side = 0.763 + (0.371 * aspect * begin) / f;
      const travel = smooth(0.054, 0.926, dusk);
      target = move(target, right, -side * travel);
      target = move(target, yAxis, 1.89 * smooth(0.19, 0.9, dusk));
    }
    const bow = Math.pow(Math.sin(PI * clamp(t / 0.6)), 2);
    target = move(target, tube, -0.111 * bow);
    // Millimetres. There is a small lateral search for eye relief,
    // deliberately a little off centre before the pupil finds its place.
    const ax = track(
      [
        [0, 0],
        [0.438, 1.1],
        [0.597, 4.94],
        [0.695, 3.02],
        [0.814, 1.03],
        [0.91, -0.42],
        [0.985, 0]
      ],
      t
    );
    const ay = track(
      [
        [0, 0],
        [0.427, -0.7],
        [0.582, -2.1],
        [0.709, -1.45],
        [0.861, 0.45],
        [0.985, 0]
      ],
      t
    );
    const xy = retreat + 8.3 * (1 - smooth(0.05, 0.568, t));
    const origin = move(
      move(move(target, orbit, distance), right, 0.001 * (ax + eyeShift[0] * xy)),
      up,
      0.001 * (ay + eyeShift[1] * xy)
    );
    const gx = track(
      [
        [0, 0.695 + 0.021 * wide - 0.132 * upright],
        [0.239, 0.639 - 0.117 * upright],
        [0.458, mix(0.531 - 0.033 * upright, goal[0], 0.647)],
        [0.638, goal[0]]
      ],
      t
    );
    const gy = track(
      [
        [0, 0.479 + 0.024 * upright],
        [0.241, 0.493],
        [0.45, 0.501],
        [0.634, goal[1]]
      ],
      t
    );
    const n = clamp(distance * 0.077, 0.00041, 0.155),
      far = 36,
      span = far - n;
    const pupil = optical.map((axis) => dot(axis, sub(origin, rim)) * 1000);
    const row = (v, off = 0) => [...v, -dot(v, origin) + off];
    const M = [
      row(add(scale(right, (2 * f) / aspect), scale(forward, 2 * gx - 1))),
      row(add(scale(up, 2 * f), scale(forward, 1 - 2 * gy))),
      row(scale(forward, (far + n) / span), (-2 * far * n) / span),
      row(forward)
    ];
    const VP = new Float32Array(M.flatMap((_, k) => M.map((r) => r[k])));
    function project(v) {
      const d = sub(v, origin),
        z = dot(d, forward);
      return [gx + (f * dot(d, right)) / z / aspect, gy - (f * dot(d, up)) / z, z];
    }
    return {
      VP,
      origin,
      forward,
      right,
      up,
      dist: distance,
      project,
      aspect,
      fovy,
      ray: [gx, 1 - gy, aspect / f, 1 / f],
      upright,
      aim,
      t,
      goal,
      heading: yaw,
      tilt: pitch,
      focus: distance,
      pupil
    };
  }
  T.camera = camera;
})();
