import { Expedition } from './expedition.js';
import { drawBoard, pickCell, FIELD } from './board.js';
import { drawJournal, journalButtons } from './journal.js';
import { drawTitle, drawOverlay, titleButtons, resultButtons } from './menus.js';
import { unlockSound, toggleSound, chime } from './sound.js';
import { shotJourney, titleJourney } from './shots.js';

const canvas = document.getElementById('vault');
const context = canvas.getContext('2d', { alpha: false });
const requested = new URLSearchParams(location.search).get('shot');
let frozen = ['title','play','exit','win'].includes(requested);
let title = !frozen || requested === 'title', guide = false;
let game = title ? titleJourney() : shotJourney(requested);
let difficulty = 1, sprint = false, hot = '', hover = -1;
let lastFrame = performance.now(), time = game.clock;

function startExpedition() {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0];
  game = new Expedition(seed,difficulty,chime);
  title = guide = false;
  resetControls();
  time = 0;
  chime('begin');
}

function resetControls() {
  sprint = false;
  hover = -1;
  hot = '';
  canvas.style.cursor = 'default';
  game.stopInput();
}

function pause() {
  resetControls();
  if (title) {
    guide = !guide;
    game.difficulty = difficulty;
  } else if (game.mode === 'play' || game.mode === 'pause') {
    game.mode = game.mode === 'play' ? 'pause' : 'play';
  }
}

function activate(button) {
  if (button === 'mute') return toggleSound();
  if (button === 'guide' || button === 'pause') return pause();
  if (button === 'begin') {
    if (guide || game.mode === 'pause') return pause();
    if (game.mode === 'clear') {
      resetControls();
      game.enter(game.depth+1);
      chime('begin');
      return;
    }
    return startExpedition();
  }
  if (button === 'menu') {
    resetControls();
    game = titleJourney();
    title = true;
    guide = false;
    return;
  }
  if (title) {
    const choice = ['calm','classic','daring'].indexOf(button);
    if (choice >= 0) {
      difficulty = choice;
      chime('tick');
    }
    return;
  }
  if (button === 'zoom') {
    game.zoom = !game.zoom;
    hover = -1;
    chime('tick');
  }
  if (button === 'vault') game.aim();
}

function interact() {
  unlockSound();
  if (frozen) {
    frozen = false;
    game.sound = chime;
    lastFrame = performance.now();
    requestAnimationFrame(frame);
  }
}

const directions = {
  KeyW:0, ArrowUp:0, KeyD:1, ArrowRight:1, KeyS:2, ArrowDown:2, KeyA:3, ArrowLeft:3,
};
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  const key=event.code;
  if (key in directions || ['Space','Tab','Enter','Escape'].includes(key)) event.preventDefault();
  if (event.repeat) return;
  interact();
  if (key==='KeyM') return toggleSound();
  if (key==='KeyR' && !title) return startExpedition();
  if (key==='KeyP' || key==='Escape') {
    if (key==='Escape' && game.armed && game.mode==='play') return game.aim();
    if (!title && !['play','pause'].includes(game.mode)) return activate('menu');
    return pause();
  }
  if (title || game.mode!=='play') {
    if (key==='Enter' || key==='Space') return activate('begin');
    if (title && !guide) {
      if (['Digit1','Digit2','Digit3'].includes(key)) difficulty = Number(key.at(-1))-1;
      else if (key==='ArrowLeft') difficulty=(difficulty+2)%3;
      else if (key==='ArrowRight') difficulty=(difficulty+1)%3;
      else return;
      chime('tick');
    }
    return;
  }
  if (key==='Tab') return activate('zoom');
  if (key==='Space') return activate('vault');
  if (key.startsWith('Shift')) sprint = true;
  if (key in directions) game.steer(directions[key]);
});

window.addEventListener('keyup', event => {
  if (event.code.startsWith('Shift')) sprint = event.shiftKey;
  if (event.code in directions) game.release(directions[event.code]);
});

function locate(event) {
  const area = canvas.getBoundingClientRect();
  const px = (event.clientX-area.left)*1280/area.width, py=(event.clientY-area.top)*720/area.height;
  const buttons = guide || game.mode!=='play' ? resultButtons : title ? titleButtons : journalButtons;
  hot = Object.keys(buttons).find(key => {
    const [x,y,w,h] = buttons[key];
    return px>=x && px<=x+w && py>=y && py<=y+h && !(guide && key==='menu');
  }) ?? '';
  hover = !title && game.mode==='play' && px<FIELD ? pickCell(game,px,py) : -1;
  canvas.style.cursor = hot ? 'pointer' : hover>=0 ? 'crosshair' : 'default';
}

canvas.addEventListener('pointermove', event => { if (!frozen) locate(event); });
canvas.addEventListener('pointerleave', () => { hot=''; hover=-1; });
canvas.addEventListener('pointerdown', event => {
  interact();
  locate(event);
  if (event.button!==0) return;
  if (hot) activate(hot);
  else if (hover>=0) game.routeTo(hover);
});
canvas.addEventListener('contextmenu', event => {
  event.preventDefault();
  if (title || game.mode!=='play') return;
  interact();
  game.cancelRoute();
});
canvas.addEventListener('wheel', event => {
  if (title || game.mode!=='play' || !event.deltaY) return;
  event.preventDefault();
  interact();
  if ((event.deltaY<0)!==game.zoom) activate('zoom');
}, { passive:false });

window.addEventListener('blur', () => {
  if (!title && !frozen && game.mode==='play') pause();
});

function render() {
  drawBoard(context,game,time,title,hover);
  if (title) drawTitle(context,game,difficulty,hot);
  else drawJournal(context,game,hot);
  if (guide || game.mode!=='play') drawOverlay(context,game,hot,time,guide);
}

function frame(now) {
  let remaining = Math.min(.24,(now-lastFrame)/1000);
  lastFrame = now;
  if (!guide && game.mode!=='pause') time += remaining;
  if (title) {
    if (!guide) {
      game.clock = time;
      game.updateSentries();
    }
  } else if (game.mode==='play') {
    // Small steps keep collisions reliable even when the browser drops a frame.
    while (remaining>0) {
      const dt = Math.min(remaining,1/120);
      game.update(dt,sprint);
      remaining -= dt;
    }
  }
  render();
  requestAnimationFrame(frame);
}

render();
if (!frozen) requestAnimationFrame(frame);
