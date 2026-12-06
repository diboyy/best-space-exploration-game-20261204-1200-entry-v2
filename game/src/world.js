// Stormchart Run — world state and rules. One clear job: the game itself.
// Screens, jumps, storm, hotspots, win/lose. No drawing, no input handling.

import { SITES, TOOLS, TUNING, REMOTE_SITE_COUNT } from './config.js';
import { makeRng } from './random.js';

export function siteById(id) {
  return SITES.find((s) => s.id === id);
}

export function jumpDistance(fromId, toId) {
  const a = siteById(fromId);
  const b = siteById(toId);
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function jumpCost(fromId, toId) {
  return TUNING.jumpBaseCost + Math.round(jumpDistance(fromId, toId) / 80) * TUNING.jumpCostPer80px;
}

export function cheapestJumpCost(world) {
  let best = Infinity;
  for (const s of SITES) {
    if (s.id === world.site) continue;
    best = Math.min(best, jumpCost(world.site, s.id));
  }
  return best;
}

export function createWorld(seed) {
  const world = {
    seed: String(seed),
    rng: makeRng('stormchart:' + String(seed)),
    screen: 'title',
    prevScreen: 'map',
    site: 0,
    charted: SITES.map(() => false),
    usedHotspots: {},
    fuel: TUNING.startFuel,
    hull: TUNING.startHull,
    salvage: 0,
    credits: TUNING.startingCredits,
    charts: 0,
    jumps: 0,
    sol: 1,
    clockMinutes: 8 * 60,
    stormStep: 0,
    log: [],
    dialogue: 'Captain. The storm is already moving — chart the Chain, then bring the Atlas home.',
    tool: 'drone',
    flight: null,
    hoverSite: null,
    hoverCost: null,
    pulse: null,
    flashT: 0,
    overReason: '',
    overTitle: '',
    winTotals: null,
  };
  addLog(world, 'SS Lumen docked at Haven Spire. The Atlas cradle is empty.');
  addLog(world, 'Stormfront sighted beyond the Veyl Chain. It moves one sector per jump.');
  return world;
}

export function clockText(world) {
  const hh = Math.floor(world.clockMinutes / 60);
  const mm = world.clockMinutes % 60;
  return 'Sol ' + world.sol + ' ' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}

export function advanceClock(world, minutes) {
  world.clockMinutes += minutes;
  while (world.clockMinutes >= 24 * 60) {
    world.clockMinutes -= 24 * 60;
    world.sol += 1;
  }
}

export function addLog(world, text) {
  world.log.push({ time: clockText(world), text });
  if (world.log.length > 40) world.log.shift();
}

export function setDialogue(world, line) {
  world.dialogue = line;
}

export function stormX(world) {
  return 24 + world.stormStep * TUNING.stormStepPx;
}

export function startGame(world) {
  world.screen = 'map';
  setDialogue(world, 'Nine waypoints, one storm. Pick a jump, Captain — I will plot it.');
  addLog(world, 'Survey begun. First jump is yours to choose.');
}

export function plotJump(world, toId) {
  if (world.screen !== 'map' || world.flight) return false;
  if (toId === world.site) {
    world.screen = 'surface';
    return true;
  }
  const cost = jumpCost(world.site, toId);
  if (world.fuel < cost) {
    setDialogue(world, 'Not enough fuel for that jump — ' + cost + ' needed, ' + world.fuel + ' in the tanks. Find a vent or come home.');
    return false;
  }
  world.fuel -= cost;
  world.jumps += 1;
  advanceClock(world, 50);
  world.flight = { from: world.site, to: toId, t: 0, dur: TUNING.flightSeconds, cost };
  world.screen = 'flying';
  return true;
}

export function updateFlight(world, dt) {
  if (!world.flight) return;
  world.flight.t += dt;
  if (world.flight.t >= world.flight.dur) {
    const dest = world.flight.to;
    world.flight = null;
    arriveAt(world, dest);
  }
}

function arriveAt(world, siteId) {
  const site = siteById(siteId);
  world.site = siteId;
  addLog(world, 'Arrived ' + site.name + ' (' + site.kind + ').');

  // Refuel on arrival at a vent or at home.
  if (site.refuel === 'full') {
    world.fuel = TUNING.startFuel;
    addLog(world, 'Haven Spire refuel: tanks full.');
  } else if (typeof site.refuel === 'number') {
    world.fuel = Math.min(TUNING.startFuel, world.fuel + site.refuel);
    addLog(world, 'Fuel vent tapped on arrival: +' + site.refuel + ' Fuel.');
  }

  // Delivering the Atlas beats the storm: win before it can slam us.
  if (siteId === 0 && world.charts >= REMOTE_SITE_COUNT) {
    finishWin(world);
    return;
  }

  // The storm advances one sector with every jump.
  world.stormStep = Math.min(TUNING.stormMaxStep, world.stormStep + 1);
  if (site.x < stormX(world)) {
    world.hull -= TUNING.stormSlamDamage;
    world.flashT = 0.6;
    addLog(world, 'STORMFRONT slammed ' + site.name + ': -' + TUNING.stormSlamDamage + ' Hull.');
    setDialogue(world, 'The storm caught us here! Hull ' + Math.max(0, world.hull) + '%. It breaks and falls back — move, Captain!');
    world.stormStep = Math.max(0, world.stormStep - TUNING.stormFallback);
    if (world.hull <= 0) return finishOver(world, 'hull', 'Torn Apart by the Storm');
  }

  // Solar flare on the jump in (seeded roll).
  if (world.rng() < TUNING.flareChance) {
    world.hull -= TUNING.flareDamage;
    world.flashT = 0.6;
    addLog(world, 'Solar flare on approach: -' + TUNING.flareDamage + ' Hull.');
    setDialogue(world, 'Flare caught our shields — hull ' + Math.max(0, world.hull) + '%. The sun is not on our side today.');
    if (world.hull <= 0) return finishOver(world, 'hull', 'Burned by a Solar Flare');
  }

  // The crystal belt is sharp on the way in.
  if (siteId === 5) {
    world.hull -= TUNING.beltDamage;
    addLog(world, 'Micrometeorites in the belt: -' + TUNING.beltDamage + ' Hull.');
    if (world.hull <= 0) return finishOver(world, 'hull', 'Shredded in the Shatterfield');
  }

  world.screen = 'surface';
  setDialogue(world, arrivalLine(site));
  checkStranded(world);
}

function arrivalLine(site) {
  const lines = {
    1: 'Ice as far as the eye can see. The vents are hissing — fuel, if we are quick.',
    2: 'Emberhold. The rivers run slow and hot. Beacon first, then the salvage.',
    3: 'The Kestrel, silent forty years. Her reactor coils alone are worth the trip.',
    4: 'Maelstrom turns below us. Beautiful. Entirely indifferent. Beacon, Captain.',
    5: 'The belt is sharp and it is in the way. Fly the lanes, cut carefully.',
    6: 'Pelagia — one sea, no shore. Something is moving under the water.',
    7: 'The Archive. Dust over everything, and the dust remembers.',
    8: 'Longtail, a snowball with a tail of stars. Ice vent here, if we need it.',
  };
  return lines[site.id] || 'New ground, Captain. Beacon first.';
}

export function useHotspot(world, hotspotIndex) {
  if (world.screen !== 'surface') return;
  const site = siteById(world.site);
  const spot = site.hotspots[hotspotIndex];
  if (!spot) return;
  const used = world.usedHotspots[world.site] || {};
  if (used[spot.id]) {
    setDialogue(world, 'Already worked that one, Captain. The ' + spot.label + ' has nothing left to give.');
    return;
  }
  if (spot.tool !== 'any' && spot.tool !== world.tool) {
    const right = TOOLS.find((t) => t.id === spot.tool);
    setDialogue(world, 'Wrong tool — the ' + spot.label + ' needs the ' + right.name + ' (press ' + right.key + '). The ' + toolName(world.tool) + ' will only scratch it.');
    return;
  }
  used[spot.id] = true;
  world.usedHotspots[world.site] = used;
  advanceClock(world, 20);
  const gains = [];
  if (spot.yield.fuel) { world.fuel = Math.min(TUNING.startFuel, world.fuel + spot.yield.fuel); gains.push('+' + spot.yield.fuel + ' Fuel'); }
  if (spot.yield.salvage) { world.salvage += spot.yield.salvage; gains.push('+' + spot.yield.salvage + ' Salvage'); }
  if (spot.yield.credits) { world.credits += spot.yield.credits; gains.push('+' + spot.yield.credits + ' Credits'); }
  if (spot.id === 'beacon' && world.site !== 0 && !world.charted[world.site]) {
    world.charted[world.site] = true;
    world.charts += 1;
    gains.push('CHARTED ' + world.charts + '/' + REMOTE_SITE_COUNT);
  }
  world.pulse = { site: world.site, index: hotspotIndex, t: 0 };
  addLog(world, spot.label + ' at ' + site.name + ': ' + spot.note + (gains.length ? ' (' + gains.join(', ') + ')' : ''));
  setDialogue(world, spot.line);
  if (world.site !== 0 && world.charts >= REMOTE_SITE_COUNT) {
    addLog(world, 'All eight remote sites charted. The Atlas is complete — bring it home to Haven Spire.');
    setDialogue(world, 'That is the last page, Captain. The Atlas is complete. Home to Haven Spire — now, before the storm.');
  }
}

function toolName(toolId) {
  return TOOLS.find((t) => t.id === toolId).name;
}

export function selectTool(world, toolId) {
  if (!TOOLS.some((t) => t.id === toolId)) return;
  world.tool = toolId;
}

export function returnToMap(world) {
  if (world.screen === 'surface') {
    world.screen = 'map';
    setDialogue(world, 'Back to the map. The storm has moved — check the wall before you jump.');
  }
}

export function openSurface(world) {
  if (world.screen === 'map') world.screen = 'surface';
}

function checkStranded(world) {
  if (world.screen !== 'surface' && world.screen !== 'map') return;
  const site = siteById(world.site);
  if (site.refuel) return;
  if (world.fuel < cheapestJumpCost(world)) {
    finishOver(world, 'stranded', 'Stranded in the Dark');
  }
}

function finishOver(world, reason, title) {
  world.hull = Math.max(0, world.hull);
  world.overReason = reason;
  world.overTitle = title;
  world.screen = 'over';
  addLog(world, 'Mission failed: ' + title + '.');
  setDialogue(world, 'Mayday... mayday... SS Lumen is done, Captain. The Chain keeps its secrets.');
}

function finishWin(world) {
  world.screen = 'win';
  world.winTotals = {
    jumps: world.jumps,
    salvage: world.salvage,
    credits: world.credits,
    sols: world.sol,
    hull: world.hull,
    fuel: world.fuel,
  };
  addLog(world, 'ATLAS DELIVERED at Haven Spire. The Veyl Chain is charted.');
  setDialogue(world, 'Atlas delivered, Captain. Eight pages, one storm outrun. The Chain is ours.');
}

export function pauseGame(world) {
  if (world.screen === 'paused') {
    world.screen = world.prevScreen;
  } else if (world.screen === 'map' || world.screen === 'surface' || world.screen === 'flying') {
    world.prevScreen = world.screen;
    world.screen = 'paused';
  }
}

export function updateWorld(world, dt) {
  if (world.pulse) {
    world.pulse.t += dt;
    if (world.pulse.t > 0.9) world.pulse = null;
  }
  if (world.flashT > 0) world.flashT = Math.max(0, world.flashT - dt);
}
