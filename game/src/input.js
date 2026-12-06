// Stormchart Run — input. One clear job: keyboard and mouse become game actions.
// Hit-testing reads geometry from layout.js; rules live in world.js.

import { SITES, TOOLS } from './config.js';
import { LOG_X } from './config.js';
import { mapPillRect, toolCardRect, endButtonRect, hotspotPos, inRect, inCircle } from './layout.js';
import { jumpCost, plotJump, useHotspot, selectTool, returnToMap, openSurface, startGame, pauseGame } from './world.js';

export function handleClick(world, x, y) {
  if (world.screen === 'title') {
    startGame(world);
    return null;
  }
  if (world.screen === 'paused') {
    pauseGame(world);
    return null;
  }
  if (world.screen === 'over' || world.screen === 'win') {
    if (inRect(x, y, endButtonRect())) return 'restart';
    return null;
  }
  if (world.screen === 'flying') return null;

  // Tool cards work on both map and surface views.
  for (let i = 0; i < TOOLS.length; i++) {
    if (inRect(x, y, toolCardRect(i))) {
      selectTool(world, TOOLS[i].id);
      return null;
    }
  }

  if (world.screen === 'map') {
    if (inRect(x, y, mapPillRect())) {
      openSurface(world);
      return null;
    }
    for (const site of SITES) {
      if (inCircle(x, y, site.x, site.y, site.radius + 14)) {
        plotJump(world, site.id);
        return null;
      }
    }
    return null;
  }

  if (world.screen === 'surface') {
    if (inRect(x, y, mapPillRect())) {
      returnToMap(world);
      return null;
    }
    for (let i = 0; i < 3; i++) {
      const p = hotspotPos(world.site, i);
      if (inCircle(x, y, p.x, p.y, p.r + 8)) {
        useHotspot(world, i);
        return null;
      }
    }
    return null;
  }
  return null;
}

export function handleHover(world, x, y) {
  if (world.screen !== 'map') {
    world.hoverSite = null;
    world.hoverCost = null;
    return;
  }
  for (const site of SITES) {
    if (inCircle(x, y, site.x, site.y, site.radius + 14)) {
      world.hoverSite = site.id;
      world.hoverCost = site.id === world.site ? 0 : jumpCost(world.site, site.id);
      return;
    }
  }
  world.hoverSite = null;
  world.hoverCost = null;
}

export function handleKey(world, key) {
  const k = key.toLowerCase();
  if (world.screen === 'title' && (k === 'enter' || k === ' ')) {
    startGame(world);
    return null;
  }
  if ((world.screen === 'over' || world.screen === 'win') && (k === 'enter' || k === 'r')) {
    return 'restart';
  }
  if (k === 'escape' || k === 'p') {
    pauseGame(world);
    return null;
  }
  if (world.screen !== 'map' && world.screen !== 'surface') return null;
  if (k === '1') selectTool(world, 'drone');
  if (k === '2') selectTool(world, 'cutter');
  if (k === 'm') {
    if (world.screen === 'map') openSurface(world);
    else returnToMap(world);
  }
  return null;
}

export function logPanelRect() {
  return { x: LOG_X, y: 84, w: 384, h: 500 };
}
