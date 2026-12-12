import test from 'node:test';
import assert from 'node:assert/strict';
import { carveMaze, findRoute } from '../game/src/maze.js';
import { Expedition } from '../game/src/expedition.js';
import { shotJourney } from '../game/src/shots.js';

function advance(run, seconds, sprint = false) {
  for (let i = 0; i < Math.round(seconds * 120); i++) run.update(1/120, sprint);
}

function walk(run, target) {
  run.routeTo(target);
  while (run.mode === 'play' && (run.route.length || run.motion)) run.update(1/120);
}

test('seeds give reproducible connected mazes with loops and three dead-end sigils', () => {
  for (let seed = 0; seed < 45; seed++) {
    let previous = 0;
    for (let depth = 0; depth < 3; depth++) {
      const m = carveMaze(seed, depth, seed % 3);
      assert.deepEqual(m.links, carveMaze(seed, depth, seed % 3).links);
      assert.ok(m.size > previous);
      previous = m.size;
      assert.equal(new Set([m.start, m.exit, ...m.sigils]).size, 5);
      assert.ok(m.sigils.every(i => m.links[i].length === 1));
      const reached = new Set([m.start]);
      for (const i of reached) for (const j of m.links[i]) {
        assert.ok(m.grid[i].includes(j) && m.links[j].includes(i));
        reached.add(j);
      }
      assert.equal(reached.size, m.size);
      assert.ok(m.links.flat().length / 2 > m.size - 1);
      assert.ok(m.water.size && m.gems.size);
      assert.equal(m.patrols.length, depth + seed % 3 + 1);
      for (const { path } of m.patrols) {
        for (let i = 1; i < path.length; i++) assert.ok(m.links[path[i-1]].includes(path[i]));
      }
    }
  }
});

test('a locked exit cannot end a floor, mapping and collecting unlock it', () => {
  const g = new Expedition(2);
  const m = g.maze, beginning = g.mapped;
  g.patrols = [];
  walk(g, m.exit);
  assert.equal(g.cell, m.exit);
  assert.equal(g.mode, 'play');
  assert.equal(g.sigils, 0);
  assert.ok(g.mapped > beginning);
  for (const sigil of [...m.sigils]) walk(g, sigil);
  const before = g.score;
  walk(g, m.exit);
  assert.equal(g.mode, 'clear');
  assert.equal(g.sigils, 3);
  assert.ok(g.bonus > 0 && g.score > before);
  assert.equal(g.totals.score, g.score);
  const total = g.totals.time;
  g.enter(1);
  assert.equal(g.time, 0);
  assert.equal(g.totals.time, total);
  assert.equal(g.sigils + g.steps + g.crystals, 0);
});

test('a click takes over from held keys without cutting across a wall', () => {
  const g = new Expedition(526);
  const m = g.maze;
  g.patrols = [];
  const first = m.links[g.cell][0];
  g.steer(m.grid[g.cell].indexOf(first));
  advance(g, .1);
  const expected = findRoute(m.links, first, m.exit);
  g.routeTo(m.exit);
  assert.deepEqual(g.held, []);
  assert.deepEqual(g.route, expected);
  while (g.motion || g.route.length) {
    g.update(1/120);
    if (g.motion) assert.ok(m.links[g.cell].includes(g.motion.to));
  }
  assert.equal(g.steps, expected.length + 1);
  assert.equal(g.cell, m.exit);
});

test('a blue gem pays for exactly one wall vault and retains its points', () => {
  const g = new Expedition(83);
  g.patrols = [];
  g.aim();
  assert.equal(g.armed, false);
  const gem = [...g.maze.gems].find(i => g.maze.links[i].length < g.maze.grid[i].filter(j => j >= 0).length);
  walk(g, gem);
  const stock = g.crystals, points = g.points, target = g.landings[0];
  assert.ok(stock > 0 && !g.maze.links[g.cell].includes(target));
  g.aim();
  g.routeTo(target);
  assert.equal(g.motion.kind, 'jump');
  advance(g, .5);
  assert.equal(g.cell, target);
  assert.equal(g.crystals, stock - 1);
  assert.ok(g.points >= points);
});

test('water slows travel, sprint drains stamina, resting restores it', () => {
  const dry = new Expedition(761), wet = new Expedition(761), fast = new Expedition(761);
  for (const g of [dry, wet, fast]) {
    g.maze.water.clear();
    if (g === wet) g.maze.water.add(g.cell);
    g.routeTo(g.maze.exit);
    advance(g, .1, g === fast);
  }
  assert.ok(wet.motion.progress < dry.motion.progress && dry.motion.progress < fast.motion.progress);
  assert.ok(fast.stamina < 1);
  fast.cancelRoute();
  advance(fast, .5);
  assert.equal(fast.stamina, 1);
});

test('sentries interrupt navigation, charge the clock and grant temporary immunity', () => {
  const g = new Expedition(919);
  const target = g.maze.links[g.cell][0];
  walk(g, target);
  g.patrols = [{ path: [target, g.maze.start], offset: 0 }];
  g.clock = 0;
  g.routeTo(g.maze.exit);
  const before = g.time;
  g.update(1/120);
  assert.equal(g.route.length, 0);
  assert.equal(g.motion.kind, 'hit');
  advance(g, .55);
  assert.equal(g.cell, g.maze.start);
  assert.ok(g.hurt > 0);
  assert.ok(g.time - before > 7 && g.time - before < 8);
});

test('pause freezes the timer, flood ends a run and stops movement', () => {
  const g = new Expedition(3, 2);
  g.mode = 'pause';
  advance(g, 3);
  assert.equal(g.time, 0);
  g.mode = 'play';
  advance(g, g.limit + 1);
  assert.equal(g.mode, 'lost');
  const time = g.time;
  g.routeTo(g.maze.exit);
  advance(g, 1);
  assert.equal(g.time, time);
  assert.equal(g.steps, 0);
});

test('the four captures replay playable states and an actual three-floor escape', () => {
  const cover = shotJourney('title'), play = shotJourney('play'), exit = shotJourney('exit');
  for (const g of [cover, play, exit]) {
    assert.equal(g.mode, 'play');
    assert.ok(g.steps && g.time && g.route.length);
    assert.deepEqual(g.route, findRoute(g.maze.links, g.cell, g.route.at(-1)));
  }
  assert.ok(play.sigils === 2 && Math.abs(play.mapped-45) <= 3);
  assert.ok(exit.sigils === 3 && Math.abs(exit.mapped-80) <= 3);
  assert.equal(exit.route.at(-1), exit.maze.exit);
  const result = shotJourney('win');
  while (exit.mode === 'play') exit.update(1/60);
  assert.equal(result.mode, 'win');
  assert.deepEqual(exit.totals, result.totals);
  assert.equal(result.totals.cells, 13*9+16*11+19*13);
  assert.equal(result.score, result.totals.score);
});
