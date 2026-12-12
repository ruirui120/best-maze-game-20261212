// Rehearse journeys through the regular simulation. No special rendering or
// changes to the rules are needed to hold the camera at a reproducible moment.
import { Expedition } from './expedition.js';

function tour(run, stops) {
  for (const i of stops) {
    while (run.cell !== i && run.mode === 'play') {
      // Replot the route if a collision knocked the cartographer off it.
      if (!run.motion && !run.route.length) run.routeTo(i);
      run.update(1/60);
    }
  }
}

export function titleJourney() {
  const g = new Expedition(2216);
  tour(g, [17,112,47]);
  for (let i=0; i<180; i++) g.update(1/60);
  g.routeTo(75);
  return g;
}

export function shotJourney(shot) {
  if (shot === 'title') return titleJourney();
  const g = new Expedition(shot === 'play' ? 25 : 625);
  tour(g, [...g.maze.sigils, g.maze.exit]);
  g.enter(1);
  if (shot === 'play') {
    tour(g, [19,170,88]);
    g.routeTo(118);
  } else {
    tour(g, [...g.maze.sigils, g.maze.exit]);
    g.enter(2);
    tour(g, [0,239,177,76,70,83,50]);
    if (shot === 'exit') {
      g.routeTo(g.maze.exit);
      g.zoom = true;
    } else {
      tour(g, [g.maze.exit]);
    }
  }
  return g;
}
