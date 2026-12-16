/* Equatorial head, dovetail, counterweight, slow-motion controls and
   three folding steel legs. All axes meet the optical model in camera.js. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { cos, sin } = Math;
  const { tau, move, scale, cross, unit, offset, sub, yAxis: Y } = T.math;
  const { tube: A, P, D, head: H, pivot: G } = T.rig;
  const { black, charcoal, steel, chrome, brass, copper, nickel, rubber, ribbed, silverScale, darkScale } =
    T.paints;
  const opposite = (v) => scale(v, -1);
  const footmarks = [];
  const ringVector = (angle) => [cos(angle), 0, sin(angle)];
  function tripod(m) {
    m.start('Tripod');
    const centre = [0, 0.82, 0];
    // Captive bolt and cast hub. Leave the gap between the hinge ears.
    m.turn(
      centre,
      Y,
      [
        [-0.038, 0],
        [-0.038, 0.035],
        [-0.0365, 0.041],
        [-0.031, 0.047],
        [-0.018, 0.048],
        [-0.012, 0.064],
        [-0.005, 0.066],
        [0.006, 0.055],
        [0.012, 0.052],
        [0.014, 0.05],
        [0.014, 0]
      ],
      charcoal,
      64
    );
    m.sleeve(centre, Y, 0.012, 0.016, 0.055, black, 72, 0.0007);
    m.sleeve(centre, Y, 0.016, 0.026, 0.0517, steel, 82, 0.00087);
    m.sleeve(centre, Y, 0.021, 0.024, 0.052, copper, 74, 0.00048, 0.0501);
    m.sleeve(centre, Y, -0.248, -0.038, 0.0065, chrome, 16);
    m.sleeve(centre, Y, -0.1, -0.034, 0.023, black, 32, 0.0027);
    m.sleeve(centre, Y, -0.109, -0.089, 0.0277, ribbed, 72, 0.00146, 0, { ribs: 24, depth: 0.00068 });
    m.sleeve(centre, Y, -0.167, -0.109, 0.01267, steel, 18, 0.0009);
    m.sleeve(centre, Y, -0.203, -0.158, 0.02245, black, 30, 0.00156);
    m.sleeve(centre, Y, -0.29, -0.196, 0.0075, black, 20, 0.0007);
    const legs = [];
    for (let j = 0; j < 3; j++) {
      const radial = ringVector((j / 3 + 0.051) * tau);
      const lateral = cross(Y, radial);
      const pin = move(move(centre, Y, -0.0235), radial, 0.0643);
      const foot = move([0, 0.0093, 0], radial, 0.448);
      footmarks.push(foot);
      const delta = sub(foot, pin);
      const length = Math.hypot(...delta),
        down = unit(delta);
      const out = unit(cross(lateral, opposite(down)));
      const where = (p, s = 0, k = 0) => move(move(move(pin, down, p), lateral, s), out, k);
      for (const side of [-1, 1]) {
        m.box(
          move(move(pin, radial, -0.019), lateral, 0.0247 * side),
          [0.059, 0.041, 0.0115],
          black,
          0.0041,
          [radial, Y, lateral]
        );
        m.sleeve(pin, scale(lateral, side), 0.019, 0.0312, 0.0188, charcoal, 32, 0.0016);
        m.sleeve(pin, scale(lateral, side), 0.0312, 0.0327, 0.0138, steel, 30, 0.00058);
        m.screw(move(pin, lateral, 0.0327 * side), scale(lateral, side), 0.0075, nickel, false);
      }
      m.sleeve(pin, lateral, -0.024, 0.024, 0.0195, black, 32, 0.00163);
      m.turn(
        pin,
        down,
        [
          [-0.007, 0.013],
          [0.002, 0.018],
          [0.018, 0.0196],
          [0.037, 0.0249],
          [0.043, 0.0257],
          [0.079, 0.025],
          [0.083, 0.024],
          [0.084, 0.0216],
          [0.085, 0.0214],
          [0.0852, 0.0187]
        ],
        black,
        36
      );
      m.sleeve(pin, down, 0.074, 0.078, 0.0258, steel, 32, 0.0006, 0.023);
      m.sleeve(pin, down, 0.084, 0.548, 0.01935, steel, 40, 0.0016);
      m.sleeve(pin, down, 0.094, 0.509, 0.01945, chrome, 44, 0, 0.0192);
      m.sleeve(pin, down, 0.492, 0.563, 0.0233, black, 36, 0.002);
      m.sleeve(pin, down, 0.506, 0.509, 0.02372, charcoal, 32, 0.00045, 0.0224);
      m.sleeve(pin, down, 0.545, 0.556, 0.0243, charcoal, 32, 0.00037, 0.0224);
      m.sleeve(pin, down, 0.559, length - 0.014, 0.01575, chrome, 36, 0.00063);
      const lock = where(0.533);
      m.box(move(lock, out, 0.022), [0.024, 0.019, 0.036], black, 0.00287, [lateral, out, down]);
      m.knob(move(lock, out, 0.027), out, 0.034, 0.0126, black, 18);
      m.turn(
        foot,
        down,
        [
          [-0.068, 0.0152],
          [-0.064, 0.0207],
          [-0.058, 0.0207],
          [0, 0.018],
          [0.007, 0.015],
          [0.011, 0.009],
          [0.011, 0]
        ],
        rubber,
        24
      );
      for (let n = 0; n < 3; n++)
        m.sleeve(
          foot,
          down,
          -0.061 + n * 0.006,
          -0.0584 + n * 0.006,
          0.021 - n * 0.00045,
          charcoal,
          24,
          0.00054,
          0.0191
        );
      const brake = where(0.366);
      m.sleeve(brake, down, -0.016, 0.016, 0.0222, black, 32, 0.00079, 0.019);
      m.box(move(brake, out, -0.024), [0.028, 0.021, 0.024], charcoal, 0.003, [lateral, out, down]);
      m.sleeve(brake, lateral, -0.024, 0.024, 0.0036, steel, 14);
      m.screw(where(0.366, 0.015, -0.027), lateral, 0.0046, nickel);
      m.screw(where(0.366, -0.015, -0.027), opposite(lateral), 0.0046, nickel);
      const anchor = move(brake, out, -0.024);
      const tie = move([0, 0.512, 0], radial, 0.034);
      // Twin folded edges of the pressed steel spreader.
      m.beam(tie, anchor, 0.019, 0.00247, charcoal, 0, lateral);
      for (const side of [-1, 1]) {
        m.beam(
          move(tie, lateral, 0.00855 * side),
          move(anchor, lateral, 0.00855 * side),
          0.0017,
          0.011,
          black,
          0,
          lateral
        );
      }
      legs.push({ radial, lateral, anchor });
    }
    m.sleeve([0, 0.512, 0], Y, -0.012, 0.014, 0.052, black, 42, 0.00172);
    m.sleeve([0, 0.512, 0], Y, -0.024, 0.066, 0.0137, steel, 20, 0.00081);
    m.knob([0, 0.501, 0], opposite(Y), 0.026, 0.0227, black, 22);
    for (const { radial, lateral } of legs) {
      const cup = move([0, 0.553, 0], radial, 0.086);
      m.sleeve(cup, Y, -0.004, 0.011, 0.0341, black, 36, 0.00073, 0.0286);
      m.sleeve(cup, Y, -0.004, 0.0018, 0.0304, black, 36, 0.00038, 0.0193);
      m.sleeve(cup, Y, -0.002, 0.009, 0.0206, black, 26, 0.00052, 0.0185);
      m.beam([0, 0.55, 0], move(cup, radial, -0.024), 0.035, 0.004, black, 0.0014, lateral);
      m.beam(move(cup, lateral, 0.0296), [0, 0.55, 0], 0.0074, 0.004, black, 0.0007);
      m.screw(move([0, 0.555, 0], radial, 0.044), Y, 0.0039, nickel);
    }
  }

  function mount(m) {
    m.start('Equatorial head');
    const Z = unit([-P[0], 0, -P[2]]);
    const X = cross(Y, Z);
    const shaft = opposite(D);
    const centre = move(H, Z, -0.014);
    const full = move(centre, Y, -0.081);
    m.sleeve(full, Y, -0.007, 0.011, 0.055, black, 72, 0.00164);
    m.sleeve(full, Y, 0.01, 0.012, 0.0535, nickel, 68, 0.00046, 0.042);
    m.turn(
      full,
      Y,
      [
        [0.0117, 0],
        [0.0117, 0.0539],
        [0.0151, 0.055],
        [0.023, 0.0549],
        [0.026, 0.0512],
        [0.04, 0.048],
        [0.043, 0.042],
        [0.043, 0.025],
        [0.043, 0]
      ],
      black,
      54
    );
    for (const side of [-1, 1]) {
      // Altitude yoke.
      const pole = move(H, X, 0.029 * side);
      m.beam(move(pole, Y, -0.053), pole, 0.059, 0.0121, charcoal, 0.0047, Z);
      m.sleeve(pole, scale(X, side), -0.005, 0.011, 0.0345, charcoal, 48, 0.0015);
      m.sleeve(pole, scale(X, side), 0.0107, 0.0148, 0.024, steel, 36, 0.0011);
      m.sleeve(pole, scale(X, side), 0.0141, 0.0162, 0.0158, nickel, 28, 0.00047);
      m.sleeve(pole, scale(X, side), 0.016, 0.022, 0.0121, steel, 6, 0.00074);
      m.screw(move(pole, X, 0.0221 * side), scale(X, side), 0.0063, black, false);
      const fine = offset(full, [X, Y, Z], 0.034 * side, 0.023, 0.019);
      m.knob(fine, unit([side, 0, 0.7]), 0.045, 0.0095, black, 14);
    }
    m.sleeve(H, X, -0.029, 0.029, 0.0242, black, 44, 0.002);
    m.sleeve(H, P, -0.052, 0.077, 0.0315, black, 52, 0.003);
    m.sleeve(H, P, -0.061, -0.024, 0.0216, steel, 44, 0.00087);
    m.sleeve(H, P, -0.087, -0.054, 0.0188, black, 44, 0.00073);
    m.sleeve(H, P, -0.091, -0.078, 0.0214, rubber, 64, 0.0015, 0, { ribs: 32, depth: 0.00044 });
    m.sleeve(H, P, -0.097, -0.088, 0.0178, charcoal, 42, 0.00086);
    m.turn(
      H,
      P,
      [
        [0.017, 0.024],
        [0.028, 0.039],
        [0.033, 0.0397],
        [0.038, 0.045],
        [0.046, 0.046],
        [0.074, 0.046],
        [0.081, 0.044],
        [0.085, 0.0432],
        [0.086, 0.039]
      ],
      charcoal,
      64
    );
    m.sleeve(H, P, 0.042, 0.049, 0.0466, black, 72, 0.00091);
    m.sleeve(H, P, 0.056, 0.076, 0.0465, black, 72, 0.001);
    m.sleeve(H, P, 0.077, 0.084, 0.04418, brass, 80, 0.00033);
    m.sleeve(H, P, 0.084, 0.096, 0.0442, silverScale, 92, 0.00025, 0, { x: X });
    m.sleeve(H, P, 0.096, 0.104, 0.0431, black, 84, 0.0009);
    m.sleeve(H, P, 0.098, 0.1, 0.04332, copper, 80, 0.00036, 0.042);
    m.turn(
      G,
      D,
      [
        [-0.075, 0.0312],
        [-0.073, 0.0322],
        [-0.058, 0.0322],
        [-0.054, 0.0406],
        [-0.049, 0.0423],
        [0.046, 0.0423],
        [0.052, 0.0413],
        [0.057, 0.0447],
        [0.08, 0.0451],
        [0.081, 0.0424],
        [0.081, 0.032]
      ],
      black,
      68
    );
    m.sleeve(G, D, -0.065, -0.051, 0.03725, charcoal, 40, 0.00135);
    m.sleeve(G, D, 0.041, 0.052, 0.0432, steel, 72, 0.00065);
    m.sleeve(G, D, 0.063, 0.078, 0.04546, darkScale, 68, 0.00034, 0, { x: P });
    m.sleeve(G, D, 0.079, 0.083, 0.045, nickel, 72, 0.0005);
    m.sleeve(G, D, 0.0832, 0.12, 0.043, black, 72, 0.0019);
    m.sleeve(G, D, 0.113, 0.118, 0.04336, copper, 66, 0.00062, 0.041);
    const b = unit(cross(A, D));
    const saddle = [A, opposite(b), D];
    m.box(move(G, D, 0.139), [0.115, 0.082, 0.041], black, 0.0052, saddle, 3);
    m.box(move(G, D, 0.158), [0.127, 0.072, 0.021], charcoal, 0.0034, saddle);
    for (const s of [-1, 1]) {
      m.box(move(move(G, D, 0.1645), b, s * 0.03), [0.126, 0.015, 0.026], black, 0.0016, saddle);
      m.knob(move(move(G, D, 0.156), A, s * 0.032), opposite(b), 0.062, 0.0124, black, 19);
    }
    // Counterweight bar and dark split weight.
    m.sleeve(G, shaft, 0.069, 0.168, 0.0257, charcoal, 54, 0.0017);
    m.sleeve(G, shaft, 0.134, 0.164, 0.0262, copper, 54, 0.00064);
    m.sleeve(G, shaft, 0.15, 0.154, 0.02623, black, 56, 0.00036, 0.0251);
    m.sleeve(G, shaft, 0.161, 0.166, 0.0263, brass, 52, 0.00041);
    m.sleeve(G, shaft, 0.164, 0.509, 0.0104, chrome, 46, 0.0011);
    m.sleeve(G, shaft, 0.234, 0.475, 0.01055, nickel, 54, 0.00021, 0.0092);
    for (const p of [0.328, 0.4073]) {
      m.sleeve(G, shaft, p - 0.0392, p + 0.0391, 0.0602, black, 66, 0.00627, 0.0103, { rounding: 3 });
      m.sleeve(G, shaft, p - 0.026, p - 0.0236, 0.06068, charcoal, 59, 0.00071, 0.0596);
      m.knob(move(move(G, shaft, p + 0.007), P, 0.0553), P, 0.0292, 0.0083, steel, 16);
    }
    m.sleeve(G, shaft, 0.452, 0.489, 0.0145, black, 30, 0.0012);
    m.sleeve(G, shaft, 0.49, 0.505, 0.0183, steel, 34, 0.0012);
    m.screw(move(G, shaft, 0.505), shaft, 0.0063);
    // Manual slow-motion shafts with flexible cable sections.
    function control(centre, axis, bend, reach) {
      m.sleeve(centre, axis, 0.012, 0.042, 0.0194, charcoal, 34, 0.00145);
      m.sleeve(centre, axis, 0.039, 0.068, 0.0062, nickel, 22, 0.00056);
      m.sleeve(centre, axis, 0.057, 0.084, 0.009, black, 24, 0.00156);
      const start = move(centre, axis, 0.074);
      const end = move(move(start, axis, reach), bend, 0.041);
      m.cord(
        start,
        move(start, axis, 0.033),
        move(move(end, bend, -0.019), axis, -0.03),
        end,
        0.00376,
        rubber,
        20,
        12
      );
      const exit = unit(move(axis, bend, 0.61));
      m.knob(end, exit, 0.0427, 0.0178, black, 25);
    }
    control(move(H, P, 0.062), unit([-1, -0.17, 0.25]), opposite(Y), 0.158);
    control(move(G, D, 0.091), unit([0.71, -0.2, 0.84]), opposite(Y), 0.132);
    const front = unit([-0.85, 0.1, 0.48]);
    m.knob(move(move(G, D, 0.014), front, 0.037), front, 0.031, 0.0099, steel, 18);
  }
  T.standSteps = function* (m) {
    footmarks.length = 0;
    tripod(m);
    yield;
    mount(m);
    yield;
  };
  T.stand = (m) => {
    for (const step of T.standSteps(m)) {
      /* Keep the same vertex order in the bake. */
    }
  };
  T.feet = footmarks;
})();
