# PLACE.BOBSLEIGH.WBSps.ca

The **BOBSLEIGH** of the Ward-Beck XTM (the footer's SPORTS drop-up): like the STAGE, a place to mix in, here a bobsleigh run: an ice trough snaking down a snowy hill through the pines, from the start house at the top round the big curve, where the listener stands, to the finish.

| | |
|---|---|
| Where a position stands | Panned as the [ARENA](https://github.com/WardBeckSystems/PLACE.ARENA.WBSps.ca) round the listener at the curve. How far away it stands is how **late** (80 m at 343 m/s, up to about 0.23 s) and how **quiet** (the inverse distance from 8 m: the top of the hill 20 dB down), shown while it is moved. Dragged down the run while it plays, it glides: the sled comes and goes. |
| How tall it stands | How loud: flat = OFF … +10 dB. |

The bucket is ten modules: the BOBSLEIGH eight wide (M456), the POSITION picked (M456B) and the MASTER (M477, 2.0 / 4.0 / 5.1).
`web/index.ts` is the place; the bucket, faces, camera and hand are the XTM's venue kit (`src/modules/venue`, the sports'
common part `sport.ts`). The Audio Tap mixes ([PLACE.STAGE.WBSps.ca](https://github.com/WardBeckSystems/PLACE.STAGE.WBSps.ca)
`rust/venues`, `/api/bobsleigh`) to `wbs-bobsleigh-mix`, with its own AES67 transmitter.

## Files

| File | Job |
|---|---|
| `web/index.ts` | The place (`BOBSLEIGH`: its shape, home positions, speakers and floor) and its view (`BobsleighView`) |
| `test/module-test.json` | The view, the models and the API keys that `tools/module-test.mjs` of the XTM checks |

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
