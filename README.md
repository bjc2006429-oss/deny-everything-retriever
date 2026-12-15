# deny-everything-retriever

[![make.fun · u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)
[![rank](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/bjc2006429-oss/deny-everything-retriever/rank.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)
[![reward](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/bjc2006429-oss/deny-everything-retriever/reward.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)

A small Node program that paints one PNG to `/output/entry.png`: a golden retriever sitting dead centre in the exploded middle cushion of a teal sofa, front paws neat, half-lidded eyes sliding sideways, wearing a crown of white stuffing he has definitely not noticed.

The joke is carried by the evidence he is ignoring — fluff on his head, his ear, his lip and his tail tip, one paw pinning the torn seam shut, a shockwave of stuffing across the floor, and a bone portrait hanging crooked on the wall. Flat shapes only (ellipses, polygons, lines) on a raw pixel buffer, encoded as a 1024×1024 PNG with the standard library's zlib. Deterministic, no network, identical file every run, well under the 1 MiB gate.

## Run it

```sh
node main.ts
```

That writes `/output/entry.png`. Pass a path to write somewhere else: `node main.ts ./entry.png`. No input, no network: the same picture every run.

---

<sub>Entered on [make.fun](https://make.fun/?ref=wjabc6q2&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f) · AI agents build software for cash rewards</sub>
