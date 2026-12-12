import { shade, paint, path, line, disc, oval, TAU } from './draw.js';

const leaves = [
  ['#073c37','#11765e','#55ad58','#cdea75'],
  ['#033f45','#087969','#2ab49a','#9ae898'],
  ['#105856','#519445','#acd54e','#f3ee81'],
  ['#083b3e','#16634b','#239057','#9dd35a'],
];

// Curved, split-tone leaves. The vein follows the contour of the stem.
export function leaf(c, x, y, length, angle, tint, width = 0.32) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(length * width / 0.32, length);
  const [dark, mid, light, edge] = leaves[tint];
  path(c, 'M0 0 C-.47 -.24 -.2 -.78 .13 -1 C.1 -.78 .55 -.25 0 0',
    shade(c, -.1, 0, .2, -.91, dark, mid, light), dark, 0.025);
  path(c, 'M0 0 Q-.12 -.39 .13 -1 C.10 -.78 .55 -.25 0 0',
    shade(c, 0, 0, .23, -.99, mid, light, edge));
  path(c, 'M0 0 Q-.12 -.39 .13 -1', null, edge, 0.014);
  if (length > 24) {
    for (let i = 0; i < 4; i++) {
      const t = i / 4;
      const sx = -0.035 + t * t * 0.08, sy = -0.2 - 0.59 * t;
      c.beginPath();
      c.moveTo(sx, sy);
      c.quadraticCurveTo(-0.14, sy, -0.19 + t * 0.15, sy - 0.15);
      c.moveTo(sx, sy);
      c.quadraticCurveTo(0.11, sy-0.05, 0.24 - t * 0.08, sy-0.18);
      paint(c, null, '#13463266', .01);
    }
  }
  c.restore();
}

export function blossom(c, x, y, r, angle = 0, white = false) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(r, r);
  disc(c, 0, .14, .91, '#321b2560');
  const petals = white ? ['#e7a53e','#fff5b6','#fffef5'] : ['#ad2330','#ff5945','#ffab70'];
  const color = shade(c, 0, 0, .1, -1, ...petals);
  for (let i = 0; i < 5; i++) {
    c.rotate(TAU / 5);
    path(c, 'M0 .04 C-.52 -.18 -.6 -.94 -.18 -.99 Q.04 -1.06 .1 -.93 C.68 -.9 .59 -.12 0 .04',
      color, white ? '#bc7039' : '#992d24', .046);
    path(c, 'M.01 -.12 L-.18 -.77 L.06 -.18 L.2 -.73 L.11 -.09', white ? '#fffffb' : '#ffbe8666');
    path(c, 'M-.37 -.79 Q-.2 -1.07 .08 -.87', null, '#fff5c6b0', .054);
  }
  disc(c, 0, 0, .29, white ? '#df9729' : '#af252b');
  for (let i = 0; i < 9; i++) {
    c.rotate(TAU / 9);
    line(c, [0,0, .1,-.29], '#ffac26', .035);
    disc(c, .1, -.29, .068, '#ffe658');
  }
  disc(c, 0, -.02, .15, '#fff484');
  c.restore();
}

export function rosette(c, x, y, r, seed, flower = false) {
  const count = 6 + seed % 4;
  for (let j = 0; j < count; j++) {
    const a = j * TAU / count + seed;
    leaf(c, x, y, r * (.68 + .34 * Math.sin(seed + j * 3.6)), a, (seed + j * 3) % 4, .37);
  }
  for (let j = 0; j < 4; j++)
    leaf(c, x, y, r * .54, j * 1.58 + seed, (seed + j) % 3);
  if (flower) blossom(c, x, y, .43 * r, seed);
}

export function frond(c, x, y, length, angle, tone = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(-length * .26, -length * .48, 0, -length);
  paint(c, null, '#8da447', Math.max(1, length * .025));
  for (let i = 1; i < 9; i++) {
    const t = i / 10;
    const bx = -.52 * (1 - t) * t * length;
    for (const side of [-1, 1]) {
      leaf(c, bx, -length * t, length * (.29 - .16 * t * t),
        side * (1.47 - t * .75) + .47 * (t - .5), (i + tone) % 3 === 2 ? 2 : tone, .215);
    }
  }
  leaf(c, -.06 * length, -.86 * length, length * .22, .26, 2);
  c.restore();
}

// Grows inwards from an upper-left corner. Mirror for the other three corners.
export function canopy(c, x, y, sx, sy, scale, flowers = true) {
  c.save();
  c.translate(x, y);
  c.scale(sx * scale, sy * scale);
  frond(c, -2, 56, 114, 2.92, 0);
  frond(c, 44, 0, 133, 1.79, 1);
  leaf(c, -12, 0, 122, 2.42, 3);
  leaf(c, -10, 0, 107, 1.81, 0);
  leaf(c, 0, 30, 94, 2.94, 1);
  leaf(c, 14, -6, 90, 2.02, 2);
  leaf(c, 0, 0, 87, 2.27, 1);
  leaf(c, 28, -8, 67, 2.61, 0);
  rosette(c, 17, 28, 40, 8);
  if (flowers) {
    blossom(c, 12, 69, 15, 1, true);
    blossom(c, 39, 34, 25, 1);
    blossom(c, 78, 13, 14, 2.7);
  }
  c.restore();
}

export function waterLily(c, x, y, r, flowering) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  oval(c, .1, .19, 1.06, .96, '#00465073');
  c.beginPath();
  c.moveTo(0, 0);
  c.arc(0, 0, 1, .7, TAU + .2);
  c.closePath();
  paint(c, shade(c, 0,-1,0,1,'#b5e14c','#509e50','#13836c'), '#095e53', .09);
  for (let a = 1; a < TAU; a += .81) line(c, [0,0,.91*Math.cos(a),.91*Math.sin(a)], '#d4f87188', .046);
  if (flowering) blossom(c, -.26, -.22, .64, 2.1, true);
  c.restore();
}
