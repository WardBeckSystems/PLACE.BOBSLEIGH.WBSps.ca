/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The BOBSLEIGH run (SPORTS ▸ BOBSLEIGH): an ice trough that turns down a snowy hill through the pines. It goes from
 * the start house at the top (far), around the big curve where the listener stands, down to the finish (near).
 *
 *   where a position stands   Panned as in the ARENA, around the listener at the curve. The distance is how LATE
 *                             (80 m at 343 m/s, at most about 0.23 s) and how QUIET (the inverse distance from 8 m: the
 *                             top of the hill is 20 decibels down) it is heard (shown while it moves). When you drag it down
 *                             the run while it plays, it glides: you hear the sled come and go.
 *   how tall it stands        How loud (flat = OFF … +10 decibels).
 *
 * The TAP mixes (SUB MODULE - ENGINE.PLACE.WBSps.ca/rust/venues, /api/bobsleigh) to wbs-bobsleigh-mix. The rack, the faces and the
 * hand are the venue kit (src/modules/venue, with sport.ts, the common part of the sports). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-08: "I would like a bob slaigh run").
 *
 * Why a separate file: each place is its own module repository. Used by: src/app.ts (BobsleighView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { V3, Draw } from '../../../../src/modules/venue/set';
import { textPicture } from '../../../../src/modules/venue/glow-pics';
import { sport, smooth, line, listener, AZ, type Size } from '../../../../src/modules/venue/sport';

/** The size of the place: drawing half sizes, centre, real metres, and the near distance. */
const SIZE: Size = { halfAcross: 12, halfAhead: 12, centreAhead: 13, real: [80, 80], near: 8 };
/** Gives the height of the hill at depth `depth`: the near edge is at the foot, and it rises into the screen. */
const hill = (depth: number) => Math.max(0, (depth - (SIZE.centreAhead - SIZE.halfAhead * 1.2)) * 0.16);
/** The marks of the run, top to bottom (the home positions of the TAP: 1-14 on the run, 15-16 watching). */
const RUN: [number, number][] = [
  [-0.5, 0.82], [-0.25, 0.8], [0.1, 0.72], [0.4, 0.58], [0.45, 0.38], [0.2, 0.25], [-0.05, 0.14], [-0.2, 0],
  [-0.15, -0.14], [0.05, -0.25], [0.3, -0.38], [0.5, -0.55], [0.45, -0.72], [0.2, -0.84], [0.75, 0.2], [-0.7, -0.3],
];
/** Gives the world point of pan position (across, depth), on the hill. */
const worldPoint = (panAcross: number, panDepth: number): V3 => { const worldAcross = panAcross * SIZE.halfAcross, worldDepth = SIZE.centreAhead + panDepth * SIZE.halfAhead; return [worldAcross, hill(worldDepth), worldDepth]; };
/** The run as a smooth line, from above the start house to after the finish. */
const TRACK = smooth([worldPoint(-0.75, 0.86), ...RUN.slice(0, 14).map(([panAcross, panDepth]) => worldPoint(panAcross, panDepth)), worldPoint(0.0, -0.95)], 8);

/** The BOBSLEIGH place. Why: the venue kit draws and pans from it. */
export const BOBSLEIGH = sport(SIZE, {
  key: 'bobsleigh', name: 'BOBSLEIGH', cameraHeight: 15, cameraDepth: 16, hmax: 3.2, radius: 0.45,
  fit: [[-SIZE.halfAcross * 1.2, 0, SIZE.centreAhead], [SIZE.halfAcross * 1.2, 0, SIZE.centreAhead], [0, hill(SIZE.centreAhead + SIZE.halfAhead * 1.2) + 6, SIZE.centreAhead + SIZE.halfAhead * 1.25], [0, 0, SIZE.centreAhead - SIZE.halfAhead * 1.1]],
  home: (positionIndex) => RUN[positionIndex % 16],
  ground: (_worldAcross, worldDepth) => hill(worldDepth),
  // The speakers around the edge, on the snow where they stand.
  speakers: (format) => AZ[format].map(([speakerName, azimuth, channel]) => {
    const angle = (azimuth * Math.PI) / 180, worldDepth = SIZE.centreAhead + Math.cos(angle) * SIZE.halfAhead * 1.12;
    return [speakerName, Math.sin(angle) * SIZE.halfAcross * 1.12, hill(worldDepth) + 2.4, worldDepth, channel];
  }),
  drawFloor: (draw: Draw) => {
    const { polygon: polygon, colours: colours, project: project, context: context, ppm: pixelsPerMetre, font } = draw;
    // The snow up the hill.
    const nearDepth = SIZE.centreAhead - SIZE.halfAhead * 1.5, farDepth = SIZE.centreAhead + SIZE.halfAhead * 1.5, halfWidth = SIZE.halfAcross * 1.6;
    polygon([[-halfWidth, hill(nearDepth), nearDepth], [halfWidth, hill(nearDepth), nearDepth], [halfWidth, hill(farDepth), farDepth], [-halfWidth, hill(farDepth), farDepth]], '#eef2f6', '#d5dde5');
    // The pines, the far ones first, clear of the run.
    const pines: V3[] = [];
    for (let pineIndex = 0; pineIndex < 46; pineIndex++) {
      const worldAcross = (((pineIndex * 37) % 46) / 46 - 0.5) * halfWidth * 2, worldDepth = nearDepth + ((pineIndex * 29) % 46) / 46 * (farDepth - nearDepth);
      if (TRACK.some((point) => Math.hypot(point[0] - worldAcross, point[2] - worldDepth) < 2.2) || Math.hypot(worldAcross, worldDepth - SIZE.centreAhead) < 2.5) continue;
      pines.push([worldAcross, hill(worldDepth), worldDepth]);
    }
    pines.sort((first, second) => second[2] - first[2]);
    // The trough: its banked walls and the ice between them, the far end first.
    const side = (offset: number) => TRACK.map((point, pointIndex) => {
      const next = TRACK[Math.min(TRACK.length - 1, pointIndex + 1)], previous = TRACK[Math.max(0, pointIndex - 1)];
      const stepAcross = next[0] - previous[0], stepDepth = next[2] - previous[2], stepLength = Math.hypot(stepAcross, stepDepth) || 1;
      return [point[0] - (stepDepth / stepLength) * offset, point[1] + 0.02, point[2] + (stepAcross / stepLength) * offset] as V3;
    });
    const leftIce = side(-0.75), rightIce = side(0.75), leftWall = side(-0.95), rightWall = side(0.95);
    for (let pointIndex = 0; pointIndex < TRACK.length - 1; pointIndex++) {
      polygon([leftWall[pointIndex], leftWall[pointIndex + 1], leftIce[pointIndex + 1], leftIce[pointIndex]], colours.edge);
      polygon([rightWall[pointIndex], rightWall[pointIndex + 1], rightIce[pointIndex + 1], rightIce[pointIndex]], colours.edge);
      polygon([leftIce[pointIndex], leftIce[pointIndex + 1], rightIce[pointIndex + 1], rightIce[pointIndex]], '#cfe3f1');
    }
    line(draw, TRACK.map((point) => [point[0], point[1] + 0.03, point[2]] as V3), 'rgba(80,120,160,0.35)', 1);
    // The start house at the top, and the finish banner at the foot.
    const start = TRACK[0], finish = TRACK[TRACK.length - 1];
    polygon([[start[0] - 1, start[1], start[2]], [start[0] + 1, start[1], start[2]], [start[0] + 1, start[1] + 1.6, start[2]], [start[0] - 1, start[1] + 1.6, start[2]]], colours.board, colours.edge);
    for (const pine of pines) {
      polygon([[pine[0] - 0.12, pine[1], pine[2]], [pine[0] + 0.12, pine[1], pine[2]], [pine[0] + 0.12, pine[1] + 0.6, pine[2]], [pine[0] - 0.12, pine[1] + 0.6, pine[2]]], colours.edge);
      polygon([[pine[0] - 0.8, pine[1] + 0.45, pine[2]], [pine[0] + 0.8, pine[1] + 0.45, pine[2]], [pine[0], pine[1] + 3, pine[2]]], '#2f5a3a', '#1f3d27');
    }
    polygon([[finish[0] - 1.4, finish[1] + 1.6, finish[2]], [finish[0] + 1.4, finish[1] + 1.6, finish[2]], [finish[0] + 1.4, finish[1] + 2.1, finish[2]], [finish[0] - 1.4, finish[1] + 2.1, finish[2]]], colours.board, colours.edge);
    const [startAcross, startDown] = project([start[0], start[1] + 1.7, start[2]]), [finishAcross, finishDown] = project([finish[0], finish[1] + 1.85, finish[2]]);
    // A picture (#106): while the camera moves the floor is drawn on the set's canvas, where a text restyles the page.
    textPicture(context, 'START', startAcross, startDown, font(0.5 * pixelsPerMetre(start[2])), colours.ink, 'bottom');
    textPicture(context, 'FINISH', finishAcross, finishDown, font(0.4 * pixelsPerMetre(finish[2])), colours.ink, 'middle');
    // The listener at the big curve, facing FRONT (up the hill).
    listener(draw, 0, SIZE.centreAhead, SIZE.centreAhead + SIZE.halfAhead * 1.08, hill(SIZE.centreAhead));
  },
});

/** The BOBSLEIGH view: the venue kit with this place. Why: src/app.ts builds it. */
export class BobsleighView extends PlaceView {
  constructor(element: HTMLElement) {
    super(element, BOBSLEIGH, 'M456 BOBSLEIGH: the run down the hill, the listener at the big curve. The angle round the listener is where it is heard from, how far away how late and how quiet, how tall how loud. Drag a column down the run to send the sled by, drag its top (or the wheel) for its level');
  }
}
