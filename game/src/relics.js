import { shade, glow, disc, line, box, oval, diamond, poly, path, star, label, bevel, TAU } from './draw.js';

export function brassSigil(c, x, y, r, filled = true) {
  c.save();
  c.translate(x,y);
  c.scale(r/24,r/24);
  if (!filled) {
    disc(c,0,0,23,'#083531','#508c77',2.5);
    disc(c,0,0,18,null,'#3f6f63',1.2);
    star(c,0,0,14,'#427668',1.2);
  } else {
    disc(c,0,2,23,'#a05818','#603a13',3);
    disc(c,0,0,24,shade(c,-11,-22,11,22,'#fff899','#ffb120','#ca6209','#ffd339'),'#75380e',2);
    disc(c,0,0,21,null,'#fffaa6',1.65);
    disc(c,0,0,17,'#8b4911','#ffca30',2.8);
    disc(c,0,1,14,'#ab590d');
    for (let k = 0; k < 8; k++) {
      const tip = k%2 ? 12.8 : 20;
      poly(c,[-4,0,0,-tip,0,0],'#fff99f');
      poly(c,[0,0,0,-tip,4,0],'#ffb921');
      c.rotate(TAU/8);
    }
    diamond(c,0,0,6,6,'#12776a','#fffbb8',1.7);
    star(c,-13,-14,7,'#fffdd8');
  }
  c.restore();
}

export function crystal(c, x, y, r) {
  c.save();
  c.translate(x,y);
  c.scale(r/17,r/17);
  poly(c,[-14,-6,-6,-16,6,-16,14,-6,0,17],'#17bdff','#083555',4);
  poly(c,[-14,-6,-6,-16,5,-16,0,-5],'#e1ffff');
  poly(c,[-14,-6,-4,-6,0,17],'#1b8daf');
  poly(c,[6,-16,14,-6,4,-6],'#a8ffff');
  poly(c,[14,-6,4,-6,0,17],'#0053c8');
  poly(c,[0,17,-5,-6,0,-13,5,-6],shade(c,0,-10,0,17,'#97ffff','#04ccff','#0060e1'));
  line(c,[-13,-6,13,-6],'#cdfaff',1.7);
  star(c,-5,-10,5,'white');
  c.restore();
}

export function drawTreasures(c, m, time) {
  for (const i of m.gems) {
    const x = m.x(i)*100+50, y = m.y(i)*100+50;
    const wave = Math.sin(time*3.8+i);
    oval(c,x,y+12,12,4,'#174f5a4d');
    glow(c,x,y,29,'#44ffffd9','#52fbff00');
    crystal(c,x,y-5+wave*3,16);
    star(c,x+13,y-17,4+wave*3,'#ffffeb');
  }
  for (const i of m.sigils) {
    const x = m.x(i)*100+50, y = m.y(i)*100+50;
    const wave = Math.sin(time*3+i);
    glow(c,x,y,63,'#fffba6','#ffdf31af','#ffe43200');
    oval(c,x,y+22,24,7,'#92500868');
    oval(c,x,y+21,28,9,null,'#fffc9a',2);
    c.save();
    c.translate(x,y-5+wave*3);
    c.rotate(time*.3);
    for (let j=0; j<12; j++) {
      c.rotate(TAU/12);
      poly(c,[-5,-20,0,-(j%2 ? 34 : 43),5,-20],'#ffe03fc2');
    }
    c.restore();
    brassSigil(c,x,y-5+wave*3,26);
    star(c,x-23,y-24,7+wave*3,'#fffff5');
    star(c,x+25,y+1,8-wave*3,'#fffff0');
  }
}

export function padlock(c,x,y,r,open) {
  c.save();
  c.translate(x,y);
  c.scale(r/16,r/16);
  const bow = open ? 'M-9 0 V-8 A9 9 0 1 1 9 -8' : 'M-9 0 V-9 A9 9 0 0 1 9 -9 V0';
  path(c,bow,null,'#643818',8);
  path(c,bow,null,'#ffe070',4.7);
  box(c,-15,-4,30,21,shade(c,0,-5,0,17,'#ffef85','#ffb527','#ea8117'),4,'#673a14',2.4);
  disc(c,0,4,3.6,'#683515');
  line(c,[0,4,0,12],'#683515',3.6);
  c.restore();
}

export function exitArch(c, x, y, open, t, scale, showLabel = true) {
  c.save();
  c.translate(x,y);
  const sun = shade(c,-24,-45,18,23,'#fffdb4','#e99025','#ffe270','#a04c14','#ffe276');
  const beat = Math.sin(t*3);
  glow(c,0,-5,open ? 103+beat*6 : 72,'#ffffe2',open ? '#7efdeaaa' : '#ffde56ad','#ffeb6500');
  if (open) {
    c.save();
    c.rotate(t*.15);
    for (let i=0;i<18;i++) {
      c.rotate(TAU/18);
      poly(c,[-6,0,0,-(i%2 ? 97 : 77),6,0],'#fff9a768');
    }
    c.restore();
  }
  oval(c,2,26,53,16,'#052c277a');
  bevel(c,-49,14,98,18,4,'#995627','#372e14',2);
  bevel(c,-49,10,98,16,4,'#ffe797','#644924',2);
  const arch = 'M-41 20 L-41 -6 A41 41 0 0 1 41 -6 L41 20 Z';
  path(c,arch,'#074742','#243b26',8);
  path(c,arch,null,sun,5);
  const inner = 'M-29 20 L-29 -6 A29 29 0 0 1 29 -6 L29 20 Z';
  path(c,inner,open ? shade(c,0,-34,0,20,'#08d6cf','#96ffda','#fffed0') : '#103e3b','#fee575',4);
  path(c,'M-35 -5 A35 35 0 0 1 35 -5',null,'#ce943c',1.4);
  if (open) {
    glow(c,0,-2,46,'#ffffff','#fffcc3d9','#a4ffdf00');
    star(c,0,-7,28,'#fff',1.18);
    for (let j=0; j<14; j++) {
      const a = (j*23+t*22)%71;
      star(c, Math.sin(j*7)*24, 31-a, 1.7+Math.sin(j+t*5)*1.6, '#fffde2');
    }
  } else {
    for (let i=-2;i<=2;i++) {
      const top = -6-Math.sqrt(27*27-i*i*100);
      line(c,[i*10,top,i*10,19],'#956520',4.6);
      line(c,[i*10-1,top,i*10-1,19],'#edc76b',1.4);
    }
    line(c,[-27,1,27,1],'#e0a647',6);
    disc(c,0,-4,18,'#092f34','#ffdf83',1.8);
    padlock(c,0,-4,14,false);
  }
  for (const side of [-1,1]) {
    c.save();
    c.translate(37*side,0);
    box(c,-7,-10,14,33,shade(c,-7,0,7,0,'#c58121','#ffefad','#ce8434','#784222'),2,'#5c3e1e',1.8);
    box(c,-10,-11,20,7,sun,1,'#69411f',1.7);
    box(c,-11,14,22,10,sun,2,'#69411f',1.7);
    diamond(c,0,4,4.4,7.5,'#0b7871','#995620');
    c.restore();
  }
  for (let i = 0; i < 3; i++) {
    const w = 54 + i*6;
    box(c,-w/2,16+i*5,w,6,open ? '#fffac2' : '#f5d089',1,'#93663b',1.1);
  }
  diamond(c,0,-44,14,15,sun,'#663c15',2);
  diamond(c,0,-44,7,8,open ? '#50ffda' : '#dc7831','#875620',1);
  star(c,0,-45,6,'#fffbd1');
  if (showLabel) {
    c.save();
    c.translate(0,40);
    const k = Math.max(1, .82/scale);
    c.scale(k,k);
    bevel(c,-38,-14,76,29,7,open ? '#00845f' : '#103f3c','#533815',4);
    bevel(c,-38,-14,76,29,7,null,open ? '#ffffac' : '#ffda70',2.2);
    label(c,'EXIT',1,2,21,'#fffacb',{ spacing:2 });
    c.restore();
  }
  c.restore();
}
