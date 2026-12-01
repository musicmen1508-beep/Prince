import {
  BannerKind,
  BatColor,
  Difficulty,
  DragonBreed,
  GargoyleColor,
  GuardColor,
  KeyType,
} from './types';

export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
export const WORLD_WIDTH = 14800;
export const GROUND_Y = 460;
export const PRINCESS_X = WORLD_WIDTH - 220; // 14580
export const BOSS_ARENA_TRIGGER_X = 13680;
export const BOSS_SPAWN_X = 14220;
export const BOSS_SPAWN_Y = 250;

export const PHYSICS = {
  GRAVITY: 1450,
  SPEED: 295,
  AIR_SPEED: 345,
  JUMP: 760,
  DOUBLE_JUMP: 720,
  MAX_JUMPS: 2,
  FALL_MULT: 1.22,
  APEX_THRESHOLD: 140,
  APEX_GRAVITY_MULT: 0.45,
  CORNER_CORRECTION: 5,
  LEDGE_SNAP: 6,
  GROUND_ACCEL: 2800,
  GROUND_DECEL: 3200,
  AIR_ACCEL: 2600,
} as const;

export interface DifficultySettings {
  maxHp: number;
  continues: number;
  falls: number;
  dragonHp: number;
  guardHp: number;
  batHp: number;
  gargoyleHp: number;
  dragonChargeMs: number;
  dragonDashSpeed: number;
  bossHp: number;
  bossFireSpeed: number;
  bossHoverY: number;
  bossFireIntervalMs: number;
}

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultySettings> = {
  easy: {
    maxHp: 5,
    continues: 3,
    falls: 8,
    dragonHp: 1,
    guardHp: 1,
    batHp: 1,
    gargoyleHp: 1,
    dragonChargeMs: 760,
    dragonDashSpeed: 270,
    bossHp: 8,
    bossFireSpeed: 255,
    bossHoverY: 295,
    bossFireIntervalMs: 2300,
  },
  normal: {
    maxHp: 4,
    continues: 3,
    falls: 5,
    dragonHp: 2,
    guardHp: 2,
    batHp: 1,
    gargoyleHp: 2,
    dragonChargeMs: 680,
    dragonDashSpeed: 330,
    bossHp: 11,
    bossFireSpeed: 310,
    bossHoverY: 268,
    bossFireIntervalMs: 1950,
  },
  heroic: {
    maxHp: 3,
    continues: 2,
    falls: 3,
    dragonHp: 2,
    guardHp: 3,
    batHp: 2,
    gargoyleHp: 2,
    dragonChargeMs: 480,
    dragonDashSpeed: 420,
    bossHp: 15,
    bossFireSpeed: 380,
    bossHoverY: 238,
    bossFireIntervalMs: 1650,
  },
};

export interface DistrictMeta {
  index: number;
  startX: number;
  endX: number;
  skyTint: number;
  bannerKind: BannerKind;
  farColorTop: string;
  farColorBot: string;
  midColorTop: string;
  midColorBot: string;
  windowColor: string;
  accentColor: string;
  roofStyle:
    | 'gatehouse'
    | 'bazaar'
    | 'courtyard'
    | 'aqueduct'
    | 'conservatory'
    | 'minaret'
    | 'terraces'
    | 'observatory'
    | 'guildhall'
    | 'obsidian'
    | 'treasury'
    | 'citadel';
}

export const DISTRICTS: DistrictMeta[] = [
  {
    index: 0,
    startX: 0,
    endX: 1140,
    skyTint: 0xffffff,
    bannerKind: 'sapphire',
    farColorTop: '#261452',
    farColorBot: '#120726',
    midColorTop: '#1f1042',
    midColorBot: '#0b051b',
    windowColor: '#fde68a',
    accentColor: '#38bdf8',
    roofStyle: 'gatehouse',
  },
  {
    index: 1,
    startX: 1140,
    endX: 2280,
    skyTint: 0xffe4cc,
    bannerKind: 'gold',
    farColorTop: '#3e1a4a',
    farColorBot: '#180a28',
    midColorTop: '#311438',
    midColorBot: '#14061c',
    windowColor: '#fbbf24',
    accentColor: '#fb923c',
    roofStyle: 'bazaar',
  },
  {
    index: 2,
    startX: 2280,
    endX: 3420,
    skyTint: 0xffd6b8,
    bannerKind: 'bronze',
    farColorTop: '#4c1d3d',
    farColorBot: '#1e0b22',
    midColorTop: '#3a182d',
    midColorBot: '#180917',
    windowColor: '#fed7aa',
    accentColor: '#f59e0b',
    roofStyle: 'courtyard',
  },
  {
    index: 3,
    startX: 3420,
    endX: 4560,
    skyTint: 0xd8f3ff,
    bannerKind: 'sapphire',
    farColorTop: '#172554',
    farColorBot: '#09112b',
    midColorTop: '#16315e',
    midColorBot: '#08152d',
    windowColor: '#7dd3fc',
    accentColor: '#22d3ee',
    roofStyle: 'aqueduct',
  },
  {
    index: 4,
    startX: 4560,
    endX: 5700,
    skyTint: 0xd4ffe8,
    bannerKind: 'emerald',
    farColorTop: '#0f3636',
    farColorBot: '#061a1d',
    midColorTop: '#123e3a',
    midColorBot: '#071d1d',
    windowColor: '#6ee7b7',
    accentColor: '#34d399',
    roofStyle: 'conservatory',
  },
  {
    index: 5,
    startX: 5700,
    endX: 6840,
    skyTint: 0xe8e0ff,
    bannerKind: 'gold',
    farColorTop: '#2b1c54',
    farColorBot: '#100a28',
    midColorTop: '#241a4a',
    midColorBot: '#0d0920',
    windowColor: '#fef08a',
    accentColor: '#eab308',
    roofStyle: 'minaret',
  },
  {
    index: 6,
    startX: 6840,
    endX: 7980,
    skyTint: 0xffcce0,
    bannerKind: 'ruby',
    farColorTop: '#4a1942',
    farColorBot: '#1d0a24',
    midColorTop: '#3d1536',
    midColorBot: '#16071a',
    windowColor: '#fda4af',
    accentColor: '#f472b6',
    roofStyle: 'terraces',
  },
  {
    index: 7,
    startX: 7980,
    endX: 9120,
    skyTint: 0xe5d4ff,
    bannerKind: 'silver',
    farColorTop: '#2e1065',
    farColorBot: '#12052e',
    midColorTop: '#26124d',
    midColorBot: '#0e0622',
    windowColor: '#ddd6fe',
    accentColor: '#a78bfa',
    roofStyle: 'observatory',
  },
  {
    index: 8,
    startX: 9120,
    endX: 10260,
    skyTint: 0xffe0d0,
    bannerKind: 'ruby',
    farColorTop: '#4c102f',
    farColorBot: '#1e0617',
    midColorTop: '#3d1028',
    midColorBot: '#170512',
    windowColor: '#fde047',
    accentColor: '#fb7185',
    roofStyle: 'guildhall',
  },
  {
    index: 9,
    startX: 10260,
    endX: 11400,
    skyTint: 0xffcbc4,
    bannerKind: 'silver',
    farColorTop: '#27273a',
    farColorBot: '#0f0f1a',
    midColorTop: '#1e1f2e',
    midColorBot: '#0b0b14',
    windowColor: '#fb7185',
    accentColor: '#f97316',
    roofStyle: 'obsidian',
  },
  {
    index: 10,
    startX: 11400,
    endX: 12540,
    skyTint: 0xfff0c2,
    bannerKind: 'gold',
    farColorTop: '#42280f',
    farColorBot: '#1a0e05',
    midColorTop: '#3b240c',
    midColorBot: '#170c04',
    windowColor: '#fef9c3',
    accentColor: '#facc15',
    roofStyle: 'treasury',
  },
  {
    index: 11,
    startX: 12540,
    endX: WORLD_WIDTH,
    skyTint: 0xffb8c4,
    bannerKind: 'ruby',
    farColorTop: '#450a1e',
    farColorBot: '#16030d',
    midColorTop: '#360718',
    midColorBot: '#120209',
    windowColor: '#fb7185',
    accentColor: '#f43f5e',
    roofStyle: 'citadel',
  },
];

// Ground segments (flat palace floor at GROUND_Y=460, every pit exactly 80px wide)
export const GROUND_SEGMENTS: [number, number, number][] = [
  [0, GROUND_Y, 820],
  [900, GROUND_Y, 720],
  [1700, GROUND_Y, 740],
  [2520, GROUND_Y, 680],
  [3280, GROUND_Y, 780],
  [4140, GROUND_Y, 720],
  [4940, GROUND_Y, 780],
  [5800, GROUND_Y, 740],
  [6620, GROUND_Y, 780],
  [7480, GROUND_Y, 720],
  [8280, GROUND_Y, 780],
  [9140, GROUND_Y, 740],
  [9960, GROUND_Y, 760],
  [10800, GROUND_Y, 760],
  [11640, GROUND_Y, 760],
  [12480, GROUND_Y, 760],
  [13320, GROUND_Y, 1520],
];

// Floating one-way platforms (vertical steps <= 155px)
export const FLOATING_PLATFORMS: [number, number, number][] = [
  [480, 365, 160],
  [1060, 345, 155],
  [1245, 305, 120],
  [1390, 265, 150],
  [1840, 350, 155],
  [2100, 275, 150],
  [2640, 345, 160],
  [2940, 265, 150],
  [3480, 350, 155],
  [3760, 280, 155],
  [4320, 345, 155],
  [4600, 265, 150],
  [5120, 345, 160],
  [5380, 290, 120],
  [5540, 240, 150],
  [5980, 345, 155],
  [6260, 265, 155],
  [6820, 345, 160],
  [7100, 270, 150],
  [7660, 345, 155],
  [7940, 265, 150],
  [8480, 345, 160],
  [8760, 270, 155],
  [9320, 345, 155],
  [9600, 260, 150],
  [10140, 345, 160],
  [10420, 275, 150],
  [10980, 340, 155],
  [11260, 255, 155],
  [11820, 345, 160],
  [12100, 260, 155],
  [12660, 345, 160],
  [12940, 265, 155],
  [13820, 345, 160],
  [14180, 330, 160],
];

export const PLATFORMS: [number, number, number][] = [...GROUND_SEGMENTS, ...FLOATING_PLATFORMS];

export const HAZARDS: { x: number; y: number; w: number; type: 'spikes' }[] = [
  { x: 1190, y: GROUND_Y - 8, w: 60, type: 'spikes' },
  { x: 2770, y: GROUND_Y - 8, w: 70, type: 'spikes' },
  { x: 3940, y: GROUND_Y - 8, w: 60, type: 'spikes' },
  { x: 6160, y: GROUND_Y - 8, w: 70, type: 'spikes' },
  { x: 7870, y: GROUND_Y - 8, w: 60, type: 'spikes' },
  { x: 9540, y: GROUND_Y - 8, w: 70, type: 'spikes' },
  { x: 11140, y: GROUND_Y - 8, w: 80, type: 'spikes' },
  { x: 12840, y: GROUND_Y - 8, w: 80, type: 'spikes' },
];

export interface DragonPlacement {
  x: number;
  y: number;
  dir: 1 | -1;
  breed: DragonBreed;
}

export const DRAGONS: DragonPlacement[] = [
  { x: 700, y: GROUND_Y - 95, dir: 1, breed: 'crimson' },
  { x: 1450, y: 245, dir: -1, breed: 'emerald' },
  { x: 2300, y: GROUND_Y - 105, dir: 1, breed: 'sapphire' },
  { x: 3020, y: 245, dir: -1, breed: 'crimson' },
  { x: 3880, y: 260, dir: 1, breed: 'sapphire' },
  { x: 4720, y: 250, dir: -1, breed: 'emerald' },
  { x: 5580, y: 225, dir: 1, breed: 'gold' },
  { x: 6420, y: 250, dir: -1, breed: 'sapphire' },
  { x: 7260, y: 255, dir: 1, breed: 'crimson' },
  { x: 8100, y: 250, dir: -1, breed: 'emerald' },
  { x: 8900, y: 255, dir: 1, breed: 'gold' },
  { x: 9740, y: 245, dir: -1, breed: 'sapphire' },
  { x: 10600, y: 255, dir: 1, breed: 'crimson' },
  { x: 11460, y: 245, dir: -1, breed: 'emerald' },
  { x: 12260, y: 245, dir: 1, breed: 'gold' },
  { x: 13080, y: 250, dir: -1, breed: 'gold' },
];

export interface GuardPlacement {
  x: number;
  y: number;
  minX: number;
  maxX: number;
  color: GuardColor;
}

export const GUARDS: GuardPlacement[] = [
  { x: 1060, y: GROUND_Y - 40, minX: 940, maxX: 1160, color: 'turquoise' },
  { x: 1980, y: GROUND_Y - 40, minX: 1840, maxX: 2380, color: 'crimson' },
  { x: 2640, y: GROUND_Y - 40, minX: 2550, maxX: 2740, color: 'turquoise' },
  { x: 3640, y: GROUND_Y - 40, minX: 3420, maxX: 3900, color: 'turquoise' },
  { x: 5260, y: GROUND_Y - 40, minX: 5120, maxX: 5640, color: 'obsidian' },
  { x: 6000, y: GROUND_Y - 40, minX: 5840, maxX: 6120, color: 'crimson' },
  { x: 7020, y: GROUND_Y - 40, minX: 6820, maxX: 7340, color: 'turquoise' },
  { x: 8620, y: GROUND_Y - 40, minX: 8340, maxX: 8980, color: 'obsidian' },
  { x: 9320, y: GROUND_Y - 40, minX: 9180, maxX: 9440, color: 'crimson' },
  { x: 10340, y: GROUND_Y - 40, minX: 10200, maxX: 10660, color: 'obsidian' },
  { x: 11920, y: GROUND_Y - 40, minX: 11700, maxX: 12340, color: 'turquoise' },
  { x: 12660, y: GROUND_Y - 40, minX: 12520, maxX: 12780, color: 'obsidian' },
  { x: 13420, y: GROUND_Y - 40, minX: 13350, maxX: 13520, color: 'crimson' },
];

export interface BatPlacement {
  x: number;
  y: number;
  color: BatColor;
}

export const BATS: BatPlacement[] = [
  { x: 860, y: 230, color: 'amethyst' },
  { x: 1660, y: 210, color: 'violet' },
  { x: 2480, y: 225, color: 'obsidian' },
  { x: 3240, y: 210, color: 'amethyst' },
  { x: 4100, y: 220, color: 'violet' },
  { x: 4900, y: 210, color: 'amethyst' },
  { x: 5760, y: 215, color: 'obsidian' },
  { x: 6580, y: 205, color: 'violet' },
  { x: 7440, y: 220, color: 'amethyst' },
  { x: 8240, y: 205, color: 'obsidian' },
  { x: 9100, y: 215, color: 'violet' },
  { x: 9920, y: 205, color: 'amethyst' },
  { x: 10760, y: 215, color: 'obsidian' },
  { x: 11600, y: 205, color: 'violet' },
  { x: 12440, y: 215, color: 'obsidian' },
];

export interface GargoylePlacement {
  x: number;
  y: number;
  color: GargoyleColor;
}

export const GARGOYLES: GargoylePlacement[] = [
  { x: 2160, y: 248, color: 'sandstone' },
  { x: 3820, y: 253, color: 'jade' },
  { x: 4655, y: 238, color: 'jade' },
  { x: 6325, y: 238, color: 'sandstone' },
  { x: 7165, y: 243, color: 'obsidian' },
  { x: 8825, y: 243, color: 'sandstone' },
  { x: 9665, y: 233, color: 'jade' },
  { x: 10485, y: 248, color: 'obsidian' },
  { x: 11320, y: 228, color: 'obsidian' },
  { x: 12160, y: 233, color: 'sandstone' },
  { x: 13000, y: 238, color: 'obsidian' },
];

export interface LandmarkProp {
  x: number;
  y: number;
  kind:
    | 'lantern_gold'
    | 'lantern_ruby'
    | 'lantern_turquoise'
    | 'banner_crimson'
    | 'banner_sapphire'
    | 'banner_emerald'
    | 'banner_gold'
    | 'fountain'
    | 'palm_tall'
    | 'palm_wide';
  scale?: number;
}

export const LANDMARKS: LandmarkProp[] = [
  { x: 180, y: GROUND_Y, kind: 'banner_sapphire' },
  { x: 320, y: GROUND_Y, kind: 'lantern_gold' },
  { x: 560, y: GROUND_Y, kind: 'palm_tall' },
  { x: 760, y: GROUND_Y, kind: 'banner_gold' },

  { x: 1020, y: GROUND_Y, kind: 'lantern_ruby' },
  { x: 1380, y: GROUND_Y, kind: 'lantern_gold' },
  { x: 1520, y: GROUND_Y, kind: 'banner_crimson' },
  { x: 1940, y: GROUND_Y, kind: 'lantern_turquoise' },
  { x: 2180, y: GROUND_Y, kind: 'palm_wide' },

  { x: 2620, y: GROUND_Y, kind: 'palm_tall' },
  { x: 2940, y: GROUND_Y, kind: 'fountain' },
  { x: 3120, y: GROUND_Y, kind: 'banner_gold' },
  { x: 3350, y: GROUND_Y, kind: 'palm_wide' },

  { x: 3560, y: GROUND_Y, kind: 'fountain' },
  { x: 3820, y: GROUND_Y, kind: 'lantern_turquoise' },
  { x: 4000, y: GROUND_Y, kind: 'banner_sapphire' },
  { x: 4280, y: GROUND_Y, kind: 'fountain' },

  { x: 4680, y: GROUND_Y, kind: 'palm_tall' },
  { x: 4820, y: GROUND_Y, kind: 'banner_emerald' },
  { x: 5160, y: GROUND_Y, kind: 'fountain' },
  { x: 5460, y: GROUND_Y, kind: 'palm_wide' },
  { x: 5640, y: GROUND_Y, kind: 'lantern_turquoise' },

  { x: 5900, y: GROUND_Y, kind: 'lantern_gold' },
  { x: 6320, y: GROUND_Y, kind: 'banner_gold' },
  { x: 6500, y: GROUND_Y, kind: 'lantern_gold' },
  { x: 6720, y: GROUND_Y, kind: 'palm_tall' },

  { x: 6960, y: GROUND_Y, kind: 'palm_wide' },
  { x: 7220, y: GROUND_Y, kind: 'banner_crimson' },
  { x: 7600, y: GROUND_Y, kind: 'lantern_ruby' },
  { x: 7960, y: GROUND_Y, kind: 'palm_tall' },

  { x: 8140, y: GROUND_Y, kind: 'lantern_turquoise' },
  { x: 8420, y: GROUND_Y, kind: 'fountain' },
  { x: 8740, y: GROUND_Y, kind: 'banner_sapphire' },
  { x: 8980, y: GROUND_Y, kind: 'lantern_gold' },

  { x: 9240, y: GROUND_Y, kind: 'banner_crimson' },
  { x: 9420, y: GROUND_Y, kind: 'banner_gold' },
  { x: 9740, y: GROUND_Y, kind: 'fountain' },
  { x: 10020, y: GROUND_Y, kind: 'lantern_ruby' },

  { x: 10380, y: GROUND_Y, kind: 'lantern_ruby' },
  { x: 10640, y: GROUND_Y, kind: 'banner_crimson' },
  { x: 10940, y: GROUND_Y, kind: 'lantern_ruby' },
  { x: 11340, y: GROUND_Y, kind: 'banner_crimson' },

  { x: 11540, y: GROUND_Y, kind: 'fountain' },
  { x: 11780, y: GROUND_Y, kind: 'banner_gold' },
  { x: 12080, y: GROUND_Y, kind: 'lantern_gold' },
  { x: 12320, y: GROUND_Y, kind: 'fountain' },

  { x: 12640, y: GROUND_Y, kind: 'banner_crimson' },
  { x: 12960, y: GROUND_Y, kind: 'lantern_ruby' },
  { x: 13200, y: GROUND_Y, kind: 'banner_crimson' },
  { x: 13500, y: GROUND_Y, kind: 'lantern_ruby' },
  { x: 13960, y: GROUND_Y, kind: 'banner_crimson' },
  { x: 14360, y: GROUND_Y, kind: 'banner_gold' },
];

export type ItemType = 'health' | 'sword' | 'shield' | 'armor';

export const ITEMS_DATA: [number, number, ItemType][] = [
  [300, GROUND_Y - 32, 'health'],
  [540, 325, 'sword'],
  [1440, 225, 'armor'],
  [1890, 310, 'shield'],
  [2300, GROUND_Y - 32, 'health'],
  [2980, 225, 'sword'],
  [3520, 310, 'health'],
  [3800, 240, 'shield'],
  [4640, 225, 'armor'],
  [5160, 305, 'sword'],
  [5580, 200, 'shield'],
  [6020, 305, 'health'],
  [6300, 225, 'sword'],
  [7140, 230, 'armor'],
  [7700, 305, 'health'],
  [7980, 225, 'shield'],
  [8800, 230, 'sword'],
  [9360, 305, 'health'],
  [9640, 220, 'shield'],
  [10460, 235, 'sword'],
  [11020, 300, 'health'],
  [11300, 215, 'armor'],
  [12140, 220, 'shield'],
  [12700, 305, 'health'],
  [12980, 225, 'sword'],
  [13860, 305, 'health'],
];

export const COIN_DATA: [number, number][] = [
  [200, GROUND_Y - 32],
  [260, GROUND_Y - 32],
  [360, GROUND_Y - 32],
  [560, 330],
  [720, GROUND_Y - 32],
  [1080, 310],
  [1220, GROUND_Y - 115],
  [1620, GROUND_Y - 32],
  [1900, 315],
  [2140, 240],
  [2440, GROUND_Y - 32],
  [2700, 310],
  [2800, GROUND_Y - 115],
  [3000, 230],
  [3400, GROUND_Y - 32],
  [3820, 245],
  [3970, GROUND_Y - 115],
  [4360, 310],
  [4640, 230],
  [5180, 310],
  [5440, 255],
  [6040, 310],
  [6190, GROUND_Y - 115],
  [6320, 230],
  [6880, 310],
  [7160, 235],
  [7720, 310],
  [7900, GROUND_Y - 115],
  [8540, 310],
  [8820, 235],
  [9380, 310],
  [9570, GROUND_Y - 115],
  [10200, 310],
  [10480, 240],
  [11040, 305],
  [11180, GROUND_Y - 115],
  [11880, 310],
  [12160, 225],
  [12720, 310],
  [12880, GROUND_Y - 115],
  [13000, 230],
  [13460, GROUND_Y - 32],
  [13520, GROUND_Y - 32],
];

export const CHEST_DATA: { x: number; y: number; type: 'simple' | KeyType }[] = [
  { x: 410, y: GROUND_Y, type: 'simple' },
  { x: 1470, y: 265, type: 'bronze' },
  { x: 2240, y: GROUND_Y, type: 'simple' },
  { x: 3780, y: GROUND_Y, type: 'simple' },
  { x: 4680, y: 265, type: 'silver' },
  { x: 5620, y: 240, type: 'bronze' },
  { x: 6720, y: GROUND_Y, type: 'simple' },
  { x: 8020, y: 265, type: 'silver' },
  { x: 9220, y: GROUND_Y, type: 'simple' },
  { x: 10500, y: 275, type: 'gold' },
  { x: 11720, y: GROUND_Y, type: 'simple' },
  { x: 12180, y: 260, type: 'gold' },
  { x: 13020, y: 265, type: 'gold' },
];

export const KEY_DATA: { x: number; y: number; type: KeyType }[] = [
  { x: 1135, y: 312, type: 'bronze' },
  { x: 3020, y: 232, type: 'silver' },
  { x: 4395, y: 312, type: 'bronze' },
  { x: 6055, y: 312, type: 'silver' },
  { x: 8555, y: 312, type: 'gold' },
  { x: 9675, y: 228, type: 'gold' },
  { x: 11335, y: 222, type: 'gold' },
];

export const CHECKPOINTS: [number, number][] = [
  [1760, GROUND_Y - 46],
  [3360, GROUND_Y - 46],
  [5060, GROUND_Y - 46],
  [6760, GROUND_Y - 46],
  [8460, GROUND_Y - 46],
  [10160, GROUND_Y - 46],
  [11860, GROUND_Y - 46],
  [13560, GROUND_Y - 46],
];
