/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The BOBSLEIGH run (SPORTS ▸ BOBSLEIGH): an ice trough that turns down a snowy hill through the pines. It goes from
 * the start house at the top (far), around the big curve where the listener stands, down to the finish (near).
 *
 *   where a position stands   Panned as in the ARENA, around the listener at the curve. The distance is how LATE
 *                             (80 m at 343 m/s, max. approx. 0.23 s) and how QUIET (the inverse distance from 8 m: the
 *                             top of the hill is 20 dB down) it is heard (shown while it moves). When you drag it down
 *                             the run while it plays, it glides: you hear the sled come and go.
 *   how tall it stands        How loud (flat = OFF … +10 dB).
 *
 * The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues, /api/bobsleigh) to wbs-bobsleigh-mix. The rack, the faces and the
 * hand are the venue kit (src/modules/venue, with sport.ts, the common part of the sports). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-08: "I would like a bob slaigh run").
 *
 * Why a separate file: each place is its own module repo. Used by: src/app.ts (BobsleighView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { V3, Draw } from '../../../../src/modules/venue/set';
import { textPic } from '../../../../src/modules/venue/glow-pics';
import { sport, smooth, line, listener, AZ, type Size } from '../../../../src/modules/venue/sport';

/** The size of the place: drawing half sizes, centre, real metres, and the near distance. */
const S: Size = { A: 12, B: 12, ZC: 13, real: [80, 80], near: 8 };
/** Gives the height of the hill at depth Z: the near edge is at the foot, and it rises into the screen. */
const hill = (Z: number) => Math.max(0, (Z - (S.ZC - S.B * 1.2)) * 0.16);
/** The marks of the run, top to bottom (the home positions of the TAP: 1-14 on the run, 15-16 watching). */
const RUN: [number, number][] = [
  [-0.5, 0.82], [-0.25, 0.8], [0.1, 0.72], [0.4, 0.58], [0.45, 0.38], [0.2, 0.25], [-0.05, 0.14], [-0.2, 0],
  [-0.15, -0.14], [0.05, -0.25], [0.3, -0.38], [0.5, -0.55], [0.45, -0.72], [0.2, -0.84], [0.75, 0.2], [-0.7, -0.3],
];
/** Gives the world point of pan position (x, y), on the hill. */
const W = (x: number, y: number): V3 => { const X = x * S.A, Z = S.ZC + y * S.B; return [X, hill(Z), Z]; };
/** The run as a smooth line, from above the start house to after the finish. */
const TRACK = smooth([W(-0.75, 0.86), ...RUN.slice(0, 14).map(([x, y]) => W(x, y)), W(0.0, -0.95)], 8);

/** The BOBSLEIGH place. Why: the venue kit draws and pans from it. */
export const BOBSLEIGH = sport(S, {
  key: 'bobsleigh', name: 'BOBSLEIGH', camY: 15, z0: 16, hmax: 3.2, r: 0.45,
  fit: [[-S.A * 1.2, 0, S.ZC], [S.A * 1.2, 0, S.ZC], [0, hill(S.ZC + S.B * 1.2) + 6, S.ZC + S.B * 1.25], [0, 0, S.ZC - S.B * 1.1]],
  home: (k) => RUN[k % 16],
  ground: (_X, Z) => hill(Z),
  // The speakers around the edge, on the snow where they stand.
  speakers: (f) => AZ[f].map(([n, az, ch]) => {
    const a = (az * Math.PI) / 180, Z = S.ZC + Math.cos(a) * S.B * 1.12;
    return [n, Math.sin(a) * S.A * 1.12, hill(Z) + 2.4, Z, ch];
  }),
  drawFloor: (d: Draw) => {
    const { poly, c, P, g, ppm, font } = d;
    // The snow up the hill.
    const z0 = S.ZC - S.B * 1.5, z1 = S.ZC + S.B * 1.5, x = S.A * 1.6;
    poly([[-x, hill(z0), z0], [x, hill(z0), z0], [x, hill(z1), z1], [-x, hill(z1), z1]], '#eef2f6', '#d5dde5');
    // The pines, the far ones first, clear of the run.
    const pines: V3[] = [];
    for (let i = 0; i < 46; i++) {
      const X = (((i * 37) % 46) / 46 - 0.5) * x * 2, Z = z0 + ((i * 29) % 46) / 46 * (z1 - z0);
      if (TRACK.some((p) => Math.hypot(p[0] - X, p[2] - Z) < 2.2) || Math.hypot(X, Z - S.ZC) < 2.5) continue;
      pines.push([X, hill(Z), Z]);
    }
    pines.sort((a, b) => b[2] - a[2]);
    // The trough: its banked walls and the ice between them, the far end first.
    const side = (o: number) => TRACK.map((p, i) => {
      const q = TRACK[Math.min(TRACK.length - 1, i + 1)], r = TRACK[Math.max(0, i - 1)];
      const dx = q[0] - r[0], dz = q[2] - r[2], n = Math.hypot(dx, dz) || 1;
      return [p[0] - (dz / n) * o, p[1] + 0.02, p[2] + (dx / n) * o] as V3;
    });
    const L = side(-0.75), R = side(0.75), Lw = side(-0.95), Rw = side(0.95);
    for (let i = 0; i < TRACK.length - 1; i++) {
      poly([Lw[i], Lw[i + 1], L[i + 1], L[i]], c.edge);
      poly([Rw[i], Rw[i + 1], R[i + 1], R[i]], c.edge);
      poly([L[i], L[i + 1], R[i + 1], R[i]], '#cfe3f1');
    }
    line(d, TRACK.map((p) => [p[0], p[1] + 0.03, p[2]] as V3), 'rgba(80,120,160,0.35)', 1);
    // The start house at the top, and the finish banner at the foot.
    const st = TRACK[0], fin = TRACK[TRACK.length - 1];
    poly([[st[0] - 1, st[1], st[2]], [st[0] + 1, st[1], st[2]], [st[0] + 1, st[1] + 1.6, st[2]], [st[0] - 1, st[1] + 1.6, st[2]]], c.board, c.edge);
    for (const p of pines) {
      poly([[p[0] - 0.12, p[1], p[2]], [p[0] + 0.12, p[1], p[2]], [p[0] + 0.12, p[1] + 0.6, p[2]], [p[0] - 0.12, p[1] + 0.6, p[2]]], c.edge);
      poly([[p[0] - 0.8, p[1] + 0.45, p[2]], [p[0] + 0.8, p[1] + 0.45, p[2]], [p[0], p[1] + 3, p[2]]], '#2f5a3a', '#1f3d27');
    }
    poly([[fin[0] - 1.4, fin[1] + 1.6, fin[2]], [fin[0] + 1.4, fin[1] + 1.6, fin[2]], [fin[0] + 1.4, fin[1] + 2.1, fin[2]], [fin[0] - 1.4, fin[1] + 2.1, fin[2]]], c.board, c.edge);
    const [tx, ty] = P([st[0], st[1] + 1.7, st[2]]), [fx, fy] = P([fin[0], fin[1] + 1.85, fin[2]]);
    // A picture (#106): while the camera moves the floor is drawn on the set's canvas, where a text restyles the page.
    textPic(g, 'START', tx, ty, font(0.5 * ppm(st[2])), c.ink, 'bottom');
    textPic(g, 'FINISH', fx, fy, font(0.4 * ppm(fin[2])), c.ink, 'middle');
    // The listener at the big curve, facing FRONT (up the hill).
    listener(d, 0, S.ZC, S.ZC + S.B * 1.08, hill(S.ZC));
  },
});

/** The BOBSLEIGH view: the venue kit with this place. Why: src/app.ts builds it. */
export class BobsleighView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, BOBSLEIGH, 'M456 BOBSLEIGH: the run down the hill, the listener at the big curve. The angle round the listener is where it is heard from, how far away how late and how quiet, how tall how loud. Drag a column down the run to send the sled by, drag its top (or the wheel) for its level');
  }
}
