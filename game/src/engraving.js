import { bevel, shade, box, disc, line, diamond, poly, path, label, glow, TAU, shadow, star, surface } from './draw.js';
import { seeded } from './maze.js';

export function compassRose(c, x, y, r, color = null) {
  c.save();
  c.translate(x,y);
  c.scale(r/64, r/64);
  const dark = color || '#094943', brass = color || '#edb548', light = color || '#fff3ac';
  const plate = color ? null : shade(c,0,-53,0,50,'#357a64','#0a483d','#062e32');
  disc(c,0,0,55,plate,dark,4);
  disc(c,0,0,54,null,brass,2.9);
  disc(c,0,0,49,null,light,1.1);
  for (let i=0;i<48;i++) {
    c.rotate(TAU/48);
    line(c,[0,-47,0,i%3 ? -44 : -40],brass,1.4);
  }
  disc(c,0,0,38,null,brass,1.3);
  for (let j=0;j<2;j++) {
    const d = j ? 65 : 44, w = j ? 12 : 8;
    const bright = j===1 && !color ? '#fff4b0' : brass;
    const tint = !color && !j ? '#d97a20' : brass;
    c.save();
    if (!j) c.rotate(TAU/8);
    for(let k=0;k<4;k++) {
      poly(c,[-w,0,0,-d,w,0],dark,dark,4);
      poly(c,[-w,0,0,-d,0,0],bright);
      poly(c,[w,0,0,-d,0,0],!color && j && k===0 ? '#f15435' : tint);
      line(c,[-w,0,0,-d,w,0],light,1);
      c.rotate(TAU/4);
    }
    c.restore();
  }
  disc(c,0,0,11,dark,light,1.4);
  disc(c,0,0,6,color || '#ff5b39',brass,2.5);
  if(!color) star(c,-2,-2,4,'#fffdd0');
  c.restore();
}

const papers = new Map();
export function parchment(c,x,y,w,h) {
  const key = w+'x'+h;
  if (!papers.has(key)) {
    const ctx=surface(w,h);
    const random = seeded(7354);
    const fill=shade(ctx,0,0,w,h,'#efd09b','#fff3ce','#ffefc4','#f1d49e');
    box(ctx,0,0,w,h,fill);
    glow(ctx,w/2,h*.45,Math.max(w,h)*.53,'#fff9d6','#fff5d366','#fff5c200');
    for (let i=0; i<w*h/32; i++) {
      const u=random()*w,v=random()*h;
      box(ctx,u,v,.5+random()*1.7,.4+random()*1.4,i%2 ? '#a65e2418':'#fff8ce50');
    }
    for(const edge of [0,w]) {
      const side = edge ? -1 : 1;
      box(ctx,edge,0,side*22,h,shade(ctx,edge,0,edge+side*22,0,'#b4763040','#e6b57200'));
    }
    papers.set(key,ctx.canvas);
  }
  c.drawImage(papers.get(key),x,y);
}

export function rule(c,x,y,w,color = '#b9883d', gem = true) {
  const fade = shade(c,x-w/2,0,x+w/2,0,'#bd914000',color,color,color,'#bd914000');
  line(c,[x-w/2,y,x-10,y],fade,1.4);
  line(c,[x+10,y,x+w/2,y],fade,1.4);
  if (gem) diamond(c,x,y,5,4,color);
}

export function icon(c, name, x, y, size, color) {
  c.save();
  c.translate(x,y);
  c.scale(size/24,size/24);
  c.lineCap=c.lineJoin='round';
  if (name === 'timer') {
    disc(c,0,1.5,8.6,null,color,2.3);
    line(c,[0,1,0,-3],color,2);
    line(c,[0,1,4,3],color,2);
    line(c,[-2,-10.5,2,-10.5],color,2.6);
    line(c,[6.5,-5,8,-7],color,2.6);
  } else if (name === 'score') {
    const points=[];
    for(let i=0;i<10;i++) {
      const r=i%2 ? 5.7:11.4;
      points.push(r*Math.sin(i*TAU/10),-r*Math.cos(i*TAU/10));
    }
    poly(c,points,color,color);
  } else if (name === 'volume' || name === 'mute') {
    poly(c,[-10,-4,-6,-4,0,-9,0,9,-6,4,-10,4],color,color);
    if(name==='volume') path(c,'M4 -4 Q8 0 4 4 M7 -8 Q14 0 7 8',null,color,2.1);
    else path(c,'M4 -4 L11 4 M4 4 L11 -4',null,color,2.3);
  } else if (name === 'pause') {
    for(const v of [-7,2]) box(c,v,-8,5,16,color,1.2);
  } else if (name === 'bolt') {
    poly(c,[1,-11,-8,2,-1,2,-3,11,8,-3,1,-3,4,-11],color,color,1.6);
  } else if (name === 'depth') {
    path(c,'M-11 -4 L0 -10 L11 -4 L0 2 Z',color);
    path(c,'M-10 1 L0 6 L10 1 M-10 6 L0 11 L10 6',null,color,2.3);
  } else if (name === 'steps') {
    path(c,'M-10 2 C-14 -11 -3 -14 -3 -3 L-4 2 Z M-10 4 L-4 4 Q-6 12 -10 4 M10 -1 C13 -13 2 -17 3 -5 L4 -1 Z M4 1 L10 1 Q7 8 4 1',color);
  } else if (name === 'map') {
    path(c,'M-10 -7 L-3 -10 L4 -7 L10 -10 V7 L4 10 L-3 7 L-10 10Z M-3 -10 V7 M4 -7 V10',null,color,2.1);
  } else if (name === 'mouse') {
    box(c,-7,-10,14,21,null,7,color,2);
    path(c,'M0 -9 V-1 M-7 -1 H7',null,color,2);
  } else if (name === 'play') {
    poly(c,[-6,-9,9,0,-6,9],color,color,2);
  } else if (name === 'wave') {
    path(c,'M-11 -4 Q-8 -8 -4 -4 Q0 0 4 -4 Q8 -8 11 -4 M-11 2 Q-8 -2 -4 2 Q0 6 4 2 Q8 -2 11 2 M-11 8 Q-8 4 -4 8 Q0 12 4 8 Q8 4 11 8',null,color,2);
  }
  c.restore();
}

export function medallionButton(c, name, x, y, hot) {
  disc(c,x,y+2,19,'#032627');
  disc(c,x,y,18,hot ? '#217e6c':'#11594f',hot ? '#fff6cc':'#c6a459',1.5);
  icon(c,name,x,y,21,'#ffedb0');
}

export function enamelButton(c,x,y,w,h,text,hot,shortcut='ENTER') {
  c.save();
  const dy = hot ? -2 : 0;
  c.translate(0,dy);
  const fill=shade(c,x,y,x,y+h,hot?'#ff9655':'#ff7c4b',hot?'#f4512a':'#e4472b','#b93020');
  shadow(c,'#4a240f66',7,4);
  bevel(c,x,y+4,w,h,12,'#84351e','#743c1b',2);
  shadow(c,'transparent');
  bevel(c,x,y,w,h,12,fill,'#773414',2);
  bevel(c,x+3,y+3,w-6,h-6,10,null,'#ffc475',1.8);
  const center = y+h/2;
  const left = x+(shortcut ? 30 : 20);
  icon(c,'play',left,center,19,'#fff5c4');
  label(c,text,x+w/2-(shortcut ? 15 : 0),center+2,23,'#712514',{ spacing:1,max:w-125 });
  label(c,text,x+w/2-(shortcut ? 15 : 0),center,23,'#fffada',{ spacing:1,max:w-125 });
  if(shortcut) {
    box(c,x+w-82,center-12,62,24,'#912519a8',5,'#ffba79',1.4);
    label(c,shortcut,x+w-51,center+1,13,'#fff5cd',{spacing:1});
  }
  c.restore();
}
