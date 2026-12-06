// Stormchart Run — staged screenshot scenes. One clear job: put the game into a
// real, reachable state for each screenshot, using the game's own rules.
// ?shot=start|play|end|map&seed=N — then main freezes updates and paints twice.

import { createWorld, startGame, plotJump, updateFlight, useHotspot, selectTool, returnToMap } from './world.js';
import { siteById } from './world.js';

function flyInstant(world, toId) {
  plotJump(world, toId);
  if (world.flight) {
    world.flight.t = world.flight.dur;
    updateFlight(world, 0);
  }
}

function workSite(world, siteId) {
  flyInstant(world, siteId);
  if (world.screen !== 'surface') return;
  selectTool(world, 'drone');
  useHotspot(world, 0);
  selectTool(world, 'cutter');
  useHotspot(world, 1);
  selectTool(world, 'drone');
  useHotspot(world, 2);
  returnToMap(world);
}

export function stageShot(seed, shot) {
  const world = createWorld(seed);
  if (shot === 'start') {
    return world;
  }
  startGame(world);
  if (shot === 'map') {
    // Mid-route: three sites charted, ship flying to the fourth, storm advanced.
    workSite(world, 1);
    workSite(world, 2);
    workSite(world, 3);
    plotJump(world, 4);
    if (world.flight) world.flight.t = world.flight.dur * 0.5;
    return world;
  }
  if (shot === 'play') {
    // Mid-survey on Velkara-3: beacon charted, wreck salvaged, vent still open.
    flyInstant(world, 1);
    selectTool(world, 'drone');
    useHotspot(world, 0);
    selectTool(world, 'cutter');
    useHotspot(world, 1);
    selectTool(world, 'drone');
    return world;
  }
  if (shot === 'end') {
    // Full win: every remote site charted, Atlas delivered home.
    for (let id = 1; id <= 8; id++) workSite(world, id);
    flyInstant(world, 0);
    return world;
  }
  return world;
}

export function shotSiteName(world) {
  return siteById(world.site).name;
}
