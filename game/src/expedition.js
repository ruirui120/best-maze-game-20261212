import { carveMaze, findRoute } from './maze.js';

export const halls = ['The Palm Court', 'Lily Reservoir', 'The Sun Atrium'];
export const difficulties = ['Calm', 'Classic', 'Daring'];

export class Expedition {
  constructor(seed, difficulty = 1, sound = () => {}) {
    this.seed = seed;
    this.difficulty = difficulty;
    this.sound = sound;
    this.totals = { time: 0, steps: 0, ink: 0, cells: 0, score: 0, gems: 0 };
    this.zoom = false;
    this.enter(0);
  }

  enter(depth) {
    this.depth = depth;
    this.maze = carveMaze(this.seed + depth * 7919, depth, this.difficulty);
    const m = this.maze;
    this.mode = 'play';
    this.time = this.clock = this.steps = this.sigils = this.collected = this.crystals = 0;
    this.bonus = this.hurt = this.shake = this.walk = this.jump = 0;
    this.limit = [270 + 90 * depth, 150 + depth * 60, 75 + depth * 30][this.difficulty];
    this.stamina = 1;
    this.tired = this.armed = false;
    this.cell = this.last = m.start;
    this.x = m.x(this.cell);
    this.y = m.y(this.cell);
    this.direction = m.grid[this.cell].indexOf(m.links[this.cell][0]);
    this.motion = this.buffer = this.notice = this.plannedVault = null;
    this.route = [];
    this.held = [];
    this.effects = [];
    this.seen = new Set();
    this.visited = new Set();
    this.patrols = m.patrols.map(p => ({ ...p }));
    this.updateSentries();
    this.chart();
  }

  get mapped() { return Math.round(this.seen.size * 100 / this.maze.size); }
  get points() { return this.sigils * 500 + this.collected * 100 + this.mapped * 5 + this.bonus; }
  get score() { return this.totals.score + (this.mode === 'win' || this.mode === 'clear' ? 0 : this.points); }
  get rank() {
    if (this.totals.score >= 9200) return 'Master Cartographer';
    if (this.totals.score >= 7550) return 'Royal Navigator';
    return 'Vault Pathfinder';
  }

  chart() {
    const m = this.maze;
    this.visited.add(this.cell);
    this.seen.add(this.cell);
    // Ink only the passages visible from here, never through a wall.
    for (const neighbor of m.links[this.cell]) {
      this.seen.add(neighbor);
      const farther = neighbor * 2 - this.cell;
      if (m.links[neighbor].includes(farther)) this.seen.add(farther);
    }
  }

  routeTo(i) {
    if (i < 0 || i >= this.maze.size || this.mode !== 'play') return;
    if (this.armed) {
      this.vault(i);
      return;
    }
    // The new route starts at the next cell center. Retire keyboard steering so
    // it cannot divert the player before the first edge of that route.
    this.stopInput();
    this.route = findRoute(this.maze.links, this.motion?.to ?? this.cell, i);
    if (!this.motion && this.route.length) this.direction = this.maze.grid[this.cell].indexOf(this.route[0]);
    this.sound('route');
  }

  steer(dir) {
    if (this.armed) {
      this.vault(this.maze.grid[this.motion?.to ?? this.cell][dir]);
      return;
    }
    this.route = [];
    this.held = [dir, ...this.held.filter(d => d !== dir)];
    this.buffer = { dir, until: this.clock + 0.22 };
  }

  release(dir) { this.held = this.held.filter(d => d !== dir); }

  stopInput() {
    this.buffer = null;
    this.held = [];
  }

  get landings() {
    const m = this.maze, start = this.motion?.to ?? this.cell;
    return m.grid[start].filter(i => i >= 0 && !m.links[start].includes(i));
  }

  aim() {
    this.notice = null;
    if (this.armed) { this.cancelRoute(); return; }
    if (!this.crystals) return this.message('Collect a blue gem to vault', 'blue');
    if (!this.landings.length) return this.message('No wall in reach');
    this.stopInput();
    this.route = [];
    this.armed = true;
    this.sound('aim');
  }

  vault(i) {
    if (!this.landings.includes(i)) return this.message('Choose a highlighted tile');
    if (this.motion) {
      this.plannedVault = i;
      return;
    }
    this.plannedVault = null;
    this.notice = null;
    this.armed = false;
    this.crystals--;
    this.sound('jump');
    this.depart(i, 'jump');
  }

  cancelRoute() {
    this.route = [];
    this.armed = false;
    this.plannedVault = null;
    if (this.motion) this.motion.guided = false;
  }

  depart(to, kind = 'walk', guided = false) {
    this.direction = this.maze.grid[this.cell].indexOf(to);
    this.motion = { to, kind, guided, x: this.x, y: this.y, progress: 0 };
  }

  chooseStep() {
    if (this.armed) return;
    const m = this.maze;
    if (this.buffer?.until < this.clock) this.buffer = null;
    const dirs = this.buffer ? [this.buffer.dir, ...this.held] : this.held;
    for (const dir of dirs) {
      const to = m.grid[this.cell][dir];
      if (!m.links[this.cell].includes(to)) continue;
      if (dir === this.buffer?.dir) this.buffer = null;
      return this.depart(to);
    }
    if (this.route.length) this.depart(this.route.shift(), 'walk', true);
  }

  message(text, color = 'gold') {
    this.notice = { text, color, until: this.clock + 1.7 };
  }

  burst(text, color) {
    this.effects.push({ x: this.x, y: this.y, text, color, born: this.clock });
  }

  arrive() {
    const { to, kind } = this.motion;
    this.motion = null;
    this.jump = 0;
    if (kind !== 'hit') {
      this.steps++;
      this.last = this.cell;
    }
    this.cell = to;
    this.chart();
    const m = this.maze;
    if (m.gems.delete(to)) {
      this.crystals++;
      this.collected++;
      this.burst('+100', '#55faff');
      this.sound('gem');
      if (this.collected === 1) this.message('Gem found! Space to vault', 'blue');
    }
    if (m.sigils.includes(to)) {
      m.sigils.splice(m.sigils.indexOf(to), 1);
      this.sigils++;
      this.burst('+500', '#ffcc3b');
      this.sound(this.sigils === 3 ? 'open' : 'sigil');
      this.message(this.sigils === 3 ? 'Gate open! Reach the exit' : 'Brass sigil recovered');
    }
    if (to === m.exit) {
      if (this.sigils === 3) this.escape();
      else {
        this.message('Gate sealed • Find 3 sigils', 'red');
        this.sound('locked');
        this.shake = 0.14;
      }
    }
    if (this.plannedVault != null && this.mode === 'play') this.vault(this.plannedVault);
  }

  escape() {
    this.bonus = Math.ceil(this.limit - this.time) * [1, 3, 7][this.difficulty];
    this.totals.time += this.time;
    this.totals.steps += this.steps;
    this.totals.ink += this.seen.size;
    this.totals.cells += this.maze.size;
    this.totals.gems += this.collected;
    this.totals.score += this.points;
    this.mode = this.depth === 2 ? 'win' : 'clear';
    this.sound(this.mode);
    this.stopInput();
    this.route = [];
    this.notice = null;
    this.effects = [];
  }

  updateSentries() {
    const m = this.maze;
    const speed = 0.79 + this.difficulty * 0.3 + this.depth * 0.15;
    for (const guard of this.patrols) {
      const end = guard.path.length - 1;
      const phase = (this.clock * speed + guard.offset) % (end * 2);
      const pos = phase > end ? 2 * end - phase : phase;
      const a = Math.min(end - 1, Math.floor(pos));
      const i = guard.path[a], j = guard.path[a + 1];
      guard.x = m.x(i) + (m.x(j) - m.x(i)) * (pos - a);
      guard.y = m.y(i) + (m.y(j) - m.y(i)) * (pos - a);
      guard.dir = (m.grid[i].indexOf(j) + (phase > end ? 2 : 0)) % 4;
    }
  }

  knockBack() {
    const penalty = [4, 7, 10][this.difficulty];
    this.time += penalty;
    this.burst('+' + penalty + 's', '#ff6a4f');
    this.message('Sentry strike   +' + penalty + 's', 'red');
    this.hurt = 2.15;
    this.shake = 0.28;
    this.cancelRoute();
    // Recoil strictly along the last corridor. A wall vault is a one-way jump.
    const target = this.motion || !this.maze.links[this.cell].includes(this.last) ? this.cell : this.last;
    this.motion = { to: target, x: this.x, y: this.y, progress: 0, kind: 'hit' };
    this.sound('hit');
  }

  update(dt, sprint = false) {
    if (this.mode !== 'play') return;
    this.clock += dt;
    this.time += dt;
    this.hurt = Math.max(0, this.hurt - dt);
    this.shake = Math.max(0, this.shake - dt);
    if (this.notice?.until < this.clock) this.notice = null;
    while (this.effects.length && this.clock - this.effects[0].born > 1) this.effects.shift();
    this.updateSentries();
    if (this.hurt <= 0 && this.motion?.kind !== 'jump') {
      for (const guard of this.patrols) {
        if (Math.hypot(guard.x - this.x, guard.y - this.y) < 0.56) {
          this.knockBack();
          break;
        }
      }
    }
    if (this.time >= this.limit) {
      this.mode = 'lost';
      this.stopInput();
      this.sound('lost');
      return;
    }
    if (!this.motion) this.chooseStep();
    const moving = this.motion;
    const running = sprint && moving?.kind === 'walk' && !this.tired;
    this.stamina = Math.min(1, Math.max(0, this.stamina + (running ? -0.34 : 0.21) * dt));
    if (!this.stamina) this.tired = true;
    if (this.stamina > 0.25) this.tired = false;
    if (!moving) return;
    const m = this.maze;
    const wading = m.water.has(moving.progress < 0.5 ? this.cell : moving.to);
    const speed = (running ? 6.9 : 4.05) * (wading ? 0.53 : 1);
    const rate = moving.kind === 'hit' ? 5.8 : moving.kind === 'jump' ? 3 : speed;
    moving.progress = Math.min(1, moving.progress + dt * rate);
    const t = moving.progress;
    this.walk += dt * rate;
    this.x = moving.x + (m.x(moving.to) - moving.x) * t;
    this.y = moving.y + (m.y(moving.to) - moving.y) * t;
    if (moving.kind === 'jump') this.jump = Math.sin(Math.PI * t);
    if (t === 1) this.arrive();
  }
}
