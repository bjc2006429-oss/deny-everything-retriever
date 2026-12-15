// Deny Everything: a golden retriever in exploded sofa-cushion fluff.
// Deterministic Node program, standard library only, no network.
// Paints one 1024x1024 PNG: the dog sits dead centre on the burst
// cushion, front paws neat, half-lidded eyes sliding sideways, a
// crown of white fluff on its head and one paw pinning the torn seam.
// The crooked bone portrait on the wall says the rest.

import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 4);

type RGB = [number, number, number];

function blend(x: number, y: number, c: RGB, a: number): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  px[i] = Math.round(px[i] * (1 - a) + c[0] * a);
  px[i + 1] = Math.round(px[i + 1] * (1 - a) + c[1] * a);
  px[i + 2] = Math.round(px[i + 2] * (1 - a) + c[2] * a);
  px[i + 3] = 255;
}

function rect(x0: number, y0: number, x1: number, y1: number, c: RGB, a = 1): void {
  for (let y = Math.floor(y0); y < y1; y++)
    for (let x = Math.floor(x0); x < x1; x++) blend(x, y, c, a);
}

function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, a = 1): void {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) blend(x, y, c, a);
    }
}

function circle(cx: number, cy: number, r: number, c: RGB, a = 1): void {
  ellipse(cx, cy, r, r, c, a);
}

function line(x0: number, y0: number, x1: number, y1: number, w: number, c: RGB, a = 1): void {
  const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    circle(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w / 2, c, a);
  }
}

function poly(points: Array<[number, number]>, c: RGB, a = 1): void {
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [, y] of points) {
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  for (let y = Math.floor(minY); y <= maxY; y++) {
    const xs: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[(i + 1) % points.length];
      if (y0 === y1) continue;
      if (y >= Math.min(y0, y1) && y < Math.max(y0, y1))
        xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2)
      for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) blend(x, y, c, a);
  }
}

function rrect(x0: number, y0: number, x1: number, y1: number, r: number, c: RGB, a = 1): void {
  rect(x0 + r, y0, x1 - r, y1, c, a);
  rect(x0, y0 + r, x1, y1 - r, c, a);
  circle(x0 + r, y0 + r, r, c, a);
  circle(x1 - r, y0 + r, r, c, a);
  circle(x0 + r, y1 - r, r, c, a);
  circle(x1 - r, y1 - r, r, c, a);
}

// One puff of cushion stuffing: overlapping soft circles, pale edge.
function fluff(cx: number, cy: number, s: number, a = 1): void {
  const white: RGB = [255, 252, 244];
  const shade: RGB = [226, 218, 200];
  circle(cx, cy + s * 0.18, s * 0.72, shade, a);
  circle(cx - s * 0.55, cy + s * 0.1, s * 0.5, white, a);
  circle(cx + s * 0.55, cy + s * 0.08, s * 0.52, white, a);
  circle(cx - s * 0.2, cy - s * 0.32, s * 0.55, white, a);
  circle(cx + s * 0.28, cy - s * 0.28, s * 0.5, white, a);
  circle(cx, cy, s * 0.62, white, a);
}

// Deterministic scatter so every run paints the identical picture.
let seed = 20261215;
function rnd(): number {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}

const wall: RGB = [243, 231, 210];
const floor: RGB = [206, 170, 128];
const teal: RGB = [31, 94, 88];
const tealDark: RGB = [22, 70, 66];
const tealLight: RGB = [46, 118, 110];
const gold: RGB = [232, 168, 76];
const goldLight: RGB = [246, 198, 110];
const goldDark: RGB = [198, 132, 52];
const cream: RGB = [252, 236, 204];
const ink: RGB = [58, 40, 26];

// Room: warm wall, wooden floor, skirting line.
rect(0, 0, W, 800, wall);
rect(0, 800, W, H, floor);
for (let i = 0; i < 5; i++) rect(0, 836 + i * 40, W, 840 + i * 40, [188, 150, 108], 0.7);
rect(0, 788, W, 800, [220, 202, 172]);

// Crooked picture frame: something violent happened here recently.
poly([[118, 108], [330, 78], [352, 262], [140, 292]], [122, 84, 52]);
poly([[140, 126], [314, 100], [330, 244], [158, 270]], [250, 244, 228]);
// The bone in the portrait, tilted with the frame.
line(196, 214, 282, 158, 26, [214, 190, 150]);
circle(188, 202, 20, [214, 190, 150]);
circle(206, 228, 20, [214, 190, 150]);
circle(288, 146, 20, [214, 190, 150]);
circle(272, 172, 20, [214, 190, 150]);

// Sofa back and arms, deep teal against the golden dog.
rrect(92, 330, 932, 700, 64, tealDark);
rrect(120, 356, 904, 690, 52, teal);
ellipse(150, 560, 78, 190, tealLight);
ellipse(874, 560, 78, 190, tealLight);
ellipse(150, 408, 72, 58, teal);
ellipse(874, 408, 72, 58, teal);
// Back-cushion seams.
line(368, 380, 368, 640, 6, tealDark, 0.65);
line(656, 380, 656, 640, 6, tealDark, 0.65);

// Seat: two intact side cushions, the middle one burst open.
rrect(150, 620, 372, 742, 36, tealLight);
rrect(652, 620, 874, 742, 36, tealLight);
rrect(150, 620, 372, 660, 30, [60, 134, 124]);
rrect(652, 620, 874, 660, 30, [60, 134, 124]);
// Torn middle cushion: dark crater, fabric flaps peeled left and right.
ellipse(512, 688, 168, 66, [16, 44, 42]);
poly([[352, 648], [452, 700], [372, 752], [330, 690]], tealDark);
poly([[672, 648], [572, 700], [652, 752], [694, 690]], tealDark);
poly([[366, 656], [446, 702], [384, 738], [348, 688]], teal);
// Jagged tear teeth along both flaps.
for (let i = 0; i < 7; i++) {
  const t = i / 6;
  poly([[352 + t * 96, 652 + t * 46], [376 + t * 96, 668 + t * 46], [348 + t * 96, 680 + t * 46]], cream);
  poly([[672 - t * 96, 652 + t * 46], [648 - t * 96, 668 + t * 46], [676 - t * 96, 680 + t * 46]], cream);
}
// Snapped threads springing from the seam.
line(410, 676, 372, 640, 4, cream);
line(614, 676, 652, 638, 4, cream);
line(452, 706, 420, 742, 4, cream);

// Sofa base and stubby legs.
rrect(120, 724, 904, 812, 30, tealDark);
rect(176, 812, 210, 862, [96, 64, 40]);
rect(814, 812, 848, 862, [96, 64, 40]);

// Stuffing erupting around the seat before the dog is placed on top.
for (const [x, y, s] of [[352, 664, 54], [672, 664, 54], [402, 716, 62], [622, 716, 62], [512, 736, 70], [300, 700, 40], [724, 700, 40]] as Array<[number, number, number]>)
  fluff(x, y, s);

// Tail sweeping out to the right, tip already tangled in fluff.
line(640, 690, 792, 724, 54, goldDark);
line(640, 684, 788, 716, 40, gold);
fluff(806, 724, 34);

// Haunches spread over the wreckage, hind paws planted wide.
ellipse(392, 668, 104, 84, gold);
ellipse(632, 668, 104, 84, gold);
ellipse(356, 730, 66, 34, goldLight);
ellipse(668, 730, 66, 34, goldLight);
for (const tx of [322, 356, 390]) line(tx, 714, tx, 740, 5, goldDark, 0.8);
for (const tx of [634, 668, 702]) line(tx, 714, tx, 740, 5, goldDark, 0.8);

// Body: upright, formal, portrait-sitting posture.
ellipse(512, 560, 158, 178, gold);
ellipse(512, 596, 112, 140, goldLight);
ellipse(512, 640, 84, 96, cream, 0.85);
// Front legs straight and together, like nothing happened.
rrect(442, 560, 500, 748, 28, gold);
rrect(524, 560, 582, 748, 28, gold);
ellipse(471, 748, 42, 26, goldLight);
ellipse(553, 748, 42, 26, goldLight);
for (const tx of [452, 471, 490]) line(tx, 734, tx, 758, 5, goldDark, 0.8);
for (const tx of [534, 553, 572]) line(tx, 734, tx, 758, 5, goldDark, 0.8);
// Left paw pinning the torn seam shut, stuffing escaping around it.
fluff(428, 756, 30);
fluff(596, 760, 26);

// Head: broad golden skull, long ears, cream muzzle.
ellipse(386, 386, 58, 128, goldDark);
ellipse(638, 386, 58, 128, goldDark);
ellipse(392, 404, 38, 102, [176, 112, 44]);
ellipse(632, 404, 38, 102, [176, 112, 44]);
ellipse(512, 368, 150, 138, gold);
ellipse(512, 330, 118, 96, goldLight);
ellipse(512, 448, 92, 66, cream);
ellipse(512, 470, 62, 40, [255, 244, 220]);
// Nose, tight mouth, one incriminating strand of fluff at the lip.
ellipse(512, 424, 34, 24, ink);
ellipse(500, 416, 11, 7, [120, 96, 84]);
line(512, 446, 512, 472, 6, ink);
line(512, 472, 472, 486, 6, ink);
line(512, 472, 548, 480, 6, ink);
fluff(566, 492, 17);
// Half-lidded eyes sliding sideways: I saw nothing.
ellipse(446, 356, 30, 26, [255, 250, 238]);
ellipse(578, 356, 30, 26, [255, 250, 238]);
circle(458, 360, 13, ink);
circle(590, 360, 13, ink);
circle(463, 355, 4, [255, 255, 255]);
circle(595, 355, 4, [255, 255, 255]);
poly([[412, 332], [482, 324], [482, 352], [412, 358]], gold);
poly([[544, 324], [614, 332], [614, 358], [544, 352]], gold);
line(414, 354, 480, 346, 7, goldDark);
line(546, 346, 612, 354, 7, goldDark);
// Brows at guilty, mismatched angles.
line(416, 306, 478, 292, 11, goldDark);
line(548, 300, 606, 312, 11, goldDark);

// The crown: a great wad of stuffing balanced on his head.
fluff(512, 196, 74);
fluff(438, 226, 44);
fluff(590, 220, 40);
fluff(512, 150, 46);
// A smaller wad stuck to the left ear for good measure.
fluff(372, 300, 30);

// Torn cushion flaps sticking out either side of the haunches, so the
// burst seat reads even with the culprit sitting on the crater.
poly([[318, 612], [404, 676], [322, 726], [272, 664]], tealDark);
poly([[706, 612], [620, 676], [702, 726], [752, 664]], tealDark);
poly([[330, 630], [394, 680], [336, 710], [300, 664]], teal);
poly([[694, 630], [630, 680], [688, 710], [724, 664]], teal);
for (let i = 0; i < 5; i++) {
  const t = i / 4;
  poly([[322 + t * 74, 618 + t * 52], [344 + t * 74, 632 + t * 52], [318 + t * 74, 644 + t * 52]], cream);
  poly([[702 - t * 74, 618 + t * 52], [680 - t * 74, 632 + t * 52], [706 - t * 74, 644 + t * 52]], cream);
}
line(340, 640, 296, 596, 4, cream);
line(684, 640, 728, 596, 4, cream);
fluff(282, 692, 46);
fluff(742, 692, 46);
fluff(330, 736, 36);
fluff(694, 736, 36);

// Airborne stuffing, densest near the blast, thinning outward.
for (let i = 0; i < 34; i++) {
  const ang = rnd() * Math.PI * 2;
  const dist = 190 + rnd() * 330;
  const x = 512 + Math.cos(ang) * dist * 1.25;
  const y = 520 + Math.sin(ang) * dist * 0.82;
  if (x < 40 || x > 984 || y < 60 || y > 780) continue;
  if (Math.abs(x - 512) < 190 && y > 220 && y < 760) continue;
  fluff(x, y, 13 + rnd() * 26, 0.92);
}
// Shockwave of fluff across the floor in front of the sofa.
for (const [x, y, s] of [[210, 896, 42], [340, 930, 52], [486, 906, 46], [628, 934, 54], [764, 900, 44], [884, 928, 38], [272, 958, 34], [700, 966, 36]] as Array<[number, number, number]>)
  fluff(x, y, s, 0.96);
// A few motes still settling.
for (const [x, y, r] of [[262, 300, 7], [768, 268, 6], [828, 470, 7], [196, 520, 5], [712, 150, 5], [330, 150, 6]] as Array<[number, number, number]>)
  circle(x, y, r, [255, 252, 244], 0.9);

// ---- PNG encoding (standard library only) ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

const raw = Buffer.alloc(H * (1 + W * 4));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 4)] = 0;
  Buffer.from(px.buffer, y * W * 4, W * 4).copy(raw, y * (1 + W * 4) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // RGBA
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
if (png.length > 1048576) throw new Error(`entry.png over 1 MiB: ${png.length}`);

const out = process.argv[2] ?? "/output/entry.png";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, png);
console.log(`wrote ${out} (${png.length} bytes, ${W}x${H})`);
