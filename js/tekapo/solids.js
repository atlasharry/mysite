/* A small set of solid modelling tools for the Lake Tekapo instrument.
   Rotational parts are profiles in axial distance/radius, in metres.
   Bevels have real cross sections so the rim light survives a moving view. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { PI, min, max, sin, cos, hypot } = Math;
  const { tau, clamp, sub, scale, move, dot, unit, basis, offset, between, xAxis, yAxis, zAxis } = T.math;
  const paints = {
    black: 0,
    enamel: 1,
    charcoal: 2,
    steel: 3,
    chrome: 4,
    brass: 5,
    copper: 6,
    nickel: 7,
    rubber: 8,
    felt: 9,
    glass: 10,
    mirror: 11,
    coating: 12,
    ribbed: 13,
    silverScale: 14,
    darkScale: 15,
    vernier: 16,
    cap: 17,
    core: 18,
    amber: 19,
    rock: 20,
    soil: 21,
    grass: 22,
    dry: 23,
    retainer: 24,
    optics: 25,
    silverRing: 26,
    ruby: 27
  };
  T.paints = paints;
  const xyz = [xAxis, yAxis, zAxis];
  const stride = 12;
  class Model {
    constructor() {
      this.data = [];
      this.triangles = [];
      this.pieces = [];
      this.variation = 0;
      this.gain = 1;
      this.a = 1;
      this.objects = {};
    }
    start(name) {
      this.pieces.push([name, this.count, this.triangles.length]);
    }
    finish() {
      const info = {};
      for (let i = 0; i < this.pieces.length; i++) {
        const [name, v, t] = this.pieces[i];
        const [, v1, t1] = this.pieces[i + 1] || ['', this.count, this.triangles.length];
        info[name] = [v1 - v, (t1 - t) / 3];
      }
      return {
        vertices: new Float32Array(this.data),
        indices: new Uint32Array(this.triangles),
        stride,
        info
      };
    }
    get count() {
      return this.data.length / stride;
    }
    tint(v, make) {
      const k = this.gain;
      this.gain = v;
      make();
      this.gain = k;
    }
    vertex(p, n, u, v, paint, grain = 0, ao = 1, tag = 0) {
      const index = this.count;
      this.data.push(p[0], p[1], p[2], n[0], n[1], n[2], u, v, paint, this.gain, ao * this.a, tag + grain);
      return index;
    }
    tri(a, b, c) {
      this.triangles.push(a, b, c);
    }
    quad(a, b, c, d) {
      this.triangles.push(a, b, c, a, c, d);
    }
    join(a, b, count, ccw = true) {
      for (let k = 0; k < count; k++) {
        if (ccw) this.triangles.push(a + k, a + k + 1, b + k + 1, a + k, b + k + 1, b + k);
        else this.triangles.push(a + k, b + k + 1, a + k + 1, a + k, b + k, b + k + 1);
      }
    }
    turn(center, axis, profile, paint, n = 48, o = {}) {
      // Long tube walls need samples along their length for the cast
      // shadows of the retaining bands, shoes and focus mechanism.
      const spacing = o.spacing || 0.032;
      const rows = [];
      for (let k = 0; k < profile.length - 1; k++) {
        const p = profile[k],
          q = profile[k + 1];
        rows.push(p);
        if (Math.abs(p[1] - q[1]) > 0.012 || p[1] < 0.009) continue;
        const splits = Math.ceil(Math.abs(p[0] - q[0]) / spacing);
        for (let i = 1; i < splits; i++) {
          const u = i / splits;
          rows.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2], p[3]]);
        }
      }
      rows.push(profile.at(-1));
      profile = rows;
      const [e, f, z] = basis(axis, o.x);
      const full = profile.length;
      const a0 = o.from || 0,
        span = (o.to ?? tau) - a0;
      const low = o.low ?? min(...profile.map((v) => v[0]));
      const high = o.high ?? max(...profile.map((v) => v[0]));
      const normals = [];
      const angles = [];
      const walls = full - 1;
      const closed = hypot(profile[0][0] - profile[walls][0], profile[0][1] - profile[walls][1]) < 1e-8;
      for (let k = 0; k < walls; k++) {
        const dz = profile[k + 1][0] - profile[k][0];
        const dr = profile[k + 1][1] - profile[k][1];
        const length = hypot(dz, dr) || 1;
        normals.push([dz / length, -dr / length]);
      }
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const a = a0 + span * u;
        const normal = move(scale(e, cos(a)), f, sin(a));
        const tangent = move(scale(f, cos(a)), e, -sin(a));
        const phase = a * (o.ribs || 1);
        angles.push([u, normal, tangent, cos(phase), sin(phase)]);
      }
      const smooth = (a, b) => {
        if (!a || !b || o.hard || a[0] * b[0] + a[1] * b[1] < (o.smooth ?? 0.736)) return null;
        const r = a[0] + b[0],
          s = a[1] + b[1],
          l = hypot(r, s) || 1;
        return [r / l, s / l];
      };
      const ring = (row, norm, mat) => {
        const [d, r] = profile[row];
        const pos = move(center, z, d);
        const first = this.count,
          step = o.depth || 0;
        for (let i = 0; i <= n; i++) {
          const [u, radial, tangent, wave, slope] = angles[i];
          const groove = step * clamp((r - (o.bore || 0)) / 0.0008);
          const size = r + groove * wave;
          const p = move(pos, radial, size);
          let normal = move(scale(radial, norm[0]), z, norm[1]);
          if (groove && norm[0])
            normal = unit(move(normal, tangent, (norm[0] * slope * groove * o.ribs) / max(size, 0.0001)));
          if (o.facet) {
            const j = clamp((i === n ? n - 1 : i) + 0.5, 0, n);
            const a = a0 + (span * j) / n;
            normal = move(move(scale(z, norm[1]), e, cos(a) * norm[0]), f, sin(a) * norm[0]);
          }
          const [x, y] = o.planar
            ? [0.5 + (dot(radial, e) * size) / o.planar, 0.5 - (dot(radial, f) * size) / o.planar]
            : [u, (d - low) / max(0.0000001, high - low)];
          this.vertex(p, normal, x, y, mat, 0, profile[row][3] ?? 1, o.tag || 0);
        }
        return first;
      };
      let previous = null,
        oldPaint = -1;
      for (let k = 0; k < walls; k++) {
        const curr = profile[k][2] ?? paint;
        const raw = normals[k];
        const a = smooth(normals[k - 1] || (closed ? normals.at(-1) : null), raw);
        const b = smooth(raw, normals[k + 1] || (closed ? normals[0] : null));
        const lower = k && a && oldPaint === curr ? previous : ring(k, a || raw, curr);
        const upper = ring(k + 1, b || raw, curr);
        this.join(lower, upper, n);
        previous = upper;
        oldPaint = curr;
      }
    }
    // Round the two shoulders of a turned cylinder or through-bored collar.
    sleeve(o, z, lo, hi, r, paint, n = 40, bevel = 0, bore = 0, settings = {}) {
      const b = min(bevel, (hi - lo) * 0.45, (r - bore) * 0.44);
      const b2 = min(b, bore * 0.35);
      const cuts = settings.rounding || 2;
      const profile = [];
      const arc = (y, x, b, start) => {
        for (let i = 0; i <= cuts; i++) {
          const a = start + (PI * 0.5 * i) / cuts;
          profile.push([y + b * sin(a), x + b * cos(a)]);
        }
      };
      if (bore > 0) {
        if (b2) arc(lo + b2, bore + b2, b2, -PI);
        else profile.push([lo, bore]);
      } else profile.push([lo, 0]);
      if (b) {
        arc(lo + b, r - b, b, -PI * 0.5);
        arc(hi - b, r - b, b, 0);
      } else profile.push([lo, r], [hi, r]);
      if (b2) arc(hi - b2, bore + b2, b2, PI * 0.5);
      else profile.push([hi, bore]);
      if (bore) profile.push(profile[0]);
      this.turn(o, z, profile, paint, n, settings);
    }
    rod(a, b, r, paint, n = 24, edge = 0, settings = {}) {
      const delta = sub(b, a);
      this.sleeve(a, unit(delta), 0, hypot(...delta), r, paint, n, edge, 0, settings);
    }
    // A rounded cuboid. Sample its actual quarter cylinders and bevel
    // octants on both sides of every tangent line, keeping the flats planar.
    box(center, dimensions, paint, round = 0, axes = xyz, order = 2) {
      const half = dimensions.map((v) => v * 0.5);
      const r = min(0.91 * min(...half), round);
      const inside = half.map((v) => v - r);
      const ticks = half.map((v) => {
        if (!r) return [-v, v];
        const side = [];
        for (let i = 0; i <= order; i++) side.push(v - r + r * Math.tan(((i / order) * PI) / 4));
        return [...side.map((x) => -x).reverse(), ...side];
      });
      for (let face = 0; face < 3; face++) {
        const a = (face + 1) % 3,
          b = (face + 2) % 3;
        const nu = ticks[a].length;
        for (let s of [-1, 1]) {
          for (let j = 0; j < ticks[b].length; j++) {
            const start = this.count;
            for (let i = 0; i < nu; i++) {
              const p = [];
              p[face] = s * half[face];
              p[a] = ticks[a][i];
              p[b] = ticks[b][j];
              const core = p.map((x, k) => clamp(x, -inside[k], inside[k]));
              const d = r ? unit(sub(p, core)) : scale(xyz[face], s);
              const point = offset(center, axes, ...move(core, d, r));
              const normal = offset([0, 0, 0], axes, ...d);
              this.vertex(point, normal, 0.5 + p[a] / dimensions[a], 0.5 + p[b] / dimensions[b], paint);
            }
            if (j) this.join(start - nu, start, nu - 1, s > 0);
          }
        }
      }
    }
    beam(a, b, x, y, paint, edge = 0, hint) {
      const dir = sub(b, a);
      this.box(between(a, b, 0.5), [x, y, hypot(...dir)], paint, edge, basis(dir, hint));
    }
    torus(o, z, rad, r, paint, n = 64, k = 8, hint) {
      const profile = [];
      for (let j = 0; j <= k; j++) profile.push([r * sin((tau * j) / k), rad + r * cos((tau * j) / k)]);
      this.turn(o, z, profile, paint, n, { x: hint, smooth: 0.32 });
    }
    // A parallel-transport frame keeps the relief continuous around bends.
    flex(path, r, paint, n = 10) {
      let e = null;
      for (let i = 0; i < path.length; i++) {
        const p = path[i];
        const axis = unit(sub(path[min(i + 1, path.length - 1)], path[max(0, i - 1)]));
        const [x, y] = basis(axis, e);
        e = x;
        const base = this.count;
        for (let k = 0; k <= n; k++) {
          const rad = move(scale(x, cos((tau * k) / n)), y, sin((tau * k) / n));
          const radius = typeof r === 'number' ? r : r(i / (path.length - 1));
          this.vertex(move(p, rad, radius), rad, k / n, i / (path.length - 1), paint);
        }
        if (i) this.join(base - n - 1, base, n);
      }
    }
    cord(a, b, c, d, r, paint, m = 16, n = 10) {
      const path = [];
      for (let i = 0; i <= m; i++) {
        const t = i / m;
        const u = between(a, b, t),
          v = between(b, c, t),
          w = between(c, d, t);
        path.push(between(between(u, v, t), between(v, w, t), t));
      }
      this.flex(path, r, paint, n);
    }
    // Recessed machine screw with washer and hexagonal key socket.
    screw(o, z, r, paint = paints.nickel, washer = true, n = 14) {
      const { steel, felt } = paints;
      const a = washer ? 0.19 * r : 0;
      if (washer) this.sleeve(o, z, -0.1 * r, a, r * 1.26, steel, n, 0.041 * r);
      const t = a + 0.597 * r;
      this.turn(
        o,
        z,
        [
          [a, 0.92 * r],
          [t - 0.157 * r, r],
          [t - 0.054 * r, 0.968 * r],
          [t, 0.849 * r],
          [t, 0.463 * r]
        ],
        paint,
        n
      );
      this.turn(
        o,
        z,
        [
          [t + 0.001 * r, 0.515 * r],
          [t - 0.14 * r, 0.425 * r],
          [t - 0.24 * r, 0.4 * r],
          [t - 0.245 * r, 0]
        ],
        felt,
        6,
        { hard: true }
      );
    }
    knob(o, z, length, r, paint = paints.black, n = 32) {
      const { charcoal, nickel } = paints;
      this.sleeve(o, z, 0, 0.48 * length, r * 0.48, nickel, 20, r * 0.075);
      this.sleeve(o, z, 0.36 * length, 0.95 * length, 0.974 * r, paint, n * 3, 0.14 * r, 0, {
        ribs: n,
        depth: r * 0.038,
        rounding: 2
      });
      this.sleeve(o, z, 0.89 * length, length, 0.788 * r, charcoal, n, 0.035 * r);
      this.screw(move(o, z, length), z, r * 0.26, paints.black, false);
    }
  }
  T.Model = Model;
})();
