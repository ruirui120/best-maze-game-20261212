// Every cell has a row-major index. Only carved edges allow normal movement.
export function carveMaze(seed, depth, difficulty) {
  const random = seeded(seed);
  const cols = 13 + 3 * depth, rows = 9 + 2 * depth;
  const size = cols * rows;
  const pick = items => items[Math.floor(random() * items.length)];
  const cells = Array.from({ length: size }, (_, i) => i);
  const grid = cells.map(i => [
    i >= cols ? i - cols : -1,
    i % cols < cols - 1 ? i + 1 : -1,
    i < size - cols ? i + cols : -1,
    i % cols ? i - 1 : -1,
  ]);
  const links = cells.map(() => []);
  function connect(a, b) {
    links[a].push(b);
    links[b].push(a);
  }
  const start = pick([0, cols - 1, size - cols, size - 1]);
  function backtrack(i) {
    for (const j of shuffled(grid[i], random)) {
      if (j < 0 || links[j].length) continue;
      connect(i, j);
      backtrack(j);
    }
  }
  backtrack(start);

  // Preserve lots of cul-de-sacs. Loops favor long detours and never open a 2x2 room.
  const walls = [];
  for (const i of cells) {
    for (const j of grid[i]) if (i < j && !links[i].includes(j)) walls.push([i, j]);
  }
  let loops = Math.floor(size * (0.097 - depth * 0.013 - difficulty * 0.009));
  for (const [a, b] of shuffled(walls, random)) {
    if (loops <= 0) break;
    if (links[a].length === 1 || links[b].length === 1) continue;
    if (findRoute(links, a, b).length < 7) continue;
    connect(a, b);
    loops--;
  }

  const dead = cells.filter(i => i !== start && links[i].length === 1);
  if (dead.length < 6 || loops === Math.floor(size * (0.097 - depth * 0.013 - difficulty * 0.009))) {
    return carveMaze(seed + 1, depth, difficulty);
  }
  const x = i => i % cols, y = i => Math.floor(i / cols);
  const distance = (a, b) => Math.hypot(x(a) - x(b), y(a) - y(b));
  const distances = [floodDistances(links, start)];
  const landmarks = [start];
  // A gate on a far edge, then three well-separated brass seals in dead ends.
  function landmark(options) {
    let best = -Infinity, chosen = -1;
    for (const i of options) {
      const separation = Math.min(...landmarks.map((other, k) =>
        distance(i, other) + Math.sqrt(distances[k][i]) * 1.3));
      const merit = separation + 2 * random();
      if (merit > best) {
        best = merit;
        chosen = i;
      }
    }
    landmarks.push(chosen);
    distances.push(floodDistances(links, chosen));
    return chosen;
  }
  const exit = landmark(cells.filter(i => grid[i].includes(-1) && i !== start));
  const sigils = [];
  while (sigils.length < 3) sigils.push(landmark(dead.filter(i => !landmarks.includes(i))));

  const water = new Set();
  const dry = i => !water.has(i) && !landmarks.includes(i);
  // Grow short streams down corridors, stopping at a junction or an occupied tile.
  for (const head of shuffled(cells, random)) {
    if (water.size >= size * (0.135 + depth * 0.023)) break;
    if (!dry(head) || links[head].some(j => water.has(j))) continue;
    const course = [head];
    const span = 3 + Math.floor(random() * 4);
    while (course.length < span) {
      const next = links[course.at(-1)].filter(j => dry(j) && !course.includes(j));
      if (!next.length) break;
      course.push(pick(next));
    }
    if (course.length >= 3) for (const i of course) water.add(i);
  }
  const gems = new Set();
  for (const i of shuffled(cells, random)) {
    if (gems.size >= 7 + depth * 3) break;
    if (landmarks.some(j => distance(i, j) < 1.5) || [...gems].some(j => distance(i, j) < 2.5)) continue;
    gems.add(i);
  }

  const patrols = [];
  const guarded = new Set();
  for (const i of shuffled(cells, random)) {
    if (patrols.length === 1 + depth + difficulty) break;
    const safe = j => !guarded.has(j) && distances[0][j] > 4 && !landmarks.includes(j);
    if (!safe(i)) continue;
    const path = [i];
    while (path.length < 5 + depth) {
      const next = links[path.at(-1)].filter(j => safe(j) && !path.includes(j));
      if (!next.length) break;
      path.push(pick(next));
    }
    if (path.length < 4) continue;
    path.forEach(j => guarded.add(j));
    patrols.push({ path, offset: random() * path.length });
  }
  return { seed, cols, rows, size, cells, x, y, grid, links, start, exit, sigils, water, gems, patrols };
}

export function findRoute(links, start, goal) {
  if (start === goal) return [];
  const queue = [start], previous = new Int16Array(links.length).fill(-1);
  previous[start] = start;
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k];
    for (const j of links[i]) {
      if (previous[j] !== -1) continue;
      previous[j] = i;
      if (j === goal) {
        const path = [];
        for (let at = goal; at !== start; at = previous[at]) path.push(at);
        return path.reverse();
      }
      queue.push(j);
    }
  }
  return [];
}

function floodDistances(links, start) {
  const from = new Int16Array(links.length).fill(-1);
  const queue = [start];
  from[start] = 0;
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k];
    for (const j of links[i]) if (from[j] < 0) {
      queue.push(j);
      from[j] = from[i] + 1;
    }
  }
  return from;
}

export function seeded(seed) {
  let n = seed | 0;
  return () => {
    n = n + 0x6D2B79F5 | 0;
    let z = Math.imul(n ^ n >>> 15, n | 1);
    z ^= z + Math.imul(z ^ z >>> 7, z | 61);
    return ((z ^ z >>> 14) >>> 0) / 4294967296;
  };
}

function shuffled(values, random) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
