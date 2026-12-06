// Stormchart Run — tuning constants, palette and the Veyl Chain site table.
// One clear job: everything the designers tune lives here, no logic.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

// Layout: HUD strip on top, star map / planet scene on the left, log on the right,
// dialogue bar + inventory strip along the bottom.
export const HUD_HEIGHT = 64;
export const LOG_X = 872;
export const LOG_WIDTH = 384;
export const SCENE_X = 24;
export const SCENE_Y = 84;
export const SCENE_WIDTH = 824;
export const SCENE_HEIGHT = 500;
export const DIALOGUE_Y = 596;
export const DIALOGUE_HEIGHT = 100;

export const PALETTE = {
  deepSpace: '#070a1a',
  nebulaViolet: '#4b2a86',
  nebulaTeal: '#0e5a6d',
  nebulaEmber: '#8a3d16',
  panel: '#101736',
  panelEdge: '#2b3a6e',
  panelSoft: '#0b1130',
  text: '#e8ecff',
  textDim: '#9aa7d8',
  textGold: '#ffd166',
  fuel: '#3ecf6f',
  hull: '#ff9f43',
  salvage: '#4cc9f0',
  credits: '#ffd166',
  charts: '#b388ff',
  storm: '#b14bff',
  stormDeep: '#5b1a8a',
  danger: '#ff5964',
  ok: '#3ecf6f',
  hotspot: '#ffe66d',
};

export const TUNING = {
  startFuel: 100,
  startHull: 100,
  jumpBaseCost: 4,
  jumpCostPer80px: 1,
  flareChance: 0.25,
  flareDamage: 8,
  beltDamage: 5,
  stormSlamDamage: 20,
  stormStepPx: 100,
  stormFallback: 2,
  stormMaxStep: 8,
  flightSeconds: 1.4,
  salvageCreditRate: 2,
  startingCredits: 40,
};

// The nine waypoints of the Veyl Chain. Site 0 is home; sites 1-8 must be charted.
// Each site carries three hotspots: a survey beacon (drone), a salvage wreck
// (cutter) and a site-special whose tool and yield fit the place.
export const SITES = [
  {
    id: 0, name: 'HAVEN SPIRE', kind: 'home station', x: 80, y: 520, radius: 26,
    color: '#3ecf6f', color2: '#0e5a3a', ring: true, refuel: 'full',
    blurb: 'Home port. Refuel here, then deliver the Atlas.',
    sky: ['#0b2a1e', '#123f2c'], ground: '#1d5c3f',
    hotspots: [
      { id: 'beacon', label: 'Docking Beacon', tool: 'drone', yield: { credits: 10 }, note: 'Docking codes verified.', line: 'Home. Fuel topped off, Atlas cradle empty. Go chart the Chain, Captain.' },
      { id: 'wreck', label: 'Supply Cache', tool: 'cutter', yield: { salvage: 8 }, note: 'Spare plating recovered.', line: 'Quartermaster says take what you need. The Chain will not give it back.' },
      { id: 'special', label: 'Atlas Cradle', tool: 'drone', yield: { credits: 0 }, note: 'The Atlas waits for its last page.', line: 'Eight pages out there, Captain. Bring them home before the storm does.' },
    ],
  },
  {
    id: 1, name: 'VELKARA-3', kind: 'ice moon', x: 230, y: 170, radius: 24,
    color: '#bfe9ff', color2: '#3d7ea6', ring: false, refuel: 40,
    blurb: 'Ice moon. Fuel vents hiss under the crust.',
    sky: ['#0a1a33', '#1d4a6b'], ground: '#cfe8f5',
    hotspots: [
      { id: 'beacon', label: 'Survey Beacon', tool: 'drone', yield: { credits: 15 }, note: 'Ice fields mapped.', line: 'Beacon up. Velkara is officially on the Atlas — one page written.' },
      { id: 'wreck', label: 'Frozen Freighter', tool: 'cutter', yield: { salvage: 22, credits: 20 }, note: 'Cryo-cargo cut free.', line: 'That freighter has been frozen here forty years. Its cargo is ours now.' },
      { id: 'special', label: 'Fuel Vent', tool: 'any', yield: { fuel: 40 }, note: 'Tanks drank deep.', line: 'Vent tapped — fuel for the next three jumps, at least. The moon provides.' },
    ],
  },
  {
    id: 2, name: 'EMBERHOLD', kind: 'ember world', x: 360, y: 440, radius: 28,
    color: '#ff7a3c', color2: '#7a1e05', ring: false, refuel: null,
    blurb: 'Ember world. Rivers of slow fire.',
    sky: ['#2a0a05', '#6b1e05'], ground: '#3d1503',
    hotspots: [
      { id: 'beacon', label: 'Survey Beacon', tool: 'drone', yield: { credits: 15 }, note: 'Lava flows charted.', line: 'Beacon up. Emberhold burns on the Atlas now. Mind the heat shimmer.' },
      { id: 'wreck', label: 'Magma Skiff', tool: 'cutter', yield: { salvage: 30, credits: 25 }, note: 'Heat-shield plating salvaged.', line: 'The skiff crew left in a hurry. Their plating will keep us alive instead.' },
      { id: 'special', label: 'Obsidian Shrine', tool: 'drone', yield: { credits: 40 }, note: 'Old star-charts copied.', line: 'A shrine, out here? Someone charted this Chain long before us. Their notes are gold.' },
    ],
  },
  {
    id: 3, name: "KESTREL'S REST", kind: 'derelict station', x: 480, y: 160, radius: 22,
    color: '#c9d4ff', color2: '#4a5578', ring: true, refuel: null,
    blurb: 'Derelict station. Silent since the first survey.',
    sky: ['#0d0d1f', '#2a2a4d'], ground: '#23233d',
    hotspots: [
      { id: 'beacon', label: 'Survey Beacon', tool: 'drone', yield: { credits: 15 }, note: 'Station spine mapped.', line: 'Beacon up. The Kestrel is on the Atlas — and so is everything it hid.' },
      { id: 'wreck', label: 'Reactor Housing', tool: 'cutter', yield: { salvage: 35, credits: 30 }, note: 'Reactor coils cut free.', line: 'Coils intact! That is a month of pay in one cut, Captain.' },
      { id: 'special', label: "Captain's Log", tool: 'drone', yield: { credits: 35 }, note: 'The last crew warned of the storm.', line: 'Their captain saw the storm coming and wrote it down. We will not repeat her.' },
    ],
  },
  {
    id: 4, name: 'MAELSTROM', kind: 'gas giant', x: 610, y: 400, radius: 34,
    color: '#f2a65a', color2: '#8a4d16', ring: true, refuel: null,
    blurb: 'Gas giant. Bands of storm a thousand years old.',
    sky: ['#1f1206', '#5c2f08'], ground: '#c98a3d',
    hotspots: [
      { id: 'beacon', label: 'Survey Beacon', tool: 'drone', yield: { credits: 15 }, note: 'Storm bands charted.', line: 'Beacon up. Maelstrom turns on the Atlas — beautiful and entirely indifferent.' },
      { id: 'wreck', label: 'Cloud Miner', tool: 'cutter', yield: { salvage: 28, credits: 22 }, note: 'Gas scoops recovered.', line: 'The miner drowned in its own harvest. Its scoops still work — ours now.' },
      { id: 'special', label: 'Storm Eye', tool: 'drone', yield: { credits: 45 }, note: 'The Eye stared back.', line: 'The Eye is calm. The stormfront chasing us is not its child — it is something older.' },
    ],
  },
  {
    id: 5, name: 'SHATTERFIELD', kind: 'crystal belt', x: 720, y: 170, radius: 20,
    color: '#7df9ff', color2: '#2a6f8a', ring: false, refuel: null,
    blurb: 'Crystal belt. Sharp, bright, and in the way.',
    sky: ['#06121f', '#0f3a4d'], ground: '#12303f',
    hotspots: [
      { id: 'beacon', label: 'Survey Beacon', tool: 'drone', yield: { credits: 15 }, note: 'Belt lanes mapped.', line: 'Beacon up. The Shatterfield is on the Atlas — fly the lanes, not through them.' },
      { id: 'wreck', label: 'Shard Hauler', tool: 'cutter', yield: { salvage: 32, credits: 28 }, note: 'Crystal cargo cut free.', line: 'Hauler full of singing crystal. It hums when you cut it. Take it and go.' },
      { id: 'special', label: 'Resonant Spire', tool: 'cutter', yield: { salvage: 18, credits: 50 }, note: 'A tuning fork the size of a tower.', line: 'That spire rings at storm-frequency. Ilya note: the storm may be listening.' },
    ],
  },
  {
    id: 6, name: 'PELAGIA', kind: 'ocean world', x: 800, y: 460, radius: 27,
    color: '#2e86ff', color2: '#0a2a5c', ring: false, refuel: null,
    blurb: 'Ocean world. One sea, no shore.',
    sky: ['#04122e', '#0a3a6b'], ground: '#0f5a8a',
    hotspots: [
      { id: 'beacon', label: 'Survey Beacon', tool: 'drone', yield: { credits: 15 }, note: 'Tide tables charted.', line: 'Beacon up. Pelagia is on the Atlas — a whole world of water, and something moving under it.' },
      { id: 'wreck', label: 'Sunken Lander', tool: 'cutter', yield: { salvage: 26, credits: 24 }, note: 'Sonar array recovered.', line: 'The lander went down gentle. Its sonar still pings — it heard us coming.' },
      { id: 'special', label: 'Abyssal Signal', tool: 'drone', yield: { credits: 40 }, note: 'Something answered the ping.', line: 'The signal answered in our own code, Captain. Log it, and let us not wait for a reply.' },
    ],
  },
  {
    id: 7, name: 'ASHEN ARCHIVE', kind: 'ruin planet', x: 795, y: 275, radius: 25,
    color: '#b8a88a', color2: '#5c4a2a', ring: false, refuel: null,
    blurb: 'Ruin planet. A library the color of dust.',
    sky: ['#1c1508', '#4d3a17'], ground: '#6b5a35',
    hotspots: [
      { id: 'beacon', label: 'Survey Beacon', tool: 'drone', yield: { credits: 15 }, note: 'Ruin grid mapped.', line: 'Beacon up. The Archive is on the Atlas — dust over everything, and the dust remembers.' },
      { id: 'wreck', label: 'Vault Door', tool: 'cutter', yield: { salvage: 30, credits: 26 }, note: 'Vault alloy cut free.', line: 'The vault was already open. Whatever it kept is long gone — the alloy is ours.' },
      { id: 'special', label: 'Star Atlas Page', tool: 'drone', yield: { credits: 60 }, note: 'A page of the first Atlas.', line: 'A page of the FIRST Atlas, Captain. Whoever made it charted this Chain before the storm was born.' },
    ],
  },
  {
    id: 8, name: 'LONGTAIL', kind: 'comet', x: 560, y: 90, radius: 18,
    color: '#e8f6ff', color2: '#5a7a99', ring: false, refuel: 25,
    blurb: 'Comet. Ice and old light, moving fast.',
    sky: ['#071224', '#123a5c'], ground: '#9fc4dd',
    hotspots: [
      { id: 'beacon', label: 'Survey Beacon', tool: 'drone', yield: { credits: 15 }, note: 'Coma mapped.', line: 'Beacon up. Longtail is on the Atlas — a snowball with a tail of stars.' },
      { id: 'wreck', label: 'Ice Prospector', tool: 'cutter', yield: { salvage: 20, credits: 18 }, note: 'Drill rig cut free.', line: 'The prospector froze mid-drill. Its rig still bites — good steel, Captain.' },
      { id: 'special', label: 'Ice Vent', tool: 'any', yield: { fuel: 25 }, note: 'Tanks drank deep.', line: 'Vent tapped. Cold fuel, clean burn. Longtail keeps us flying.' },
    ],
  },
];

export const TOOLS = [
  { id: 'drone', key: '1', name: 'Survey Drone', short: 'DRONE', hint: 'surveys beacons & archives', color: '#4cc9f0' },
  { id: 'cutter', key: '2', name: 'Plasma Cutter', short: 'CUTTER', hint: 'cuts wrecks & salvage free', color: '#ff9f43' },
];

export const REMOTE_SITE_COUNT = 8;
