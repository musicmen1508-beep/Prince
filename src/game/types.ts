export type Lang = 'ru' | 'en';

export type Difficulty = 'easy' | 'normal' | 'heroic';

export type GameMode = 'campaign' | 'arcade';

export type GamePhase = 'title' | 'playing' | 'paused' | 'level_clear' | 'victory' | 'gameover';

export type WeaponType = 'sword' | 'bow';

export type KeyType = 'bronze' | 'silver' | 'gold';

export type PotionKind = 'heal' | 'maxhp' | 'poison';

export type RelicUnlockType =
  | 'sword'
  | 'shadow_roll'
  | 'bow'
  | 'silver_shield'
  | 'fire_blade'
  | 'shadow_merge'
  | 'sand_focus'
  | 'dawn_blade';

export type ReactionMood = 'calm' | 'fierce' | 'happy' | 'hurt' | 'heroic';

export type BannerKind = 'gold' | 'ruby' | 'sapphire' | 'emerald' | 'angel' | 'bronze' | 'silver';

export type DragonBreed = 'crimson' | 'emerald' | 'sapphire' | 'gold';
export type GuardColor = 'turquoise' | 'crimson' | 'obsidian';
export type BatColor = 'amethyst' | 'violet' | 'obsidian';
export type GargoyleColor = 'sandstone' | 'jade' | 'obsidian';
export type CritterKind = 'snake' | 'scorpion' | 'spider' | 'rat';
export type CritterOrigin = 'sacks' | 'wall_hole';

export type MagicCardKind = 'fire_wave' | 'frost_nova' | 'sand_slow' | 'lightning';
export type KnightOutfit = 'royal' | 'crimson' | 'emerald' | 'sultan';
export type SwordStyle = 'royal' | 'scimitar' | 'flame' | 'dawn';
export type ShieldStyle = 'oak' | 'sapphire' | 'silver' | 'aegis';

export interface SpecialChestSpec {
  x: number;
  y: number;
  kind: 'magic' | 'armory';
  magicCard?: MagicCardKind;
  gearCategory?: 'outfit' | 'sword' | 'shield';
  gearId?: KnightOutfit | SwordStyle | ShieldStyle;
}

export interface GameBanner {
  id: number;
  text: string;
  kind: BannerKind;
}

export interface CampaignProgress {
  unlockedLevel: number; // 1..120
  completedLevels: number[];
  bonusMaxHp: number;
  secretCrystals: number;
  totalCampaignScore: number;
  totalCampaignTimeSec?: number;
  seenChapterIntros?: number[];
  unlockedOutfits?: KnightOutfit[];
  unlockedSwords?: SwordStyle[];
  unlockedShields?: ShieldStyle[];
  equippedOutfit?: KnightOutfit;
  equippedSword?: SwordStyle;
  equippedShield?: ShieldStyle;
  magicCards?: Record<MagicCardKind, number>;
}

export interface GameSnapshot {
  mode: GameMode;
  phase: GamePhase;
  difficulty: Difficulty;
  hp: number;
  maxHp: number;
  continuesLeft: number;
  maxContinues: number;
  hasSword: boolean;
  hasBow: boolean;
  hasShadowRoll: boolean;
  hasSilverShield: boolean;
  hasFireBlade: boolean;
  hasSandFocus: boolean;
  hasDawnBlade: boolean;
  swordDrawn: boolean;
  inSecretRoom: boolean;
  nearArchway: 'enter' | 'exit' | null;
  exitKeyRequired: KeyType | null;
  weapon: WeaponType;
  shieldActive: boolean;
  isHanging: boolean;
  isCrouching: boolean;
  counterStrikeMs: number;
  coins: number;
  score: number;
  keys: Record<KeyType, number>;
  fallsLeft: number;
  combo: number;
  maxCombo: number;
  comboTimerPct: number;
  swordBuffMs: number;
  shieldBuffMs: number;
  progressPct: number;
  currentDistrict: number;
  campaignChapter: number;
  campaignLevel: number;
  levelTitle: string;
  levelStory: string;
  campaignElapsedSec: number;
  totalCampaignTimeSec: number;
  bonusMaxHp: number;
  secretCrystals: number;
  dragonsSlain: number;
  knightMood: ReactionMood;
  princessMood: ReactionMood;
  bossActive: boolean;
  bossHp: number;
  bossMaxHp: number;
  bossPhase: 1 | 2;
  deathReason: 'combat' | 'hazard' | 'abyss' | null;
  magicCards: Record<MagicCardKind, number>;
  equippedOutfit: KnightOutfit;
  equippedSword: SwordStyle;
  equippedShield: ShieldStyle;
  unlockedOutfits: KnightOutfit[];
  unlockedSwords: SwordStyle[];
  unlockedShields: ShieldStyle[];
}

export interface VirtualInputState {
  left: boolean;
  right: boolean;
  crouchHeld: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
  attackPressed: boolean;
  shieldHeld: boolean;
  rollPressed: boolean;
  switchWeaponPressed: boolean;
  sheathPressed: boolean;
  interactPressed: boolean;
}
