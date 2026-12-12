import { halls } from './expedition.js';
import { line, box, label, disc, poly, diamond, bevel, shade, serif, gold, ink, paper } from './draw.js';
import { rule, parchment, compassRose, medallionButton, icon } from './engraving.js';
import { brassSigil, crystal, padlock } from './relics.js';
import { muted } from './sound.js';

export const journalButtons = {
  mute:[1172,16,42,42], pause:[1219,16,42,42], zoom:[990,254,270,220], vault:[992,523,266,52],
};

export function timer(value) {
  return String(Math.floor(value/60)).padStart(2,'0')+':'+String(Math.floor(value%60)).padStart(2,'0');
}

export function score(value) {
  return value.toLocaleString('en-US');
}

export function inkMap(c,g,x,y,w,h,small = false) {
  const m = g.maze;
  const u = Math.min(w/m.cols,h/m.rows);
  const px = i => (m.x(i)+.5)*u, py = i => (m.y(i)+.5)*u;
  c.save();
  c.translate(x+(w-m.cols*u)/2,y+(h-m.rows*u)/2);
  c.lineJoin = 'round';
  c.lineCap = 'square';
  for (const i of g.seen) {
    const a = px(i), b = py(i);
    box(c,a-u/2,b-u/2,u+.4,u+.4,m.water.has(i)?'#56b7b1a6':'#c99b5366');
  }
  for (const i of g.seen) {
    const a = px(i), b = py(i), r = u/2;
    const corners=[a-r,b-r,a+r,b-r,a+r,b+r,a-r,b+r,a-r,b-r];
    for (let dir=0;dir<4;dir++) {
      if (!m.links[i].includes(m.grid[i][dir])) {
        line(c,corners.slice(dir*2,dir*2+4),ink,Math.max(1.1,u*.22));
      }
    }
    if (g.visited.has(i)) disc(c,a,b,u*.114,'#ad6f37');
    if (m.sigils.includes(i)) diamond(c,a,b,u*.31,u*.38,'#ffd846','#70380b',1.2);
  }
  if (!small) {
    const a=px(m.exit), b=py(m.exit);
    line(c,[a-3,b+7,a-3,b-7],ink,2.5);
    poly(c,[a-3,b-7,a+8,b-4,a-3,b+1],g.sigils===3?'#148a60':'#ce7026',ink,1);
  }
  const a=(g.x+.5)*u, b=(g.y+.5)*u;
  disc(c,a,b,small ? 4:7,'#e53d29','#fffbe2',2.5);
  disc(c,a,b,small ? 5:8,null,'#942312',1.4);
  c.restore();
}

function mapPanel(c,g,hot) {
  const x=991, y=254, w=268, h=220;
  box(c,x,y+3,w,h,'#012f31',6);
  parchment(c,x,y,w,h);
  box(c,x+1,y+1,w-2,h-2,null,1,hot?'#ffffae':'#87562a',2);
  box(c,x+6,y+6,w-12,h-12,null,0,'#ad844a',1);
  c.save();
  c.globalAlpha=.031;
  compassRose(c,1125,361,68,ink);
  c.restore();
  label(c,'CARTOGRAPHER’S MAP',1125,276,16,ink,{spacing:1.15});
  line(c,[1007,292,1243,292],'#b09459',1);
  inkMap(c,g,1010,300,230,130);
  line(c,[1007,437,1243,437],'#b09459',1);
  label(c,'STEPS',1011,453,14,ink,{align:'left',spacing:.8});
  label(c,String(g.steps),1104,453,20,ink,{align:'right'});
  diamond(c,1125,452,3,4,'#986434');
  label(c,'MAP',1144,453,14,ink,{align:'left',spacing:.8});
  label(c,g.mapped+'%',1240,453,20,ink,{align:'right'});
}

function key(c,x,y,w,word) {
  box(c,x,y-11,w,22,'#164d47',4,'#83b3a0',1.1);
  label(c,word,x+w/2,y+1,13,'#e6f4cf',{spacing:.3});
}

export function drawJournal(c,g,hot) {
  box(c,970,0,310,720,shade(c,970,0,1280,720,'#0e524a','#083e3b','#072e32'));
  for (let x=982;x<1280;x+=23) {
    line(c,[x,0,x,720],'#dfffcd07');
  }
  for (const x of [974,1276]) {
    line(c,[x,0,x,720],'#8b6029',5);
    line(c,[x-1,0,x-1,720],'#f3c66a',2);
  }
  for (const side of [-1,1]) for (const bottom of [false,true]) {
    const x=1125+side*143, y=bottom?709:10;
    line(c,[x,y+(bottom?-27:27),x,y,x-side*28,y],'#ac9758',1.25);
    diamond(c,x,y,3.5,4,'#e8ba61');
  }
  icon(c,'depth',1009,36,27,gold);
  label(c,'DEPTH',1031,37,17,gold,{align:'left',spacing:1.9});
  label(c,(g.depth+1)+' / 3',1109,37,18,paper,{align:'left'});
  medallionButton(c,muted?'mute':'volume',1193,37,hot==='mute');
  medallionButton(c,'pause',1240,37,hot==='pause');
  label(c,halls[g.depth],1125,79,30,paper,{font:serif});
  rule(c,1125,103,274,'#d8ac5b');
  const urgent = g.limit-g.time <= 25;
  icon(c,'timer',1019,126,19,urgent?'#ff8062':gold);
  label(c,'TIMER',1036,127,15,gold,{spacing:1.8,align:'left'});
  icon(c,'score',1159,126,19,gold);
  label(c,'SCORE',1177,127,15,gold,{spacing:1.8,align:'left'});
  label(c,timer(g.time),1053,157,34,urgent?'#ff9277':'#fff9da');
  label(c,score(g.score),1197,157,34,'#fff9da',{max:128});
  line(c,[1125,117,1125,170],'#d2bc785e',1.5);
  icon(c,'wave',1007,189,18,urgent?'#ff9a70':'#86dcc9');
  label(c,'Flood at '+timer(g.limit),1024,190,14,urgent?'#ff9875':'#c0e5cf',{align:'left'});
  box(c,1129,185,119,7,'#032626',3,'#4b7667');
  box(c,1130,186,117*Math.min(1,g.time/g.limit),5,urgent?'#ff8055':'#41d2ba',2);
  label(c,'SIGILS',1000,227,16,gold,{align:'left',spacing:1.3});
  label(c,g.sigils+'/3',1075,227,23,paper,{align:'left'});
  for (let k=0; k<3; k++) brassSigil(c,1143+k*44,225,17.5,k<g.sigils);
  mapPanel(c,g,hot==='zoom');
  icon(c,'bolt',1008,499,19,gold);
  label(c,'STAMINA',1024,500,14,paper,{align:'left',spacing:.7});
  box(c,1105,492,147,14,'#031f25',5,'#5c907d');
  if (g.stamina > .01) box(c,1107,494,143*g.stamina,10,g.tired?'#e56d45':shade(c,0,494,0,504,'#e3f493','#91d855','#49ae6e'),3);
  for(let i=1;i<5;i++) line(c,[1107+i*28.6,494,1107+i*28.6,504],'#193f36',2);
  bevel(c,993,525,264,48,8,hot==='vault'||g.armed?'#227465':'#13524e',g.armed?'#48ffff':'#b99a56',1.6);
  key(c,1006,549,59,'SPACE');
  label(c,g.armed?'Cancel':'Vault wall',1115,550,17,paper);
  line(c,[1172,536,1172,562],'#d5c28366',1.5);
  crystal(c,1193,550,13);
  label(c,'× '+g.crystals,1228,550,18,'#a5faf6');
  const open = g.sigils === 3;
  if (g.notice || g.armed) {
    const color = g.notice?.color;
    label(c,g.notice?.text ?? 'Choose a tile over a wall',1125,603,17,
      color==='red' ? '#ff9779' : color==='gold' ? '#ffdd73' : '#9ff9ea',{max:265});
  } else {
    padlock(c,open?1042:1016,602,12,open);
    label(c,open?'Exit unlocked!':(3-g.sigils)+(g.sigils===2?' sigil':' sigils')+' left to unlock',open?1064:1039,603,18,open?'#9fffd2':'#ffdd8b',{align:'left'});
  }
  rule(c,1125,625,273,'#9c985d');
  key(c,996,650,58,'WASD');
  label(c,'Move',1063,651,15,'#d6ecd0',{align:'left'});
  key(c,1134,650,55,'SHIFT');
  label(c,'Sprint',1199,651,15,'#d6ecd0',{align:'left'});
  key(c,996,684,58,'CLICK');
  label(c,'Route',1063,685,15,'#d6ecd0',{align:'left'});
  key(c,1134,684,55,'TAB');
  label(c,g.zoom?'Full':'Zoom',1199,685,15,'#d6ecd0',{align:'left'});
}

// Compact instruments for the live route shown on the title screen.
export function previewLog(c,g) {
  const x=605,y=625,w=638,h=80;
  bevel(c,x,y+4,w,h,13,'#50351f','#372616',3);
  bevel(c,x,y,w,h,13,shade(c,0,y,0,y+h,'#166252','#083f3c','#052e30'),'#ffdb89',3);
  bevel(c,x+5,y+5,w-10,h-10,10,null,'#a78948',1);
  for(const [j,txt,v,ic] of [[0,'TIMER',timer(g.time),'timer'],[1,'STEPS',g.steps,'steps'],[2,'MAP',g.mapped+'%','map']]) {
    const ax=x+77+126*j;
    icon(c,ic,ax-31,y+24,19,gold);
    label(c,txt,ax+15,y+25,14,gold,{spacing:1.4});
    label(c,String(v),ax,y+54,27,paper);
    if(j<2) line(c,[ax+64,y+18,ax+64,y+62],'#999655',1.25);
  }
  parchment(c,x+384,y+10,99,60);
  inkMap(c,g,x+389,y+14,89,52,true);
  label(c,'SIGILS  '+g.sigils+'/3',x+558,y+24,14,gold,{spacing:1.2});
  for (let j=0;j<3;j++) brassSigil(c,x+523+j*35,y+51,13.9,j<g.sigils);
}
