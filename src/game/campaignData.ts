import { GROUND_Y } from './levelData';
import {
  BatColor,
  CampaignProgress,
  CritterKind,
  CritterOrigin,
  DragonBreed,
  GargoyleColor,
  GuardColor,
  KeyType,
  KnightOutfit,
  MagicCardKind,
  PotionKind,
  RelicUnlockType,
  ShieldStyle,
  SpecialChestSpec,
  SwordStyle,
} from './types';

const CAMPAIGN_STORAGE_KEY = 'kp_campaign_v1';

export const DEFAULT_CAMPAIGN_PROGRESS: CampaignProgress = {
  unlockedLevel: 1,
  completedLevels: [],
  bonusMaxHp: 0,
  secretCrystals: 0,
  totalCampaignScore: 0,
  totalCampaignTimeSec: 0,
  seenChapterIntros: [],
  unlockedOutfits: ['royal'],
  unlockedSwords: ['royal'],
  unlockedShields: ['oak'],
  equippedOutfit: 'royal',
  equippedSword: 'royal',
  equippedShield: 'oak',
  magicCards: { fire_wave: 1, frost_nova: 0, sand_slow: 0, lightning: 0 },
};

const VALID_OUTFITS: KnightOutfit[] = ['royal', 'crimson', 'emerald', 'sultan'];
const VALID_SWORDS: SwordStyle[] = ['royal', 'scimitar', 'flame', 'dawn'];
const VALID_SHIELDS: ShieldStyle[] = ['oak', 'sapphire', 'silver', 'aegis'];

export function loadCampaignProgress(): CampaignProgress {
  try {
    const raw = window.localStorage.getItem(CAMPAIGN_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CAMPAIGN_PROGRESS, magicCards: { ...DEFAULT_CAMPAIGN_PROGRESS.magicCards! } };
    const parsed = JSON.parse(raw) as Partial<CampaignProgress>;
    const unlocked = Math.max(1, Math.min(120, Number(parsed.unlockedLevel) || 1));
    const completed = Array.isArray(parsed.completedLevels)
      ? parsed.completedLevels.filter((n) => Number.isInteger(n) && n >= 1 && n <= 120)
      : [];
    const seen = Array.isArray(parsed.seenChapterIntros)
      ? parsed.seenChapterIntros.filter((n) => Number.isInteger(n) && n >= 1 && n <= 12)
      : [];
    const unlockedOutfits = Array.from(
      new Set<KnightOutfit>([
        'royal',
        ...(Array.isArray(parsed.unlockedOutfits)
          ? parsed.unlockedOutfits.filter((o): o is KnightOutfit => VALID_OUTFITS.includes(o))
          : []),
      ])
    );
    const unlockedSwords = Array.from(
      new Set<SwordStyle>([
        'royal',
        ...(Array.isArray(parsed.unlockedSwords)
          ? parsed.unlockedSwords.filter((s): s is SwordStyle => VALID_SWORDS.includes(s))
          : []),
      ])
    );
    const unlockedShields = Array.from(
      new Set<ShieldStyle>([
        'oak',
        ...(Array.isArray(parsed.unlockedShields)
          ? parsed.unlockedShields.filter((sh): sh is ShieldStyle => VALID_SHIELDS.includes(sh))
          : []),
      ])
    );
    const equippedOutfit =
      parsed.equippedOutfit && unlockedOutfits.includes(parsed.equippedOutfit) ? parsed.equippedOutfit : 'royal';
    const equippedSword =
      parsed.equippedSword && unlockedSwords.includes(parsed.equippedSword) ? parsed.equippedSword : 'royal';
    const equippedShield =
      parsed.equippedShield && unlockedShields.includes(parsed.equippedShield) ? parsed.equippedShield : 'oak';
    const mc = parsed.magicCards ?? DEFAULT_CAMPAIGN_PROGRESS.magicCards!;
    const magicCards: Record<MagicCardKind, number> = {
      fire_wave: Math.max(0, Math.min(9, Number(mc.fire_wave ?? 1))),
      frost_nova: Math.max(0, Math.min(9, Number(mc.frost_nova ?? 0))),
      sand_slow: Math.max(0, Math.min(9, Number(mc.sand_slow ?? 0))),
      lightning: Math.max(0, Math.min(9, Number(mc.lightning ?? 0))),
    };
    return {
      unlockedLevel: unlocked,
      completedLevels: Array.from(new Set(completed)).sort((a, b) => a - b),
      bonusMaxHp: Math.max(0, Math.min(12, Number(parsed.bonusMaxHp) || 0)),
      secretCrystals: Math.max(0, Number(parsed.secretCrystals) || 0),
      totalCampaignScore: Math.max(0, Number(parsed.totalCampaignScore) || 0),
      totalCampaignTimeSec: Math.max(0, Number(parsed.totalCampaignTimeSec) || 0),
      seenChapterIntros: Array.from(new Set(seen)).sort((a, b) => a - b),
      unlockedOutfits,
      unlockedSwords,
      unlockedShields,
      equippedOutfit,
      equippedSword,
      equippedShield,
      magicCards,
    };
  } catch {
    return { ...DEFAULT_CAMPAIGN_PROGRESS, magicCards: { ...DEFAULT_CAMPAIGN_PROGRESS.magicCards! } };
  }
}

export function saveCampaignProgress(progress: CampaignProgress): void {
  try {
    window.localStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota / iframe restrictions
  }
}

export function resetCampaignProgress(): CampaignProgress {
  const fresh = { ...DEFAULT_CAMPAIGN_PROGRESS };
  saveCampaignProgress(fresh);
  return fresh;
}

export interface ChapterMeta {
  id: number;
  startLevel: number;
  endLevel: number;
  promptNumber: number;
  implemented: boolean;
  accentHex: string;
  ruSummary: string;
  enSummary: string;
}

export const CHAPTERS_META: ChapterMeta[] = [
  {
    id: 1,
    startLevel: 1,
    endLevel: 10,
    promptNumber: 1,
    implemented: true,
    accentHex: '#f59e0b',
    ruSummary: 'Побег из камеры без меча, нахождение клинка, плиты и решётки, шипы, хрупкий пол, зелья и Белая Мышка.',
    enSummary: 'Unarmed prison escape, reclaiming your sword, plates & gates, spikes, crumbling slabs, potions, and the White Mouse.',
  },
  {
    id: 2,
    startLevel: 11,
    endLevel: 20,
    promptNumber: 2,
    implemented: true,
    accentHex: '#38bdf8',
    ruSummary: 'Затопленные своды, парные таймерные заслонки, Свиток Теневого Переката и Хранитель Шлюза.',
    enSummary: 'Flooded vaults, dual timed sluice gates, Shadow Roll scroll, and the Sluice Guardian.',
  },
  {
    id: 3,
    startLevel: 21,
    endLevel: 30,
    promptNumber: 3,
    implemented: true,
    accentHex: '#e2e8f0',
    ruSummary: 'Воскресающий Скелет из классики (сброс в яму или на шипы) и Костяной Капитан на Ур. 30.',
    enSummary: 'Iconic Resurrecting Skeletons (must fall into pits or spikes) and the Bone Captain boss.',
  },
  {
    id: 4,
    startLevel: 31,
    endLevel: 40,
    promptNumber: 4,
    implemented: true,
    accentHex: '#fb923c',
    ruSummary: 'Открытие Боевого Лука, стрельба по настенным мишеням-плитам и ночной базар.',
    enSummary: 'Persian Bow unlock, ranged wall-target switches, lantern bazaar rooftops, and the Forge Giant.',
  },
  {
    id: 5,
    startLevel: 41,
    endLevel: 50,
    promptNumber: 5,
    implemented: true,
    accentHex: '#a855f7',
    ruSummary: 'Волшебное Зеркало раскалывается — Тёмный Двойник (Тень) крадёт зелья и отражает удары.',
    enSummary: 'The Magic Mirror shatters, unleashing your Shadow Twin who steals potions and reflects strikes.',
  },
  {
    id: 6,
    startLevel: 51,
    endLevel: 60,
    promptNumber: 6,
    implemented: true,
    accentHex: '#f43f5e',
    ruSummary: 'Серебряный Щит-отражатель и дуэль с Толстым Стражником-Мастером на Ур. 60.',
    enSummary: 'Projectile-reflecting Silver Shield and the legendary Fat Master Guard duel.',
  },
  {
    id: 7,
    startLevel: 61,
    endLevel: 70,
    promptNumber: 7,
    implemented: true,
    accentHex: '#2dd4bf',
    ruSummary: 'Персидские лезвия-гильотины, Огненный Клинок против скелетов и Механический Голем.',
    enSummary: 'Classic guillotine blade traps, Skeleton-slaying Fire Blade, and Mechanical Golem.',
  },
  {
    id: 8,
    startLevel: 71,
    endLevel: 80,
    promptNumber: 8,
    implemented: true,
    accentHex: '#34d399',
    ruSummary: 'Нефритовые висячие сады, сопровождение Белой Мышки и Изумрудный Виверн.',
    enSummary: 'Jade hanging gardens, White Mouse pathfinding, and the Emerald Wyvern.',
  },
  {
    id: 9,
    startLevel: 81,
    endLevel: 90,
    promptNumber: 9,
    implemented: true,
    accentHex: '#818cf8',
    ruSummary: 'Слияние со своей Тенью (без боя!) на Ур. 88 для открытия Невидимого Моста Судьбы.',
    enSummary: 'Approaching your Shadow Twin in peace to merge and unlock the Invisible Bridge.',
  },
  {
    id: 10,
    startLevel: 91,
    endLevel: 100,
    promptNumber: 10,
    implemented: true,
    accentHex: '#fbbf24',
    ruSummary: 'Обсерватория Песочных Часов, способность замедления времени и Титан Времени.',
    enSummary: 'Hourglass Observatory, Sand Focus slow-motion dash, and the Time Titan.',
  },
  {
    id: 11,
    startLevel: 101,
    endLevel: 110,
    promptNumber: 11,
    implemented: true,
    accentHex: '#c084fc',
    ruSummary: 'Вертикальный штурм Башни Визиря, прощание с Мышкой и Советник Тьмы.',
    enSummary: 'Vertical ascent up the Vizier Tower, final White Mouse farewell, and Shadow Counselor.',
  },
  {
    id: 12,
    startLevel: 111,
    endLevel: 120,
    promptNumber: 12,
    implemented: true,
    accentHex: '#ef4444',
    ruSummary: 'Дуэль с Великим Визирем Джаффаром (Ур. 115) и финал с Багровым Драконом (Ур. 120)!',
    enSummary: 'Duel against Grand Vizier Jaffar (Lv. 115) and final Sultan Dragon battle to free the Princess (Lv. 120)!',
  },
];

export interface PlateSpec {
  id: string;
  x: number;
  y: number;
  gateId: string;
  durationMs: number; // 0 = stays open permanently
  hidden?: boolean; // true when triggered only by White Mouse
}

export interface GateSpec {
  id: string;
  x: number;
  y: number; // bottom Y resting on floor/platform
  h: number;
}

export interface CrumbleTileSpec {
  x: number;
  y: number;
  w: number;
}

export interface SpikeSpec {
  x: number;
  y: number;
  w: number;
  timed?: boolean;
  periodMs?: number;
}

export interface PotionSpec {
  x: number;
  y: number;
  kind: PotionKind;
}

export interface MouseEventSpec {
  triggerX: number;
  startX: number;
  targetPlateX: number;
  y: number;
  gateId: string;
  secretGateId?: string;
}

export type ChapterBossKind =
  | 'guardian'
  | 'bone_captain'
  | 'forge_giant'
  | 'mirror_phantom'
  | 'fat_guard'
  | 'golem'
  | 'wyvern'
  | 'gatekeeper'
  | 'time_titan'
  | 'counselor'
  | 'jaffar'
  | 'sultan_dragon';

export interface SecretArchSpec {
  id: string;
  x: number;
  y: number;
  coveredByWall?: boolean;
  reward: 'crystal' | 'heal' | 'maxhp' | 'chest';
  coins?: number;
  moonWindowBat?: boolean;
  specialChest?: Omit<SpecialChestSpec, 'x' | 'y'>;
}

export interface CritterSpec {
  kind: CritterKind;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  ambush?: boolean;
  dropY?: number;
  origin?: CritterOrigin;
}

export interface CampaignLevelBlueprint {
  levelId: number;
  chapterId: number;
  ruTitle: string;
  enTitle: string;
  ruIntro: string;
  enIntro: string;
  ruOutro: string;
  enOutro: string;
  worldWidth: number;
  startsArmed: boolean;
  startX: number;
  startY: number;
  groundSegments: [number, number, number][];
  platforms: [number, number, number][];
  plates: PlateSpec[];
  gates: GateSpec[];
  crumbleTiles: CrumbleTileSpec[];
  spikes: SpikeSpec[];
  potions: PotionSpec[];
  swordPickup?: { x: number; y: number };
  relicPickup?: { x: number; y: number; relic: RelicUnlockType };
  mouseEvent?: MouseEventSpec;
  skeletons?: { x: number; y: number; minX: number; maxX: number }[];
  guillotines?: { x: number; y: number; periodMs: number; offsetMs?: number }[];
  arrowTargets?: { id: string; x: number; y: number; gateId: string }[];
  magicMirror?: { x: number; y: number };
  shadowTwin?: { x: number; y: number; minX: number; maxX: number; mode: 'steal' | 'reflect' | 'merge' };
  invisibleBridge?: { x: number; y: number; w: number }[];
  torchHints?: { x: number; y: number }[];
  secretWalls?: { x: number; y: number; h: number; reward: 'crystal' | 'heal' | 'maxhp' }[];
  secretArches?: SecretArchSpec[];
  dartTraps?: { x: number; y: number; dir: 1 | -1; periodMs: number; offsetMs?: number }[];
  stonePresses?: { x: number; topY: number; bottomY: number; periodMs: number; offsetMs?: number }[];
  chapterBoss?: {
    kind: ChapterBossKind;
    x: number;
    y: number;
    hp: number;
    arenaMinX: number;
    princessX?: number;
  };
  guards: { x: number; y: number; minX: number; maxX: number; color: GuardColor }[];
  bats: { x: number; y: number; color: BatColor }[];
  critters?: CritterSpec[];
  dragons: { x: number; y: number; dir: number; breed: DragonBreed }[];
  gargoyles: { x: number; y: number; color: GargoyleColor }[];
  keys: { x: number; y: number; type: KeyType }[];
  chests: { x: number; y: number; type: 'simple' | KeyType }[];
  specialChests?: SpecialChestSpec[];
  coins: [number, number][];
  exitGate: { x: number; y: number; requiresKey?: KeyType };
}

const G = GROUND_Y;

export const CHAPTER_1_LEVELS: CampaignLevelBlueprint[] = [
  // LEVEL 1: Unarmed escape, pressure plate & gate, bypass patrolling guard via upper ledge
  {
    levelId: 1,
    chapterId: 1,
    ruTitle: 'Холодная Камера',
    enTitle: 'The Cold Cell',
    ruIntro: 'Джаффар отобрал ваш меч. Проскочите мимо стражи по верхнему карнизу и нажмите плиту!',
    enIntro: 'Jaffar stripped your sword. Slip past the guard via the high ledge and press the floor plate!',
    ruOutro: 'Решётка камеры позади! В соседнем крыле ещё лежит клинок павшего капитана.',
    enOutro: 'Cell bars cleared! Ahead lies the fallen captain’s forgotten blade.',
    worldWidth: 2100,
    startsArmed: false,
    startX: 90,
    startY: G - 70,
    groundSegments: [
      [0, G, 760],
      [880, G, 1220],
    ],
    platforms: [
      [480, G - 95, 160],
      [740, G - 155, 210],
      [1100, G - 105, 210],
      [1460, G - 175, 220],
    ],
    plates: [
      { id: 'p1_main', x: 1570, y: G - 175, gateId: 'g1_exit', durationMs: 0 },
    ],
    gates: [
      { id: 'g1_exit', x: 1840, y: G, h: 150 },
    ],
    crumbleTiles: [],
    spikes: [
      { x: 1005, y: G, w: 72 },
    ],
    potions: [
      { x: 560, y: G - 115, kind: 'heal' },
    ],
    secretArches: [
      { id: 'arch_1', x: 360, y: G, coveredByWall: false, reward: 'maxhp', coins: 6 },
    ],
    guards: [
      { x: 1320, y: G - 48, minX: 1150, maxX: 1560, color: 'turquoise' },
    ],
    bats: [],
    dragons: [],
    gargoyles: [],
    keys: [],
    chests: [{ x: 1500, y: G - 196, type: 'simple' }],
    coins: [
      [250, G - 45],
      [560, G - 145],
      [820, G - 200],
      [1210, G - 150],
      [1720, G - 45],
    ],
    exitGate: { x: 1970, y: G },
  },

  // LEVEL 2: Find your Sword mid-level, crumble tiles, first combat
  {
    levelId: 2,
    chapterId: 1,
    ruTitle: 'Тайник Павшего Капитана',
    enTitle: 'Fallen Captain’s Vault',
    ruIntro: 'Сначала перепрыгните ветхий пол и добудьте Королевский Меч на алтаре!',
    enIntro: 'Leap across crumbling slabs and reclaim the Royal Sword from the stone altar!',
    ruOutro: 'Меч снова в руке! Путь в глубинные коридоры открыт.',
    enOutro: 'Steel shines in your hand once more. The deeper corridors await.',
    worldWidth: 2350,
    startsArmed: false,
    startX: 90,
    startY: G - 70,
    groundSegments: [
      [0, G, 620],
      [960, G, 1390],
    ],
    platforms: [
      [340, G - 105, 170],
      [1120, G - 125, 200],
      [1540, G - 175, 220],
    ],
    plates: [
      { id: 'p2_gate', x: 1650, y: G - 175, gateId: 'g2_bridge', durationMs: 0 },
    ],
    gates: [
      { id: 'g2_bridge', x: 1920, y: G, h: 150 },
    ],
    crumbleTiles: [
      { x: 645, y: G, w: 95 },
      { x: 775, y: G, w: 95 },
    ],
    spikes: [
      { x: 1380, y: G, w: 72 },
    ],
    potions: [
      { x: 1220, y: G - 145, kind: 'heal' },
    ],
    secretArches: [
      {
        id: 'arch_2',
        x: 240,
        y: G,
        coveredByWall: false,
        reward: 'crystal',
        coins: 7,
        specialChest: { kind: 'magic', magicCard: 'fire_wave' },
      },
    ],
    swordPickup: { x: 1030, y: G - 28 },
    guards: [
      { x: 1680, y: G - 48, minX: 1510, maxX: 1870, color: 'turquoise' },
      { x: 2080, y: G - 48, minX: 1960, maxX: 2180, color: 'crimson' },
    ],
    bats: [],
    critters: [
      { kind: 'snake', x: 470, y: G - 21, minX: 350, maxX: 590, origin: 'wall_hole', ambush: true },
      { kind: 'scorpion', x: 1210, y: G - 21, minX: 1080, maxX: 1330, origin: 'sacks', ambush: true },
    ],
    dragons: [],
    gargoyles: [],
    keys: [],
    chests: [{ x: 420, y: G - 126, type: 'simple' }],
    coins: [
      [420, G - 155],
      [690, G - 55],
      [820, G - 55],
      [1220, G - 180],
      [1820, G - 45],
    ],
    exitGate: { x: 2230, y: G },
  },

  // LEVEL 3: Classic PoP timed gate sprint across crumbling tiles
  {
    levelId: 3,
    chapterId: 1,
    ruTitle: 'Плиты и Решётки',
    enTitle: 'Plates and Iron Gates',
    ruIntro: 'Латунная плита открывает решётку лишь на 7 секунд — бегите без промедления!',
    enIntro: 'The brass plate opens the portcullis for only 7 seconds — sprint and leap!',
    ruOutro: 'Ловкость приносит ключ от следующих затворов.',
    enOutro: 'Swift footing carries you past the clanging iron bars.',
    worldWidth: 2450,
    startsArmed: true,
    startX: 90,
    startY: G - 70,
    groundSegments: [
      [0, G, 880],
      [1300, G, 1150],
    ],
    platforms: [
      [250, G - 115, 180],
      [520, G - 175, 220],
      [1480, G - 115, 200],
      [1840, G - 170, 220],
    ],
    plates: [
      { id: 'p3_timed', x: 630, y: G - 175, gateId: 'g3_timed', durationMs: 7500 },
      { id: 'p3_perm', x: 1950, y: G - 170, gateId: 'g3_final', durationMs: 0 },
    ],
    gates: [
      { id: 'g3_timed', x: 1380, y: G, h: 150 },
      { id: 'g3_final', x: 2150, y: G, h: 150 },
    ],
    crumbleTiles: [
      { x: 920, y: G, w: 100 },
      { x: 1055, y: G, w: 100 },
      { x: 1185, y: G, w: 95 },
    ],
    spikes: [
      { x: 1620, y: G, w: 76 },
    ],
    potions: [
      { x: 1570, y: G - 135, kind: 'heal' },
    ],
    guards: [
      { x: 680, y: G - 48, minX: 480, maxX: 830, color: 'turquoise' },
      { x: 1850, y: G - 48, minX: 1730, maxX: 2090, color: 'crimson' },
    ],
    bats: [{ x: 1100, y: G - 190, color: 'amethyst' }],
    critters: [
      { kind: 'spider', x: 1460, y: G - 220, minX: 1350, maxX: 1580, dropY: G - 20 },
      { kind: 'scorpion', x: 1510, y: G - 21, minX: 1410, maxX: 1590 },
    ],
    dragons: [],
    gargoyles: [],
    keys: [],
    chests: [{ x: 340, y: G - 136, type: 'simple' }],
    coins: [
      [340, G - 165],
      [970, G - 60],
      [1105, G - 60],
      [1230, G - 60],
      [2040, G - 45],
    ],
    secretWalls: [{ x: 185, y: G, h: 120, reward: 'crystal' }],
    secretArches: [
      {
        id: 'arch_3',
        x: 185,
        y: G,
        coveredByWall: true,
        reward: 'crystal',
        coins: 8,
        moonWindowBat: true,
        specialChest: { kind: 'armory', gearCategory: 'sword', gearId: 'scimitar' },
      },
    ],
    exitGate: { x: 2320, y: G },
  },

  // LEVEL 4: Spikes, timed spikes, first Green Poison vs Red Heal Potion
  {
    levelId: 4,
    chapterId: 1,
    ruTitle: 'Острые Шипы',
    enTitle: 'Pit of Spikes',
    ruIntro: 'Остерегайтесь ритмичных шипов и ядовитых зелёных колб — пейте только красное!',
    enIntro: 'Watch the rhythmic floor spikes and deadly green poison vials — drink only ruby flasks!',
    ruOutro: 'Интуиция и верный шаг спасли от яда визиря.',
    enOutro: 'Sharp eyes spared you from the vizier’s poisoned brew.',
    worldWidth: 2550,
    startsArmed: true,
    startX: 90,
    startY: G - 70,
    groundSegments: [
      [0, G, 1080],
      [1220, G, 1330],
    ],
    platforms: [
      [420, G - 120, 190],
      [690, G - 190, 210],
      [1420, G - 115, 220],
      [1820, G - 140, 200],
    ],
    plates: [
      { id: 'p4_gate', x: 1920, y: G - 140, gateId: 'g4_exit', durationMs: 0 },
    ],
    gates: [
      { id: 'g4_exit', x: 2220, y: G, h: 150 },
    ],
    crumbleTiles: [
      { x: 1095, y: G, w: 105 },
    ],
    spikes: [
      { x: 320, y: G, w: 72 },
      { x: 640, y: G, w: 96, timed: true, periodMs: 2200 },
      { x: 1520, y: G, w: 96, timed: true, periodMs: 2000 },
      { x: 1750, y: G, w: 72 },
    ],
    potions: [
      { x: 780, y: G - 212, kind: 'heal' },
      { x: 890, y: G - 24, kind: 'poison' },
      { x: 1530, y: G - 135, kind: 'heal' },
    ],
    skeletons: [{ x: 960, y: G - 48, minX: 820, maxX: 1050 }],
    guards: [
      { x: 1330, y: G - 48, minX: 1240, maxX: 1470, color: 'crimson' },
      { x: 2020, y: G - 48, minX: 1860, maxX: 2170, color: 'turquoise' },
    ],
    bats: [{ x: 1150, y: G - 200, color: 'violet' }],
    critters: [{ kind: 'snake', x: 490, y: G - 21, minX: 410, maxX: 600, origin: 'wall_hole', ambush: true }],
    dragons: [],
    gargoyles: [],
    keys: [],
    chests: [{ x: 510, y: G - 141, type: 'simple' }],
    specialChests: [{ x: 1470, y: G - 137, kind: 'magic', magicCard: 'frost_nova' }],
    coins: [
      [515, G - 170],
      [795, G - 250],
      [1150, G - 70],
      [1640, G - 45],
      [2120, G - 45],
    ],
    exitGate: { x: 2420, y: G },
  },

  // LEVEL 5: Vertical shaft of crumbling tiles + Bronze Key (fixed: chest is simple so key is kept for exit)
  {
    levelId: 5,
    chapterId: 1,
    ruTitle: 'Хрупкий Потолок',
    enTitle: 'Crumbling Vaults',
    ruIntro: 'Каменные плиты рушатся под ногами — доберитесь по ярусам до Бронзового Ключа от Врат!',
    enIntro: 'Ancient slabs collapse underfoot — climb the broken shaft to seize the Bronze Key for the Exit Gate!',
    ruOutro: 'Бронзовый Ключ отворил тяжёлый засов подземелья.',
    enOutro: 'The Bronze Key turns inside the heavy dungeon lock.',
    worldWidth: 2500,
    startsArmed: true,
    startX: 90,
    startY: G - 70,
    groundSegments: [
      [0, G, 760],
      [1260, G, 1240],
    ],
    platforms: [
      [280, G - 105, 160],
      [520, G - 195, 180],
      [840, G - 260, 180],
      [1120, G - 195, 180],
      [1680, G - 125, 220],
    ],
    plates: [],
    gates: [],
    crumbleTiles: [
      { x: 785, y: G, w: 96 },
      { x: 920, y: G, w: 96 },
      { x: 1055, y: G, w: 96 },
      { x: 640, y: G - 120, w: 100 },
      { x: 1460, y: G - 105, w: 105 },
    ],
    spikes: [
      { x: 460, y: G, w: 76 },
      { x: 1580, y: G, w: 96, timed: true, periodMs: 2100 },
    ],
    potions: [
      { x: 1210, y: G - 216, kind: 'heal' },
    ],
    guards: [
      { x: 1420, y: G - 48, minX: 1280, maxX: 1540, color: 'crimson' },
      { x: 1960, y: G - 48, minX: 1780, maxX: 2150, color: 'obsidian' },
    ],
    bats: [
      { x: 930, y: G - 140, color: 'amethyst' },
      { x: 1850, y: G - 220, color: 'violet' },
    ],
    critters: [
      { kind: 'scorpion', x: 640, y: G - 21, minX: 560, maxX: 730 },
      { kind: 'spider', x: 1710, y: G - 230, minX: 1620, maxX: 1840, dropY: G - 20 },
    ],
    dragons: [],
    gargoyles: [],
    keys: [{ x: 930, y: G - 305, type: 'bronze' }],
    chests: [{ x: 1790, y: G - 146, type: 'simple' }],
    coins: [
      [360, G - 150],
      [610, G - 240],
      [930, G - 340],
      [1790, G - 190],
      [2160, G - 45],
    ],
    exitGate: { x: 2360, y: G, requiresKey: 'bronze' },
  },

  // LEVEL 6: Triple Lock & Guard Ambush
  {
    levelId: 6,
    chapterId: 1,
    ruTitle: 'Тройной Затвор',
    enTitle: 'The Triple Lock',
    ruIntro: 'Три последовательные решётки охраняются караулом. Поднимитесь на ярусы, чтобы открыть путь!',
    enIntro: 'Three iron portcullises guard the corridor. Scale the tiers to trigger every plate!',
    ruOutro: 'Впереди слышен слабый писк в каменной кладке...',
    enOutro: 'Beyond the third gate, a faint squeak echoes through the stone...',
    worldWidth: 2700,
    startsArmed: true,
    startX: 90,
    startY: G - 70,
    groundSegments: [
      [0, G, 1180],
      [1320, G, 1380],
    ],
    platforms: [
      [340, G - 110, 200],
      [620, G - 190, 200],
      [1480, G - 125, 240],
      [1880, G - 205, 220],
    ],
    plates: [
      { id: 'p6_1', x: 720, y: G - 190, gateId: 'g6_1', durationMs: 0 },
      { id: 'p6_2', x: 1600, y: G - 125, gateId: 'g6_2', durationMs: 0 },
      { id: 'p6_3', x: 1990, y: G - 205, gateId: 'g6_3', durationMs: 8500 },
    ],
    gates: [
      { id: 'g6_1', x: 960, y: G, h: 150 },
      { id: 'g6_2', x: 1840, y: G, h: 150 },
      { id: 'g6_3', x: 2340, y: G, h: 150 },
    ],
    crumbleTiles: [
      { x: 1200, y: G, w: 100 },
    ],
    spikes: [
      { x: 520, y: G, w: 72 },
      { x: 1460, y: G, w: 72 },
      { x: 2120, y: G, w: 96, timed: true, periodMs: 1900 },
    ],
    potions: [
      { x: 440, y: G - 130, kind: 'heal' },
      { x: 2040, y: G - 24, kind: 'poison' },
    ],
    guards: [
      { x: 760, y: G - 48, minX: 620, maxX: 920, color: 'turquoise' },
      { x: 1650, y: G - 48, minX: 1550, maxX: 1800, color: 'crimson' },
      { x: 2210, y: G - 48, minX: 1920, maxX: 2300, color: 'obsidian' },
    ],
    bats: [
      { x: 1120, y: G - 170, color: 'amethyst' },
      { x: 1860, y: G - 250, color: 'obsidian' },
    ],
    critters: [
      { kind: 'snake', x: 350, y: G - 21, minX: 240, maxX: 480 },
      { kind: 'scorpion', x: 1390, y: G - 21, minX: 1330, maxX: 1445 },
    ],
    dragons: [],
    gargoyles: [],
    keys: [],
    chests: [{ x: 1960, y: G - 226, type: 'simple' }],
    coins: [
      [440, G - 165],
      [720, G - 240],
      [1250, G - 75],
      [1600, G - 170],
      [2260, G - 45],
    ],
    exitGate: { x: 2560, y: G },
  },

  // LEVEL 7: Iconic WHITE MOUSE helper! Unreachable plate + Golden Vessel (+1 Max HP) secret vault!
  {
    levelId: 7,
    chapterId: 1,
    ruTitle: 'Белая Мышка',
    enTitle: 'The White Mouse',
    ruIntro: 'Плита за решёткой недосягаема... Подойдите к прутьям — маленький союзник уже спешит на помощь!',
    enIntro: 'The plate behind the bars is unreachable... Approach the grate — a tiny ally is rushing to help!',
    ruOutro: 'Белая Мышка открыла не только выход, но и тайник с Золотым Сосудом жизни!',
    enOutro: 'The White Mouse unlocked both your escape and the secret Golden Vessel!',
    worldWidth: 2600,
    startsArmed: true,
    startX: 90,
    startY: G - 70,
    groundSegments: [
      [0, G, 940],
      [1100, G, 1500],
    ],
    platforms: [
      [380, G - 115, 190],
      [1480, G - 135, 260],
      [1820, G - 205, 240],
    ],
    plates: [
      { id: 'p7_mouse', x: 1710, y: G, gateId: 'g7_main', durationMs: 0, hidden: true },
    ],
    gates: [
      { id: 'g7_main', x: 1580, y: G, h: 150 },
      { id: 'g7_secret', x: 1760, y: G - 135, h: 120 },
    ],
    crumbleTiles: [
      { x: 965, y: G, w: 110 },
    ],
    spikes: [
      { x: 560, y: G, w: 72 },
      { x: 1960, y: G, w: 96, timed: true, periodMs: 2100 },
    ],
    potions: [
      { x: 470, y: G - 135, kind: 'heal' },
      { x: 1940, y: G - 227, kind: 'maxhp' },
    ],
    mouseEvent: {
      triggerX: 1470,
      startX: 1320,
      targetPlateX: 1710,
      y: G - 10,
      gateId: 'g7_main',
      secretGateId: 'g7_secret',
    },
    skeletons: [{ x: 840, y: G - 48, minX: 670, maxX: 910 }],
    guards: [
      { x: 740, y: G - 48, minX: 650, maxX: 900, color: 'crimson' },
      { x: 2180, y: G - 48, minX: 2070, maxX: 2360, color: 'obsidian' },
    ],
    bats: [{ x: 1030, y: G - 190, color: 'violet' }],
    critters: [{ kind: 'spider', x: 1280, y: G - 220, minX: 1180, maxX: 1380, dropY: G - 20 }],
    dragons: [],
    gargoyles: [],
    keys: [],
    chests: [{ x: 1890, y: G - 226, type: 'simple' }],
    coins: [
      [475, G - 170],
      [1020, G - 65],
      [1620, G - 180],
      [1890, G - 260],
      [2300, G - 45],
    ],
    exitGate: { x: 2470, y: G },
  },

  // LEVEL 8: Alchemist's Vault (3 potion choices + Gargoyle sentry)
  {
    levelId: 8,
    chapterId: 1,
    ruTitle: 'Зелья Алхимика',
    enTitle: 'Alchemist’s Cellar',
    ruIntro: 'Лаборатория Визиря полна колб: среди них есть Золотой Сосуд (+1 Max HP) и коварный зелёный яд!',
    enIntro: 'The Vizier’s cellar holds three flasks: a Golden Vessel (+1 Max HP), ruby heal, and treacherous poison!',
    ruOutro: 'Огонь горгульи не остановил героя на пути к последнему мосту.',
    enOutro: 'Not even the sandstone gargoyle could halt your ascent.',
    worldWidth: 2700,
    startsArmed: true,
    startX: 90,
    startY: G - 70,
    groundSegments: [
      [0, G, 880],
      [1060, G, 820],
      [2040, G, 660],
    ],
    platforms: [
      [420, G - 115, 200],
      [700, G - 195, 220],
      [1260, G - 130, 220],
      [1580, G - 210, 220],
    ],
    plates: [
      { id: 'p8_gate', x: 1690, y: G - 210, gateId: 'g8_exit', durationMs: 0 },
    ],
    gates: [
      { id: 'g8_exit', x: 2240, y: G, h: 150 },
    ],
    crumbleTiles: [
      { x: 915, y: G, w: 110 },
      { x: 1905, y: G, w: 110 },
    ],
    spikes: [
      { x: 640, y: G, w: 76 },
      { x: 1460, y: G, w: 96, timed: true, periodMs: 1850 },
    ],
    potions: [
      { x: 800, y: G - 217, kind: 'maxhp' },
      { x: 1210, y: G - 24, kind: 'poison' },
      { x: 1370, y: G - 150, kind: 'heal' },
    ],
    guards: [
      { x: 520, y: G - 48, minX: 340, maxX: 610, color: 'crimson' },
      { x: 1710, y: G - 48, minX: 1580, maxX: 1840, color: 'obsidian' },
    ],
    bats: [{ x: 1960, y: G - 190, color: 'obsidian' }],
    critters: [
      { kind: 'scorpion', x: 780, y: G - 21, minX: 730, maxX: 860 },
      { kind: 'snake', x: 1310, y: G - 21, minX: 1180, maxX: 1420 },
    ],
    dragons: [],
    gargoyles: [{ x: 1810, y: G - 43, color: 'sandstone' }],
    keys: [],
    chests: [{ x: 1620, y: G - 231, type: 'simple' }],
    coins: [
      [520, G - 165],
      [800, G - 255],
      [1370, G - 195],
      [1960, G - 65],
      [2380, G - 45],
    ],
    secretWalls: [{ x: 1125, y: G, h: 120, reward: 'crystal' }],
    secretArches: [
      {
        id: 'arch_8',
        x: 1125,
        y: G,
        coveredByWall: true,
        reward: 'maxhp',
        coins: 8,
        specialChest: { kind: 'armory', gearCategory: 'outfit', gearId: 'crimson' },
      },
    ],
    exitGate: { x: 2560, y: G },
  },

  // LEVEL 9: The Crumbling Bridge + Silver Key (fixed: chest is simple so Silver Key opens exit)
  {
    levelId: 9,
    chapterId: 1,
    ruTitle: 'Подземный Мост',
    enTitle: 'Bridge Over the Abyss',
    ruIntro: 'Древний мост рассыпается с каждым шагом! Схватите Серебряный Ключ и прорвитесь к Вратам.',
    enIntro: 'The ancient bridge crumbles behind your heels! Seize the Silver Key and cross the chasm!',
    ruOutro: 'Впереди остался последний рубеж темницы — Зал Стража Катакомб.',
    enOutro: 'Only one chamber remains before the palace surface — the Warden’s Gate.',
    worldWidth: 2800,
    startsArmed: true,
    startX: 90,
    startY: G - 70,
    groundSegments: [
      [0, G, 620],
      [1320, G, 520],
      [2160, G, 640],
    ],
    platforms: [
      [340, G - 115, 190],
      [880, G - 140, 170],
      [1520, G - 145, 220],
    ],
    plates: [],
    gates: [],
    crumbleTiles: [
      { x: 650, y: G, w: 98 },
      { x: 785, y: G, w: 98 },
      { x: 920, y: G, w: 98 },
      { x: 1055, y: G, w: 98 },
      { x: 1190, y: G, w: 98 },
      { x: 1880, y: G, w: 108 },
      { x: 2020, y: G, w: 108 },
    ],
    spikes: [
      { x: 1460, y: G, w: 72 },
      { x: 2300, y: G, w: 96, timed: true, periodMs: 1800 },
    ],
    potions: [
      { x: 1630, y: G - 165, kind: 'heal' },
    ],
    skeletons: [{ x: 500, y: G - 48, minX: 380, maxX: 590 }],
    guards: [
      { x: 1700, y: G - 48, minX: 1550, maxX: 1810, color: 'crimson' },
      { x: 2480, y: G - 48, minX: 2410, maxX: 2600, color: 'obsidian' },
    ],
    bats: [
      { x: 960, y: G - 220, color: 'amethyst' },
      { x: 1980, y: G - 190, color: 'obsidian' },
    ],
    critters: [{ kind: 'snake', x: 1600, y: G - 21, minX: 1550, maxX: 1790 }],
    dragons: [{ x: 1200, y: G - 200, dir: -1, breed: 'crimson' }],
    gargoyles: [],
    keys: [{ x: 965, y: G - 185, type: 'silver' }],
    chests: [{ x: 1570, y: G - 166, type: 'simple' }],
    coins: [
      [430, G - 165],
      [700, G - 60],
      [965, G - 220],
      [1940, G - 60],
      [2520, G - 45],
    ],
    exitGate: { x: 2680, y: G, requiresKey: 'silver' },
  },

  // LEVEL 10: Chapter 1 Finale — Dungeon Warden & Emerald Dragon Sentinel!
  {
    levelId: 10,
    chapterId: 1,
    ruTitle: 'Врата Стража Темницы',
    enTitle: 'Gate of the Dungeon Warden',
    ruIntro: 'Финал Главы 1! Одолейте караул темницы и Изумрудного Стража, чтобы открыть Великие Врата.',
    enIntro: 'Chapter 1 Finale! Defeat the Dungeon Warden’s guard and Emerald Sentinel to escape!',
    ruOutro: 'Темница Забвения пройдена! Впереди Затопленные Катакомбы Главы 2.',
    enOutro: 'You escaped the Dungeon of Oblivion! Onward to the Flooded Catacombs of Chapter 2.',
    worldWidth: 2950,
    startsArmed: true,
    startX: 90,
    startY: G - 70,
    groundSegments: [
      [0, G, 1080],
      [1240, G, 1710],
    ],
    platforms: [
      [420, G - 115, 200],
      [740, G - 175, 200],
      [1520, G - 125, 240],
      [2050, G - 140, 260],
      [2380, G - 210, 220],
    ],
    plates: [
      { id: 'p10_1', x: 840, y: G - 175, gateId: 'g10_mid', durationMs: 0 },
      { id: 'p10_2', x: 2490, y: G - 210, gateId: 'g10_exit', durationMs: 0 },
    ],
    gates: [
      { id: 'g10_mid', x: 1400, y: G, h: 150 },
      { id: 'g10_exit', x: 2680, y: G, h: 160 },
    ],
    crumbleTiles: [
      { x: 1105, y: G, w: 110 },
    ],
    spikes: [
      { x: 640, y: G, w: 72 },
      { x: 1850, y: G, w: 96, timed: true, periodMs: 1750 },
    ],
    potions: [
      { x: 520, y: G - 135, kind: 'heal' },
      { x: 1640, y: G - 145, kind: 'heal' },
      { x: 2180, y: G - 162, kind: 'maxhp' },
    ],
    guards: [
      { x: 760, y: G - 48, minX: 730, maxX: 1030, color: 'crimson' },
      { x: 1720, y: G - 48, minX: 1460, maxX: 1820, color: 'obsidian' },
      { x: 2260, y: G - 48, minX: 2020, maxX: 2580, color: 'obsidian' },
    ],
    bats: [
      { x: 1160, y: G - 200, color: 'obsidian' },
      { x: 2300, y: G - 255, color: 'amethyst' },
    ],
    critters: [
      { kind: 'scorpion', x: 520, y: G - 21, minX: 390, maxX: 610, origin: 'sacks', ambush: true },
      { kind: 'spider', x: 1990, y: G - 225, minX: 1920, maxX: 2090, dropY: G - 20 },
    ],
    dragons: [
      { x: 2360, y: G - 210, dir: -1, breed: 'emerald' },
    ],
    gargoyles: [{ x: 2560, y: G - 43, color: 'jade' }],
    keys: [],
    chests: [{ x: 2100, y: G - 161, type: 'simple' }],
    coins: [
      [520, G - 170],
      [840, G - 220],
      [1160, G - 75],
      [1640, G - 185],
      [2490, G - 255],
    ],
    exitGate: { x: 2820, y: G },
  },
];

export interface CampaignLevelSummary {
  levelId: number;
  chapterId: number;
  ruTitle: string;
  enTitle: string;
}

const PLANNED_RU_TITLES: Record<number, string[]> = {
  2: [
    'Спуск к Водам', 'Эхо в Трубах', 'Скрытый Водосток', 'Двойная Развилка', 'Искусство Переката',
    'Колодец Потерянных', 'Ловушка Алхимика', 'Крылатая Тень', 'Шлюз Катакомб', 'Хранитель Шлюза',
  ],
  3: [
    'Порог Костей', 'Первый Скелет', 'Пропасть Для Мертвеца', 'Шипы Искупления', 'Забытый Саркофаг',
    'Хоры Летучих Мышей', 'Катакомбный Лабиринт', 'Пылающие Урны', 'Мост Костяной Гвардии', 'Костяной Капитан',
  ],
  4: [
    'Лук Персидского Стрелка', 'Крыши Ночного Базара', 'Шёлковые Навесы', 'Кузница Визиря', 'Снайперская Дуэль',
    'Потайная Лавка', 'Караванный Склад', 'Колокольня Фонарщика', 'Монетный Двор', 'Кузнец-Великан',
  ],
  5: [
    'Волшебное Зеркало', 'Украденное Зелье', 'Отражённые Плиты', 'Стеклянный Коридор', 'Загадка Двух Отражений',
    'Тень в Темноте', 'Комната Без Выхода', 'Сапфировая Галерея', 'Зал Десяти Дверей', 'Призрак Зеркала',
  ],
  6: [
    'Застава Султана', 'Серебряный Щит', 'Отражённый Огонь', 'Тренировочный Двор', 'Оружейная Палата',
    'Коридор Лучников', 'Секрет Полководца', 'Караульная Башня', 'Смена Караула', 'Толстый Стражник-Мастер',
  ],
  7: [
    'Стальные Челюсти', 'Шестерни Времени', 'Сапфировый Канал', 'Мост Лезвий', 'Освящение Клинка',
    'Костяной Механизм', 'Тайник Инженера', 'Плотина Звёзд', 'Сердце Акведука', 'Механический Голем',
  ],
  8: [
    'Нефритовые Террасы', 'Каменные Плющи', 'Тропа Белой Мышки', 'Ядовитая Роса', 'Прыжок Над Бездной',
    'Изумрудное Гнездо', 'Тайный Источник', 'Оранжерея Лезвий', 'Лунный Павильон', 'Изумрудный Виверн',
  ],
  9: [
    'Преддверие Миража', 'Возвращение Тени', 'Зеркальный Лабиринт', 'Гонка Отражений', 'Пропасть Без Берега',
    'Испытание Спокойствием', 'Клятва Рыцаря', 'Воссоединение с Тенью', 'Шаг Веры', 'Страж Порога',
  ],
  10: [
    'Часовой Зал', 'Звёздная Карта', 'Осколок Времени', 'Срочный Рывок', 'Гравитация Луны',
    'Обсидиановый Дозор', 'Сокровищница Астронома', 'Разрушающийся Купол', 'Шестерня Судьбы', 'Хранитель Часов',
  ],
  11: [
    'Основание Башни', 'Лестница Скелетов', 'Покои Джаффара', 'Коридор Гильотин', 'Ложные Эликсиры',
    'Почётный Караул', 'Прощание с Мышкой', 'Ветра Высоты', 'Последний Ключ', 'Советник Тьмы',
  ],
  12: [
    'Золотой Мост', 'Клинок Рассвета', 'Преторианцы Дракона', 'Огненный Пролёт', 'Великий Визирь Джаффар',
    'Разрушение Иллюзий', 'Драконья Стража', 'Последнее Приготовление', 'Преддверие Клетки', 'Багровый Дракон и Принцесса',
  ],
};

const PLANNED_EN_TITLES: Record<number, string[]> = {
  2: [
    'Descent to Waters', 'Pipe Echoes', 'Hidden Drain', 'Twin Fork', 'Art of the Roll',
    'Well of the Lost', 'Alchemist’s Snare', 'Winged Shadow', 'Catacomb Sluice', 'Sluice Guardian',
  ],
  3: [
    'Threshold of Bones', 'The First Skeleton', 'Abyss for the Dead', 'Spikes of Atonement', 'Forgotten Sarcophagus',
    'Choir of Bats', 'Catacomb Maze', 'Blazing Urns', 'Bone Guard Bridge', 'Bone Captain',
  ],
  4: [
    'Persian Bow', 'Night Bazaar Roofs', 'Silk Awnings', 'Vizier’s Forge', 'Sniper’s Duel',
    'Hidden Stall', 'Caravan Depot', 'Lantern Belfry', 'Royal Mint', 'The Forge Giant',
  ],
  5: [
    'The Magic Mirror', 'Stolen Potion', 'Reflected Plates', 'Glass Corridor', 'Riddle of Reflections',
    'Shadow in the Dark', 'Room With No Exit', 'Sapphire Gallery', 'Hall of Ten Doors', 'Mirror Phantom',
  ],
  6: [
    'Sultan’s Outpost', 'Silver Shield', 'Reflected Fire', 'Training Courtyard', 'Royal Armory',
    'Archer Corridor', 'Commander’s Secret', 'Watchtower', 'Changing of the Guard', 'Fat Master Guard',
  ],
  7: [
    'Steel Jaws', 'Gears of Time', 'Sapphire Canal', 'Bridge of Blades', 'Consecrated Blade',
    'Bone Mechanism', 'Engineer’s Vault', 'Starlight Dam', 'Heart of the Aqueduct', 'Clockwork Golem',
  ],
  8: [
    'Jade Terraces', 'Stone Ivy', 'White Mouse Trail', 'Venom Dew', 'Leap Over Abyss',
    'Emerald Nest', 'Hidden Spring', 'Blade Conservatory', 'Moon Pavilion', 'Emerald Wyvern',
  ],
  9: [
    'Edge of Mirage', 'Return of the Shadow', 'Mirror Labyrinth', 'Reflection Race', 'Shoreless Chasm',
    'Trial of Calm', 'Knight’s Oath', 'Merge With Shadow', 'Leap of Faith', 'Citadel Gatekeeper',
  ],
  10: [
    'Clockwork Hall', 'Star Chart', 'Shard of Time', 'Hourglass Sprint', 'Moon Gravity',
    'Obsidian Watch', 'Astronomer’s Vault', 'Crumbling Dome', 'Gear of Fate', 'Time Titan',
  ],
  11: [
    'Tower Base', 'Skeleton Stair', 'Jaffar’s Chambers', 'Guillotine Hall', 'False Elixirs',
    'Honor Guard', 'Farewell Little Mouse', 'Highland Winds', 'The Final Key', 'Shadow Counselor',
  ],
  12: [
    'Golden Bridge', 'Blade of Dawn', 'Dragon Praetorians', 'Fire Gauntlet', 'Grand Vizier Jaffar',
    'Shattered Illusions', 'Dragon Guard', 'Final Vigil', 'Before the Cage', 'Sultan Dragon & Princess',
  ],
};

export const ALL_120_LEVEL_SUMMARIES: CampaignLevelSummary[] = Array.from({ length: 120 }, (_, idx) => {
  const levelId = idx + 1;
  const chapterId = Math.floor(idx / 10) + 1;
  const localIdx = idx % 10;
  if (chapterId === 1) {
    const bp = CHAPTER_1_LEVELS[localIdx];
    return {
      levelId,
      chapterId,
      ruTitle: bp.ruTitle,
      enTitle: bp.enTitle,
    };
  }
  return {
    levelId,
    chapterId,
    ruTitle: PLANNED_RU_TITLES[chapterId]?.[localIdx] ?? `Уровень ${levelId}`,
    enTitle: PLANNED_EN_TITLES[chapterId]?.[localIdx] ?? `Level ${levelId}`,
  };
});

// Deterministic PRNG helper for rich variation across all 120 chambers
function seededRand(seed: number): () => number {
  let s = (seed * 1103515245 + 12345) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const CHAPTER_BOSS_KINDS: Record<number, ChapterBossKind> = {
  2: 'guardian',
  3: 'bone_captain',
  4: 'forge_giant',
  5: 'mirror_phantom',
  6: 'fat_guard',
  7: 'golem',
  8: 'wyvern',
  9: 'gatekeeper',
  10: 'time_titan',
  11: 'counselor',
  12: 'sultan_dragon',
};

const CHAPTER_RU_FLAVOR: Record<number, string> = {
  2: 'Сырой свод Затопленных Катакомб',
  3: 'Каменный склеп восстающих скелетов',
  4: 'Огни ночного персидского базара',
  5: 'Хрустальные зеркала Зала Иллюзий',
  6: 'Караульные казармы гвардии Султана',
  7: 'Звенящие лезвия часового Акведука',
  8: 'Нефритовые террасы Висячих Садов',
  9: 'Эфирный Зеркальный Мост Судьбы',
  10: 'Золотые маятники Обсерватории Часов',
  11: 'Штурм шпиля Башни Великого Визиря',
  12: 'Багровая Небесная Цитадель Дракона',
};

const CHAPTER_EN_FLAVOR: Record<number, string> = {
  2: 'Flooded Catacomb vault',
  3: 'Crypt of endlessly rising skeletons',
  4: 'Lantern rooftops of the Night Bazaar',
  5: 'Mirrored corridor of the Hall of Illusions',
  6: 'Sultan Guard Barracks',
  7: 'Clanging steel blades of the Clockwork Aqueduct',
  8: 'Jade terraces of the Hanging Gardens',
  9: 'Ethereal Mirror Bridge of Fate',
  10: 'Golden pendulums of the Hourglass Observatory',
  11: 'High ascent up the Vizier’s Tower',
  12: 'Crimson Sky Citadel of the Sultan Dragon',
};

const MILESTONE_NOTES: Record<
  number,
  { ruIntro: string; enIntro: string; ruOutro: string; enOutro: string; relic?: RelicUnlockType }
> = {
  15: {
    ruIntro: 'Найдите Свиток Теневого Переката — перекат (Shift) позволит проскальзывать сквозь снаряды!',
    enIntro: 'Seek the Shadow Roll Scroll — dodging with Shift slips safely through fire and arrows!',
    ruOutro: 'Техника Теневого Переката освоена навсегда.',
    enOutro: 'Shadow Roll mastered for the rest of the campaign.',
    relic: 'shadow_roll',
  },
  22: {
    ruIntro: 'Первый Воскресающий Скелет! Меч лишь рассыпает его на 3 секунды — сбросьте кости в пропасть или на шипы!',
    enIntro: 'The Resurrecting Skeleton! Your sword only collapses it briefly — knock it into a pit or onto spikes!',
    ruOutro: 'Хитрый сброс в бездну победил нежить без огненного клинка.',
    enOutro: 'Outsmarting the undead without a consecrated blade!',
  },
  31: {
    ruIntro: 'На алтаре лежит Боевой Лук! Переключайтесь (Q) и сбивайте настенные мишени издалека.',
    enIntro: 'The Persian Bow awaits! Press Q to switch and shoot distant wall targets to unlock gates.',
    ruOutro: 'Отныне Лук всегда с вами — на стенах дворца ещё много тайных мишеней.',
    enOutro: 'The Persian Bow is permanently yours for distant switches and aerial foes.',
    relic: 'bow',
  },
  41: {
    ruIntro: 'Волшебное Зеркало раскалывается при приближении — ваш Тёмный Двойник ожил и крадёт зелья!',
    enIntro: 'The Magic Mirror shatters as you draw near — your Dark Shadow Twin leaps free!',
    ruOutro: 'Двойник скрылся в глубь дворца. Судьба ещё сведёт вас вместе.',
    enOutro: 'Your Shadow Twin fled deeper into the palace.',
  },
  46: {
    ruIntro: 'Предостережение: здесь удар по Тёмному Двойнику ранит вас самих! Проскочите по верхнему ярусу.',
    enIntro: 'Warning: striking your Shadow Twin here reflects damage back! Slip past via the high ledge.',
    ruOutro: 'Терпение победило отражённую боль.',
    enOutro: 'Restraint overcame reflected pain.',
  },
  52: {
    ruIntro: 'Возьмите Серебряный Щит! Блок (K / ПКМ) лицом к огню отразит снаряд обратно во врага!',
    enIntro: 'Claim the Silver Shield! Blocking (K / RMB) reflects enemy fireballs straight back!',
    ruOutro: 'Серебряный Щит отныне обращает огонь горгулий против них самих.',
    enOutro: 'Enemy fire now bows to your Silver Shield.',
    relic: 'silver_shield',
  },
  60: {
    ruIntro: 'Босс Главы 6: Толстый Стражник-Мастер! Он отбивает лобовые удары — перекатитесь за спину (Shift)!',
    enIntro: 'Chapter 6 Boss: Fat Master Guard! He blocks frontal strikes — roll behind him (Shift) to strike!',
    ruOutro: 'Несокрушимый стражник пал перед ловкостью рыцаря!',
    enOutro: 'Even the Master Guard could not watch his own back!',
  },
  65: {
    ruIntro: 'Найдите Освящённый Огненный Клинок — его удар обращает Скелетов в пепел навсегда!',
    enIntro: 'Claim the Consecrated Fire Blade — its strikes shatter Skeletons permanently!',
    ruOutro: 'Восставшие мертвецы больше не поднимутся под вашим клинком.',
    enOutro: 'Skeletons crumble into permanent dust before your Fire Blade.',
    relic: 'fire_blade',
  },
  88: {
    ruIntro: 'Секрет 9-й главы: не бейте Тень! Подойдите к Двойнику с миром, чтобы слиться и пробудить Мост Веры.',
    enIntro: 'Chapter 9 Secret: do not strike your Twin! Walk up peacefully to merge and awaken the Bridge of Faith.',
    ruOutro: 'Тьма и Свет стали едины — максимальное здоровье выросло!',
    enOutro: 'Shadow and Knight merged as one — your resilience grew!',
  },
  89: {
    ruIntro: 'Шаг Веры над бездонной пропастью! Невидимые плиты вспыхнут сиянием под вашими сапогами.',
    enIntro: 'A Leap of Faith over the chasm! Invisible starlight slabs shimmer as you step forward.',
    ruOutro: 'Вера перенесла вас на противоположный уступ Цитадели.',
    enOutro: 'Faith carried you safely to the Citadel ledge.',
  },
  93: {
    ruIntro: 'Осколок Времени дарит Песочный Фокус — перекат на мгновение замедляет время вокруг!',
    enIntro: 'The Shard of Time grants Sand Focus — dodge rolling briefly slows time around you!',
    ruOutro: 'Сам ход часов подчинился вашему ритму.',
    enOutro: 'Even the hourglass sands bend to your stride.',
    relic: 'sand_focus',
  },
  112: {
    ruIntro: 'Легендарный Клинок Рассвета! Его удар вдвое сокрушительнее против гвардии и драконов.',
    enIntro: 'The legendary Blade of Dawn! Its swings deal bonus power against guards and dragons.',
    ruOutro: 'Светоносный клинок готов к встрече с Джаффаром и Багровым Драконом.',
    enOutro: 'The Blade of Dawn shines ready for Jaffar and the Sultan Dragon.',
    relic: 'dawn_blade',
  },
  115: {
    ruIntro: 'Великий Визирь Джаффар преградил путь на вершину башни! Уклоняйтесь от магии и атакуйте между телепортами!',
    enIntro: 'Grand Vizier Jaffar blocks the spire! Evade his dark bolts and strike between teleports!',
    ruOutro: 'Джаффар побеждён! Остались последние пять чертогов до Принцессы.',
    enOutro: 'Jaffar has fallen! Five final chambers stand between you and the Princess.',
  },
  120: {
    ruIntro: 'ФИНАЛ 120-ГО УРОВНЯ! Одолейте Багрового Дракона Султана и освободите Принцессу из золотой клетки!',
    enIntro: 'LEVEL 120 FINALE! Vanquish the Crimson Sultan Dragon and free the Princess from the golden cage!',
    ruOutro: 'Песочные часы разбиты, Принцесса спасена, а Персия прославляет своего героя!',
    enOutro: 'The Hourglass shatters, the Princess is free, and Persia rejoices!',
  },
};

function buildBossLevel(levelId: number, chapterId: number): CampaignLevelBlueprint {
  const localIdx = (levelId - 1) % 10;
  const ruTitle = PLANNED_RU_TITLES[chapterId]?.[localIdx] ?? `Страж Главы ${chapterId}`;
  const enTitle = PLANNED_EN_TITLES[chapterId]?.[localIdx] ?? `Chapter ${chapterId} Guardian`;
  const kind: ChapterBossKind = levelId === 115 ? 'jaffar' : CHAPTER_BOSS_KINDS[chapterId] ?? 'guardian';
  const isFinal = levelId === 120;
  const isJaffar = levelId === 115;
  const worldWidth = isFinal ? 2550 : 2350;
  const bossHp = isFinal ? 22 : isJaffar ? 18 : 7 + chapterId;
  const milestone = MILESTONE_NOTES[levelId];

  const guardColors: GuardColor[] = ['turquoise', 'crimson', 'obsidian'];
  const guardCol = guardColors[(chapterId + 1) % 3];
  const dragonBreeds: DragonBreed[] = ['crimson', 'emerald', 'sapphire', 'gold'];

  const bp: CampaignLevelBlueprint = {
    levelId,
    chapterId,
    ruTitle,
    enTitle,
    ruIntro:
      milestone?.ruIntro ??
      `Финал Главы ${chapterId}! Победите Хранителя в арене и откройте Великие Врата в следующую главу.`,
    enIntro:
      milestone?.enIntro ??
      `Chapter ${chapterId} Finale! Defeat the Chapter Guardian in the arena to unlock the exit gate.`,
    ruOutro:
      milestone?.ruOutro ??
      `Хранитель Главы ${chapterId} повержен! Впереди открывается новая глава путешествия.`,
    enOutro:
      milestone?.enOutro ??
      `Chapter ${chapterId} Guardian vanquished! A new chapter of the palace awaits.`,
    worldWidth,
    startsArmed: true,
    startX: 90,
    startY: G - 70,
    groundSegments: [
      [0, G, 760],
      [900, G, worldWidth - 900],
    ],
    platforms: [
      [340, G - 115, 190],
      [680, G - 150, 170],
      [1220, G - 135, 220],
      [1580, G - 190, 220],
      [1860, G - 125, 200],
    ],
    plates: [],
    gates: [],
    crumbleTiles: [{ x: 785, y: G, w: 95 }],
    spikes: [
      { x: 520, y: G, w: 72 },
      { x: 1120, y: G, w: 76, timed: true, periodMs: 2100 },
    ],
    potions: [
      { x: 430, y: G - 136, kind: 'heal' },
      { x: 1330, y: G - 156, kind: 'heal' },
      ...(chapterId % 2 === 0 ? [{ x: 1690, y: G - 212, kind: 'maxhp' as PotionKind }] : []),
    ],
    skeletons:
      chapterId === 3
        ? [
            { x: 1260, y: G - 48, minX: 1160, maxX: 1450 },
            { x: 1620, y: G - 48, minX: 1460, maxX: 1840 },
          ]
        : undefined,
    guillotines:
      chapterId >= 7 && !isFinal
        ? [{ x: 1020, y: G - 65, periodMs: 1700 }]
        : undefined,
    chapterBoss: {
      kind,
      x: isFinal ? 1920 : 1760,
      y: isFinal || kind === 'wyvern' ? G - 210 : G - 56,
      hp: bossHp,
      arenaMinX: 1040,
      princessX: isFinal ? 2360 : undefined,
    },
    guards: isFinal
      ? [{ x: 580, y: G - 48, minX: 380, maxX: 720, color: 'obsidian' }]
      : [{ x: 580, y: G - 48, minX: 380, maxX: 720, color: guardCol }],
    bats: [{ x: 830, y: G - 210, color: chapterId % 2 === 0 ? 'obsidian' : 'amethyst' }],
    critters: [
      {
        kind: chapterId % 2 === 0 ? 'scorpion' : 'snake',
        x: 410,
        y: G - 21,
        minX: 280,
        maxX: 500,
      },
      {
        kind: 'spider',
        x: 1020,
        y: G - 225,
        minX: 930,
        maxX: 1100,
        dropY: G - 20,
      },
    ],
    dragons:
      chapterId >= 8 && !isFinal
        ? [{ x: 1450, y: G - 215, dir: -1, breed: dragonBreeds[chapterId % 4] }]
        : [],
    gargoyles: chapterId >= 4 ? [{ x: 1990, y: G - 43, color: chapterId >= 8 ? 'obsidian' : 'jade' }] : [],
    keys: [],
    chests: [{ x: 1640, y: G - 211, type: 'simple' }],
    coins: [
      [430, G - 165],
      [760, G - 195],
      [1330, G - 180],
      [1690, G - 245],
      [1960, G - 170],
    ],
    exitGate: { x: worldWidth - 150, y: G },
  };

  return bp;
}

export function getCampaignLevel(levelId: number): CampaignLevelBlueprint {
  const safeId = Math.max(1, Math.min(120, Math.floor(levelId)));
  if (safeId <= 10) {
    return CHAPTER_1_LEVELS[safeId - 1];
  }

  const chapterId = Math.floor((safeId - 1) / 10) + 1;
  const localIdx = (safeId - 1) % 10;

  // Chapter Bosses (every 10th level) + Level 115 Jaffar
  if (localIdx === 9 || safeId === 115) {
    return buildBossLevel(safeId, chapterId);
  }

  const rng = seededRand(safeId * 7919);
  const ruTitle = PLANNED_RU_TITLES[chapterId]?.[localIdx] ?? `Уровень ${safeId}`;
  const enTitle = PLANNED_EN_TITLES[chapterId]?.[localIdx] ?? `Level ${safeId}`;
  const milestone = MILESTONE_NOTES[safeId];

  const guardColors: GuardColor[] = ['turquoise', 'crimson', 'obsidian'];
  const batColors: BatColor[] = ['amethyst', 'violet', 'obsidian'];
  const gargoyleColors: GargoyleColor[] = ['sandstone', 'jade', 'obsidian'];
  const dragonBreeds: DragonBreed[] = ['crimson', 'emerald', 'sapphire', 'gold'];

  const gColA = guardColors[(safeId + chapterId) % 3];
  const gColB = guardColors[(safeId + 1) % 3];
  const bCol = batColors[safeId % 3];
  const ggCol = gargoyleColors[chapterId % 3];
  const dBreed = dragonBreeds[(chapterId + safeId) % 4];

  // Rotate across 7 distinct architectural room layouts, plus special milestones
  const archetype = safeId % 7;

  let worldWidth = 2550 + (safeId % 3) * 150;
  let groundSegments: [number, number, number][] = [];
  let platforms: [number, number, number][] = [];
  let plates: PlateSpec[] = [];
  let gates: GateSpec[] = [];
  let crumbleTiles: CrumbleTileSpec[] = [];
  let spikes: SpikeSpec[] = [];
  let potions: PotionSpec[] = [];
  let guards: CampaignLevelBlueprint['guards'] = [];
  let bats: CampaignLevelBlueprint['bats'] = [];
  let dragons: CampaignLevelBlueprint['dragons'] = [];
  let gargoyles: CampaignLevelBlueprint['gargoyles'] = [];
  let keys: CampaignLevelBlueprint['keys'] = [];
  let chests: CampaignLevelBlueprint['chests'] = [];
  let coins: [number, number][] = [];
  let exitGate: CampaignLevelBlueprint['exitGate'] = { x: worldWidth - 140, y: G };

  let skeletons: CampaignLevelBlueprint['skeletons'];
  let critters: CritterSpec[] = [];
  let guillotines: CampaignLevelBlueprint['guillotines'];
  let arrowTargets: CampaignLevelBlueprint['arrowTargets'];
  let magicMirror: CampaignLevelBlueprint['magicMirror'];
  let shadowTwin: CampaignLevelBlueprint['shadowTwin'];
  let invisibleBridge: CampaignLevelBlueprint['invisibleBridge'];
  let torchHints: CampaignLevelBlueprint['torchHints'];
  let secretWalls: CampaignLevelBlueprint['secretWalls'];
  let secretArches: CampaignLevelBlueprint['secretArches'];
  let dartTraps: CampaignLevelBlueprint['dartTraps'];
  let stonePresses: CampaignLevelBlueprint['stonePresses'];
  let mouseEvent: CampaignLevelBlueprint['mouseEvent'];
  let relicPickup: CampaignLevelBlueprint['relicPickup'];

  const timedPeriod = Math.max(1450, 2250 - chapterId * 60);
  const gateTimerMs = Math.max(5800, 8600 - chapterId * 180);

  // Key levels (never share key type with chest so exit key is guaranteed!)
  const hasExitKey = safeId % 5 === 4 && !milestone;
  const exitKeyType: KeyType = chapterId <= 4 ? 'bronze' : chapterId <= 8 ? 'silver' : 'gold';

  if (safeId === 89) {
    // Leap of Faith Invisible Bridge showcase
    worldWidth = 2600;
    groundSegments = [
      [0, G, 640],
      [1920, G, 680],
    ];
    platforms = [
      [340, G - 110, 190],
      [2080, G - 125, 200],
    ];
    invisibleBridge = [
      { x: 670, y: G, w: 110 },
      { x: 840, y: G - 24, w: 110 },
      { x: 1010, y: G - 48, w: 110 },
      { x: 1180, y: G - 24, w: 110 },
      { x: 1350, y: G, w: 110 },
      { x: 1520, y: G - 36, w: 110 },
      { x: 1710, y: G - 18, w: 110 },
    ];
    potions = [{ x: 435, y: G - 130, kind: 'heal' }, { x: 2180, y: G - 146, kind: 'maxhp' }];
    bats = [{ x: 1120, y: G - 190, color: bCol }, { x: 1560, y: G - 200, color: 'obsidian' }];
    guards = [{ x: 2140, y: G - 48, minX: 1960, maxX: 2340, color: 'obsidian' }];
    coins = [[725, G - 45], [895, G - 70], [1065, G - 95], [1405, G - 45], [1575, G - 85]];
    exitGate = { x: 2460, y: G };
  } else if (safeId === 47 || safeId === 73 || safeId === 107) {
    // Iconic White Mouse Secret Chambers
    worldWidth = 2650;
    groundSegments = [
      [0, G, 960],
      [1110, G, 1540],
    ];
    platforms = [
      [360, G - 115, 200],
      [1460, G - 135, 260],
      [1800, G - 200, 240],
    ];
    plates = [{ id: `pm_${safeId}`, x: 1720, y: G, gateId: `gm_${safeId}`, durationMs: 0, hidden: true }];
    gates = [
      { id: `gm_${safeId}`, x: 1575, y: G, h: 150 },
      { id: `gms_${safeId}`, x: 1755, y: G - 135, h: 120 },
    ];
    mouseEvent = {
      triggerX: 1460,
      startX: 1310,
      targetPlateX: 1720,
      y: G - 10,
      gateId: `gm_${safeId}`,
      secretGateId: `gms_${safeId}`,
    };
    crumbleTiles = [{ x: 980, y: G, w: 105 }];
    spikes = [{ x: 580, y: G, w: 72 }, { x: 2020, y: G, w: 96, timed: true, periodMs: timedPeriod }];
    potions = [{ x: 460, y: G - 136, kind: 'heal' }, { x: 1920, y: G - 222, kind: 'maxhp' }];
    guards = [
      { x: 760, y: G - 48, minX: 660, maxX: 920, color: gColA },
      { x: 2220, y: G - 48, minX: 2130, maxX: 2400, color: gColB },
    ];
    bats = [{ x: 1040, y: G - 195, color: bCol }];
    chests = [{ x: 1855, y: G - 221, type: 'simple' }];
    coins = [[460, G - 170], [1030, G - 65], [1600, G - 180], [1920, G - 255], [2340, G - 45]];
    exitGate = { x: 2510, y: G };
  } else if (archetype === 0) {
    // Archetype 0: Multi-Island Water / Chasm Vault with Key Climb
    worldWidth = 2650;
    groundSegments = [
      [0, G, 660],
      [1040, G, 580],
      [1940, G, 710],
    ];
    platforms = [
      [360, G - 115, 190],
      [750, G - 140, 190],
      [1210, G - 135, 220],
      [1520, G - 220, 190],
      [1720, G - 145, 180],
    ];
    crumbleTiles = [
      { x: 685, y: G, w: 96 },
      { x: 910, y: G, w: 96 },
      { x: 1650, y: G, w: 105 },
      { x: 1795, y: G, w: 105 },
    ];
    spikes = [
      { x: 510, y: G, w: 72 },
      { x: 1380, y: G, w: 88, timed: true, periodMs: timedPeriod },
    ];
    potions = [{ x: 1320, y: G - 156, kind: 'heal' }];
    guards = [
      { x: 1250, y: G - 48, minX: 1080, maxX: 1360, color: gColA },
      { x: 2220, y: G - 48, minX: 2040, maxX: 2380, color: gColB },
    ];
    bats = [{ x: 860, y: G - 210, color: bCol }, { x: 1760, y: G - 220, color: 'obsidian' }];
    chests = [{ x: 450, y: G - 136, type: 'simple' }];
    coins = [[450, G - 170], [845, G - 185], [1615, G - 265], [1810, G - 190], [2340, G - 45]];
    if (hasExitKey) {
      keys = [{ x: 1615, y: G - 265, type: exitKeyType }];
      exitGate = { x: worldWidth - 140, y: G, requiresKey: exitKeyType };
    } else {
      exitGate = { x: worldWidth - 140, y: G };
    }
  } else if (archetype === 1) {
    // Archetype 1: Twin Timed Portcullis Sprint
    worldWidth = 2650;
    groundSegments = [
      [0, G, 1040],
      [1180, G, 1470],
    ];
    platforms = [
      [340, G - 120, 200],
      [640, G - 195, 220],
      [1380, G - 125, 220],
      [1760, G - 195, 220],
    ];
    plates = [
      { id: `p${safeId}_a`, x: 750, y: G - 195, gateId: `g${safeId}_a`, durationMs: gateTimerMs },
      { id: `p${safeId}_b`, x: 1870, y: G - 195, gateId: `g${safeId}_b`, durationMs: 0 },
    ];
    gates = [
      { id: `g${safeId}_a`, x: 1280, y: G, h: 150 },
      { id: `g${safeId}_b`, x: 2240, y: G, h: 150 },
    ];
    crumbleTiles = [{ x: 1060, y: G, w: 98 }];
    spikes = [
      { x: 540, y: G, w: 72 },
      { x: 1620, y: G, w: 96, timed: true, periodMs: timedPeriod },
    ];
    potions = [{ x: 1490, y: G - 146, kind: 'heal' }];
    guards = [
      { x: 840, y: G - 48, minX: 660, maxX: 1000, color: gColA },
      { x: 2040, y: G - 48, minX: 1840, maxX: 2200, color: gColB },
    ];
    bats = [{ x: 1110, y: G - 205, color: bCol }];
    chests = [{ x: 440, y: G - 141, type: 'simple' }];
    coins = [[440, G - 175], [750, G - 245], [1110, G - 75], [1490, G - 190], [2380, G - 45]];
    exitGate = { x: worldWidth - 140, y: G };
  } else if (archetype === 2) {
    // Archetype 2: Vertical Zigzag Shaft + High Relic/Key Alcove
    worldWidth = 2500;
    groundSegments = [
      [0, G, 760],
      [1260, G, 1240],
    ];
    platforms = [
      [280, G - 110, 175],
      [540, G - 200, 190],
      [840, G - 255, 200],
      [1130, G - 190, 190],
      [1640, G - 135, 220],
    ];
    crumbleTiles = [
      { x: 785, y: G, w: 96 },
      { x: 920, y: G, w: 96 },
      { x: 1055, y: G, w: 96 },
      { x: 1460, y: G - 110, w: 100 },
    ];
    spikes = [
      { x: 450, y: G, w: 72 },
      { x: 1580, y: G, w: 96, timed: true, periodMs: timedPeriod },
    ];
    potions = [{ x: 1225, y: G - 210, kind: 'heal' }];
    guards = [
      { x: 1380, y: G - 48, minX: 1280, maxX: 1540, color: gColA },
      { x: 1960, y: G - 48, minX: 1780, maxX: 2180, color: gColB },
    ];
    bats = [{ x: 940, y: G - 150, color: bCol }, { x: 1850, y: G - 220, color: 'violet' }];
    chests = [{ x: 1750, y: G - 156, type: 'simple' }];
    coins = [[365, G - 155], [635, G - 245], [940, G - 300], [1750, G - 200], [2160, G - 45]];
    if (hasExitKey) {
      keys = [{ x: 940, y: G - 300, type: exitKeyType }];
      exitGate = { x: worldWidth - 140, y: G, requiresKey: exitKeyType };
    } else {
      exitGate = { x: worldWidth - 140, y: G };
    }
  } else if (archetype === 3) {
    // Archetype 3: Alchemist Dual Path (Torch Hint marks Safe Heal vs Poison Trap)
    worldWidth = 2650;
    groundSegments = [
      [0, G, 900],
      [1080, G, 760],
      [1980, G, 670],
    ];
    platforms = [
      [400, G - 120, 200],
      [680, G - 205, 220],
      [1260, G - 135, 240],
      [1580, G - 205, 220],
    ];
    plates = [{ id: `p${safeId}_alch`, x: 1690, y: G - 205, gateId: `g${safeId}_alch`, durationMs: 0 }];
    gates = [{ id: `g${safeId}_alch`, x: 2220, y: G, h: 150 }];
    crumbleTiles = [
      { x: 925, y: G, w: 120 },
      { x: 1860, y: G, w: 100 },
    ];
    spikes = [
      { x: 630, y: G, w: 72 },
      { x: 1450, y: G, w: 96, timed: true, periodMs: timedPeriod },
    ];
    potions = [
      { x: 790, y: G - 226, kind: safeId % 2 === 0 ? 'maxhp' : 'heal' },
      { x: 1210, y: G - 24, kind: 'poison' },
      { x: 1380, y: G - 156, kind: 'heal' },
    ];
    torchHints = [{ x: 790, y: G - 235 }, { x: 1380, y: G - 165 }];
    guards = [
      { x: 520, y: G - 48, minX: 330, maxX: 600, color: gColA },
      { x: 1680, y: G - 48, minX: 1560, maxX: 1810, color: gColB },
    ];
    bats = [{ x: 1910, y: G - 200, color: bCol }];
    gargoyles = [{ x: 1790, y: G - 43, color: ggCol }];
    chests = [{ x: 1620, y: G - 226, type: 'simple' }];
    coins = [[500, G - 170], [790, G - 265], [1380, G - 200], [1910, G - 65], [2340, G - 45]];
    exitGate = { x: worldWidth - 140, y: G };
  } else if (archetype === 4) {
    // Archetype 4: Bow Balcony & Wall Arrow Target Hall (from Ch 4 onward, or timed plate before Ch 4)
    worldWidth = 2650;
    groundSegments = [
      [0, G, 1180],
      [1340, G, 1310],
    ];
    platforms = [
      [320, G - 115, 200],
      [620, G - 185, 210],
      [1520, G - 130, 220],
      [1900, G - 195, 220],
    ];
    crumbleTiles = [{ x: 1200, y: G, w: 110 }];
    spikes = [
      { x: 540, y: G, w: 72 },
      { x: 1720, y: G, w: 96, timed: true, periodMs: timedPeriod },
    ];
    potions = [{ x: 420, y: G - 136, kind: 'heal' }];
    if (chapterId >= 4 || safeId === 31) {
      plates = [];
      gates = [{ id: `gt_${safeId}`, x: 2220, y: G, h: 155 }];
      arrowTargets = [{ id: `at_${safeId}`, x: 2170, y: G - 210, gateId: `gt_${safeId}` }];
    } else {
      plates = [{ id: `pt_${safeId}`, x: 2010, y: G - 195, gateId: `gt_${safeId}`, durationMs: 0 }];
      gates = [{ id: `gt_${safeId}`, x: 2220, y: G, h: 155 }];
    }
    guards = [
      { x: 840, y: G - 48, minX: 660, maxX: 1120, color: gColA },
      { x: 2020, y: G - 48, minX: 1840, maxX: 2160, color: gColB },
    ];
    bats = [{ x: 1255, y: G - 195, color: bCol }, { x: 1780, y: G - 235, color: 'obsidian' }];
    gargoyles = chapterId >= 3 ? [{ x: 1130, y: G - 43, color: ggCol }] : [];
    chests = [{ x: 1620, y: G - 151, type: 'simple' }];
    coins = [[420, G - 170], [725, G - 230], [1255, G - 75], [2010, G - 240], [2360, G - 45]];
    exitGate = { x: worldWidth - 140, y: G };
  } else if (archetype === 5) {
    // Archetype 5: Collapsing Bridge Gauntlet
    worldWidth = 2750;
    groundSegments = [
      [0, G, 620],
      [1300, G, 540],
      [2140, G, 610],
    ];
    platforms = [
      [340, G - 115, 190],
      [880, G - 145, 175],
      [1500, G - 145, 220],
    ];
    crumbleTiles = [
      { x: 650, y: G, w: 98 },
      { x: 785, y: G, w: 98 },
      { x: 920, y: G, w: 98 },
      { x: 1055, y: G, w: 98 },
      { x: 1185, y: G, w: 98 },
      { x: 1865, y: G, w: 108 },
      { x: 2005, y: G, w: 108 },
    ];
    spikes = [
      { x: 1440, y: G, w: 72 },
      { x: 2290, y: G, w: 96, timed: true, periodMs: timedPeriod },
    ];
    potions = [{ x: 1610, y: G - 166, kind: 'heal' }];
    guards = [
      { x: 1660, y: G - 48, minX: 1540, maxX: 1800, color: gColA },
      { x: 2420, y: G - 48, minX: 2350, maxX: 2540, color: gColB },
    ];
    bats = [{ x: 960, y: G - 220, color: bCol }, { x: 1960, y: G - 195, color: 'obsidian' }];
    dragons = chapterId >= 4 ? [{ x: 1200, y: G - 205, dir: -1, breed: dBreed }] : [];
    chests = [{ x: 1550, y: G - 166, type: 'simple' }];
    coins = [[435, G - 165], [700, G - 60], [965, G - 220], [1920, G - 60], [2460, G - 45]];
    if (hasExitKey) {
      keys = [{ x: 965, y: G - 190, type: exitKeyType }];
      exitGate = { x: worldWidth - 140, y: G, requiresKey: exitKeyType };
    } else {
      exitGate = { x: worldWidth - 140, y: G };
    }
  } else {
    // Archetype 6: Guillotine & Dragon Corridor
    worldWidth = 2700;
    groundSegments = [
      [0, G, 1080],
      [1230, G, 1470],
    ];
    platforms = [
      [380, G - 120, 200],
      [740, G - 185, 220],
      [1480, G - 135, 230],
      [1960, G - 190, 220],
    ];
    plates = [{ id: `pg_${safeId}`, x: 2070, y: G - 190, gateId: `gg_${safeId}`, durationMs: 0 }];
    gates = [{ id: `gg_${safeId}`, x: 2350, y: G, h: 155 }];
    crumbleTiles = [{ x: 1095, y: G, w: 110 }];
    spikes = [
      { x: 590, y: G, w: 72 },
      { x: 1800, y: G, w: 96, timed: true, periodMs: timedPeriod },
    ];
    potions = [{ x: 480, y: G - 140, kind: 'heal' }, { x: 1595, y: G - 156, kind: 'heal' }];
    guards = [
      { x: 840, y: G - 48, minX: 680, maxX: 1030, color: gColA },
      { x: 2140, y: G - 48, minX: 1940, maxX: 2300, color: gColB },
    ];
    bats = [{ x: 1150, y: G - 205, color: bCol }];
    dragons = chapterId >= 3 ? [{ x: 1880, y: G - 210, dir: -1, breed: dBreed }] : [];
    chests = [{ x: 850, y: G - 206, type: 'simple' }];
    coins = [[480, G - 170], [850, G - 235], [1150, G - 75], [1595, G - 195], [2440, G - 45]];
    exitGate = { x: worldWidth - 140, y: G };
  }

  // Chapter-specific mechanics injection + early skeletons from Ch 2 onward!
  if (safeId === 13 || safeId === 18 || (chapterId >= 3 && (safeId === 22 || safeId % 3 === 1))) {
    // Resurrecting Skeleton patrolling near a ledge/pit or spike!
    const skelSeg = groundSegments[1] ?? groundSegments[0];
    const minX = skelSeg[0] + 40;
    const maxX = Math.min(skelSeg[0] + skelSeg[2] - 40, minX + 320);
    skeletons = [{ x: Math.round((minX + maxX) / 2), y: G - 48, minX, maxX }];
  }

  // Diverse main-hall critters crawling out of dusty sacks or crumbled wall brick holes
  if (safeId !== 89) {
    const seg0 = groundSegments[0];
    const critterPool: CritterKind[] = ['scorpion', 'snake', 'rat', 'scorpion', 'snake'];
    if (seg0 && seg0[2] >= 560) {
      const cKind = critterPool[(safeId + chapterId) % critterPool.length];
      const cx = seg0[0] + Math.min(460, Math.max(300, Math.round(seg0[2] * 0.56)));
      const origin: CritterOrigin =
        cKind === 'rat' ? 'sacks' : cKind === 'snake' ? 'wall_hole' : safeId % 2 === 0 ? 'sacks' : 'wall_hole';
      critters.push({
        kind: cKind,
        x: cx,
        y: G - 21,
        minX: Math.max(seg0[0] + 250, cx - 110),
        maxX: Math.min(seg0[0] + seg0[2] - 45, cx + 110),
        origin,
        ambush: true,
      });
    }
    const seg1 = groundSegments[1];
    if (seg1 && seg1[2] >= 460 && safeId % 2 === 0) {
      const spX = seg1[0] + Math.round(seg1[2] * 0.45);
      critters.push({
        kind: 'spider',
        x: spX,
        y: G - 225,
        minX: Math.max(seg1[0] + 40, spX - 95),
        maxX: Math.min(seg1[0] + seg1[2] - 40, spX + 95),
        dropY: G - 20,
      });
    } else if (seg1 && seg1[2] >= 500 && safeId % 3 === 2) {
      const cx2 = seg1[0] + Math.round(seg1[2] * 0.62);
      const cKind2: CritterKind = safeId % 2 === 1 ? 'scorpion' : 'snake';
      critters.push({
        kind: cKind2,
        x: cx2,
        y: G - 21,
        minX: Math.max(seg1[0] + 45, cx2 - 100),
        maxX: Math.min(seg1[0] + seg1[2] - 45, cx2 + 100),
        origin: cKind2 === 'snake' ? 'wall_hole' : 'sacks',
        ambush: true,
      });
    }
  }

  if (chapterId >= 7 || safeId === 61) {
    // Guillotine steel blades
    guillotines = [
      { x: 1410, y: G - 65, periodMs: Math.max(1350, 2100 - chapterId * 55), offsetMs: 0 },
      ...(safeId % 2 === 0
        ? [{ x: 2040, y: G - 65, periodMs: Math.max(1350, 2000 - chapterId * 50), offsetMs: 700 }]
        : []),
    ];
  }

  if (safeId === 41) {
    magicMirror = { x: 640, y: G - 58 };
    shadowTwin = { x: 760, y: G - 52, minX: 620, maxX: 960, mode: 'steal' };
  } else if (safeId === 46 || (chapterId === 5 && safeId % 3 === 0)) {
    shadowTwin = { x: 1520, y: G - 52, minX: 1360, maxX: 1740, mode: 'reflect' };
  } else if (safeId === 88) {
    shadowTwin = { x: 1460, y: G - 52, minX: 1360, maxX: 1680, mode: 'merge' };
    gates = [{ id: 'g88_merge', x: 1860, y: G, h: 155 }];
    plates = [];
  }

  // Story Relic Pickups (unlock permanent abilities)
  if (milestone?.relic) {
    const plat = platforms[1] ?? platforms[0];
    relicPickup = { x: plat[0] + Math.round(plat[2] / 2), y: plat[1] - 28, relic: milestone.relic };
    // Make Lv 31 immediately showcase the Bow target!
    if (safeId === 31) {
      plates = [];
      gates = [{ id: 'g31_bow', x: 2200, y: G, h: 155 }];
      arrowTargets = [{ id: 'at_31', x: 2140, y: G - 205, gateId: 'g31_bow' }];
    }
  }

  // Progressive Magic Cards & Knight Gear Chests (Outfits, Swords, Shields) across Chapters 2-12
  const availableMagicCards: MagicCardKind[] =
    chapterId >= 9
      ? ['fire_wave', 'frost_nova', 'sand_slow', 'lightning']
      : chapterId >= 6
        ? ['fire_wave', 'frost_nova', 'sand_slow']
        : chapterId >= 3
          ? ['fire_wave', 'frost_nova']
          : ['fire_wave'];
  const levelMagicCard = availableMagicCards[(safeId + chapterId) % availableMagicCards.length];

  const armorySchedule: Array<{ gearCategory: 'outfit' | 'sword' | 'shield'; gearId: KnightOutfit | SwordStyle | ShieldStyle }> = [
    { gearCategory: 'sword', gearId: 'scimitar' },
    { gearCategory: 'outfit', gearId: 'crimson' },
    { gearCategory: 'shield', gearId: 'sapphire' },
    { gearCategory: 'sword', gearId: 'flame' },
    { gearCategory: 'outfit', gearId: 'emerald' },
    { gearCategory: 'shield', gearId: 'silver' },
    { gearCategory: 'sword', gearId: 'dawn' },
    { gearCategory: 'shield', gearId: 'aegis' },
    { gearCategory: 'outfit', gearId: 'sultan' },
  ];
  const armoryIdx = Math.min(armorySchedule.length - 1, Math.floor((safeId - 11) / 10));
  const armoryPick = armorySchedule[(armoryIdx + (safeId % 3 === 0 ? 1 : 0)) % armorySchedule.length];

  const specialChests: SpecialChestSpec[] = [];
  if (safeId % 4 === 2 && platforms.length > 0 && safeId !== 89) {
    const plat = platforms[0];
    specialChests.push({
      x: plat[0] + Math.round(plat[2] * 0.5),
      y: plat[1] - 22,
      kind: 'magic',
      magicCard: levelMagicCard,
    });
  } else if (safeId % 10 === 7 && platforms.length > 1 && safeId !== 89) {
    const plat = platforms[1];
    specialChests.push({
      x: plat[0] + Math.round(plat[2] * 0.5),
      y: plat[1] - 22,
      kind: 'armory',
      gearCategory: armoryPick.gearCategory,
      gearId: armoryPick.gearId,
    });
  }

  // Classic PoP Traps & Enterable Secret Chambers across Chapters 2-12
  if (safeId % 3 === 0 && groundSegments[0][2] >= 620) {
    const swX = Math.min(240, groundSegments[0][2] - 180);
    secretWalls = [
      {
        x: swX,
        y: G,
        h: 120,
        reward: safeId % 9 === 0 ? 'heal' : 'crystal',
      },
    ];
    secretArches = [
      {
        id: `arch_${safeId}_w`,
        x: swX,
        y: G,
        coveredByWall: true,
        reward: safeId % 9 === 0 ? 'maxhp' : 'crystal',
        coins: 8,
        moonWindowBat: safeId % 9 === 3,
        specialChest:
          safeId % 6 === 0
            ? { kind: 'armory', gearCategory: armoryPick.gearCategory, gearId: armoryPick.gearId }
            : { kind: 'magic', magicCard: levelMagicCard },
      },
    ];
  } else if (safeId % 2 === 1 && groundSegments[0][2] >= 480) {
    secretArches = [
      {
        id: `arch_${safeId}_o`,
        x: 225,
        y: G,
        coveredByWall: false,
        reward: safeId % 5 === 0 ? 'maxhp' : safeId % 7 === 0 ? 'chest' : 'crystal',
        coins: 7,
        moonWindowBat: safeId % 6 === 1,
        specialChest:
          safeId % 5 === 3
            ? { kind: 'armory', gearCategory: armoryPick.gearCategory, gearId: armoryPick.gearId }
            : { kind: 'magic', magicCard: levelMagicCard },
      },
    ];
  }

  if (chapterId >= 2 && (safeId % 2 === 0 || chapterId >= 8) && safeId !== 89) {
    const seg = groundSegments[groundSegments.length - 1];
    if (seg && seg[2] >= 540) {
      const nozzleX = seg[0] + Math.min(seg[2] - 240, 390);
      dartTraps = [
        {
          x: nozzleX,
          y: G - 48, // chest height -> duck under with S / Down!
          dir: -1,
          periodMs: Math.max(1900, 2900 - chapterId * 75),
          offsetMs: 400,
        },
      ];
    }
  }

  if ((chapterId === 8 || chapterId >= 10) && safeId !== 89) {
    const midSeg = groundSegments[1] ?? groundSegments[0];
    if (midSeg && midSeg[2] >= 460) {
      const pressX = midSeg[0] + Math.round(midSeg[2] * 0.52);
      stonePresses = [
        {
          x: pressX,
          topY: G - 185,
          bottomY: G - 55,
          periodMs: Math.max(1850, 2650 - chapterId * 45),
          offsetMs: 0,
        },
      ];
    }
  }

  // Randomize small enemy/coin flourish deterministically
  if (rng() > 0.55 && gargoyles.length === 0 && chapterId >= 3) {
    gargoyles.push({ x: 1750, y: G - 43, color: ggCol });
  }

  // Enforce Key-Budget Invariant: never let chests consume the gate key!
  if (exitGate.requiresKey) {
    const req = exitGate.requiresKey;
    chests = chests.map((ch) => (ch.type === req ? { ...ch, type: 'simple' } : ch));
    if (!keys.some((k) => k.type === req)) {
      const p = platforms[platforms.length - 1] ?? [400, G - 130, 180];
      keys.push({ x: p[0] + Math.round(p[2] / 2), y: p[1] - 42, type: req });
    }
  }

  const ruIntro =
    milestone?.ruIntro ??
    `${CHAPTER_RU_FLAVOR[chapterId] ?? 'Залы дворца'}. ${
      exitGate.requiresKey
        ? 'Отыщите ключ от запертых Врат!'
        : arrowTargets?.length
          ? 'Сбейте настенную мишень стрелой (Q), чтобы поднять решётку!'
          : skeletons?.length
            ? 'Воскресающего Скелета можно окончательно сбросить в пропасть или на шипы!'
            : 'Преодолейте стражу и ловушки на пути к выходу.'
    }`;

  const enIntro =
    milestone?.enIntro ??
    `${CHAPTER_EN_FLAVOR[chapterId] ?? 'Palace chamber'}. ${
      exitGate.requiresKey
        ? 'Find the key for the locked Exit Gate!'
        : arrowTargets?.length
          ? 'Switch to your Bow (Q) and hit the wall target to raise the gate!'
          : skeletons?.length
            ? 'Knock Resurrecting Skeletons into pits or onto spikes to destroy them!'
            : 'Overcome the guards and traps ahead.'
    }`;

  const ruOutro = milestone?.ruOutro ?? `Зал ${safeId} («${ruTitle}») пройден! Путь к следующей комнате открыт.`;
  const enOutro = milestone?.enOutro ?? `Chamber ${safeId} (“${enTitle}”) cleared! Onward through the palace.`;

  return {
    levelId: safeId,
    chapterId,
    ruTitle,
    enTitle,
    ruIntro,
    enIntro,
    ruOutro,
    enOutro,
    worldWidth,
    startsArmed: true,
    startX: 90,
    startY: G - 70,
    groundSegments,
    platforms,
    plates,
    gates,
    crumbleTiles,
    spikes,
    potions,
    relicPickup,
    mouseEvent,
    skeletons,
    guillotines,
    arrowTargets,
    magicMirror,
    shadowTwin,
    invisibleBridge,
    torchHints,
    secretWalls,
    secretArches,
    dartTraps,
    stonePresses,
    guards,
    bats,
    critters: critters.length > 0 ? critters : undefined,
    dragons,
    gargoyles,
    keys,
    chests,
    specialChests: specialChests.length > 0 ? specialChests : undefined,
    coins,
    exitGate,
  };
}
