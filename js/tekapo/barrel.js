/* The short reflector and its side focuser. The body and mount are
   interpreted from "My 20kg companion" in the New Zealand journal.
   Millimetres in manufacturer-sized parts, metres in the scene. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { sin, cos, PI } = Math;
  const { tau, add, sub, move, scale, unit, rotate, offset, cross } = T.math;
  const { D, tube: A, shell: C, focus: F, eye: E, rim: O, eyecup: R, optical } = T.rig;
  const {
    black,
    enamel,
    charcoal,
    steel,
    chrome,
    brass,
    copper,
    nickel,
    rubber,
    felt,
    glass,
    mirror,
    coating,
    ribbed,
    vernier,
    retainer,
    optics
  } = T.paints;
  const K = cross(A, E);
  const spoke = (phi) => move(scale(E, cos(phi)), K, sin(phi));
  const eyeFrame = [K, A, E];
  const base = (a, b, h) => offset(F, eyeFrame, a, b, h);
  const opposite = (v) => scale(v, -1);

  function tube(m) {
    m.start('Reflector');
    const x = { x: E, spacing: 0.0063 };
    // Rolled metal tube, inside blackened, exterior lacquer.
    m.turn(
      C,
      A,
      [
        [-0.31, 0.1046],
        [-0.297, 0.1046],
        [0.335, 0.1046],
        [0.358, 0.1046, charcoal],
        [0.358, 0.1027, felt],
        [-0.31, 0.1027]
      ],
      enamel,
      152,
      x
    );
    m.turn(
      C,
      A,
      [
        [0.343, 0.1044],
        [0.344, 0.1062],
        [0.3456, 0.1082],
        [0.348, 0.109],
        [0.355, 0.109],
        [0.3572, 0.1083],
        [0.359, 0.1068, steel],
        [0.359, 0.1061, black],
        [0.363, 0.1061],
        [0.3656, 0.1055],
        [0.3674, 0.104],
        [0.368, 0.1019],
        [0.368, 0.1002],
        [0.367, 0.099],
        [0.364, 0.0984, felt],
        [0.346, 0.0984],
        [0.343, 0.101],
        [0.343, 0.1044]
      ],
      black,
      160,
      x
    );
    m.sleeve(C, A, 0.3563, 0.3571, 0.1089, copper, 152, 0.0002, 0.1076);
    for (let i = 0; i < 3; i++)
      m.sleeve(C, A, 0.33 - i * 0.008, 0.331 - i * 0.008, 0.103, felt, 110, 0, 0.0997);
    // Mirror cell and the three sprung adjusters on the back.
    m.turn(
      C,
      A,
      [
        [-0.334, 0.0418],
        [-0.334, 0.071],
        [-0.332, 0.074],
        [-0.332, 0.085],
        [-0.33, 0.0878],
        [-0.33, 0.103],
        [-0.329, 0.106],
        [-0.327, 0.107],
        [-0.307, 0.107],
        [-0.306, 0.1055],
        [-0.304, 0.1055],
        [-0.3035, 0.107],
        [-0.295, 0.107],
        [-0.293, 0.1046],
        [-0.293, 0.1024],
        [-0.323, 0.1024],
        [-0.334, 0.0418]
      ],
      charcoal,
      128
    );
    m.sleeve(C, A, -0.332, -0.309, 0.067, felt, 64, 0.0017);
    m.sleeve(C, A, -0.307, -0.284, 0.1001, steel, 112, 0.001);
    // 185 mm illuminated diameter. The primary and the diagonal share the
    // dimensions of the unfolded ray path used in the eyepiece program.
    m.turn(
      C,
      A,
      Array.from({ length: 17 }, (_, i) => {
        const r = (0.0925 * (16 - i)) / 16;
        return [-0.28878 + (r * r) / (4 * 0.6975), r];
      }),
      mirror,
      144
    );
    for (let j = 0; j < 3; j++) {
      const v = spoke((tau * j) / 3 + 0.17);
      const u = move(C, v, 0.096);
      m.knob(move(u, A, -0.33), opposite(A), 0.019, 0.0097, black, 15);
      m.screw(move(move(C, spoke((tau * j) / 3 + 0.36), 0.094), A, -0.331), opposite(A), 0.0034);
    }
    // Spider and diagonal. The four vanes are individual flat blades.
    const spider = move(C, A, 0.258);
    const joint = move(C, A, 0.201);
    for (let j = 0; j < 4; j++) {
      const v = spoke((PI * j) / 2 + 0.4);
      m.beam(move(spider, v, 0.014), move(spider, v, 0.1035), 0.00095, 0.0146, felt, 0.0002, cross(A, v));
      m.sleeve(spider, v, 0.102, 0.1117, 0.0044, charcoal, 14, 0.0004);
      m.screw(move(spider, v, 0.1117), v, 0.0038, steel, false);
    }
    m.sleeve(spider, A, -0.013, 0.017, 0.017, black, 44, 0.0013);
    m.rod(move(spider, A, 0.018), move(joint, A, 0.004), 0.0061, steel, 24);
    const mirrorNormal = unit(sub(E, A));
    const long = unit(add(A, E)),
      short = cross(mirrorNormal, long);
    const count = 72;
    const centre = m.vertex(joint, mirrorNormal, 0.5, 0.5, coating);
    for (let i = 0; i <= count; i++) {
      const a = (i * tau) / count;
      const edge = move(move(joint, long, 0.0335 * Math.SQRT2 * cos(a)), short, 0.0335 * sin(a));
      const point = m.vertex(edge, mirrorNormal, 0.5 + 0.5 * cos(a), 0.5 + 0.5 * sin(a), coating);
      if (i) m.tri(centre, point - 1, point);
    }
    for (let j = 0; j < 10; j++) {
      const n = spoke((j * tau) / 10);
      m.screw(move(move(C, A, 0.349), n, 0.109), n, 0.0025, steel, false);
      m.screw(move(move(C, A, -0.315), n, 0.107), n, 0.0025, steel, false);
    }
    m.start('Tube rings');
    const side = unit(cross(A, D));
    for (const position of [-0.108, 0.082]) {
      const b = move(C, A, position);
      m.sleeve(b, A, -0.0126, 0.0126, 0.1064, rubber, 100, 0, 0.104);
      m.sleeve(b, A, -0.0112, 0.0112, 0.113, black, 120, 0.0013, 0.1055);
      m.sleeve(b, A, -0.0076, 0.0076, 0.11347, charcoal, 120, 0.00048, 0.111);
      const hinge = move(b, side, -0.113);
      m.sleeve(hinge, A, -0.0142, 0.0142, 0.0078, black, 24, 0.0009);
      m.sleeve(hinge, A, -0.016, 0.016, 0.0041, nickel, 14, 0.0005);
      for (const sign of [-1, 1]) {
        const latch = move(move(b, side, 0.116), D, sign * 0.0065);
        m.box(latch, [0.023, 0.018, 0.0084], black, 0.0014, [A, side, D]);
      }
      const screw = move(b, side, 0.119);
      m.sleeve(screw, D, -0.016, 0.017, 0.0035, nickel, 18, 0.0006);
      m.knob(move(screw, D, 0.008), D, 0.019, 0.009, black, 18);
      const shoe = move(b, D, -0.111);
      m.box(shoe, [0.026, 0.056, 0.015], charcoal, 0.0024, [A, side, D]);
      m.screw(move(move(shoe, side, 0.018), D, -0.0075), opposite(D), 0.0039, steel);
    }
    m.box(move(C, D, -0.12), [0.27, 0.045, 0.013], charcoal, 0.0026, [A, side, D]);
    m.box(move(C, D, -0.127), [0.276, 0.048, 0.0048], black, 0.00145, [A, side, D]);
    m.box(move(move(C, D, -0.122), side, -0.0228), [0.256, 0.0016, 0.0046], copper, 0.00048, [A, side, D]);
    // A narrow retaining strip between the upper halves of the clamps.
    m.beam(
      move(move(C, A, -0.107), D, 0.113),
      move(move(C, A, 0.082), D, 0.113),
      0.011,
      0.0032,
      black,
      0.00075,
      side
    );
    for (const a of [-0.107, 0.082]) m.screw(move(move(C, A, a), D, 0.115), D, 0.0037, steel);
  }

  function finder(m) {
    m.start('Finder');
    const up = spoke(1.364);
    const lateral = cross(A, up);
    const v = [up, lateral, A];
    const where = (h, z, x = 0) => offset(C, v, h, x, z);
    const c = where(0.167, 0.242);
    // Saddle shoe, fork and six set screws.
    m.box(where(0.108, 0.197), [0.013, 0.041, 0.062], black, 0.0024, v);
    m.box(where(0.114, 0.197), [0.008, 0.037, 0.057], steel, 0.0018, v);
    m.beam(where(0.115, 0.194), where(0.151, 0.188), 0.017, 0.032, black, 0.003, lateral);
    m.beam(where(0.116, 0.2), where(0.152, 0.272), 0.012, 0.021, black, 0.002, lateral);
    for (const z of [0.188, 0.272]) {
      const b = where(0.167, z);
      m.sleeve(b, A, -0.005, 0.005, 0.0244, black, 44, 0.00076, 0.019);
      for (let j = 0; j < 3; j++) {
        const n = rotate(up, A, (tau * j) / 3 + 0.15);
        m.sleeve(b, n, 0.0142, 0.025, 0.0018, chrome, 12);
        m.sleeve(b, n, 0.0246, 0.031, 0.0036, black, 16, 0.00033, 0, { ribs: 8, depth: 0.00021 });
      }
    }
    m.sleeve(c, A, -0.067, 0.057, 0.0162, enamel, 48, 0.0009);
    m.sleeve(c, A, 0.054, 0.069, 0.0174, steel, 52, 0.00045);
    m.sleeve(c, A, 0.063, 0.113, 0.0195, black, 60, 0.0009, 0.016);
    m.sleeve(c, A, 0.066, 0.0675, 0.01963, nickel, 56, 0.00022, 0.018);
    m.sleeve(c, A, 0.079, 0.081, 0.016, glass, 48, 0.00037);
    m.sleeve(c, A, -0.082, -0.053, 0.0177, rubber, 72, 0.0006, 0, { ribs: 36, depth: 0.00034 });
    m.sleeve(c, A, -0.101, -0.064, 0.0119, black, 40, 0.0006);
    m.sleeve(c, A, -0.106, -0.099, 0.0128, rubber, 44, 0.00085, 0.006);
    m.sleeve(c, A, -0.105, -0.104, 0.0071, coating, 36);
  }

  function focuser(m) {
    m.start('Rack and pinion');
    // The optical axis enters the tube here. Curve the mounting foot to
    // meet the shell. Three elevations of the rack are visible on approach.
    m.sleeve(F, A, -0.046, 0.046, 0.1126, black, 36, 0.0016, 0.104, { x: E, from: -0.398, to: 0.398 });
    m.box(base(0, 0, 0.111), [0.082, 0.089, 0.013], black, 0.0034, eyeFrame, 3);
    m.box(base(0, 0, 0.117), [0.075, 0.081, 0.006], charcoal, 0.0016, eyeFrame);
    for (const j of [-1, 1])
      for (const k of [-1, 1]) {
        const screw = base(j * 0.0316, k * 0.0344, 0.12);
        m.screw(screw, E, 0.00372, nickel, true, 20);
      }
    m.turn(
      F,
      E,
      [
        [0.119, 0.036],
        [0.122, 0.036],
        [0.1235, 0.034],
        [0.1246, 0.033],
        [0.125, 0.0311],
        [0.132, 0.029],
        [0.153, 0.029],
        [0.157, 0.0289],
        [0.161, 0.0268],
        [0.163, 0.025],
        [0.163, 0.0231],
        [0.161, 0.0227],
        [0.119, 0.0224],
        [0.119, 0.036]
      ],
      charcoal,
      96
    );
    m.sleeve(F, E, 0.159, 0.164, 0.0273, black, 92, 0.00068, 0.02147);
    m.sleeve(F, E, 0.1628, 0.1646, 0.0246, nickel, 80, 0.00043, 0.0217);
    m.box(base(0, -0.025, 0.136), [0.064, 0.027, 0.0307], black, 0.0042, eyeFrame, 3);
    m.box(base(0, -0.039, 0.136), [0.055, 0.004, 0.024], steel, 0.0019, eyeFrame);
    // Machined rack teeth and retaining strap.
    m.box(base(0, -0.0217, 0.181), [0.0086, 0.0029, 0.046], brass, 0.00047, eyeFrame);
    for (let j = 0; j < 21; j++)
      m.box(base(0, -0.0231, 0.159 + j * 0.0017), [0.0081, 0.0008, 0.00069], brass, 0.00017, eyeFrame, 1);
    for (const sign of [-1, 1]) {
      m.screw(base(0.0191 * sign, -0.0411, 0.134), opposite(A), 0.0033, steel, false);
      const axis = scale(K, sign),
        c = base(0, -0.029, 0.136);
      m.sleeve(c, axis, 0.028, 0.0437, 0.00527, chrome, 36, 0.0008);
      m.sleeve(c, axis, 0.032, 0.0373, 0.0084, steel, 36, 0.0006);
      m.sleeve(c, axis, 0.0401, 0.0495, 0.0093, black, 36, 0.0009);
      m.turn(
        c,
        axis,
        [
          [0.042, 0.003],
          [0.042, 0.018],
          [0.0426, 0.0201],
          [0.0434, 0.0207],
          [0.054, 0.0207],
          [0.055, 0.02041],
          [0.056, 0.0193],
          [0.056, 0.0158],
          [0.0556, 0.0142],
          [0.053, 0.0124],
          [0.053, 0.003]
        ],
        black,
        132,
        { ribs: 44, depth: 0.00064, bore: 0.0186 }
      );
      m.sleeve(c, axis, 0.0529, 0.0533, 0.0121, rubber, 52, 0.00011);
      m.sleeve(c, axis, 0.0532, 0.0545, 0.00545, charcoal, 32, 0.00047);
      if (sign === -1) {
        m.sleeve(c, axis, 0.0542, 0.0592, 0.0062, chrome, 40, 0.0007);
        m.sleeve(c, axis, 0.059, 0.0714, 0.0112, copper, 112, 0.0008, 0, { ribs: 28, depth: 0.00026 });
        m.sleeve(c, axis, 0.071, 0.072, 0.00968, charcoal, 52, 0.00024);
        m.screw(move(c, axis, 0.072), axis, 0.0035, black, true);
      } else m.screw(move(c, axis, 0.0545), axis, 0.00311, steel, true);
    }
    // Drawtube, engraved scale, adapter, compression lock and stop ring.
    m.sleeve(F, E, 0.122, 0.201, 0.0211, chrome, 96, 0.00046, 0, { x: A });
    m.sleeve(F, E, 0.1646, 0.194, 0.02118, vernier, 128, 0, 0.021, { x: K });
    m.sleeve(F, E, 0.1933, 0.2128, 0.0246, black, 96, 0.00091);
    m.sleeve(F, E, 0.1951, 0.1968, 0.02471, brass, 96, 0.00044, 0.024);
    m.sleeve(F, E, 0.199, 0.207, 0.0252, charcoal, 160, 0.0007, 0, { ribs: 80, depth: 0.000337 });
    m.sleeve(F, E, 0.211, 0.2145, 0.0238, steel, 100, 0.00031);
    const lock = unit(move(A, K, -0.42));
    m.knob(base(0, 0, 0.209), lock, 0.044, 0.0068, steel, 20);
    m.knob(base(0, 0, 0.142), A, 0.046, 0.0075, black, 21);
    // 25 mm ocular. A thin champagne line just behind the knurl.
    m.turn(
      O,
      E,
      [
        [-0.037, 0.0212],
        [-0.033, 0.0221],
        [-0.031, 0.0225],
        [-0.029, 0.0224],
        [-0.026, 0.0214],
        [-0.017, 0.0216],
        [-0.014, 0.0219],
        [-0.008, 0.0226],
        [-0.004, 0.0226],
        [-0.0028, 0.0217],
        [-0.0028, 0.0189],
        [-0.028, 0.0189]
      ],
      charcoal,
      144,
      { x: optical[0] }
    );
    m.sleeve(O, E, -0.0325, -0.03147, 0.02255, brass, 144, 0.00016, 0.0213);
    m.sleeve(O, E, -0.028, -0.012, 0.02294, ribbed, 288, 0.00089, 0.0209, {
      ribs: 96,
      depth: 0.0003,
      x: optical[0]
    });
    m.sleeve(O, E, -0.0132, -0.01256, 0.02304, nickel, 176, 0.000115, 0.0215);
  }
  function ocular(m) {
    m.start('Eye guard and retaining cell');
    const x = optical[0],
      fit = { x, planar: 0.0282 };
    // A soft rolled lip which can be folded down for viewing with glasses.
    // The central lens is recessed. Its front vertex is the zero of relief.
    m.turn(
      O,
      E,
      [
        [-0.0114, 0.0216],
        [-0.0112, 0.0225],
        [-0.0108, 0.02315],
        [-0.0104, 0.02336],
        [-0.0098, R],
        [-0.0068, R],
        [-0.0057, 0.02323],
        [-0.0048, 0.0229],
        [-0.0042, 0.02235],
        [-0.0029, 0.02235],
        [-0.0014, 0.02254],
        [0.0007, 0.0229],
        [0.0036, 0.02351],
        [0.00566, 0.02396],
        [0.0067, 0.02401],
        [0.00729, 0.02394],
        [0.00782, 0.02368],
        [0.00808, 0.02328],
        [0.00823, 0.02283],
        [0.00819, 0.02246],
        [0.00797, 0.02205],
        [0.00763, 0.02182],
        [0.00721, 0.02162],
        [0.00548, 0.02116],
        [0.00287, 0.02048],
        [0.00123, 0.02002],
        [0.0008, 0.01975],
        [0.00057, 0.01959],
        [-0.0004, 0.01954],
        [-0.00245, 0.01942],
        [-0.0033, 0.01946],
        [-0.00367, 0.01997],
        [-0.0083, 0.02069],
        [-0.0114, 0.0216]
      ],
      rubber,
      224,
      { x }
    );
    for (let j = 0; j < 3; j++)
      m.torus(move(O, E, -0.00966 + 0.00089 * j), E, 0.02334, 0.000155, rubber, 200, 9, x);
    m.sleeve(O, E, -0.00372, 0.000799, 0.0203, black, 224, 0.00038, 0.0152, { x });
    m.sleeve(O, E, 0.000653, 0.00083, 0.01906, charcoal, 224, 0.000038, 0.01847, { x });
    m.sleeve(O, E, -0.00197, 0.000747, 0.01849, steel, 224, 0.00013, 0.0157, { x });
    for (let j = 0; j < 5; j++) {
      const l = -0.00071 + j * 0.000321;
      m.sleeve(O, E, l, l + 0.000154, 0.01582, black, 184, 0.000047, 0.01418 + j * 0.000246, { x });
    }
    // Opposed spanner notches, cut into the cell. No iris blades.
    for (const a of [0.227, PI + 0.227]) {
      m.sleeve(O, E, 0.000728, 0.00116, 0.01795, retainer, 128, 0.000085, 0.01516, {
        x,
        planar: 0.04,
        from: a + 0.046,
        to: a + PI - 0.046
      });
      const n = rotate(x, E, a);
      m.box(move(move(O, n, 0.01639), E, 0.000806), [0.0026, 0.00151, 0.00022], felt, 0.000085, [
        n,
        cross(E, n),
        E
      ]);
    }
    for (const [r, a] of [
      [0.01866, 0.000829],
      [0.01536, 0.00114],
      [0.01446, -0.00044]
    ])
      m.torus(move(O, E, a), E, r, 0.000066, steel, 208, 6, x);
    m.sleeve(O, E, -0.0025, -0.00041, 0.01436, felt, 196, 0.00011, 0.01396, { x });
    // Front surface of the eye doublet. Use the same radius in millimetres
    // as the reverse trace, down to the contact with the retaining ring.
    const rad = 0.1396648;
    m.turn(
      O,
      E,
      Array.from({ length: 29 }, (_, i) => {
        const r = (0.0141 * (28 - i)) / 28;
        return [Math.sqrt(rad * rad - r * r) - rad, r];
      }),
      optics,
      224,
      fit
    );
  }
  T.reflectorSteps = function* (m) {
    for (const part of [tube, finder, focuser, ocular]) {
      part(m);
      yield;
    }
  };
  T.reflector = (m) => {
    for (const step of T.reflectorSteps(m)) {
      /* The print/bake tools are synchronous. */
    }
  };
})();
