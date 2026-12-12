import { disc, oval, poly, path, box, line, shade, glow, star, TAU } from './draw.js';

export function cartographer(c, x, y, run, time) {
  const dir = run.direction, angle = dir * TAU / 4;
  const foot = run.motion ? Math.sin(run.walk * Math.PI) : 0;
  const bounce = 3*Math.abs(foot) + 1.3*Math.sin(time*3.4);
  const dark = '#33201c';
  c.save();
  c.translate(x,y);
  oval(c,1,24,25,10,'#2c28197a');
  oval(c,0,27,19,7,'#33271d66');
  if (run.hurt > 0) {
    disc(c,0,0,39,'#6af8ff55','#ecffff',2);
    if (Math.sin(time*22) < 0) c.globalAlpha = .56;
  }
  c.save();
  c.rotate(angle);
  c.translate(0,-43 - Math.sin(time*4)*1.5);
  poly(c,[0,-11,13,6,0,2,-13,6],'#ff4f29','#752619',4.5);
  poly(c,[0,-11,13,6,0,2,-13,6],null,'#fff3c5',1.7);
  c.restore();

  c.translate(0,-bounce-run.jump*44);
  if (dir === 3) c.scale(-1,1);
  c.rotate(foot*.055);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  // Wind catches the two ends of a vermilion scarf.
  c.save();
  c.translate(-9,8);
  c.rotate(.16*Math.sin(time*5)+foot*.2);
  path(c,'M0 0 Q-19 -8 -35 6 L-25 8 L-28 18 Q-14 9 1 12 Z','#e73526','#69201a',2.3);
  path(c,'M0 2 Q-15 -5 -30 5 Q-16 2 -4 7 Z','#ff9653');
  c.restore();
  for (const side of [-1,1]) {
    oval(c,side*9,24+side*foot*5,7.8,7.7,'#723b27',dark,3);
    oval(c,side*10,24+side*foot*5,4.6,2.1,'#b26c35');
  }
  box(c,-22,0,17,23,'#ac551f',5,dark,2.5);
  box(c,-25,0,9,20,'#ffefac',2,dark,2);
  box(c,-25,6,9,6,'#b7672b',1,dark,1.3);
  path(c,'M-12 3 Q0 -2 13 3 L19 21 Q1 29 -18 21 Z',shade(c,-13,1,9,23,'#1ad1c6','#008ea0','#075072'),dark,3);
  path(c,'M-14 19 Q-1 26 16 19',null,'#ffdb69',2.6);
  line(c,[-11,4,10,22],'#482923',5.5);
  line(c,[-11,4,10,22],'#b16c29',2.6);
  box(c,5,13,13,10,'#ac6024',2,dark,1.6);
  disc(c,11,17,1.7,'#ffe785');
  for (const side of [-1,1]) {
    oval(c,18*side,12-side*foot*4,5.3,6.7,'#ffb86f',dark,2.5);
  }
  oval(c,0,5,18,8,'#d93026',dark,2.6);
  path(c,'M-16 3 Q0 13 17 5', null,'#ff7151',3.1);
  // Dark curls, cheeks and glass beads on the expedition helmet.
  oval(c,0,-5,20,13,'#552919',dark,3);
  for (const sx of [-1,1]) disc(c,sx*17,-1,5.5,'#dc8845',dark,2.4);
  if (dir !== 0) {
    c.save();
    if (dir === 1) c.translate(3,0);
    oval(c,0,-4,16,11.5,shade(c,0,-11,0,7,'#cf7440','#ffbe76','#ffd786'),dark,1.9);
    for (const sx of [-1,1]) {
      oval(c,7*sx+1,-2.3,2.45,3.75,dark);
      disc(c,7*sx+1.5,-3,1.2,'#fff9d5');
      oval(c,11.3*sx,1.2,3,1.7,'#f0784b');
    }
    path(c,'M-2 2 Q0 4 2 2',null,dark,1.2);
    c.restore();
  } else {
    for (let i=-2;i<=2;i++) disc(c,7*i,.5,5.8,'#522820');
  }
  c.save();
  c.translate(0,-4.5);
  c.rotate(.06 + Math.sin(time*2)*.025);
  oval(c,0,-15,28,11.8,'#a8551b',dark,3.4);
  oval(c,0,-17,28,10.8,shade(c,-13,-27,12,-7,'#fff09c','#ffcc55','#fba635'),'#753912',1.4);
  path(c,'M-20 -17 Q-20 -36 -3 -37 Q15 -39 20 -17 Q0 -8 -20 -17',
    shade(c,-9,-37,5,-13,'#fff6bb','#ffda70','#e59832'),dark,2.6);
  path(c,'M-19 -23 Q-2 -15 19 -23 L20 -16 Q0 -8 -20 -16 Z','#a24621','#61321c',1.7);
  path(c,'M-13 -29 Q-7 -36 4 -34',null,'#fff6ba',2.4);
  for (const a of [-1,1]) {
    disc(c,8*a+1,-20,7.7,'#ffbd44',dark,2);
    disc(c,8*a+1,-20,5.45,shade(c,0,-25,0,-15,'#074851','#17abaf','#93fff1'),dark,1.4);
    disc(c,8*a-1,-22,2,'#fffdf0');
  }
  path(c,'M-26 -16 Q-15 -8 -1 -10',null,'#fff5ae',1.7);
  c.restore();
  c.restore();
}

export function clockworkSentry(c, x, y, dir, t) {
  c.save();
  c.translate(x,y);
  const body = '#3d2022';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  oval(c,0,11,28,18,'#41192350');
  glow(c,0,0,40,'#ff642999','#ff372000');
  c.rotate((dir - 2)*Math.PI/2);
  c.translate(0,1.8*Math.sin(6*t));
  for (const side of [-1,1]) {
    c.save();
    c.scale(side,1);
    for (let i=-1; i<=1; i++) {
      const foot = 14*i+side*4*Math.sin(11*t+i*2.5);
      const segment = [13,8*i,24,8*i+foot*.34,27+2*(1-Math.abs(i)),foot+4];
      line(c,segment,body,6);
      line(c,segment,'#dd9741',2.3);
      disc(c,24,8*i+foot*.34,3.6,'#f5ac42',body,1.5);
    }
    line(c,[7,15,14,25,20,26],body,3.5);
    disc(c,20,26,3.8,'#ffbc48',body,1.6);
    c.restore();
  }
  oval(c,0,2,20,22,'#163439',body,3);
  oval(c,0,15,15,10,'#242433',body,2.7);
  oval(c,0,17,9,5,'#ff2d1a','#fd9a3e',1.6);
  oval(c,0,17,5,3,'#fffdbc');
  for (const side of [-1,1]) {
    c.save();
    c.scale(side,1);
    path(c,'M1 -22 C21 -23 26 -2 18 13 L3 7 Z',
      shade(c,1,-20,14,10,'#ffac50','#ff4536','#e72d29','#a40e25'),body,2.4);
    path(c,'M6 -17 Q17 -15 18 -6',null,'#ffe29b',2.5);
    line(c,[3,5,19,10],'#ffb549',2.2);
    disc(c,15,0,3.7,body);
    c.restore();
  }
  c.save();
  c.translate(0,-6);
  c.rotate(t*2);
  for(let j=0;j<8;j++){
    c.rotate(TAU/8);
    box(c,-2.4,-11,4.8,7,'#ffcb55',1,body,1);
  }
  disc(c,0,0,8.6,'#ffbc4c',body,1.5);
  disc(c,0,0,5,'#26393a','#a24c22',1.4);
  star(c,0,0,4,'#ffdd70');
  c.restore();
  c.restore();
}

export function dottedRoute(c, g, t) {
  if (!g.route.length && !g.motion?.guided) return;
  const m = g.maze;
  const next = g.motion?.to;
  const route = next == null ? g.route : [next, ...g.route];
  const end = route.at(-1);
  const x = m.x(end)*100+50, y = m.y(end)*100+50;
  c.save();
  c.beginPath();
  c.moveTo(g.x*100+50, g.y*100+50);
  for (const i of route) c.lineTo(m.x(i)*100+50, m.y(i)*100+50);
  c.lineCap = c.lineJoin = 'round';
  c.setLineDash([.1, 17.9]);
  c.lineDashOffset = -t*23;
  for (const [width, col] of [[11,'#78351e'],[8.4,'#fffbd6'],[6,'#fa512e']]) {
    c.lineWidth = width;
    c.strokeStyle = col;
    c.stroke();
  }
  c.setLineDash([]);
  if (!m.sigils.includes(end) && end !== m.exit) {
    const r = 16 + 3 * Math.sin(t*5);
    disc(c,x,y,r,'#ff683739','#ffffff',6);
    disc(c,x,y,r,null,'#f64e24',3.8);
    disc(c,x,y,5,'#ed491f','#fffce2',2);
  }
  c.restore();
}
