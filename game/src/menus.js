import { box, shade, line, poly, label, disc, diamond, bevel, path, star, ink, serif, paper, shadow, surface } from './draw.js';
import { canopy } from './botany.js';
import { compassRose, rule, icon, parchment, enamelButton } from './engraving.js';
import { difficulties, halls } from './expedition.js';
import { score, timer, previewLog } from './journal.js';
import { brassSigil, crystal } from './relics.js';
import { clockworkSentry } from './actors.js';
import { muted } from './sound.js';

const center=293;
export const titleButtons = {
  calm:[82,457,133,46], classic:[225,457,136,46], daring:[371,457,133,46],
  begin:[89,525,408,64], mute:[338,640,102,33], guide:[146,640,141,33],
};
export const resultButtons = { begin:[438,521,404,62], menu:[528,604,224,44] };

function stationery(c,x,y,w,h) {
  c.save();
  c.lineJoin='round';
  shadow(c,'#072c2db5',22,11,6);
  bevel(c,x-12,y-12,w+24,h+24,32,'#114944','#402d1e',3);
  shadow(c,'transparent');
  bevel(c,x-10,y-10,w+20,h+20,30,null,'#ffc96a',2.4);
  bevel(c,x-5,y-5,w+10,h+10,26,null,'#529875',1.4);
  c.save();
  bevel(c,x,y,w,h,23);
  c.clip();
  parchment(c,x,y,w,h);
  c.globalAlpha=.023;
  compassRose(c,x+w/2,y+h*.376,w*.44,ink);
  c.restore();
  bevel(c,x,y,w,h,23,null,'#bd792d',3);
  bevel(c,x+9,y+9,w-18,h-18,19,null,'#aa7e40',1.55);
  bevel(c,x+13,y+13,w-26,h-26,17,null,'#cd9f5b',.8);
  for(const side of [-1,1]) {
    c.save();
    c.translate(side===-1?x+11:x+w-11,y+h*.5);
    c.scale(side,1);
    diamond(c,0,0,8,42,'#f7d992','#a46f2a',1.4);
    diamond(c,0,0,5,21,'#096456','#a46f2a',1.2);
    diamond(c,0,0,2.5,9,'#f3c153');
    c.restore();
  }
  c.restore();
}

function crest(c,x,y,r) {
  c.save();
  c.translate(x,y);
  c.scale(r/65,r/65);
  for(const side of [-1,1]) {
    c.save();
    c.scale(side,1);
    path(c,'M20 -7 C71 -12 114 -38 166 -19 Q131 -19 110 0 Q87 24 44 25 Z','#0d5c50','#895418',2);
    path(c,'M54 -3 Q122 -38 166 -19 Q112 -20 78 0 M55 8 L140 -14 L89 8 M53 17 L114 2 Q88 19 61 19','#dfa643');
    path(c,'M48 21 C86 27 125 -1 158 4 Q131 5 109 19 C87 33 59 37 43 28 Z','#197663','#9f782d',1.5);
    path(c,'M46 29 Q84 34 134 9 M48 35 Q107 44 142 17',null,'#be7d27',1.9);
    diamond(c,153,13,14,4,'#ba7227');
    star(c,187,-3,11,'#b78135');
    c.restore();
  }
  shadow(c,'#6c482458',4,3);
  compassRose(c,0,0,65);
  c.restore();
}

function smallButton(c,key,title,x,y,active) {
  box(c,x-16,y-11,32,22,active ? '#0a655b':'#ffe9b4',5,ink,1.2);
  label(c,key,x,y+1,14,active?paper:ink);
  label(c,title,x+24,y+1,16,active?'#b0351c':ink,{align:'left'});
}

function heading(c,word,x,y,size,w) {
  const opts={font:serif,weight:700,max:w,spacing:1};
  label(c,word,x,y+4,size,'#b28338',{...opts,outline:'#ffe7a1',width:3});
  label(c,word,x,y,size,shade(c,x,y-size*.41,x,y+size*.28,'#138073','#084c48','#063531'),
    {...opts,outline:'#073934',width:1.4});
}

let front;
function cover() {
  const c = surface(620,720);
  stationery(c,36,29,514,662);
  crest(c,center,97,63);
  heading(c,'VERDIGRIS',center,204,79,455);
  heading(c,'VAULT',center,284,111,356);
  for(const side of [-1,1]) {
    c.save();
    c.translate(center+side*202,279);
    c.scale(side,1);
    path(c,'M14 -35 Q14 -9 -16 0 Q14 9 14 35 Q14 4 28 0 Q14 -6 14 -35','#ae6a27');
    diamond(c,12,0,6,10,'#ffe498');
    diamond(c,12,0,3,6,'#ca4624');
    c.restore();
  }
  label(c,'The Cartographer’s Descent',center,347,31,'#96502c',{font:serif,weight:'italic 700'});
  rule(c,center,375,438,'#a9762d');
  label(c,'Find 3 brass sigils to unlock the exit.',center,403,21,ink);
  rule(c,center,435,430,'#aa7a38',false);
  box(c,210,421,166,27,'#fff2cc',5);
  label(c,'DIFFICULTY',center,436,15,'#75451e',{spacing:3});
  const hints=[['WASD','Move',107,59],['CLICK','Route',246,59],['SHIFT','Sprint',387,59]];
  for (const [key,title,x,w] of hints) {
    box(c,x,611,w,25,'#ffefc4',5,'#946b36',1.5);
    label(c,key,x+w/2,624,14,ink,{spacing:.4});
    label(c,title,x+w+8,624,16,ink,{align:'left'});
  }
  canopy(c,0,0,1,1,1.02,true);
  canopy(c,578,-5,-1,1,.88,true);
  canopy(c,2,722,1,-1,.91,true);
  canopy(c,581,726,-1,-1,1.02,true);
  return c.canvas;
}

export function drawTitle(c,g,difficulty,hot) {
  if (!front) front=cover();
  c.drawImage(front,0,0);
  for(let i=0;i<3;i++) {
    const name=difficulties[i], key=name.toLowerCase();
    const [x,y,w,h] = titleButtons[key];
    const chosen = difficulty===i;
    const color=chosen ? paper : ink;
    bevel(c,x,y+2,w,h,8,chosen ? '#714a21':'#c69356');
    bevel(c,x,y,w,h,8,chosen ? shade(c,0,y,0,y+h,'#187364','#084039'):hot===key?'#fffbe3':'#f8e1aa',chosen?'#835121':'#be8c4e',1.8);
    if (chosen) bevel(c,x+3,y+3,w-6,h-6,6,null,'#eabe6c',1.2);
    const a=x+(i===0?31:25);
    disc(c,a,480,10.7,chosen?'#ffd071':'#edcd87',chosen?'#f3bd4f':'#ba8140');
    label(c,String(i+1),a,481,14,ink);
    label(c,name,a+18,481,19,color,{align:'left'});
  }
  enamelButton(c,...titleButtons.begin,'BEGIN DESCENT',hot==='begin');
  smallButton(c,'P','Field guide',169,656,hot==='guide');
  smallButton(c,'M',muted?'Muted':'Sound',357,656,hot==='mute');
  previewLog(c,g);
}

function badge(c,y,text) {
  c.save();
  c.translate(640,y);
  for (const side of [-1,1]) {
    c.save();
    c.scale(side,1);
    poly(c,[143,-12,222,-12,205,9,222,30,150,30],'#0a4c43','#98612c',2);
    poly(c,[171,18,150,30,148,18],'#082d31','#885d29',1.7);
    c.restore();
  }
  bevel(c,-176,-23,352,47,8,shade(c,0,-26,0,24,'#107366','#06413e'),'#9a5c26',2.5);
  bevel(c,-172,-19,344,39,6,null,'#f8c56c');
  label(c,text,0,2,26,'#ffe8a3',{font:serif,max:309});
  c.restore();
}

function summary(c,g,hot) {
  const victory=g.mode==='win', loss=g.mode==='lost';
  const name=victory?'Vault Escaped!':loss?'Vault Flooded':'Depth Cleared';
  const stats = victory ? g.totals : {time:g.time,steps:g.steps,score:g.points,ink:g.seen.size,cells:g.maze.size};
  heading(c,name,640,191,61,478);
  badge(c,255,victory?g.rank:loss?'The tide caught you':halls[g.depth]);
  const row = victory ? '3 DEPTHS   •   9 SIGILS   •   '+g.totals.gems+' GEMS' :
    loss?'DEPTH '+(g.depth+1)+'   •   '+g.sigils+' / 3 SIGILS' : 'TIME BONUS   +'+g.bonus+'   •   NEXT DEPTH  '+(g.depth+2);
  label(c,row,640,311,17,'#875020',{spacing:1.35});
  rule(c,640,334,444);
  const values=[
    [victory?'TOTAL TIME':'TIME',timer(stats.time),'timer'],[victory?'TOTAL SCORE':'SCORE',score(stats.score),'score'],
    ['STEPS',String(stats.steps),'steps'],['MAP',Math.round(100*stats.ink/stats.cells)+'%','map'],
  ];
  for (let j=0;j<4;j++) {
    const [name,val,ic]=values[j], x=640+(j%2?111:-111), y=358+Math.floor(j/2)*79;
    const off = name.length*5.4;
    icon(c,ic,x-off-5,y,21,'#984522');
    label(c,name,x+14,y+1,16,ink,{spacing:1.6});
    label(c,val,x,y+37,36,ink);
  }
  line(c,[640,350,640,492],'#bf9050',1.35);
  rule(c,640,503,442);
  enamelButton(c,...resultButtons.begin,victory?'PLAY AGAIN':loss?'TRY AGAIN':'NEXT DEPTH',hot==='begin');
  label(c,'Return to title',640,624,19,hot==='menu'?'#bd4227':ink);
}

function fieldGuide(c,g,hot,fromTitle) {
  heading(c,fromTitle?'Field Guide':'Paused',640,190,57,462);
  rule(c,640,229,436);
  const tips=[
    ['sigil','Find 3 sigils in dead ends, then reach the exit.'],
    ['mouse','Click to route or move with WASD / arrows.'],
    ['bolt','Hold Shift to sprint. Water slows your steps.'],
    ['gem','Spend a gem with Space, then pick a wall to vault.'],
    ['sentry','Avoid patrols. A hit adds '+[4,7,10][g.difficulty]+'s and knocks you back.'],
    ['wave','Beat the flood on each of three depths.'],
  ];
  for (let j=0; j<tips.length; j++) {
    const y=257+37*j, [ic,txt]=tips[j];
    if (ic==='sigil') brassSigil(c,431,y,14);
    else if (ic==='gem') crystal(c,431,y,15);
    else if (ic==='sentry') {
      c.save();
      c.translate(431,y);
      c.scale(.49,.49);
      clockworkSentry(c,0,0,2,0);
      c.restore();
    } else icon(c,ic,431,y,25,'#a05324');
    label(c,txt,459,y+1,17,ink,{align:'left',max:413});
  }
  rule(c,640,467,461);
  label(c,'Tab   Zoom      •      M   Sound      •      R   Restart',640,491,16,'#874e2a');
  enamelButton(c,...resultButtons.begin,fromTitle?'GOT IT':'RESUME',hot==='begin');
  if(!fromTitle) label(c,'Return to title',640,624,19,hot==='menu'?'#bd4227':ink);
}

let back;
function endPaper() {
  const c=surface(1280,720);
  stationery(c,366,45,548,624);
  crest(c,640,104,58);
  canopy(c,340,24,1,1,.98,true);
  canopy(c,940,24,-1,1,.98,true);
  canopy(c,338,698,1,-1,.84,true);
  canopy(c,942,698,-1,-1,.84,true);
  return c.canvas;
}

export function drawOverlay(c,g,hot,t,guide=false) {
  const win=g.mode==='win' || g.mode==='clear';
  box(c,0,0,1280,720,win ? '#052f2c53':'#0628258a');
  if (win) {
    for(let i=0; i<190;i++) {
      const x=(i*119.432+29*Math.sin(t*1.3+i)+1280)%1280, y=(i*163.819+65*t)%720;
      if (x>352 && x<928) continue;
      c.save();
      c.translate(x,y);
      c.rotate(t+i);
      if (i%4===0) star(c,0,0,8+Math.sin(t+i)*4,'#fff9ae');
      else box(c,-4,-7,7,13,['#ffe15b','#ff734f','#8ff9b9'][i%3],1);
      c.restore();
    }
  }
  if(!back) back=endPaper();
  c.drawImage(back,0,0);
  if (guide || g.mode==='pause') fieldGuide(c,g,hot,guide);
  else summary(c,g,hot);
}
