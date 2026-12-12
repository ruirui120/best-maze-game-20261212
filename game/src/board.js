import { paintGlasshouse, flowingWater, TILE, EDGE } from './glasshouse.js';
import { cartographer, clockworkSentry, dottedRoute } from './actors.js';
import { drawTreasures, exitArch } from './relics.js';
import { canopy, waterLily, rosette } from './botany.js';
import { surface, box, glow, line, disc, bevel, shade, star, oval, label, poly, TAU } from './draw.js';
import { seeded } from './maze.js';

export const FIELD = 970;
let cachedMaze, garden, frame, foliage;

export function camera(g, title = false) {
  const { cols, rows } = g.maze;
  if (title) return { x: -14, y: 42, tile: 95, width:1280 };
  const tile = g.zoom ? 92 : Math.floor(Math.min((FIELD-74)/cols, 632/rows));
  const focus = (pos, length, cells) => {
    if (!g.zoom) return Math.round((length - cells*tile)/2);
    return Math.min(48, Math.max(length - cells*tile - 48, length/2 - (pos+.5)*tile));
  };
  // Look ahead on the last approach without ever losing the player.
  const finish = g.zoom && g.sigils === 3 && (g.route.at(-1) ?? g.motion?.to) === g.maze.exit;
  const lead = (a, b) => finish ? a + Math.max(-2, Math.min(2, (b-a)*.48)) : a;
  return { x: focus(lead(g.x,g.maze.x(g.maze.exit)),FIELD,cols),
    y: focus(lead(g.y,g.maze.y(g.maze.exit)),720,rows), tile, width:FIELD };
}

export function pickCell(g, x, y) {
  const view = camera(g);
  const col = Math.floor((x-view.x)/view.tile), row = Math.floor((y-view.y)/view.tile);
  return col >= 0 && row >= 0 && col < g.maze.cols && row < g.maze.rows ? col + row*g.maze.cols : -1;
}

function pool(width) {
  const c = surface(width,720);
  const rnd = seeded(241);
  box(c,0,0,width,720,shade(c,0,0,0,720,'#007b83','#0bb1b2','#00a3a4','#017d7a'));
  for (let i=0; i<2400; i++) {
    const x=rnd()*width, y=rnd()*720;
    if (x>100 && x<width-100 && y>100 && y<620) continue;
    const size=rnd()*21+3;
    c.beginPath();
    c.moveTo(x,y);
    c.bezierCurveTo(x+size*.4,y-6,x+size*.8,y+6,x+size,y-3);
    c.lineWidth=1+rnd()*2;
    c.strokeStyle = ['#68ead98a','#006d8b70','#cffff966','#176b6050'][i%4];
    c.stroke();
    if (i%32===0) waterLily(c,x,y,7+rnd()*8,i%3===0);
  }
  return c.canvas;
}

function border(width) {
  const c = surface(width,720);
  const rnd = seeded(width);
  box(c,2,2,width-4,716,null,5,'#17453b',7);
  box(c,4,4,width-8,712,null,3,'#ffe19a',2);
  for (let s=0;s<26;s++) {
    const horizontal = s%2===1;
    const x = horizontal ? rnd()*width : (s%4===0 ? 0 : width);
    const y = horizontal ? (s%4===1 ? 0 : 720) : rnd()*720;
    rosette(c,x,y,13+rnd()*25,s*7,s%4===0);
  }
  const scale = width > FIELD ? 1 : .66;
  canopy(c,0,0,1,1,scale,true);
  canopy(c,0,720,1,-1,scale*.93,false);
  canopy(c,width,0,-1,1,scale*.9,false);
  canopy(c,width,720,-1,-1,scale,true);
  return c.canvas;
}

export function drawBoard(c, g, time, title, hover) {
  const m = g.maze;
  const view = camera(g,title);
  if (m !== cachedMaze) {
    garden = paintGlasshouse(m,g.depth);
    cachedMaze = m;
  }
  if (frame?.width !== view.width) {
    frame = pool(view.width);
    foliage = border(view.width);
  }
  c.save();
  c.beginPath();
  c.rect(0,0,view.width,720);
  c.clip();
  c.drawImage(frame,0,0);
  c.save();
  const scale = view.tile / TILE;
  const shake = title ? 0 : g.shake * 15;
  c.translate(view.x+shake*Math.sin(time*160),view.y+shake*Math.sin(time*119));
  c.scale(scale,scale);
  c.drawImage(garden,-EDGE,-EDGE);
  flowingWater(c,m,time);
  const px = g.x*100+50, py = g.y*100+50;
  const ex = m.x(m.exit)*100+50, ey = m.y(m.exit)*100+50;
  glow(c,px,py,225,'#ffffc477','#fff1b541','#fff6c000');
  if (!title && hover >= 0 && g.mode === 'play') {
    const x = m.x(hover)*100, y = m.y(hover)*100;
    box(c,x+17,y+17,66,66,'#fff9bc36',9,'#005849a1',3);
  }
  dottedRoute(c,g,time);
  drawTreasures(c,m,time);
  exitArch(c,ex,ey,g.sigils===3,time,scale);
  for (const s of g.patrols) clockworkSentry(c,s.x*100+50,s.y*100+50,s.dir,time);
  if (g.armed) {
    for (const j of g.landings) {
      const x=m.x(j)*100+50, y=m.y(j)*100+50;
      bevel(c,x-36,y-36,72,72,8,'#25dbf185','#034b60',5);
      bevel(c,x-36,y-36,72,72,8,null,'#ddffff',2);
      star(c,x,y,20+Math.sin(time*4)*3,'#fff');
    }
  }
  if (g.motion && m.water.has(g.cell) && !g.jump) {
    for (let i=0; i<2; i++) {
      const a=(time*2+i*.5)%1;
      oval(c,px,py+18,22+18*a,7+10*a,null,'#e6ffffb0',3-2*a);
    }
  }
  if (g.mode !== 'clear' && g.mode !== 'win') {
    c.save();
    c.translate(px,py);
    const halo = 34 + Math.sin(time*3)*1.3;
    glow(c,0,0,halo+14,'#fff6a95c','#fff1a69b','#ffea7900');
    if (!g.jump) {
      oval(c,0,20,halo,14,'#ffde5226','#be761b',3.6);
      oval(c,0,20,halo,14,null,'#fffece',2);
    }
    const size = title ? 1.07 : Math.min(1.12, 1 + .28*(1-scale));
    c.scale(size,size);
    cartographer(c,0,0,g,time);
    c.restore();
    if (Math.abs(px-ex)+Math.abs(py-ey)<120 && !(px===ex && py===ey)) {
      // Keep the lock readable when the player approaches the lintel.
      if (py < ey-55) exitArch(c,ex,ey,g.sigils===3,time,scale);
    }
  }
  for (const fx of g.effects) {
    const t = g.clock-fx.born;
    c.save();
    c.translate(fx.x*100+50,fx.y*100+50);
    c.globalAlpha = 1-t*t;
    for(let j=0;j<21;j++) {
      const angle=j*2.4, distance=(15+Math.sqrt(t)*(34+j%4*13));
      star(c,Math.cos(angle)*distance,Math.sin(angle)*distance+32*t*t,
        (1-t)*9,j%2 ? fx.color : '#ffffcc');
    }
    label(c,fx.text,0,-32-40*t,28,'#fffadc',{outline:'#573421',width:6});
    c.restore();
  }
  c.restore();
  for (let j=0; j<40; j++) {
    const x=(j*143.6+8*Math.sin(j+time))%view.width, y=(j*232.1+720-time*8%720)%720;
    star(c,x,y,1.8+1.7*Math.sin(j+time*2),'#ffffd8c4');
  }
  c.drawImage(foliage,0,0);
  if (!title && (g.mode === 'play' || g.mode === 'pause')) {
    edgeCompass(c, m.x(m.exit)-g.x, m.y(m.exit)-g.y, g.sigils===3);
  }
  c.restore();
}

function edgeCompass(c, dx, dy, open) {
  if (Math.hypot(dx,dy)<.1) return;
  const a = Math.atan2(dy,dx);
  const d = Math.min((FIELD/2-23)/Math.abs(Math.cos(a)),337/Math.abs(Math.sin(a)));
  c.save();
  c.translate(FIELD/2+d*Math.cos(a),360+d*Math.sin(a));
  disc(c,0,1,22,'#392b1d');
  disc(c,0,0,20,open ? '#048060' : '#073e3d','#ffc758',2.5);
  for (let j=0;j<12;j++) {
    c.rotate(TAU/12);
    line(c,[0,-16,0,-18],'#fff4aa',1.4);
  }
  c.rotate(a);
  poly(c,[-12,-9,16,0,-12,9,-5,0],open ? '#7affca' : '#ff6a3b','#fff4c5',1.7);
  poly(c,[16,0,-5,0,-12,9],'#fff7ac');
  c.restore();
}
