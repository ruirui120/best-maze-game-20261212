import { surface, shade, disc, oval, line, diamond, box, path, poly, bevel, star, shadow, TAU } from './draw.js';
import { seeded } from './maze.js';
import { rosette, frond, leaf, blossom, waterLily } from './botany.js';

export const TILE = 100, EDGE = 52;

export function paintGlasshouse(m, depth) {
  const w = m.cols * TILE, h = m.rows * TILE;
  const c = surface(w + 2*EDGE, h + 2*EDGE);
  const rng = seeded(m.seed ^ 0x27a91);
  c.translate(EDGE, EDGE);
  c.lineJoin = 'round';
  box(c, 0, 0, w, h, '#bb9c70');
  for (const i of m.cells) {
    const x = m.x(i) * TILE, y = m.y(i) * TILE;
    limestone(c, x, y, rng, depth);
  }
  for (const i of m.water) channel(c, m, i, rng);
  for (const i of m.water) {
    const x = m.x(i) * TILE, y = m.y(i) * TILE;
    if (rng() < .55) {
      c.save();
      c.translate(x+50,y+50);
      c.rotate(Math.floor(rng() * 4) * Math.PI/2);
      waterLily(c, -20, -17, 10, rng() < .6);
      waterLily(c, -6, -24, 6, false);
      c.restore();
    }
  }
  walls(c, m, rng, depth);
  // Light shafts from the high panes use the same world coordinates as the paving.
  c.save();
  c.beginPath();
  c.rect(-12, -12, w+24, h+24);
  c.clip();
  for (let i = -2; i < m.cols/2 + 1; i++) {
    const x = i * 345;
    const sun = shade(c, x, 0, x+220, -118, '#fffab600','#fffbd154','#fffacc05');
    poly(c, [x-130,-40, x+100,-40, x+100+h*.56,h+40,x-130+h*.56,h+40], sun);
    for (const s of [-115, 12]) {
      const a = x+s;
      poly(c, [a,-40,a+13,-40,a+13+h*.56,h+40,a+h*.56,h+40], '#fffeda1c');
    }
  }
  c.restore();
  return c.canvas;
}

function limestone(c, x, y, rnd, depth) {
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 4; i++) {
    const sx = (i % 2) * 50, sy = Math.floor(i/2) * 50;
    const sands = ['#f9e7bc','#fae7b9','#ffeec7','#f4d8a3','#f9e0ad','#ffe9bb'];
    const tile = sands[Math.floor(rnd() * sands.length)];
    box(c, sx, sy, 49.55, 49.55, tile, 2);
    line(c, [sx+1,sy+48,sx+1,sy+1,sx+48,sy+1], '#fffad78f', 1.7);
    line(c, [sx+2,sy+48,sx+48,sy+48,sx+48,sy+2], '#a468302a', 1.2);
    for (let k=0; k<15; k++) {
      const r = rnd();
      oval(c, sx+3+rnd()*44, sy+3+rnd()*44, r*1.85, r*.97, k%2 ? '#b883492f' : '#fffde34a');
    }
    if (rnd() < .075) {
      line(c, [sx,sy+12,sx+10,sy+18,sx+9,sy+22,sx+18,sy+31,sx+17,sy+35], '#b07e4755', .95);
    }
  }
  diamond(c, 50, 50, 4, 4, '#dbb67e', '#fff3c7');
  if (rnd() < .16) {
    disc(c, 50, 50, 18, null, '#b8864144', 1.3);
    disc(c, 50, 50, 15.5, null, '#b8864144', 1);
    star(c, 50, 50, 20, depth === 1 ? '#54958050' : '#cb954855', 1.23);
  }
  if (rnd() < .29) {
    c.translate(50, 50);
    c.rotate(rnd() * TAU);
    for (let j = 0; j < 3; j++) {
      c.rotate(.42);
      oval(c, rnd()*18-12, 23+rnd()*13, 2.85, 1.6, ['#ec8557','#ce913d','#919737'][j]);
    }
  }
  c.restore();
}

function channel(c, m, i, rnd) {
  c.save();
  c.translate(m.x(i)*100, m.y(i)*100);
  const linked = m.grid[i].map(j => m.water.has(j) && m.links[i].includes(j));
  box(c, 0, 0, 100.6, 100.6, shade(c,0,0,44,88,'#098f99','#15bec3','#37dacf','#19b8be'));
  for (let j = 0; j < 24; j++) {
    const x = 8 + rnd()*75, y = 8 + rnd()*75;
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x+7, y-7, x+10, y+4, x+18, y-2);
    c.strokeStyle = j%2 ? '#a8fff866' : '#027c9c47';
    c.lineWidth = rnd()*2.2+.6;
    c.stroke();
  }
  c.translate(50,50);
  for (let dir = 0; dir < 4; dir++) {
    if (!linked[dir] && m.links[i].includes(m.grid[i][dir])) {
      box(c, -43,-50,86,15,shade(c,0,-50,0,-35,'#004b55c9','#004b5500'));
      box(c,-45,-54,90,8,'#b58445',1,'#6c532d',1.5);
      line(c,[-44,-53,44,-53],'#ffe598',2);
      for(let k=-35; k<=35; k+=10) box(c,k,-51,5,4,'#4f5438',1);
      for (let k=-37;k<40;k+=6) oval(c,k,-40+rnd()*3,3.5,1.2,'#edfff5bf');
    }
    c.rotate(Math.PI/2);
  }
  c.restore();
}

function walls(c, m, rnd, depth) {
  const edges = [], nodes = [];
  const network = new Path2D();
  for (let row=0; row<=m.rows; row++) for (let col=0; col<=m.cols; col++) {
    const x = col*100, y = row*100, i = row*m.cols+col;
    const outer = !col || !row || col === m.cols || row === m.rows;
    const post = { x,y,outer,n:0 };
    nodes.push(post);
    if (col < m.cols && (!row || row === m.rows || !m.links[i].includes(i-m.cols))) {
      edges.push({ x, y, vertical:false });
      network.moveTo(x,y); network.lineTo(x+100,y);
    }
    if (row < m.rows && (!col || col === m.cols || !m.links[i].includes(i-1))) {
      edges.push({ x, y, vertical:true });
      network.moveTo(x,y); network.lineTo(x,y+100);
    }
  }
  for (const e of edges) {
    const idx = e.x/100 + e.y/100*(m.cols+1);
    nodes[idx].n++;
    nodes[idx+(e.vertical ? m.cols+1 : 1)].n++;
  }
  c.save();
  c.lineCap = 'square';
  function layer(dx,dy,width,color) {
    c.save();
    c.translate(dx,dy);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(network);
    c.restore();
  }
  shadow(c,'#10363399',12,6,3);
  layer(0,7,25,'#073736');
  shadow(c,'transparent');
  layer(6,13,24,'#40391728');
  layer(3,10,24,'#49321c41');
  layer(0,7,25,'#173f37');
  layer(0,5,24,'#975525');
  layer(0,3,24,'#dc9845');
  layer(0,2,24,'#07534d');
  layer(0,-1,24,'#08716a');
  layer(0,-4,24,'#074743');
  layer(0,-7,25,'#064741');
  layer(0,-7,22,'#e9b762');
  layer(0,-7,19, ['#0b7167','#086470','#137657'][depth]);
  layer(0,-7,16, ['#259f88','#209597','#3aab7b'][depth]);
  c.restore();

  for (const {x,y,vertical} of edges) {
    c.save();
    c.translate(x, y-7);
    if (vertical) c.rotate(Math.PI/2);
    box(c,10,-7,80,14,shade(c,10,-7,10,7,'#84dbc0','#319f87','#117369'));
    line(c,[10,-10,89,-10],'#fff1ab',1.3);
    line(c,[11,9,89,9],'#603a25',1.25);
    bevel(c,14,-4.4,72,8.8,4.4,'#0f7870','#81d5a8',.95);
    line(c,[18,0,82,0],'#0d574f',1.3);
    diamond(c,50,0,4,3,'#e5b95c','#75552f',.85);
    for (const k of [9,85]) {
      box(c,k,-11,5,22,shade(c,0,-11,0,11,'#fff5b2','#d29639','#935420'),1,'#525531',1);
      line(c,[k+1,-9,k+1,7],'#ffe28c',1.2);
    }
    c.restore();
  }
  for (const { x,y,n,outer } of nodes) {
    if (!n) continue;
    c.save();
    c.translate(x,y-7);
    const heavy = n !== 2 || outer;
    const r = heavy ? 15.3 : 12.4;
    bevel(c,-r,-r+4,r*2,r*2,4,'#884620','#154131',1.8);
    bevel(c,-r,-r,r*2,r*2,4,shade(c,0,-r,0,r,'#ffeb97','#e2a646','#966330'),'#194934',1.45);
    const q = r-3;
    bevel(c,-q,-q,q*2,q*2,3,shade(c,0,-q,0,q,'#226d60','#064e4f'),'#fff1a5',1);
    if (n === 1 || n >= 3) {
      diamond(c,0,0,q-1,q-1,'#f7c456','#724a1c');
      diamond(c,0,0,q-4,q-4,'#0f8d7e','#fff8b7');
      diamond(c,-1,-1,3,3,'#8be6c2');
    } else {
      disc(c,0,0,6,'#103e38','#84bc89');
      disc(c,0,0,4.6,shade(c,-2,-5,0,5,'#fff9ad','#ce8133','#7f482d'));
    }
    c.restore();
  }

  for (const {x,y,outer,n} of nodes) {
    const chance = rnd();
    if (!n || chance > (outer ? .61 : .31)) continue;
    const radius = (outer ? 22 : 16) + rnd()*12;
    if (chance < .22) {
      frond(c, x,y-5, radius*1.76, rnd()*TAU, chance < .1 ? 0 : 1);
    }
    rosette(c, x,y-5, radius, Math.floor(rnd()*31), chance < .14);
    if (outer && chance < .28) {
      leaf(c,x,y,radius*1.52,rnd()*TAU,2);
      blossom(c,x+12,y-18,radius*.28,2,true);
    }
  }
}

export function flowingWater(c, m, t) {
  for (const i of m.water) {
    const x = m.x(i)*100, y = m.y(i)*100;
    const phase = t * 1.6 + i * 2.5;
    for (let k=0; k<4; k++) {
      const a = x + 30 + k*11 + 6*Math.cos(k+phase);
      const b = y + 42 + 19*Math.sin(i*7.8+k*2.4) + 3*Math.sin(phase*2+k);
      c.beginPath();
      c.moveTo(a-9,b);
      c.quadraticCurveTo(a,b-3,a+11,b+.4);
      c.strokeStyle = '#defff5ac';
      c.lineWidth = 1.25;
      c.stroke();
    }
    if (i % 3 === 0) star(c,x+63,y+57,4+4*Math.sin(phase*2),'#ebfffb');
    if (i % 7 === 0) {
      c.save();
      c.translate(x+50+13*Math.cos(phase*.55),y+50+13*Math.sin(phase*.55));
      c.rotate(phase*.55+Math.PI/2);
      oval(c,1,4,14,4,'#026d7888');
      path(c,'M-8 0 Q6 -11 14 0 Q8 12 -8 0 L-17 5 L-15 0 L-17 -6 Z','#fff2c1');
      oval(c,8,0,5,4.6,'#ff812f');
      oval(c,-1,1,3,3.6,'#fe6e30');
      c.restore();
    }
  }
}
