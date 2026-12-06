// Stormchart Run — rendering. One clear job: every pixel on the canvas.
// Canvas 2D only, no images, no network. Starfield and nebula are seeded so the
// same seed paints the same sky every run.

import {
  VIEW_WIDTH, VIEW_HEIGHT, HUD_HEIGHT, LOG_X, LOG_WIDTH,
  SCENE_X, SCENE_Y, SCENE_WIDTH, SCENE_HEIGHT,
  DIALOGUE_Y, DIALOGUE_HEIGHT, PALETTE, SITES, TOOLS,
} from './config.js';
import { makeRng } from './random.js';
import { siteById, stormX } from './world.js';
import { mapPillRect, toolCardRect, endButtonRect, hotspotPos } from './layout.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawStarfield(ctx, seed) {
  const rng = makeRng('stars:' + seed);
  ctx.fillStyle = PALETTE.deepSpace;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const nebulae = [
    { x: 200, y: 150, r: 260, c: 'rgba(75,42,134,0.55)' },
    { x: 1050, y: 120, r: 220, c: 'rgba(14,90,109,0.5)' },
    { x: 700, y: 550, r: 280, c: 'rgba(138,61,22,0.42)' },
    { x: 1200, y: 600, r: 200, c: 'rgba(75,42,134,0.45)' },
    { x: 60, y: 620, r: 180, c: 'rgba(14,90,109,0.4)' },
  ];
  for (const n of nebulae) {
    const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    g.addColorStop(0, n.c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
  }
  for (let i = 0; i < 220; i++) {
    const x = rng() * VIEW_WIDTH;
    const y = rng() * VIEW_HEIGHT;
    const r = 0.5 + rng() * 1.4;
    const bright = 0.35 + rng() * 0.65;
    ctx.fillStyle = 'rgba(232,236,255,' + bright.toFixed(2) + ')';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlanetDisc(ctx, site, x, y, scale) {
  const r = site.radius * scale;
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, site.color);
  g.addColorStop(1, site.color2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,236,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (site.ring) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.35);
    ctx.strokeStyle = 'rgba(232,236,255,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.7, r * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawShip(ctx, x, y, angle, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  const glow = ctx.createRadialGradient(-14, 0, 0, -14, 0, 16);
  glow.addColorStop(0, 'rgba(62,207,111,0.9)');
  glow.addColorStop(1, 'rgba(62,207,111,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(-14, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-10, -9);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-10, 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8ecff';
  ctx.beginPath();
  ctx.arc(2, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStormWall(ctx, world) {
  const x = stormX(world);
  const g = ctx.createLinearGradient(x - 46, 0, x + 14, 0);
  g.addColorStop(0, 'rgba(177,75,255,0)');
  g.addColorStop(0.75, 'rgba(177,75,255,0.4)');
  g.addColorStop(1, 'rgba(91,26,138,0.85)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 46, SCENE_Y, 60, SCENE_HEIGHT);
  ctx.strokeStyle = 'rgba(220,170,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 10, SCENE_Y);
  ctx.lineTo(x + 2, SCENE_Y + 60);
  ctx.lineTo(x + 12, SCENE_Y + 130);
  ctx.lineTo(x + 4, SCENE_Y + 210);
  ctx.lineTo(x + 12, SCENE_Y + 300);
  ctx.lineTo(x + 2, SCENE_Y + 390);
  ctx.lineTo(x + 10, SCENE_Y + SCENE_HEIGHT);
  ctx.stroke();
  ctx.save();
  ctx.fillStyle = '#e9c8ff';
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STORMFRONT', x - 14, SCENE_Y + 22);
  ctx.restore();
}

function drawMap(ctx, world, showPill = true) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(SCENE_X, SCENE_Y, SCENE_WIDTH, SCENE_HEIGHT);
  ctx.clip();
  drawStormWall(ctx, world);
  const wall = stormX(world);
  for (const site of SITES) {
    const swallowed = site.x < wall;
    drawPlanetDisc(ctx, site, site.x, site.y, 1);
    if (swallowed) {
      ctx.fillStyle = 'rgba(177,75,255,0.28)';
      ctx.beginPath();
      ctx.arc(site.x, site.y, site.radius + 4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (site.refuel) {
      ctx.fillStyle = PALETTE.fuel;
      ctx.font = 'bold 11px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FUEL', site.x, site.y - site.radius - 16);
    }
    if (world.charted[site.id]) {
      ctx.strokeStyle = PALETTE.textGold;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(site.x, site.y, site.radius + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PALETTE.textGold;
      ctx.font = 'bold 13px Verdana, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('✓', site.x + site.radius + 9, site.y - site.radius - 2);
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(site.name, site.x, site.y + site.radius + 16);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '11px Verdana, sans-serif';
    ctx.fillText(site.kind, site.x, site.y + site.radius + 31);
  }
  const here = siteById(world.site);
  ctx.strokeStyle = 'rgba(232,236,255,0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.arc(here.x, here.y, here.radius + 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Hover route preview.
  if (world.screen === 'map' && world.hoverSite !== null && world.hoverSite !== world.site) {
    const from = siteById(world.site);
    const to = siteById(world.hoverSite);
    ctx.strokeStyle = 'rgba(255,209,102,0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);
    const afford = world.fuel >= world.hoverCost;
    ctx.fillStyle = afford ? PALETTE.textGold : PALETTE.danger;
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((afford ? 'JUMP  ' : 'NEED  ') + world.hoverCost + ' FUEL', (from.x + to.x) / 2, (from.y + to.y) / 2 - 14);
  }
  // Ship: parked at current site, or mid-flight along its route.
  if (world.screen === 'flying' && world.flight) {
    const a = siteById(world.flight.from);
    const b = siteById(world.flight.to);
    const t = Math.min(1, world.flight.t / world.flight.dur);
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const mx = a.x + (b.x - a.x) * e;
    const my = a.y + (b.y - a.y) * e - Math.sin(Math.PI * e) * 34;
    ctx.strokeStyle = 'rgba(255,209,102,0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    drawShip(ctx, mx, my, ang, 1.15);
  } else {
    const here = siteById(world.site);
    const ang = world.hoverSite !== null && world.hoverSite !== world.site
      ? Math.atan2(siteById(world.hoverSite).y - here.y, siteById(world.hoverSite).x - here.x)
      : -Math.PI / 2;
    drawShip(ctx, here.x, here.y - here.radius - 22, ang, 1);
  }
  ctx.restore();
  // Scene frame + view pill.
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(SCENE_X, SCENE_Y, SCENE_WIDTH, SCENE_HEIGHT);
  if (showPill) drawViewPill(ctx, '▼ LAND — SURFACE');
}

function drawViewPill(ctx, label) {
  const r = mapPillRect();
  ctx.fillStyle = 'rgba(16,23,54,0.92)';
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textGold;
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, r.x + r.w / 2, r.y + 23);
}

function drawSurface(ctx, world) {
  const site = siteById(world.site);
  ctx.save();
  ctx.beginPath();
  ctx.rect(SCENE_X, SCENE_Y, SCENE_WIDTH, SCENE_HEIGHT);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, SCENE_Y, 0, SCENE_Y + SCENE_HEIGHT);
  sky.addColorStop(0, site.sky[0]);
  sky.addColorStop(1, site.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(SCENE_X, SCENE_Y, SCENE_WIDTH, SCENE_HEIGHT);
  // Big planet body looming over the horizon.
  const px = SCENE_X + SCENE_WIDTH * 0.68;
  const py = SCENE_Y + 118;
  const pr = 150;
  const g = ctx.createRadialGradient(px - 50, py - 55, 20, px, py, pr);
  g.addColorStop(0, site.color);
  g.addColorStop(1, site.color2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fill();
  if (site.ring) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.3);
    ctx.strokeStyle = 'rgba(232,236,255,0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, pr * 1.6, pr * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Terrain silhouette.
  ctx.fillStyle = site.ground;
  ctx.beginPath();
  ctx.moveTo(SCENE_X, SCENE_Y + SCENE_HEIGHT);
  ctx.lineTo(SCENE_X, SCENE_Y + 372);
  ctx.lineTo(SCENE_X + 150, SCENE_Y + 330);
  ctx.lineTo(SCENE_X + 320, SCENE_Y + 368);
  ctx.lineTo(SCENE_X + 520, SCENE_Y + 322);
  ctx.lineTo(SCENE_X + 700, SCENE_Y + 362);
  ctx.lineTo(SCENE_X + SCENE_WIDTH, SCENE_Y + 336);
  ctx.lineTo(SCENE_X + SCENE_WIDTH, SCENE_Y + SCENE_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // Ship parked on the terrain, clear of the navigator portrait.
  drawShip(ctx, SCENE_X + 260, SCENE_Y + 432, -Math.PI / 2, 1.5);
  // Hotspots.
  const used = world.usedHotspots[world.site] || {};
  site.hotspots.forEach((spot, i) => {
    const p = hotspotPos(world.site, i);
    const done = !!used[spot.id];
    const pulse = world.pulse && world.pulse.site === world.site && world.pulse.index === i
      ? 1 - world.pulse.t / 0.9 : 0;
    if (pulse > 0) {
      ctx.strokeStyle = 'rgba(255,230,109,' + pulse.toFixed(2) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 26 + (1 - pulse) * 46, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = done ? 'rgba(62,207,111,0.9)' : 'rgba(255,230,109,0.95)';
    ctx.strokeStyle = '#101736';
    ctx.lineWidth = 2;
    const s = done ? 15 : 19;
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.strokeRect(-s / 2, -s / 2, s, s);
    ctx.restore();
    ctx.fillStyle = done ? PALETTE.ok : '#101736';
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(done ? '✓' : String(i + 1), p.x, p.y + 5);
    ctx.font = 'bold 12px Verdana, sans-serif';
    const labelBg = ctx.measureText(spot.label).width + 14;
    ctx.fillStyle = 'rgba(7,10,26,0.85)';
    roundRect(ctx, p.x - labelBg / 2, p.y - 46, labelBg, 20, 6);
    ctx.fill();
    ctx.fillStyle = done ? PALETTE.textDim : PALETTE.text;
    ctx.fillText(spot.label, p.x, p.y - 31);
  });
  // Ilya portrait, bottom-left of the scene.
  const ix = SCENE_X + 66;
  const iy = SCENE_Y + SCENE_HEIGHT - 62;
  const ig = ctx.createRadialGradient(ix - 14, iy - 18, 6, ix, iy, 52);
  ig.addColorStop(0, '#3a2a5e');
  ig.addColorStop(1, '#120e26');
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.arc(ix, iy, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.textGold;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Helmet + visor.
  ctx.fillStyle = '#dfe6ff';
  ctx.beginPath();
  ctx.arc(ix, iy - 6, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#101736';
  ctx.fillRect(ix - 26, iy - 8, 52, 10);
  ctx.fillStyle = '#4cc9f0';
  ctx.fillRect(ix - 20, iy - 5, 40, 5);
  ctx.fillStyle = '#e8ecff';
  ctx.beginPath();
  ctx.arc(ix, iy + 12, 12, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = PALETTE.textGold;
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ILYA VOSS', ix + 58, iy - 4);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '11px Verdana, sans-serif';
  ctx.fillText('NAVIGATOR', ix + 58, iy + 14);
  ctx.restore();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(SCENE_X, SCENE_Y, SCENE_WIDTH, SCENE_HEIGHT);
  // Site banner.
  ctx.fillStyle = 'rgba(7,10,26,0.88)';
  roundRect(ctx, SCENE_X + 196, SCENE_Y + 10, 420, 34, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 16px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(site.name + '  —  ' + site.kind.toUpperCase(), SCENE_X + 406, SCENE_Y + 32);
  drawViewPill(ctx, '« STAR MAP', world.screen);
}

function drawHud(ctx, world) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, VIEW_WIDTH, HUD_HEIGHT);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, HUD_HEIGHT - 2, VIEW_WIDTH, 2);
  ctx.fillStyle = PALETTE.textGold;
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('STORMCHART RUN', 24, 28);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '11px Verdana, sans-serif';
  ctx.fillText('SS LUMEN  •  VEYL CHAIN', 24, 48);

  function bar(x, label, value, max, color) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'bold 11px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, x, 20);
    ctx.fillStyle = '#05070f';
    roundRect(ctx, x, 26, 120, 16, 5);
    ctx.fill();
    ctx.fillStyle = color;
    const w = Math.max(0, Math.min(1, value / max)) * 120;
    if (w > 0) {
      roundRect(ctx, x, 26, w, 16, 5);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.fillText(String(value), x + 126, 39);
  }
  bar(230, 'FUEL', world.fuel, 100, PALETTE.fuel);
  bar(400, 'HULL', world.hull, 100, world.hull <= 25 ? PALETTE.danger : PALETTE.hull);

  function chip(x, label, value, color) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'bold 11px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, x, 20);
    ctx.fillStyle = color;
    ctx.font = 'bold 20px Verdana, sans-serif';
    ctx.fillText(String(value), x, 46);
  }
  chip(560, 'SALVAGE', world.salvage, PALETTE.salvage);
  chip(660, 'CREDITS', world.credits, PALETTE.credits);
  chip(770, 'CHARTS', world.charts + '/' + 8, PALETTE.charts);
  chip(880, 'SOL', world.sol, PALETTE.text);
  chip(960, 'STORM', world.stormStep + '/8', PALETTE.storm);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '11px Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('[1] Drone  [2] Cutter  [M] Map  [P] Pause', 1256, 46);
}

function drawLogPanel(ctx, world) {
  ctx.fillStyle = PALETTE.panelSoft;
  roundRect(ctx, LOG_X, SCENE_Y, LOG_WIDTH, SCENE_HEIGHT, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, LOG_X, SCENE_Y, LOG_WIDTH, SCENE_HEIGHT, 10);
  ctx.stroke();
  const site = siteById(world.site);
  ctx.fillStyle = PALETTE.textGold;
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CURRENT SITE', LOG_X + 16, SCENE_Y + 26);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 17px Verdana, sans-serif';
  ctx.fillText(site.name, LOG_X + 16, SCENE_Y + 50);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '12px Verdana, sans-serif';
  const blurbLines = wrapText(ctx, site.blurb, LOG_WIDTH - 32);
  blurbLines.forEach((line, i) => ctx.fillText(line, LOG_X + 16, SCENE_Y + 70 + i * 16));
  const usedCount = Object.keys(world.usedHotspots[world.site] || {}).length;
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillText('Hotspots worked: ' + usedCount + '/3' + (site.refuel ? '   •   Fuel here' : ''), LOG_X + 16, SCENE_Y + 70 + blurbLines.length * 16 + 8);

  const dividerY = SCENE_Y + 118;
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(LOG_X + 16, dividerY, LOG_WIDTH - 32, 1);
  ctx.fillStyle = PALETTE.textGold;
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillText('DISCOVERY LOG', LOG_X + 16, dividerY + 24);
  ctx.font = '12px Verdana, sans-serif';
  const entries = world.log.slice(-8);
  let y = dividerY + 48;
  for (const entry of entries) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText(entry.time, LOG_X + 16, y);
    ctx.fillStyle = PALETTE.text;
    const lines = wrapText(ctx, entry.text, LOG_WIDTH - 32);
    lines.forEach((line, i) => ctx.fillText(line, LOG_X + 16, y + 15 + i * 15));
    y += 15 + lines.length * 15 + 8;
    if (y > SCENE_Y + SCENE_HEIGHT - 20) break;
  }
}

function drawDialogue(ctx, world) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, SCENE_X, DIALOGUE_Y, SCENE_WIDTH, DIALOGUE_HEIGHT, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, SCENE_X, DIALOGUE_Y, SCENE_WIDTH, DIALOGUE_HEIGHT, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textGold;
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ILYA VOSS — NAVIGATOR', SCENE_X + 16, DIALOGUE_Y + 24);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '17px Verdana, sans-serif';
  const lines = wrapText(ctx, '“' + world.dialogue + '”', SCENE_WIDTH - 32);
  lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, SCENE_X + 16, DIALOGUE_Y + 50 + i * 22));
}

function drawInventory(ctx, world) {
  TOOLS.forEach((tool, i) => {
    const r = toolCardRect(i);
    const selected = world.tool === tool.id;
    ctx.fillStyle = selected ? '#1a2450' : PALETTE.panelSoft;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? tool.color : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    ctx.fillStyle = tool.color;
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('[' + tool.key + ']  ' + tool.name.toUpperCase(), r.x + 12, r.y + 24);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '11px Verdana, sans-serif';
    const hintLines = wrapText(ctx, tool.hint, r.w - 24);
    hintLines.forEach((line, j) => ctx.fillText(line, r.x + 12, r.y + 46 + j * 15));
    if (selected) {
      ctx.fillStyle = tool.color;
      ctx.font = 'bold 11px Verdana, sans-serif';
      ctx.fillText('● SELECTED', r.x + 12, r.y + r.h - 12);
    }
  });
}

function dimOverlay(ctx, alpha) {
  ctx.fillStyle = 'rgba(4,6,16,' + alpha + ')';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
}

function drawTitle(ctx, world) {
  drawMap(ctx, world, false);
  dimOverlay(ctx, 0.55);
  ctx.fillStyle = 'rgba(7,10,26,0.92)';
  roundRect(ctx, 290, 150, 700, 420, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.textGold;
  ctx.lineWidth = 2;
  roundRect(ctx, 290, 150, 700, 420, 16);
  ctx.stroke();
  ctx.fillStyle = PALETTE.textGold;
  ctx.font = 'bold 54px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STORMCHART RUN', 640, 240);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '19px Verdana, sans-serif';
  ctx.fillText('Chart the Veyl Chain. Outrun the storm. Bring the Atlas home.', 640, 280);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '15px Verdana, sans-serif';
  const howto = [
    'CLICK a waypoint on the star map to plot a jump — fuel cost is shown first.',
    'LAND, then click the glowing hotspots: Drone surveys, Cutter salvages.',
    'Every jump moves the storm one sector. Chart all 8 sites, then dock home.',
  ];
  howto.forEach((line, i) => ctx.fillText(line, 640, 330 + i * 26));
  ctx.fillStyle = PALETTE.textGold;
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillText('CLICK OR PRESS ENTER TO BEGIN', 640, 450);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillText('SS Lumen  •  Navigator Ilya Voss  •  9 waypoints  •  $175 on the line', 640, 520);
}

function drawPaused(ctx) {
  dimOverlay(ctx, 0.6);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 44px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 340);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '18px Verdana, sans-serif';
  ctx.fillText('Press Esc or click to resume', 640, 380);
}

function drawEnd(ctx, world, won) {
  dimOverlay(ctx, 0.62);
  ctx.fillStyle = 'rgba(7,10,26,0.95)';
  roundRect(ctx, 330, 90, 620, 450, 16);
  ctx.fill();
  ctx.strokeStyle = won ? PALETTE.textGold : PALETTE.danger;
  ctx.lineWidth = 2.5;
  roundRect(ctx, 330, 90, 620, 450, 16);
  ctx.stroke();
  ctx.fillStyle = won ? PALETTE.textGold : PALETTE.danger;
  ctx.font = 'bold 40px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(won ? 'ATLAS DELIVERED' : world.overTitle.toUpperCase(), 640, 160);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '17px Verdana, sans-serif';
  ctx.fillText(
    won
      ? 'Eight pages charted, one storm outrun. The Veyl Chain is yours.'
      : 'The SS Lumen is done. The Chain keeps its secrets — this time.',
    640, 196,
  );
  const t = won ? world.winTotals : {
    jumps: world.jumps, salvage: world.salvage, credits: world.credits,
    sols: world.sol, hull: world.hull, fuel: world.fuel,
  };
  const rows = [
    ['Sites charted', world.charts + ' / 8'],
    ['Jumps flown', String(t.jumps)],
    ['Salvage recovered', String(t.salvage)],
    ['Credits earned', String(t.credits)],
    ['Mission length', t.sols + (t.sols === 1 ? ' Sol' : ' Sols')],
    ['Hull remaining', t.hull + '%'],
    ['Fuel remaining', t.fuel],
  ];
  ctx.font = '16px Verdana, sans-serif';
  rows.forEach((row, i) => {
    const y = 240 + i * 30;
    ctx.fillStyle = PALETTE.textDim;
    ctx.textAlign = 'left';
    ctx.fillText(row[0], 420, y);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'right';
    ctx.fillText(row[1], 860, y);
  });
  const btn = endButtonRect();
  ctx.fillStyle = won ? PALETTE.textGold : PALETTE.danger;
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  ctx.fillStyle = '#101736';
  ctx.font = 'bold 18px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PLAY AGAIN', btn.x + btn.w / 2, btn.y + 31);
}

export function drawGame(ctx, world) {
  drawStarfield(ctx, world.seed);
  if (world.screen === 'title') {
    drawHud(ctx, world);
    drawLogPanel(ctx, world);
    drawDialogue(ctx, world);
    drawInventory(ctx, world);
    drawTitle(ctx, world);
    return;
  }
  drawHud(ctx, world);
  if (world.screen === 'surface') drawSurface(ctx, world);
  else drawMap(ctx, world);
  drawLogPanel(ctx, world);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  if (world.flashT > 0) {
    ctx.fillStyle = 'rgba(255,60,70,' + (world.flashT * 0.25).toFixed(2) + ')';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }
  if (world.screen === 'paused') drawPaused(ctx);
  if (world.screen === 'over') drawEnd(ctx, world, false);
  if (world.screen === 'win') drawEnd(ctx, world, true);
}
