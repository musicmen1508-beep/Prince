import Phaser from 'phaser';
import { soundEngine } from './audio';
import {
  ChapterBossKind,
  CampaignLevelBlueprint,
  CritterSpec,
  DEFAULT_CAMPAIGN_PROGRESS,
  getCampaignLevel,
  saveCampaignProgress,
} from './campaignData';
import { DICT, Translations } from './i18n';
import {
  BATS,
  BOSS_ARENA_TRIGGER_X,
  BOSS_SPAWN_X,
  CHECKPOINTS,
  CHEST_DATA,
  COIN_DATA,
  DIFFICULTY_CONFIG,
  DISTRICTS,
  DRAGONS,
  FLOATING_PLATFORMS,
  GAME_HEIGHT,
  GAME_WIDTH,
  GARGOYLES,
  GROUND_SEGMENTS,
  GROUND_Y,
  GUARDS,
  HAZARDS,
  ITEMS_DATA,
  ItemType,
  KEY_DATA,
  LANDMARKS,
  PHYSICS,
  PRINCESS_X,
  WORLD_WIDTH,
} from './levelData';
import { buildJewelTextures } from './textures';
import {
  BannerKind,
  BatColor,
  CampaignProgress,
  CritterKind,
  CritterOrigin,
  Difficulty,
  DragonBreed,
  GameMode,
  GamePhase,
  GameSnapshot,
  GargoyleColor,
  GuardColor,
  KeyType,
  KnightOutfit,
  MagicCardKind,
  PotionKind,
  ReactionMood,
  RelicUnlockType,
  ShieldStyle,
  SpecialChestSpec,
  SwordStyle,
  VirtualInputState,
  WeaponType,
} from './types';

export interface SceneCallbacks {
  onSnapshot: (snap: GameSnapshot) => void;
  onBanner: (key: keyof Translations, kind: BannerKind, extra?: string) => void;
  onCampaignLevelClear?: (payload: {
    levelId: number;
    score: number;
    bonusMaxHp: number;
    secretCrystals: number;
    elapsedSec: number;
  }) => void;
  onProgressUpdate?: (progress: CampaignProgress) => void;
  virtualInput: { current: VirtualInputState };
  initialDifficulty?: Difficulty;
}

interface DragonSprite extends Phaser.Physics.Arcade.Sprite {
  _dir: number;
  _baseY: number;
  _ph: number;
  _hp: number;
  _maxHp: number;
  _stun: number;
  _charge: number;
  _dashTimer: number;
  _fireTimer: number;
  _breed: DragonBreed;
  _state: 'patrol' | 'charge' | 'dash' | 'stun';
  _origin: number;
}

interface GuardSprite extends Phaser.Physics.Arcade.Sprite {
  _dir: number;
  _minX: number;
  _maxX: number;
  _hp: number;
  _maxHp: number;
  _stun: number;
  _windupTimer: number;
  _lungeTimer: number;
  _blockTimer: number;
  _openTimer: number;
  _retreatTimer: number;
  _blocksCount: number;
  _paceTimer: number;
  _paceDir: number;
  _evadeTimer: number;
  _evadeCooldown: number;
  _color: GuardColor;
}

interface CritterSprite extends Phaser.Physics.Arcade.Sprite {
  _kind: CritterKind;
  _dir: number;
  _minX: number;
  _maxX: number;
  _hp: number;
  _stun: number;
  _state: 'hidden' | 'emerge' | 'patrol' | 'lunge' | 'hang_wait' | 'drop';
  _triggerX: number;
  _triggerY: number;
  _baseY: number;
  _dropY: number;
  _lungeTimer: number;
  _cooldown: number;
  _webLine?: Phaser.GameObjects.Graphics;
  _origin?: CritterOrigin;
  _propSprite?: Phaser.GameObjects.Image;
}

interface SpecialChestSprite extends Phaser.Physics.Arcade.Sprite {
  _spec: SpecialChestSpec;
  _opened: boolean;
}

interface SecretVaseSprite extends Phaser.Physics.Arcade.Sprite {
  _broken: boolean;
  _loot: 'coins' | 'heal' | 'snake' | 'scorpion' | 'rat';
}

interface SecretArchData {
  id: string;
  x: number;
  y: number;
  coveredByWall: boolean;
  uncovered: boolean;
  enterSprite: Phaser.GameObjects.Image;
  exitSprite: Phaser.GameObjects.Image;
  roomX: number;
  reward: 'crystal' | 'heal' | 'maxhp' | 'chest';
  coins: number;
}

interface BatSprite extends Phaser.Physics.Arcade.Sprite {
  _baseY: number;
  _originX: number;
  _ph: number;
  _hp: number;
  _maxHp: number;
  _stun: number;
  _swoopTimer: number;
  _swoopCooldown: number;
  _state: 'hover' | 'swoop' | 'window_wait';
  _color: BatColor;
  _windowX?: number;
  _windowY?: number;
}

interface GargoyleSprite extends Phaser.Physics.Arcade.Sprite {
  _hp: number;
  _maxHp: number;
  _stun: number;
  _fireTimer: number;
  _telegraphTimer: number;
  _color: GargoyleColor;
}

interface BossSprite extends Phaser.Physics.Arcade.Sprite {
  _hp: number;
  _maxHp: number;
  _ph: number;
  _state: 'idle' | 'hover' | 'telegraph' | 'dash' | 'recover';
  _stateTimer: number;
  _fireTimer: number;
  _stun: number;
  _phase: 1 | 2;
  _kind?: ChapterBossKind;
  _arenaMinX?: number;
  _arenaMaxX?: number;
  _baseY?: number;
  _teleTimer?: number;
}

interface CollectibleSprite extends Phaser.Physics.Arcade.Sprite {
  _ph: number;
  _baseY: number;
  _type?: ItemType | KeyType;
}

interface ChestSprite extends Phaser.Physics.Arcade.Sprite {
  _type: 'simple' | KeyType;
}

interface PlateSprite extends Phaser.Physics.Arcade.Sprite {
  _id: string;
  _gateId: string;
  _durationMs: number;
  _pressed: boolean;
  _hidden: boolean;
}

interface GateSprite extends Phaser.Physics.Arcade.Sprite {
  _id: string;
  _closedY: number;
  _openY: number;
  _isOpen: boolean;
  _closeTimer?: Phaser.Time.TimerEvent;
}

interface CrumbleSprite extends Phaser.Physics.Arcade.Sprite {
  _originX: number;
  _originY: number;
  _w: number;
  _state: 'solid' | 'shaking' | 'fallen';
  _shakeMs: number;
}

interface TimedSpikeSprite extends Phaser.Physics.Arcade.Sprite {
  _extended: boolean;
  _timerMs: number;
  _periodMs: number;
}

interface PotionSprite extends Phaser.Physics.Arcade.Sprite {
  _kind: PotionKind;
  _baseY: number;
  _ph: number;
}

interface SkeletonSprite extends Phaser.Physics.Arcade.Sprite {
  _dir: number;
  _minX: number;
  _maxX: number;
  _collapsed: boolean;
  _collapseMs: number;
  _stun: number;
  _paceTimer?: number;
  _lungeCooldown?: number;
}

interface GuillotineSprite extends Phaser.Physics.Arcade.Sprite {
  _closed: boolean;
  _timerMs: number;
  _periodMs: number;
}

interface ArrowTargetSprite extends Phaser.Physics.Arcade.Sprite {
  _id: string;
  _gateId: string;
  _hit: boolean;
}

interface ShadowTwinSprite extends Phaser.Physics.Arcade.Sprite {
  _dir: number;
  _minX: number;
  _maxX: number;
  _mode: 'steal' | 'reflect' | 'merge';
  _merged: boolean;
  _stolen: boolean;
}

interface InvisibleBridgeSprite extends Phaser.Physics.Arcade.Sprite {
  _originX: number;
}

interface SecretWallSprite extends Phaser.Physics.Arcade.Sprite {
  _reward: 'crystal' | 'heal' | 'maxhp';
  _broken: boolean;
}

interface DartShooterData {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  dir: 1 | -1;
  timerMs: number;
  periodMs: number;
}

interface StonePressSprite extends Phaser.Physics.Arcade.Sprite {
  _topY: number;
  _bottomY: number;
  _periodMs: number;
  _timerMs: number;
  _state: 'up' | 'warn' | 'slam' | 'hold' | 'rise';
  _originX: number;
}

export class KnightPalaceScene extends Phaser.Scene {
  private callbacks: SceneCallbacks;
  private texturesReady = false;

  private player!: Phaser.Physics.Arcade.Sprite & { _keepAirMomentum?: boolean };
  private playerGlow!: Phaser.GameObjects.Image;
  private shieldAura!: Phaser.GameObjects.Arc;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private hazards!: Phaser.Physics.Arcade.StaticGroup;
  private dragons!: Phaser.Physics.Arcade.Group;
  private guards!: Phaser.Physics.Arcade.Group;
  private bats!: Phaser.Physics.Arcade.Group;
  private gargoyles!: Phaser.Physics.Arcade.Group;
  private boss: BossSprite | null = null;
  private fireballs!: Phaser.Physics.Arcade.Group;
  private items!: Phaser.Physics.Arcade.Group;
  private coinsPickups!: Phaser.Physics.Arcade.Group;
  private keyGroup!: Phaser.Physics.Arcade.StaticGroup;
  private chestGroup!: Phaser.Physics.Arcade.StaticGroup;
  private arrows!: Phaser.Physics.Arcade.Group;
  private cage: Phaser.GameObjects.Container | null = null;
  private princess: Phaser.GameObjects.Image | null = null;
  private checkpoints: Phaser.GameObjects.Image[] = [];

  // Campaign-specific game objects
  private plates!: Phaser.Physics.Arcade.StaticGroup;
  private gates!: Phaser.Physics.Arcade.StaticGroup;
  private crumbleTiles!: Phaser.Physics.Arcade.StaticGroup;
  private timedSpikes!: Phaser.Physics.Arcade.StaticGroup;
  private potions!: Phaser.Physics.Arcade.Group;
  private swordPickup: Phaser.Physics.Arcade.Sprite | null = null;
  private relicPickup: (Phaser.Physics.Arcade.Sprite & { _relic?: RelicUnlockType }) | null = null;
  private whiteMouse: Phaser.GameObjects.Sprite | null = null;
  private mouseTriggered = false;
  private exitGate: Phaser.Physics.Arcade.Sprite | null = null;
  private exitGateKeyBadge: Phaser.GameObjects.Image | null = null;
  private exitGateOpen = true;
  private exitGateRequiresKey?: KeyType;
  private dungeonWall: Phaser.GameObjects.TileSprite | null = null;
  private skeletons!: Phaser.Physics.Arcade.Group;
  private guillotines!: Phaser.Physics.Arcade.StaticGroup;
  private arrowTargets!: Phaser.Physics.Arcade.StaticGroup;
  private shadowTwins!: Phaser.Physics.Arcade.Group;
  private invisibleBridges!: Phaser.Physics.Arcade.StaticGroup;
  private reflectedBolts!: Phaser.Physics.Arcade.Group;
  private secretWalls!: Phaser.Physics.Arcade.StaticGroup;
  private darts!: Phaser.Physics.Arcade.Group;
  private dartShooters: DartShooterData[] = [];
  private stonePresses!: Phaser.Physics.Arcade.Group;
  private magicMirror: Phaser.GameObjects.Image | null = null;
  private mirrorShattered = false;
  private invisibleBridgeNotified = false;
  private fatGuardHintCooldown = 0;
  private guardBlockedHintCooldown = 0;
  private shadowSheatheHintCooldown = 0;
  private cutscenePaused = false;
  private boundaryWalls!: Phaser.Physics.Arcade.StaticGroup;
  private secretCrystals!: Phaser.Physics.Arcade.Group;
  private secretVases!: Phaser.Physics.Arcade.StaticGroup;
  private critters!: Phaser.Physics.Arcade.Group;
  private secretArches: SecretArchData[] = [];
  private secretRoomsTotalWidth = 0;
  private inSecretRoom = false;
  private activeSecretArchId: string | null = null;
  private nearArchway: 'enter' | 'exit' | null = null;
  private nearArchData: SecretArchData | null = null;
  private archTransitioning = false;
  private archReturnX = 0;
  private archReturnY = 0;
  private worldPromptText: Phaser.GameObjects.Text | null = null;
  private autoBlockCooldownMs = 0;
  private autoBlockFlashMs = 0;
  private autoBlockBannerCooldown = 0;

  private bgSky!: Phaser.GameObjects.Image;
  private bgClouds!: Phaser.GameObjects.TileSprite;
  private bgPalaceFar!: Phaser.GameObjects.TileSprite;
  private bgPalaceMid!: Phaser.GameObjects.TileSprite;
  private bgFog!: Phaser.GameObjects.TileSprite;
  private districtChunks: { sprite: Phaser.GameObjects.Image; worldX: number }[] = [];
  private fireflies: { sprite: Phaser.GameObjects.Image; speedX: number; phase: number; baseY: number }[] = [];

  private playerShieldSprite!: Phaser.GameObjects.Image;
  private specialChests!: Phaser.Physics.Arcade.StaticGroup;
  private magicWaves!: Phaser.Physics.Arcade.Group;
  private equippedOutfit: KnightOutfit = 'royal';
  private equippedSword: SwordStyle = 'royal';
  private equippedShield: ShieldStyle = 'oak';
  private unlockedOutfits: KnightOutfit[] = ['royal'];
  private unlockedSwords: SwordStyle[] = ['royal'];
  private unlockedShields: ShieldStyle[] = ['oak'];
  private magicCards: Record<MagicCardKind, number> = { fire_wave: 1, frost_nova: 0, sand_slow: 0, lightning: 0 };

  // Keyboard bindings
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private kJ!: Phaser.Input.Keyboard.Key;
  private kK!: Phaser.Input.Keyboard.Key;
  private kShift!: Phaser.Input.Keyboard.Key;
  private kQ!: Phaser.Input.Keyboard.Key;
  private kE!: Phaser.Input.Keyboard.Key;
  private kF!: Phaser.Input.Keyboard.Key;
  private kSpace!: Phaser.Input.Keyboard.Key;
  private kW!: Phaser.Input.Keyboard.Key;
  private kA!: Phaser.Input.Keyboard.Key;
  private kS!: Phaser.Input.Keyboard.Key;
  private kD!: Phaser.Input.Keyboard.Key;
  private k1!: Phaser.Input.Keyboard.Key;
  private k2!: Phaser.Input.Keyboard.Key;
  private k3!: Phaser.Input.Keyboard.Key;
  private k4!: Phaser.Input.Keyboard.Key;

  // Game & Campaign state
  private lang: 'ru' | 'en' = 'ru';
  private mode: GameMode = 'arcade';
  private phase: GamePhase = 'title';
  private difficulty: Difficulty = 'normal';
  private campaignLevel = 1;
  private campaignChapter = 1;
  private campaignProgress: CampaignProgress = { ...DEFAULT_CAMPAIGN_PROGRESS };
  private activeBlueprint: CampaignLevelBlueprint | null = null;
  private activeWorldWidth = WORLD_WIDTH;
  private levelStartX = 100;
  private levelStartY = GROUND_Y - 80;
  private campaignElapsedMs = 0;
  private bonusMaxHpThisLevel = 0;
  private secretCrystalsThisLevel = 0;
  private unarmedHintCooldown = 0;
  private pendingLaunch: {
    mode: GameMode;
    levelId: number;
    difficulty: Difficulty;
    progress?: CampaignProgress;
    autoStart: boolean;
  } | null = null;

  private facing = 1;
  private hp = 4;
  private maxHp = 4;
  private continuesLeft = 3;
  private maxContinues = 3;
  private hasSword = true;
  private swordDrawn = true;
  private hasBow = true;
  private hasShadowRoll = true;
  private hasSilverShield = true;
  private hasFireBlade = true;
  private hasSandFocus = true;
  private hasDawnBlade = true;
  private weapon: WeaponType = 'sword';
  private shieldActive = false;
  private shieldRaisedAt = -9999;
  private counterStrikeMs = 0;
  private isHanging = false;
  private isClimbing = false;
  private isCrouching = false;
  private ledgeCooldown = 0;
  private hangClimbX = 0;
  private hangClimbY = 0;
  private fallPeakY = 0;
  private wasGrounded = true;
  private attackTimer = 0;
  private invTimer = 0;
  private rollTimer = 0;
  private rollCooldown = 0;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private jumpsUsed = 0;
  private jumpingCut = false;
  private swordBuffMs = 0;
  private shieldBuffMs = 0;

  private coins = 0;
  private score = 0;
  private keys: Record<KeyType, number> = { bronze: 0, silver: 0, gold: 0 };
  private fallsLeft = 5;
  private inRescue = false;
  private lastCPIndex = -1;
  private dragonsSlain = 0;

  private combo = 0;
  private maxCombo = 0;
  private comboTimerMs = 0;
  private readonly comboWindowMs = 3600;

  private knightMood: ReactionMood = 'calm';
  private princessMood: ReactionMood = 'calm';
  private moodResetTimer = 0;

  private bossActive = false;
  private bossDefeated = false;
  private currentDistrict = 1;
  private lastBannerDistrict = 1;
  private deathReason: 'combat' | 'hazard' | 'abyss' | null = null;

  private slowMoRealMs = 0;
  private snapshotTimer = 0;
  private prevVirtualJump = false;
  private prevVirtualAttack = false;
  private prevVirtualRoll = false;
  private prevVirtualSwitch = false;
  private prevVirtualSheath = false;
  private prevVirtualInteract = false;

  constructor(callbacks: SceneCallbacks) {
    super({ key: 'KnightPalaceScene' });
    this.callbacks = callbacks;
    if (callbacks.initialDifficulty) {
      this.difficulty = callbacks.initialDifficulty;
    }
  }

  public create(): void {
    const launch = this.pendingLaunch;
    this.pendingLaunch = null;

    if (launch) {
      this.mode = launch.mode;
      this.difficulty = launch.difficulty;
      this.campaignLevel = launch.levelId;
      this.campaignChapter = Math.floor((launch.levelId - 1) / 10) + 1;
      if (launch.progress) {
        this.campaignProgress = { ...launch.progress };
      }
      this.resetInternalState(launch.autoStart ? 'playing' : 'title');
    } else {
      this.campaignProgress = { ...DEFAULT_CAMPAIGN_PROGRESS, magicCards: { ...DEFAULT_CAMPAIGN_PROGRESS.magicCards! } };
      this.mode = 'arcade';
      this.resetInternalState('title');
    }

    if (!this.texturesReady) {
      buildJewelTextures(this);
      this.texturesReady = true;
    }

    try {
      this.lang = window.localStorage.getItem('kp_lang') === 'en' ? 'en' : 'ru';
    } catch {
      this.lang = 'ru';
    }

    if (this.mode === 'campaign') {
      const bp = getCampaignLevel(this.campaignLevel);
      this.activeBlueprint = bp;
      this.activeWorldWidth = bp.worldWidth;
      this.levelStartX = bp.startX;
      this.levelStartY = bp.startY;
      this.hasSword = bp.startsArmed;
      this.swordDrawn = bp.startsArmed;
      this.hasShadowRoll = this.campaignLevel >= 16;
      this.hasBow = this.campaignLevel >= 32;
      this.hasSilverShield = this.campaignLevel >= 53;
      this.hasFireBlade = this.campaignLevel >= 66;
      this.hasSandFocus = this.campaignLevel >= 94;
      this.hasDawnBlade = this.campaignLevel >= 113;
      this.unlockedOutfits = [...(this.campaignProgress.unlockedOutfits ?? ['royal'])];
      this.unlockedSwords = [...(this.campaignProgress.unlockedSwords ?? ['royal'])];
      this.unlockedShields = [...(this.campaignProgress.unlockedShields ?? ['oak'])];
      this.equippedOutfit = this.campaignProgress.equippedOutfit ?? 'royal';
      this.equippedSword = this.campaignProgress.equippedSword ?? 'royal';
      this.equippedShield = this.campaignProgress.equippedShield ?? 'oak';
      this.magicCards = {
        fire_wave: this.campaignProgress.magicCards?.fire_wave ?? 1,
        frost_nova: this.campaignProgress.magicCards?.frost_nova ?? 0,
        sand_slow: this.campaignProgress.magicCards?.sand_slow ?? 0,
        lightning: this.campaignProgress.magicCards?.lightning ?? 0,
      };
      this.createDungeonBackdrop(bp);
      this.createCampaignGeometry(bp);
      this.createPlayerAndAnimations();
      this.createCampaignEntities(bp);
    } else {
      this.activeBlueprint = null;
      this.activeWorldWidth = WORLD_WIDTH;
      this.levelStartX = 100;
      this.levelStartY = GROUND_Y - 80;
      this.hasSword = true;
      this.swordDrawn = true;
      this.hasBow = true;
      this.hasShadowRoll = true;
      this.hasSilverShield = true;
      this.hasFireBlade = true;
      this.hasSandFocus = false;
      this.hasDawnBlade = false;
      this.unlockedOutfits = ['royal', 'crimson', 'emerald', 'sultan'];
      this.unlockedSwords = ['royal', 'scimitar', 'flame', 'dawn'];
      this.unlockedShields = ['oak', 'sapphire', 'silver', 'aegis'];
      this.magicCards = { fire_wave: 2, frost_nova: 1, sand_slow: 1, lightning: 1 };
      this.createParallaxWorld();
      this.createPlatformsAndHazards();
      this.createPlayerAndAnimations();
      this.createEntities();
    }

    this.createInput();

    const totalBoundsWidth = this.activeWorldWidth + this.secretRoomsTotalWidth;
    this.physics.world.setBounds(0, 0, totalBoundsWidth, GAME_HEIGHT + 300);
    this.cameras.main.setBounds(0, 0, this.activeWorldWidth, GAME_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12, 0, 50);

    if (this.phase === 'playing') {
      this.physics.resume();
    } else {
      this.physics.pause();
    }
    this.emitSnapshot();
  }

  private resetInternalState(targetPhase: GamePhase): void {
    const cfg = DIFFICULTY_CONFIG[this.difficulty];
    const bonusHp = this.mode === 'campaign' ? this.campaignProgress.bonusMaxHp : 0;
    this.phase = targetPhase;
    this.facing = 1;
    this.maxHp = cfg.maxHp + bonusHp;
    this.hp = this.maxHp;
    this.continuesLeft = cfg.continues;
    this.maxContinues = cfg.continues;
    this.weapon = 'sword';
    this.swordDrawn = true;
    this.shieldActive = false;
    this.shieldRaisedAt = -9999;
    this.counterStrikeMs = 0;
    this.isHanging = false;
    this.isClimbing = false;
    this.isCrouching = false;
    this.ledgeCooldown = 0;
    this.fallPeakY = this.levelStartY;
    this.wasGrounded = true;
    this.attackTimer = 0;
    this.invTimer = 0;
    this.rollTimer = 0;
    this.rollCooldown = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.jumpsUsed = 0;
    this.jumpingCut = false;
    this.swordBuffMs = 0;
    this.shieldBuffMs = 0;
    this.coins = 0;
    this.score = 0;
    this.keys = { bronze: 0, silver: 0, gold: 0 };
    this.fallsLeft = cfg.falls;
    this.inRescue = false;
    this.lastCPIndex = -1;
    this.dragonsSlain = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimerMs = 0;
    this.knightMood = 'calm';
    this.princessMood = 'calm';
    this.moodResetTimer = 0;
    this.bossActive = false;
    this.bossDefeated = false;
    this.currentDistrict = 1;
    this.lastBannerDistrict = 1;
    this.deathReason = null;
    this.slowMoRealMs = 0;
    this.campaignElapsedMs = 0;
    this.bonusMaxHpThisLevel = 0;
    this.secretCrystalsThisLevel = 0;
    this.unarmedHintCooldown = 0;
    this.fatGuardHintCooldown = 0;
    this.guardBlockedHintCooldown = 0;
    this.shadowSheatheHintCooldown = 0;
    this.mouseTriggered = false;
    this.mirrorShattered = false;
    this.invisibleBridgeNotified = false;
    this.dartShooters = [];
    this.secretArches = [];
    this.secretRoomsTotalWidth = 0;
    this.inSecretRoom = false;
    this.activeSecretArchId = null;
    this.nearArchway = null;
    this.nearArchData = null;
    this.archTransitioning = false;
    this.archReturnX = 0;
    this.archReturnY = 0;
    this.worldPromptText = null;
    this.autoBlockCooldownMs = 0;
    this.autoBlockFlashMs = 0;
    this.autoBlockBannerCooldown = 0;
    this.prevVirtualJump = false;
    this.prevVirtualAttack = false;
    this.prevVirtualRoll = false;
    this.prevVirtualSwitch = false;
    this.prevVirtualSheath = false;
    this.prevVirtualInteract = false;
    this.swordPickup = null;
    this.relicPickup = null;
    this.whiteMouse = null;
    this.magicMirror = null;
    this.exitGate = null;
    this.exitGateKeyBadge = null;
    this.dungeonWall = null;
    this.cage = null;
    this.princess = null;
    this.cutscenePaused = false;
    this.restoreNormalSpeed();
  }

  public setLang(lang: 'ru' | 'en'): void {
    this.lang = lang;
  }

  public toggleSwordSheathe(): void {
    if (
      this.phase !== 'playing' ||
      this.inRescue ||
      this.cutscenePaused ||
      !this.hasSword ||
      this.isHanging ||
      this.isClimbing ||
      this.attackTimer > 0 ||
      this.rollTimer > 0
    ) {
      return;
    }
    this.swordDrawn = !this.swordDrawn;
    soundEngine.playSheatheToggle(this.swordDrawn);
    this.emitSnapshot();
  }

  private persistGearAndMagic(): void {
    const updated: CampaignProgress = {
      ...this.campaignProgress,
      unlockedOutfits: [...this.unlockedOutfits],
      unlockedSwords: [...this.unlockedSwords],
      unlockedShields: [...this.unlockedShields],
      equippedOutfit: this.equippedOutfit,
      equippedSword: this.equippedSword,
      equippedShield: this.equippedShield,
      magicCards: { ...this.magicCards },
    };
    this.campaignProgress = updated;
    if (this.mode === 'campaign') {
      saveCampaignProgress(updated);
      this.callbacks.onProgressUpdate?.(updated);
    }
  }

  public equipGear(category: 'outfit' | 'sword' | 'shield', id: string): void {
    if (category === 'outfit' && this.unlockedOutfits.includes(id as KnightOutfit)) {
      this.equippedOutfit = id as KnightOutfit;
    } else if (category === 'sword' && this.unlockedSwords.includes(id as SwordStyle)) {
      this.equippedSword = id as SwordStyle;
    } else if (category === 'shield' && this.unlockedShields.includes(id as ShieldStyle)) {
      this.equippedShield = id as ShieldStyle;
      this.playerShieldSprite?.setTexture(`shield_${this.equippedShield}`);
    } else {
      return;
    }
    soundEngine.playItem();
    this.persistGearAndMagic();
    this.emitSnapshot();
  }

  public castMagicCard(kind: MagicCardKind): void {
    if (this.phase !== 'playing' || this.inRescue || this.cutscenePaused) return;
    if ((this.magicCards[kind] ?? 0) <= 0) {
      soundEngine.playLockedChest();
      this.callbacks.onBanner('noMagicCardMsg', 'silver');
      return;
    }
    this.magicCards[kind]--;
    soundEngine.playMagicCast(kind);
    this.persistGearAndMagic();

    if (kind === 'fire_wave') {
      const wave = this.magicWaves.create(
        this.player.x + this.facing * 26,
        this.player.y - 6,
        'fireball_gold'
      ) as Phaser.Physics.Arcade.Sprite;
      wave.setDepth(160).setScale(1.65).setTint(0xf97316).setBlendMode(Phaser.BlendModes.ADD);
      (wave.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      wave.setVelocity(this.facing * 520, 0);
      this.spawnJewelBurst(this.player.x + this.facing * 24, this.player.y - 6, 0xf97316, 18);
      this.time.delayedCall(2200, () => {
        if (wave.active) wave.destroy();
      });
    } else if (kind === 'frost_nova') {
      this.spawnShockwave(this.player.x, this.player.y, 0x38bdf8, 6.2);
      this.spawnJewelBurst(this.player.x, this.player.y, 0xbae6fd, 28);
      this.cameras.main.flash(140, 120, 215, 255);
      this.guards?.getChildren().forEach((obj) => {
        const gd = obj as GuardSprite;
        if (gd.active && Math.abs(gd.x - this.player.x) < 340) {
          gd._stun = 3800;
          gd.setTint(0x7dd3fc);
        }
      });
      this.bats?.getChildren().forEach((obj) => {
        const bt = obj as BatSprite;
        if (bt.active && Math.abs(bt.x - this.player.x) < 340) {
          bt._stun = 3800;
          bt.setTint(0x7dd3fc);
        }
      });
      this.dragons?.getChildren().forEach((obj) => {
        const dg = obj as DragonSprite;
        if (dg.active && Math.abs(dg.x - this.player.x) < 340) {
          dg._stun = 3400;
          dg.setTint(0x7dd3fc);
        }
      });
      this.critters?.getChildren().forEach((obj) => {
        const cr = obj as CritterSprite;
        if (cr.active && cr._state !== 'hidden' && Math.abs(cr.x - this.player.x) < 340) {
          cr._stun = 3800;
          cr.setTint(0x7dd3fc);
        }
      });
    } else if (kind === 'sand_slow') {
      this.triggerSlowMo(2400);
      this.invTimer = Math.max(this.invTimer, 1100);
      if (this.hp < this.maxHp) this.hp++;
      this.spawnShockwave(this.player.x, this.player.y, 0xfbbf24, 5.2);
      this.spawnJewelBurst(this.player.x, this.player.y, 0xfde68a, 24);
    } else if (kind === 'lightning') {
      this.cameras.main.flash(160, 225, 190, 255);
      const targets: Array<{ x: number; y: number; strike: () => void }> = [];
      this.guards?.getChildren().forEach((obj) => {
        const gd = obj as GuardSprite;
        if (gd.active && Math.abs(gd.x - this.player.x) < 480) {
          targets.push({ x: gd.x, y: gd.y, strike: () => this.damageGuard(gd, 3, this.facing) });
        }
      });
      this.dragons?.getChildren().forEach((obj) => {
        const dg = obj as DragonSprite;
        if (dg.active && Math.abs(dg.x - this.player.x) < 480) {
          targets.push({ x: dg.x, y: dg.y, strike: () => this.damageDragon(dg, 3, this.facing) });
        }
      });
      this.bats?.getChildren().forEach((obj) => {
        const bt = obj as BatSprite;
        if (bt.active && Math.abs(bt.x - this.player.x) < 480) {
          targets.push({ x: bt.x, y: bt.y, strike: () => this.damageBat(bt, 3, this.facing) });
        }
      });
      this.critters?.getChildren().forEach((obj) => {
        const cr = obj as CritterSprite;
        if (cr.active && cr._state !== 'hidden' && Math.abs(cr.x - this.player.x) < 480) {
          targets.push({ x: cr.x, y: cr.y, strike: () => this.damageCritter(cr, 3, this.facing) });
        }
      });
      if (this.boss && this.boss.active && this.bossActive) {
        targets.push({ x: this.boss.x, y: this.boss.y, strike: () => this.damageBoss(3, this.facing, false, true) });
      }
      targets
        .sort((a, b) => Math.abs(a.x - this.player.x) - Math.abs(b.x - this.player.x))
        .slice(0, 3)
        .forEach((tgt) => {
          const bolt = this.add.graphics().setDepth(210).setBlendMode(Phaser.BlendModes.ADD);
          bolt.lineStyle(5, 0xe879f9, 1);
          bolt.beginPath();
          bolt.moveTo(tgt.x - 12, 0);
          bolt.lineTo(tgt.x + 14, tgt.y * 0.45);
          bolt.lineTo(tgt.x - 10, tgt.y * 0.72);
          bolt.lineTo(tgt.x, tgt.y);
          bolt.strokePath();
          bolt.lineStyle(2, 0xffffff, 1);
          bolt.strokePath();
          this.tweens.add({ targets: bolt, alpha: 0, duration: 280, onComplete: () => bolt.destroy() });
          this.spawnShockwave(tgt.x, tgt.y, 0xe879f9, 3.2);
          tgt.strike();
        });
    }

    const labelMap: Record<MagicCardKind, keyof Translations> = {
      fire_wave: 'magicFireWave',
      frost_nova: 'magicFrostNova',
      sand_slow: 'magicSandSlow',
      lightning: 'magicLightning',
    };
    this.callbacks.onBanner(labelMap[kind], kind === 'frost_nova' ? 'sapphire' : kind === 'lightning' ? 'silver' : 'gold');
    this.emitSnapshot();
  }

  public interactArchway(): void {
    if (
      this.phase !== 'playing' ||
      this.inRescue ||
      this.cutscenePaused ||
      this.archTransitioning ||
      !this.nearArchway ||
      !this.nearArchData
    ) {
      return;
    }
    const arch = this.nearArchData;
    const action = this.nearArchway;
    this.archTransitioning = true;
    this.isHanging = false;
    this.isClimbing = false;
    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    pBody.setAllowGravity(false);
    this.player.setVelocity(0, 0);
    soundEngine.playArchEnter();
    this.cameras.main.fadeOut(140, 8, 4, 22);

    this.time.delayedCall(150, () => {
      if (!this.player.active || this.phase !== 'playing') {
        this.archTransitioning = false;
        return;
      }
      if (action === 'enter') {
        this.archReturnX = arch.x;
        this.archReturnY = arch.y - 62;
        this.inSecretRoom = true;
        this.activeSecretArchId = arch.id;
        this.dungeonWall?.setVisible(false);
        this.bgFog?.setVisible(false);
        this.cameras.main.setBounds(arch.roomX, 0, 1440, GAME_HEIGHT);
        const enterX = arch.roomX + 120;
        const enterY = GROUND_Y - 62;
        pBody.reset(enterX, enterY);
        this.fallPeakY = enterY;
        this.callbacks.onBanner('secretChamberFoundMsg', 'gold');
      } else {
        this.inSecretRoom = false;
        this.activeSecretArchId = null;
        this.dungeonWall?.setVisible(true);
        this.bgFog?.setVisible(true);
        this.cameras.main.setBounds(0, 0, this.activeWorldWidth, GAME_HEIGHT);
        pBody.reset(this.archReturnX, this.archReturnY);
        this.fallPeakY = this.archReturnY;
      }
      pBody.setAllowGravity(true);
      this.player.setVelocity(0, 0);
      this.cameras.main.fadeIn(160, 8, 4, 22);
      this.archTransitioning = false;
      this.emitSnapshot();
    });
  }

  public setDifficulty(diff: Difficulty): void {
    this.difficulty = diff;
    if (this.phase === 'title') {
      const cfg = DIFFICULTY_CONFIG[diff];
      this.hp = cfg.maxHp;
      this.maxHp = cfg.maxHp;
      this.continuesLeft = cfg.continues;
      this.maxContinues = cfg.continues;
      this.fallsLeft = cfg.falls;
      this.dragons?.getChildren().forEach((obj) => {
        const dg = obj as DragonSprite;
        const mhp = dg._breed === 'gold' ? cfg.dragonHp + 1 : cfg.dragonHp;
        dg._hp = mhp;
        dg._maxHp = mhp;
      });
      this.guards?.getChildren().forEach((obj) => {
        const gd = obj as GuardSprite;
        gd._hp = cfg.guardHp;
        gd._maxHp = cfg.guardHp;
      });
      this.bats?.getChildren().forEach((obj) => {
        const bt = obj as BatSprite;
        bt._hp = cfg.batHp;
        bt._maxHp = cfg.batHp;
      });
      this.gargoyles?.getChildren().forEach((obj) => {
        const gg = obj as GargoyleSprite;
        gg._hp = cfg.gargoyleHp;
        gg._maxHp = cfg.gargoyleHp;
      });
      if (this.boss) {
        this.boss._hp = cfg.bossHp;
        this.boss._maxHp = cfg.bossHp;
      }
      this.emitSnapshot();
    }
  }

  public startGame(diff?: Difficulty): void {
    if (diff) this.difficulty = diff;
    soundEngine.init();
    soundEngine.startMusic();
    if (this.mode === 'arcade' && this.phase === 'title') {
      this.setDifficulty(this.difficulty);
      this.phase = 'playing';
      this.physics.resume();
      this.emitSnapshot();
    } else {
      this.pendingLaunch = {
        mode: 'arcade',
        levelId: 1,
        difficulty: this.difficulty,
        autoStart: true,
      };
      this.restoreNormalSpeed();
      this.scene.restart();
    }
  }

  public startCampaignLevel(levelId: number, diff: Difficulty, progress: CampaignProgress): void {
    const safeLevel = Math.max(1, Math.min(120, levelId));
    this.difficulty = diff;
    soundEngine.init();
    soundEngine.startMusic();
    this.pendingLaunch = {
      mode: 'campaign',
      levelId: safeLevel,
      difficulty: diff,
      progress,
      autoStart: true,
    };
    this.restoreNormalSpeed();
    this.scene.restart();
  }

  public returnToTitle(): void {
    this.restoreNormalSpeed();
    this.pendingLaunch = {
      mode: 'arcade',
      levelId: 1,
      difficulty: this.difficulty,
      autoStart: false,
    };
    this.scene.restart();
  }

  public togglePause(): void {
    if (this.cutscenePaused) return;
    if (this.phase === 'playing' && !this.inRescue) {
      this.phase = 'paused';
      this.physics.pause();
      this.emitSnapshot();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.physics.resume();
      this.emitSnapshot();
    }
  }

  public setCutscenePaused(paused: boolean): void {
    this.cutscenePaused = paused;
    if (!this.physics) return;
    if (paused) {
      this.physics.pause();
    } else if (this.phase === 'playing') {
      this.physics.resume();
    }
  }

  public restartGame(diff?: Difficulty): void {
    if (diff) this.difficulty = diff;
    this.restoreNormalSpeed();
    this.pendingLaunch = {
      mode: this.mode,
      levelId: this.campaignLevel,
      difficulty: this.difficulty,
      progress: this.campaignProgress,
      autoStart: true,
    };
    this.scene.restart();
  }

  private createParallaxWorld(): void {
    this.bgSky = this.add.image(0, 0, 'sky').setOrigin(0, 0).setScrollFactor(0).setDepth(0);
    this.bgSky.displayWidth = GAME_WIDTH;

    this.bgClouds = this.add
      .tileSprite(0, 20, GAME_WIDTH, 220, 'clouds')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(5);

    this.bgPalaceFar = this.add
      .tileSprite(0, 88, GAME_WIDTH, 380, 'palace_far')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(10);

    // 12 Distinct Architectural District Backdrops anchored to world coordinates with parallax depth
    this.districtChunks = [];
    DISTRICTS.forEach((d) => {
      const span = d.endX - d.startX;
      const numPanels = Math.max(2, Math.ceil(span / 680));
      for (let i = 0; i < numPanels; i++) {
        const wx = d.startX + (i + 0.5) * (span / numPanels);
        const panel = this.add
          .image(wx, GROUND_Y, `district_bg_${d.index}`)
          .setOrigin(0.5, 1)
          .setDepth(18)
          .setAlpha(0.95);
        this.districtChunks.push({ sprite: panel, worldX: wx });
      }
    });

    this.bgPalaceMid = this.add
      .tileSprite(0, 148, GAME_WIDTH, 320, 'palace_mid')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(22)
      .setAlpha(0.32);

    this.bgFog = this.add
      .tileSprite(0, 360, GAME_WIDTH, 180, 'palace_fog')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(35);

    // Animated Landmarks: Lanterns, Banners, Fountains, Palm Trees
    if (!this.anims.exists('fountain_flow')) {
      this.anims.create({
        key: 'fountain_flow',
        frames: [{ key: 'prop_fountain_0' }, { key: 'prop_fountain_1' }],
        frameRate: 5,
        repeat: -1,
      });
    }
    LANDMARKS.forEach((lm, idx) => {
      if (lm.kind === 'fountain') {
        const ft = this.add.sprite(lm.x, lm.y, 'prop_fountain_0').setOrigin(0.5, 1).setDepth(32);
        ft.anims.play('fountain_flow');
      } else {
        const img = this.add.image(lm.x, lm.y, `prop_${lm.kind}`).setOrigin(0.5, 1).setDepth(31);
        if (lm.kind.startsWith('banner_') || lm.kind.startsWith('palm_')) {
          this.tweens.add({
            targets: img,
            angle: { from: -2.2, to: 2.2 },
            duration: 2100 + (idx % 4) * 320,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.inOut',
          });
        } else if (lm.kind.startsWith('lantern_')) {
          const glow = this.add
            .image(lm.x + 12, lm.y - 86, 'glow_soft')
            .setDepth(32)
            .setScale(0.75)
            .setAlpha(0.45)
            .setBlendMode(Phaser.BlendModes.ADD);
          this.tweens.add({
            targets: glow,
            alpha: { from: 0.3, to: 0.58 },
            scale: { from: 0.68, to: 0.86 },
            duration: 1300 + (idx % 3) * 250,
            yoyo: true,
            repeat: -1,
          });
        }
      }
    });

    // Floating golden palace fireflies / magic dust
    this.fireflies = [];
    for (let i = 0; i < 36; i++) {
      const fx = Math.random() * GAME_WIDTH;
      const fy = 60 + Math.random() * (GAME_HEIGHT - 120);
      const sp = this.add
        .image(fx, fy, 'spark_diamond')
        .setScrollFactor(0)
        .setDepth(40)
        .setScale(0.25 + Math.random() * 0.45)
        .setAlpha(0.35 + Math.random() * 0.5)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.fireflies.push({
        sprite: sp,
        speedX: 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        baseY: fy,
      });
    }
  }

  private createPlatformsAndHazards(): void {
    this.platforms = this.physics.add.staticGroup();

    GROUND_SEGMENTS.forEach(([x, y, w]) => {
      const p = this.add.tileSprite(x + w / 2, y + 40, w, 80, 'ground').setDepth(50);
      this.physics.add.existing(p, true);
      const body = p.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(w, 80);
      this.platforms.add(p);
    });

    FLOATING_PLATFORMS.forEach(([x, y, w]) => {
      const p = this.add.tileSprite(x + w / 2, y + 14, w, 32, 'platform').setDepth(50);
      this.physics.add.existing(p, true);
      const body = p.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(w, 18);
      body.setOffset(0, 2);
      // One-way jump-through floating platforms
      body.checkCollision.up = true;
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
      this.platforms.add(p);
    });

    this.hazards = this.physics.add.staticGroup();
    HAZARDS.forEach((h) => {
      const s = this.add.tileSprite(h.x + h.w / 2, h.y - 10, h.w, 24, 'spikes').setDepth(55);
      this.physics.add.existing(s, true);
      const body = s.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(h.w - 6, 12);
      body.setOffset(3, 10);
      this.hazards.add(s);
    });
  }

  private getPlayerAnimKey(
    base: 'idle' | 'run' | 'jump' | 'hang' | 'crouch' | 'climb' | 'attack',
    bladeState: '' | '_sheathed' | '_unarmed' = ''
  ): string {
    const outSuffix = this.equippedOutfit === 'royal' ? '' : `_${this.equippedOutfit}`;
    if (base === 'attack') return `attack${outSuffix}`;
    return `${base}${bladeState}${outSuffix}`;
  }

  private createPlayerAndAnimations(): void {
    const outPrefix = this.equippedOutfit === 'royal' ? 'k_' : `k_${this.equippedOutfit}_`;
    const startTex = !this.hasSword
      ? `${outPrefix}unarmed_stand`
      : this.swordDrawn
        ? `${outPrefix}stand`
        : `${outPrefix}sheathed_stand`;
    this.player = this.physics.add.sprite(
      this.levelStartX,
      this.levelStartY,
      startTex
    ) as Phaser.Physics.Arcade.Sprite & {
      _keepAirMomentum?: boolean;
    };
    this.player.setSize(28, 62);
    this.player.setOffset(38, 50);
    this.player.setDepth(100);
    this.player.setCollideWorldBounds(true);
    (this.player.body as Phaser.Physics.Arcade.Body).setMaxVelocity(520, 1250);
    this.player._keepAirMomentum = false;

    this.playerShieldSprite = this.add
      .image(this.player.x - 19, this.player.y - 3, `shield_${this.equippedShield}`)
      .setDepth(101);

    this.playerGlow = this.add
      .image(this.player.x, this.player.y, 'glow_soft')
      .setDepth(98)
      .setScale(1.6)
      .setAlpha(0.22)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.shieldAura = this.add
      .circle(this.player.x, this.player.y, 40, 0x38bdf8, 0.16)
      .setStrokeStyle(2, 0x7dd3fc, 0.85)
      .setDepth(106)
      .setVisible(false);

    this.worldPromptText = this.add
      .text(this.player.x, this.player.y - 60, '', {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fef3c7',
        backgroundColor: '#120829e0',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(250)
      .setVisible(false);

    if (!this.anims.exists('idle')) {
      (['royal', 'crimson', 'emerald', 'sultan'] as const).forEach((outfit) => {
        const texPre = outfit === 'royal' ? 'k_' : `k_${outfit}_`;
        const animPost = outfit === 'royal' ? '' : `_${outfit}`;
        (
          [
            { texSub: '', animSub: '' },
            { texSub: 'sheathed_', animSub: '_sheathed' },
            { texSub: 'unarmed_', animSub: '_unarmed' },
          ] as const
        ).forEach(({ texSub, animSub }) => {
          const tp = `${texPre}${texSub}`;
          this.anims.create({
            key: `idle${animSub}${animPost}`,
            frames: [{ key: `${tp}stand` }, { key: `${tp}idle1` }, { key: `${tp}idle2` }, { key: `${tp}idle3` }],
            frameRate: 5,
            repeat: -1,
          });
          this.anims.create({
            key: `run${animSub}${animPost}`,
            frames: Array.from({ length: 8 }, (_, i) => ({ key: `${tp}run${i}` })),
            frameRate: 14,
            repeat: -1,
          });
          this.anims.create({ key: `jump${animSub}${animPost}`, frames: [{ key: `${tp}jump` }] });
          this.anims.create({ key: `hang${animSub}${animPost}`, frames: [{ key: `${tp}hang` }] });
          this.anims.create({ key: `crouch${animSub}${animPost}`, frames: [{ key: `${tp}crouch` }] });
          this.anims.create({
            key: `climb${animSub}${animPost}`,
            frames: [{ key: `${tp}climb0` }, { key: `${tp}climb1` }, { key: `${tp}climb2` }],
            frameRate: 12,
            repeat: 0,
          });
        });
        this.anims.create({
          key: `attack${animPost}`,
          frames: [0, 1, 2, 3, 4].map((i) => ({ key: `${texPre}atk${i}` })),
          frameRate: 18,
          repeat: 0,
        });
      });
      (['crimson', 'emerald', 'sapphire', 'gold'] as const).forEach((breed) => {
        this.anims.create({
          key: `dragon_${breed}`,
          frames: Array.from({ length: 6 }, (_, i) => ({ key: `dragon_${breed}_${i}` })),
          frameRate: 10,
          repeat: -1,
        });
      });
      (['turquoise', 'crimson', 'obsidian'] as const).forEach((col) => {
        this.anims.create({
          key: `guard_${col}`,
          frames: Array.from({ length: 4 }, (_, i) => ({ key: `guard_${col}_${i}` })),
          frameRate: 8,
          repeat: -1,
        });
      });
      (['amethyst', 'violet', 'obsidian'] as const).forEach((col) => {
        this.anims.create({
          key: `bat_${col}`,
          frames: Array.from({ length: 4 }, (_, i) => ({ key: `bat_${col}_${i}` })),
          frameRate: 14,
          repeat: -1,
        });
      });
      this.anims.create({
        key: 'boss_fly',
        frames: Array.from({ length: 6 }, (_, i) => ({ key: `boss_fly${i}` })),
        frameRate: 10,
        repeat: -1,
      });
      this.anims.create({
        key: 'skeleton_walk',
        frames: Array.from({ length: 4 }, (_, i) => ({ key: `skeleton_${i}` })),
        frameRate: 8,
        repeat: -1,
      });
      this.anims.create({
        key: 'shadow_twin_idle',
        frames: [{ key: 'shadow_twin_0' }, { key: 'shadow_twin_1' }],
        frameRate: 6,
        repeat: -1,
      });
      this.anims.create({
        key: 'fat_guard_idle',
        frames: [{ key: 'fat_guard_0' }, { key: 'fat_guard_1' }],
        frameRate: 6,
        repeat: -1,
      });
      this.anims.create({
        key: 'jaffar_float',
        frames: [{ key: 'jaffar_0' }, { key: 'jaffar_1' }],
        frameRate: 6,
        repeat: -1,
      });
      (['snake', 'scorpion', 'spider', 'rat'] as const).forEach((ck) => {
        this.anims.create({
          key: `critter_${ck}`,
          frames: [{ key: `critter_${ck}_0` }, { key: `critter_${ck}_1` }],
          frameRate: 8,
          repeat: -1,
        });
      });
    }

    const bladeState = !this.hasSword ? '_unarmed' : this.swordDrawn ? '' : '_sheathed';
    this.player.anims.play(this.getPlayerAnimKey('idle', bladeState));
  }

  private createEntities(): void {
    const cfg = DIFFICULTY_CONFIG[this.difficulty];
    // Multi-Color Dragon Breeds
    this.dragons = this.physics.add.group();
    DRAGONS.forEach((dp) => {
      const d = this.dragons.create(dp.x, dp.y, `dragon_${dp.breed}_0`) as DragonSprite;
      d.setSize(64, 44).setOffset(63, 50).setDepth(90);
      (d.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      d._dir = dp.dir;
      d._baseY = dp.y;
      d._ph = Math.random() * 6;
      d._breed = dp.breed;
      const mhp = dp.breed === 'gold' ? cfg.dragonHp + 1 : cfg.dragonHp;
      d._hp = mhp;
      d._maxHp = mhp;
      d._stun = 0;
      d._charge = 0;
      d._dashTimer = 0;
      d._fireTimer = 1800 + Math.random() * 900;
      d._state = 'patrol';
      d._origin = dp.x;
      d.anims.play(`dragon_${dp.breed}`);
    });

    // Armored Palace Guards (ground patrollers)
    this.guards = this.physics.add.group();
    GUARDS.forEach((gp) => {
      const g = this.guards.create(gp.x, gp.y, `guard_${gp.color}_0`) as GuardSprite;
      g.setSize(28, 58).setOffset(28, 32).setDepth(88);
      g._dir = 1;
      g._minX = gp.minX;
      g._maxX = gp.maxX;
      g._hp = cfg.guardHp;
      g._maxHp = cfg.guardHp;
      g._stun = 0;
      g._windupTimer = 0;
      g._lungeTimer = 0;
      g._blockTimer = 0;
      g._openTimer = 0;
      g._retreatTimer = 0;
      g._blocksCount = 0;
      g._paceTimer = 0;
      g._paceDir = 1;
      g._evadeTimer = 0;
      g._evadeCooldown = 0;
      g._color = gp.color;
      g.anims.play(`guard_${gp.color}`);
    });

    // Shadow Crescent Bats (aerial swoopers)
    this.bats = this.physics.add.group();
    BATS.forEach((bp) => {
      const b = this.bats.create(bp.x, bp.y, `bat_${bp.color}_0`) as BatSprite;
      b.setSize(34, 24).setOffset(21, 16).setDepth(91);
      (b.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      b._baseY = bp.y;
      b._originX = bp.x;
      b._ph = Math.random() * 6;
      b._hp = cfg.batHp;
      b._maxHp = cfg.batHp;
      b._stun = 0;
      b._swoopTimer = 0;
      b._swoopCooldown = 0;
      b._state = 'hover';
      b._color = bp.color;
      b.anims.play(`bat_${bp.color}`);
    });

    // Stone & Jewel Gargoyles (perched fireball turrets)
    this.gargoyles = this.physics.add.group();
    GARGOYLES.forEach((gg) => {
      const s = this.gargoyles.create(gg.x, gg.y, `gargoyle_${gg.color}_0`) as GargoyleSprite;
      s.setSize(36, 54).setOffset(20, 26).setDepth(87);
      (s.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      s._hp = cfg.gargoyleHp;
      s._maxHp = cfg.gargoyleHp;
      s._stun = 0;
      s._fireTimer = 1600 + Math.random() * 1100;
      s._telegraphTimer = 0;
      s._color = gg.color;
    });

    // Boss Crimson Sultan Dragon
    const boss = this.physics.add.sprite(BOSS_SPAWN_X, cfg.bossHoverY, 'boss_fly0') as BossSprite;
    boss.setSize(110, 76).setOffset(75, 58).setDepth(92);
    (boss.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    boss._hp = cfg.bossHp;
    boss._maxHp = cfg.bossHp;
    boss._ph = 0;
    boss._state = 'idle';
    boss._stateTimer = 1800;
    boss._fireTimer = cfg.bossFireIntervalMs;
    boss._stun = 0;
    boss._phase = 1;
    boss.anims.play('boss_fly');
    this.boss = boss;

    this.fireballs = this.physics.add.group();

    // Jewel powerup items
    this.items = this.physics.add.group();
    ITEMS_DATA.forEach(([x, y, type]) => {
      const it = this.items.create(x, y, `item_${type}`) as CollectibleSprite;
      it.setDepth(80);
      (it.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      it._ph = Math.random() * 6;
      it._baseY = y;
      it._type = type;
    });

    // Jewel coins
    this.coinsPickups = this.physics.add.group();
    COIN_DATA.forEach(([x, y]) => {
      const c = this.coinsPickups.create(x, y, 'coin') as CollectibleSprite;
      c.setDepth(80);
      (c.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      c._ph = Math.random() * 6;
      c._baseY = y;
    });

    // Faceted keys
    this.keyGroup = this.physics.add.staticGroup();
    KEY_DATA.forEach((k) => {
      const key = this.keyGroup.create(k.x, k.y, `key_${k.type}`) as CollectibleSprite;
      key.setDepth(80);
      key._type = k.type;
      key._baseY = k.y;
      key._ph = Math.random() * 6;
    });

    // Jewel chests
    this.chestGroup = this.physics.add.staticGroup();
    CHEST_DATA.forEach((c) => {
      const chest = this.chestGroup.create(c.x, c.y - 22, `chest_${c.type}`) as ChestSprite;
      chest.setDepth(70);
      chest._type = c.type;
    });

    this.arrows = this.physics.add.group();
    this.reflectedBolts = this.physics.add.group();
    this.skeletons = this.physics.add.group();
    this.guillotines = this.physics.add.staticGroup();
    this.arrowTargets = this.physics.add.staticGroup();
    this.shadowTwins = this.physics.add.group();
    this.invisibleBridges = this.physics.add.staticGroup();
    this.secretWalls = this.physics.add.staticGroup();
    this.secretVases = this.physics.add.staticGroup();
    this.critters = this.physics.add.group();
    this.darts = this.physics.add.group();
    this.stonePresses = this.physics.add.group();

    // Princess & Gilded Cage
    this.cage = this.add.container(PRINCESS_X, GROUND_Y - 62).setDepth(95);
    this.cage.add(this.add.image(0, 0, 'cage'));
    this.princess = this.add.image(0, 8, 'princess').setScale(0.92);
    this.cage.add(this.princess);
    this.tweens.add({
      targets: this.princess,
      y: { from: 4, to: 12 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });

    // Checkpoints
    this.checkpoints = [];
    CHECKPOINTS.forEach(([x, y]) => {
      const f = this.add.image(x, y, 'flag').setDepth(60);
      this.checkpoints.push(f);
    });

    // Colliders & Overlaps
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.guards, this.platforms);
    this.physics.add.collider(this.coinsPickups, this.platforms);
    this.physics.add.overlap(this.player, this.dragons, (_, dg) => this.onHitDragon(dg as DragonSprite));
    this.physics.add.overlap(this.player, this.guards, (_, gd) => this.onHitGuard(gd as GuardSprite));
    this.physics.add.overlap(this.player, this.bats, (_, bt) => this.onHitBat(bt as BatSprite));
    this.physics.add.overlap(this.player, this.gargoyles, (_, gg) => this.onHitGargoyle(gg as GargoyleSprite));
    if (this.boss) {
      this.physics.add.overlap(this.player, this.boss, () => this.onHitBossCollision());
      this.physics.add.overlap(this.arrows, this.boss, (arr) =>
        this.onArrowHitBoss(arr as Phaser.Physics.Arcade.Sprite)
      );
    }
    this.physics.add.overlap(this.player, this.fireballs, (_, fb) =>
      this.onFireballHitPlayer(fb as Phaser.Physics.Arcade.Sprite)
    );
    this.physics.add.overlap(this.player, this.items, (_, it) => this.onItemPickup(it as CollectibleSprite));
    this.physics.add.overlap(this.player, this.coinsPickups, (_, c) => this.onCoinPickup(c as CollectibleSprite));
    this.physics.add.overlap(this.player, this.keyGroup, (_, k) => this.onKeyPickup(k as CollectibleSprite));
    this.physics.add.overlap(this.player, this.hazards, () => this.onHazard());
    this.physics.add.overlap(this.arrows, this.dragons, (arr, dg) =>
      this.onArrowHitDragon(arr as Phaser.Physics.Arcade.Sprite, dg as DragonSprite)
    );
    this.physics.add.overlap(this.arrows, this.guards, (arrObj, gdObj) => {
      const arr = arrObj as Phaser.Physics.Arcade.Sprite;
      const gd = gdObj as GuardSprite;
      if (!arr.active || !gd.active) return;
      const dir = arr.body && arr.body.velocity.x >= 0 ? 1 : -1;
      arr.destroy();
      this.damageGuard(gd, 1, dir);
    });
    this.physics.add.overlap(this.arrows, this.bats, (arrObj, btObj) => {
      const arr = arrObj as Phaser.Physics.Arcade.Sprite;
      const bt = btObj as BatSprite;
      if (!arr.active || !bt.active) return;
      const dir = arr.body && arr.body.velocity.x >= 0 ? 1 : -1;
      arr.destroy();
      this.damageBat(bt, 1, dir);
    });
    this.physics.add.overlap(this.arrows, this.gargoyles, (arrObj, ggObj) => {
      const arr = arrObj as Phaser.Physics.Arcade.Sprite;
      const gg = ggObj as GargoyleSprite;
      if (!arr.active || !gg.active) return;
      const dir = arr.body && arr.body.velocity.x >= 0 ? 1 : -1;
      arr.destroy();
      this.damageGargoyle(gg, 1, dir);
    });
  }

  private createInput(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    this.cursors = kb.createCursorKeys();
    this.kJ = kb.addKey('J');
    this.kK = kb.addKey('K');
    this.kShift = kb.addKey('SHIFT');
    this.kQ = kb.addKey('Q');
    this.kE = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.kF = kb.addKey('F');
    this.kSpace = kb.addKey('SPACE');
    this.kW = kb.addKey('W');
    this.kA = kb.addKey('A');
    this.kS = kb.addKey('S');
    this.kD = kb.addKey('D');
    this.k1 = kb.addKey(Phaser.Input.Keyboard.KeyCodes.ONE);
    this.k2 = kb.addKey(Phaser.Input.Keyboard.KeyCodes.TWO);
    this.k3 = kb.addKey(Phaser.Input.Keyboard.KeyCodes.THREE);
    this.k4 = kb.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR);

    this.input.mouse?.disableContextMenu();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.phase !== 'playing' || this.inRescue) return;
      if (p.leftButtonDown() && !p.wasTouch) {
        this.tryAttack();
      }
    });
  }

  private triggerSlowMo(realMs: number): void {
    this.slowMoRealMs = Math.max(this.slowMoRealMs, realMs);
    this.physics.world.timeScale = 2.6;
    this.tweens.timeScale = 0.38;
    this.time.timeScale = 0.38;
  }

  private restoreNormalSpeed(): void {
    this.slowMoRealMs = 0;
    if (this.physics?.world) this.physics.world.timeScale = 1;
    if (this.tweens) this.tweens.timeScale = 1;
    if (this.time) this.time.timeScale = 1;
  }

  private addCombo(points: number): void {
    this.combo++;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    this.comboTimerMs = this.comboWindowMs;
    this.score += points * Math.min(5, this.combo);
    if (this.combo >= 2) {
      this.setKnightMood('fierce', 1500);
    }
  }

  private setKnightMood(mood: ReactionMood, durationMs = 1600): void {
    this.knightMood = mood;
    this.moodResetTimer = durationMs;
  }

  private princessCheerReaction(): void {
    this.princessMood = 'happy';
    this.princess?.setTexture('princess_happy');
    for (let i = 0; i < 6; i++) {
      const p = this.add
        .image(PRINCESS_X + (Math.random() - 0.5) * 44, GROUND_Y - 76, 'spark_diamond')
        .setDepth(120)
        .setTint(0xf472b6)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: p,
        y: p.y - 50 - Math.random() * 40,
        alpha: 0,
        scale: 0.4,
        duration: 900,
        onComplete: () => p.destroy(),
      });
    }
    this.time.delayedCall(1800, () => {
      if (this.phase === 'playing' && this.princess?.active) {
        this.princessMood = 'calm';
        this.princess.setTexture('princess');
      }
    });
  }

  private spawnJewelBurst(x: number, y: number, color: number, count = 16): void {
    for (let i = 0; i < count; i++) {
      const sp = this.add
        .image(x, y, i % 2 === 0 ? 'spark_diamond' : 'glow_soft')
        .setDepth(200)
        .setTint(color)
        .setScale(0.35 + Math.random() * 0.55)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: sp,
        x: x + (Math.random() - 0.5) * 180,
        y: y + (Math.random() - 0.5) * 180,
        alpha: 0,
        scale: 0,
        duration: 420 + Math.random() * 260,
        onComplete: () => sp.destroy(),
      });
    }
  }

  private spawnShockwave(x: number, y: number, color: number, maxScale = 4): void {
    const ring = this.add
      .circle(x, y, 22, color, 0.25)
      .setStrokeStyle(3, color, 0.95)
      .setDepth(198)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({
      targets: ring,
      scale: maxScale,
      alpha: 0,
      duration: 340,
      ease: 'Cubic.out',
      onComplete: () => ring.destroy(),
    });
  }

  private tryAttack(): void {
    if (this.attackTimer > 0 || this.rollTimer > 0) return;
    if (!this.hasSword) {
      if (this.unarmedHintCooldown <= 0) {
        this.unarmedHintCooldown = 1400;
        soundEngine.playLockedChest();
        this.callbacks.onBanner('unarmedHintMsg', 'ruby');
      }
      return;
    }
    if (this.weapon === 'sword' && !this.swordDrawn) {
      this.swordDrawn = true;
      soundEngine.playSheatheToggle(true);
      this.emitSnapshot();
    }
    if (this.weapon === 'sword') this.swordAttack();
    else this.bowAttack();
  }

  private swordAttack(): void {
    this.attackTimer = this.equippedSword === 'scimitar' ? 215 : 260;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (body.blocked.down || body.touching.down) {
      this.player.setVelocityX(0);
    }
    this.player.anims.play(this.getPlayerAnimKey('attack'), true);
    const buffed = this.swordBuffMs > 0 || this.equippedSword === 'flame' || this.equippedSword === 'dawn';
    soundEngine.playSword(buffed);

    const slashX = this.player.x + this.facing * 72;
    const slashY = this.player.y - 4;
    const slash = this.add.graphics({ x: slashX, y: slashY }).setDepth(150).setBlendMode(Phaser.BlendModes.ADD);
    const primaryCol =
      this.swordBuffMs > 0
        ? 0x38bdf8
        : this.equippedSword === 'flame'
          ? 0xf97316
          : this.equippedSword === 'dawn'
            ? 0x38bdf8
            : this.equippedSword === 'scimitar'
              ? 0xe0f2fe
              : 0xfbbf24;
    slash.lineStyle(this.equippedSword === 'dawn' ? 11 : 9, primaryCol, 0.95);
    slash.beginPath();
    if (this.facing > 0) slash.arc(0, 0, 64, -Math.PI * 0.48, Math.PI * 0.48, false);
    else slash.arc(0, 0, 64, Math.PI * 0.52, Math.PI * 1.48, false);
    slash.strokePath();

    slash.lineStyle(3, 0xffffff, 1);
    slash.beginPath();
    if (this.facing > 0) slash.arc(0, 0, 52, -Math.PI * 0.4, Math.PI * 0.4, false);
    else slash.arc(0, 0, 52, Math.PI * 0.6, Math.PI * 1.4, false);
    slash.strokePath();

    this.tweens.add({
      targets: slash,
      x: slashX + this.facing * 24,
      alpha: 0,
      scaleX: 1.28,
      scaleY: 1.22,
      duration: 210,
      onComplete: () => slash.destroy(),
    });
    if (this.equippedSword === 'flame') {
      this.spawnJewelBurst(slashX + this.facing * 12, slashY, 0xf97316, 10);
    }

    const counterBonus = this.counterStrikeMs > 0 ? 1 : 0;
    const isCounter = this.counterStrikeMs > 0;
    if (isCounter) this.counterStrikeMs = 0;

    const dmg =
      (this.swordBuffMs > 0 ? 2 : 1) +
      (this.hasDawnBlade || this.equippedSword === 'dawn' ? 1 : 0) +
      counterBonus;
    if (isCounter) {
      this.spawnShockwave(slashX, slashY, 0xfde047, 3.4);
    }
    const hx = this.player.x + this.facing * 78;
    const hy = this.player.y;
    let hit = false;

    this.dragons.getChildren().slice().forEach((obj) => {
      const dg = obj as DragonSprite;
      if (Math.abs(dg.x - hx) < 112 && Math.abs(dg.y - hy) < 92) {
        hit = true;
        this.damageDragon(dg, dmg, this.facing);
      }
    });

    this.guards.getChildren().slice().forEach((obj) => {
      const gd = obj as GuardSprite;
      if (Math.abs(gd.x - hx) < 94 && Math.abs(gd.y - hy) < 88) {
        hit = true;
        const guardFacingPlayer = (this.player.x < gd.x && gd._dir < 0) || (this.player.x > gd.x && gd._dir > 0);
        const canEvade =
          guardFacingPlayer &&
          !isCounter &&
          gd._stun <= 0 &&
          gd._windupTimer <= 0 &&
          gd._openTimer <= 0 &&
          gd._evadeCooldown <= 0 &&
          Math.random() < 0.30;
        const canGuardBlock =
          guardFacingPlayer &&
          !isCounter &&
          gd._stun <= 0 &&
          gd._windupTimer <= 0 &&
          gd._openTimer <= 0 &&
          (gd._blockTimer > 0 || gd._retreatTimer > 0 || gd._blocksCount < 2);
        if (canEvade) {
          gd._evadeTimer = 260;
          gd._evadeCooldown = 1900;
          gd._blockTimer = 0;
          gd._retreatTimer = 0;
          gd.setTexture(`guard_${gd._color}_block`);
          soundEngine.playPlatePress();
          this.spawnJewelBurst(gd.x, gd.y + 20, 0x94a3b8, 6);
        } else if (canGuardBlock) {
          gd._blocksCount++;
          gd.setTexture(`guard_${gd._color}_block`);
          soundEngine.playBladeClash();
          const clashX = (this.player.x + gd.x) * 0.5;
          this.spawnJewelBurst(clashX, gd.y - 10, 0xfef08a, 14);
          this.spawnShockwave(clashX, gd.y - 10, 0xfbbf24, 2.5);
          this.player.setVelocityX(-this.facing * 155);
          if (gd._blocksCount >= 2) {
            gd._blocksCount = 0;
            gd._blockTimer = 0;
            gd._retreatTimer = 260;
          } else {
            gd._blockTimer = 460;
          }
          if (this.guardBlockedHintCooldown <= 0) {
            this.guardBlockedHintCooldown = 2800;
            this.callbacks.onBanner('guardBlockedMsg', 'silver');
          }
        } else {
          gd._blocksCount = 0;
          gd._blockTimer = 0;
          gd._retreatTimer = 0;
          gd._evadeTimer = 0;
          gd._openTimer = 0;
          this.damageGuard(gd, dmg, this.facing);
        }
      }
    });

    this.bats.getChildren().slice().forEach((obj) => {
      const bt = obj as BatSprite;
      if (Math.abs(bt.x - hx) < 92 && Math.abs(bt.y - hy) < 88) {
        hit = true;
        this.damageBat(bt, dmg, this.facing);
      }
    });

    this.gargoyles.getChildren().slice().forEach((obj) => {
      const gg = obj as GargoyleSprite;
      if (Math.abs(gg.x - hx) < 94 && Math.abs(gg.y - hy) < 88) {
        hit = true;
        this.damageGargoyle(gg, dmg, this.facing);
      }
    });

    this.skeletons?.getChildren().slice().forEach((obj) => {
      const sk = obj as SkeletonSprite;
      if (!sk.active || sk._collapsed) return;
      if (Math.abs(sk.x - hx) < 96 && Math.abs(sk.y - hy) < 88) {
        hit = true;
        this.damageSkeleton(sk, this.facing);
      }
    });

    this.shadowTwins?.getChildren().slice().forEach((obj) => {
      const st = obj as ShadowTwinSprite;
      if (!st.active || st._merged) return;
      if (Math.abs(st.x - hx) < 96 && Math.abs(st.y - hy) < 88) {
        hit = true;
        if (st._mode === 'reflect' || st._mode === 'merge') {
          this.callbacks.onBanner('shadowReflectMsg', 'sapphire');
          this.applyEnemyDamage(st.x, 1, 'combat');
        } else {
          this.spawnJewelBurst(st.x, st.y, 0xa855f7, 18);
          st.destroy();
        }
      }
    });

    if (this.boss && this.boss.active && this.bossActive) {
      if (Math.abs(this.boss.x - hx) < 145 && Math.abs(this.boss.y - hy) < 118) {
        hit = true;
        this.damageBoss(dmg, this.facing, false, isCounter);
      }
    }

    this.chestGroup.getChildren().slice().forEach((obj) => {
      const ch = obj as ChestSprite;
      if (Math.abs(ch.x - hx) < 110 && Math.abs(ch.y - hy) < 88) {
        this.tryOpenChest(ch);
        hit = true;
      }
    });

    this.specialChests?.getChildren().slice().forEach((obj) => {
      const sc = obj as SpecialChestSprite;
      if (!sc.active || sc._opened) return;
      if (Math.abs(sc.x - hx) < 110 && Math.abs(sc.y - hy) < 88) {
        this.tryOpenSpecialChest(sc);
        hit = true;
      }
    });

    this.critters?.getChildren().slice().forEach((obj) => {
      const cr = obj as CritterSprite;
      if (!cr.active || cr._state === 'hidden') return;
      if (Math.abs(cr.x - hx) < 92 && Math.abs(cr.y - hy) < 88) {
        hit = true;
        this.damageCritter(cr, dmg, this.facing);
      }
    });

    this.secretVases?.getChildren().slice().forEach((obj) => {
      const vase = obj as SecretVaseSprite;
      if (!vase.active || vase._broken) return;
      if (Math.abs(vase.x - hx) < 92 && Math.abs(vase.y - hy) < 86) {
        hit = true;
        this.breakSecretVase(vase);
      }
    });

    this.secretWalls?.getChildren().slice().forEach((obj) => {
      const sw = obj as SecretWallSprite;
      if (!sw.active || sw._broken) return;
      if (Math.abs(sw.x - hx) < 90 && Math.abs(sw.y - hy) < 100) {
        this.revealSecretWall(sw);
        hit = true;
      }
    });

    if (hit) {
      this.cameras.main.shake(150, 0.011);
    }
  }

  private bowAttack(): void {
    this.attackTimer = 280;
    this.player.anims.play(this.getPlayerAnimKey('attack'), true);
    soundEngine.playBow();

    const arrow = this.arrows.create(
      this.player.x + this.facing * 26,
      this.player.y - 5,
      'arrow'
    ) as Phaser.Physics.Arcade.Sprite;
    arrow.setFlipX(this.facing < 0);
    arrow.setDepth(150);
    (arrow.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    arrow.setVelocity(this.facing * 840, -25);
    this.time.delayedCall(2200, () => {
      if (arrow.active) arrow.destroy();
    });
  }

  private damageDragon(dg: DragonSprite, dmg: number, dir: number): void {
    dg._hp -= dmg;
    dg.setTint(0xffffff);
    this.time.delayedCall(90, () => {
      if (dg.active) dg.clearTint();
    });
    dg.x += dir * 44;
    this.addCombo(50);
    const burstMap: Record<DragonBreed, number> = {
      crimson: 0xff5533,
      emerald: 0x34d399,
      sapphire: 0x38bdf8,
      gold: 0xfacc15,
    };
    this.spawnJewelBurst(dg.x, dg.y, burstMap[dg._breed], 18);

    if (dg._hp <= 0) {
      this.killEnemy(dg, burstMap[dg._breed], 150);
    } else {
      dg._stun = 480;
      soundEngine.playHitEnemy(this.combo);
    }
  }

  private damageGuard(gd: GuardSprite, dmg: number, dir: number): void {
    gd._hp -= dmg;
    gd.setTint(0xffffff);
    this.time.delayedCall(90, () => {
      if (gd.active) gd.clearTint();
    });
    gd.x = Phaser.Math.Clamp(gd.x + dir * 28, gd._minX, gd._maxX);
    this.addCombo(45);
    const burstCol = gd._color === 'turquoise' ? 0x2dd4bf : gd._color === 'crimson' ? 0xfb7185 : 0xf97316;
    this.spawnJewelBurst(gd.x, gd.y, burstCol, 14);
    if (gd._hp <= 0) {
      this.killEnemy(gd, burstCol, 130);
    } else {
      gd._stun = 420;
      gd._windupTimer = 0;
      soundEngine.playHitEnemy(this.combo);
    }
  }

  private damageBat(bt: BatSprite, dmg: number, dir: number): void {
    bt._hp -= dmg;
    bt.setTint(0xffffff);
    this.time.delayedCall(90, () => {
      if (bt.active) bt.clearTint();
    });
    bt.x += dir * 32;
    this.addCombo(40);
    const burstCol = bt._color === 'amethyst' ? 0xa855f7 : bt._color === 'violet' ? 0x818cf8 : 0xfb7185;
    this.spawnJewelBurst(bt.x, bt.y, burstCol, 14);
    if (bt._hp <= 0) {
      this.killEnemy(bt, burstCol, 110);
    } else {
      bt._stun = 360;
      soundEngine.playHitEnemy(this.combo);
    }
  }

  private damageGargoyle(gg: GargoyleSprite, dmg: number, dir: number): void {
    gg._hp -= dmg;
    gg.setTint(0xffffff);
    this.time.delayedCall(90, () => {
      if (gg.active) gg.clearTint();
    });
    this.addCombo(55);
    const burstCol = gg._color === 'jade' ? 0x34d399 : gg._color === 'sandstone' ? 0xfbbf24 : 0xfb7185;
    this.spawnJewelBurst(gg.x + dir * 6, gg.y, burstCol, 16);
    if (gg._hp <= 0) {
      this.killEnemy(gg, burstCol, 140);
    } else {
      gg._stun = 400;
      soundEngine.playHitEnemy(this.combo);
    }
  }

  private killEnemy(enemy: Phaser.Physics.Arcade.Sprite, burstColor: number, bonusScore: number): void {
    this.dragonsSlain++;
    this.addCombo(bonusScore);
    const shouldSlowMo = this.combo >= 3;
    soundEngine.playKillDragon(shouldSlowMo);

    this.spawnJewelBurst(enemy.x, enemy.y, burstColor, 24);
    this.spawnShockwave(enemy.x, enemy.y, burstColor, shouldSlowMo ? 5 : 3.2);
    this.cameras.main.shake(220, shouldSlowMo ? 0.018 : 0.014);

    if (shouldSlowMo) {
      this.triggerSlowMo(340);
    }
    enemy.destroy();
    this.emitSnapshot();
  }

  private damageBoss(dmg: number, dir: number, fromArrow = false, bypassBlock = false): void {
    if (!this.boss || !this.boss.active) return;
    // Fat Master Guard blocks frontal melee strikes — must roll behind him or counter-strike!
    if (this.boss._kind === 'fat_guard' && !fromArrow && !bypassBlock) {
      const bossFacesPlayer = (this.player.x < this.boss.x && this.boss.flipX) || (this.player.x > this.boss.x && !this.boss.flipX);
      if (bossFacesPlayer) {
        soundEngine.playShieldDeflect();
        this.spawnJewelBurst(this.boss.x - dir * 24, this.boss.y, 0x38bdf8, 12);
        if (this.fatGuardHintCooldown <= 0) {
          this.fatGuardHintCooldown = 1600;
          this.callbacks.onBanner('fatGuardHintMsg', 'sapphire');
        }
        return;
      }
    }

    this.boss._hp = Math.max(0, this.boss._hp - dmg);
    this.boss.setTint(0xffffff);
    this.time.delayedCall(95, () => {
      if (this.boss?.active) this.boss.clearTint();
    });
    const minX = this.boss._arenaMinX ?? (BOSS_ARENA_TRIGGER_X + 120);
    const maxX = this.boss._arenaMaxX ?? (PRINCESS_X - 140);
    this.boss.x = Phaser.Math.Clamp(this.boss.x + dir * 24, minX, maxX);
    this.addCombo(100);
    this.spawnJewelBurst(this.boss.x, this.boss.y, 0xfbbf24, 22);
    soundEngine.playHitEnemy(this.combo);

    if (this.boss._hp > 0 && this.boss._hp <= Math.ceil(this.boss._maxHp / 2) && this.boss._phase === 1) {
      this.boss._phase = 2;
      soundEngine.playBossRoar();
      this.triggerSlowMo(320);
      this.spawnShockwave(this.boss.x, this.boss.y, 0xf43f5e, 5.5);
      this.callbacks.onBanner('bossEnraged', 'ruby');
      this.princessCheerReaction();
    }

    if (this.boss._hp <= 0) {
      this.defeatBoss();
    }
    this.emitSnapshot();
  }

  private defeatBoss(): void {
    if (!this.boss) return;
    const bx = this.boss.x;
    const by = this.boss.y;
    const bossKind = this.boss._kind;
    this.bossDefeated = true;
    this.bossActive = false;
    this.dragonsSlain++;
    this.addCombo(600);
    soundEngine.playKillDragon(true);
    this.triggerSlowMo(720);

    this.spawnJewelBurst(bx, by, 0xfbbf24, 42);
    this.spawnShockwave(bx, by, 0xfde047, 7);
    this.cameras.main.shake(380, 0.024);
    this.cameras.main.flash(260, 255, 225, 130);

    for (let i = 0; i < 16; i++) {
      const c = this.coinsPickups.create(bx, by, 'coin') as CollectibleSprite;
      c.setDepth(80);
      (c.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
      c.setBounce(0.45, 0.45);
      c.setVelocity((Math.random() - 0.5) * 420, -240 - Math.random() * 280);
    }

    this.boss.destroy();
    this.boss = null;
    this.fireballs.clear(true, true);

    if (this.mode === 'campaign') {
      if (bossKind === 'jaffar') {
        this.callbacks.onBanner('jaffarDefeatedMsg', 'gold');
      } else if (bossKind === 'sultan_dragon') {
        this.callbacks.onBanner('bossDefeated', 'gold');
      } else {
        this.callbacks.onBanner('chapterBossDefeatedMsg', 'gold');
      }
      if (!this.exitGateRequiresKey) {
        this.exitGateOpen = true;
        this.exitGate?.setTexture('exit_gate_open');
        this.exitGateKeyBadge?.setVisible(false);
      }
    } else {
      this.callbacks.onBanner('bossDefeated', 'gold');
    }
    this.princessCheerReaction();
    this.emitSnapshot();
  }

  private onArrowHitDragon(arrow: Phaser.Physics.Arcade.Sprite, dg: DragonSprite): void {
    if (!arrow.active || !dg.active) return;
    const dir = arrow.body && arrow.body.velocity.x >= 0 ? 1 : -1;
    arrow.destroy();
    this.damageDragon(dg, 1, dir);
  }

  private onArrowHitBoss(arrow: Phaser.Physics.Arcade.Sprite): void {
    if (!arrow.active || !this.boss || !this.boss.active || !this.bossActive) return;
    const dir = arrow.body && arrow.body.velocity.x >= 0 ? 1 : -1;
    arrow.destroy();
    this.damageBoss(1, dir, true);
  }

  private tryOpenChest(chest: ChestSprite): void {
    const type = chest._type;
    const cx = chest.x;
    const cy = chest.y;

    if (type === 'simple') {
      const amt = 5 + Math.floor(Math.random() * 6);
      this.breakChest(cx, cy, amt, false);
      chest.destroy();
      return;
    }

    if (this.keys[type] > 0) {
      this.keys[type]--;
      const amts = { bronze: 15, silver: 25, gold: 45 };
      const count = amts[type] + Math.floor(Math.random() * 10);
      this.breakChest(cx, cy, count, true);
      chest.destroy();
      this.callbacks.onBanner(
        'chestCoinsMsg',
        type === 'gold' ? 'gold' : type === 'silver' ? 'silver' : 'bronze',
        `+${count}`
      );
      this.emitSnapshot();
    } else {
      soundEngine.playLockedChest();
      const keyLabel = type === 'bronze' ? 'keyBronze' : type === 'silver' ? 'keySilver' : 'keyGold';
      this.callbacks.onBanner(
        'needKeyMsg',
        type === 'gold' ? 'gold' : type === 'silver' ? 'silver' : 'bronze',
        keyLabel
      );
      this.tweens.add({ targets: chest, y: chest.y - 6, duration: 70, yoyo: true });
    }
  }

  private breakChest(cx: number, cy: number, numCoins: number, isLocked: boolean): void {
    soundEngine.playChest(isLocked);
    this.addCombo(isLocked ? 120 : 40);
    for (let i = 0; i < numCoins; i++) {
      const c = this.coinsPickups.create(cx, cy - 10, 'coin') as CollectibleSprite;
      c.setDepth(80);
      (c.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
      c.setBounce(0.42, 0.42);
      c.setVelocity((Math.random() - 0.5) * 340, -210 - Math.random() * 280);
      this.time.delayedCall(9500, () => {
        if (c.active) c.destroy();
      });
    }
    this.spawnJewelBurst(cx, cy, isLocked ? 0xfacc15 : 0xd97706, 20);
    this.cameras.main.shake(isLocked ? 190 : 100, isLocked ? 0.01 : 0.005);
  }

  private onHitDragon(dg: DragonSprite): void {
    if (this.invTimer > 0 || this.attackTimer > 0 || this.rollTimer > 0) return;
    if (dg._state === 'stun') return;
    this.applyEnemyDamage(dg.x, 1);
  }

  private onHitGuard(gd: GuardSprite): void {
    if (this.invTimer > 0 || this.attackTimer > 0 || this.rollTimer > 0) return;
    if (gd._stun > 0) return;
    const result = this.applyEnemyDamage(gd.x, 1);
    if (result === 'parried') {
      gd._stun = 1150;
      gd._windupTimer = 0;
      gd._lungeTimer = 0;
      gd._blockTimer = 0;
      gd._retreatTimer = 0;
      gd._evadeTimer = 0;
      gd._openTimer = 650;
      gd._blocksCount = 0;
      gd.clearTint();
      gd.anims.play(`guard_${gd._color}`, true);
      const pushDir = gd.x >= this.player.x ? 1 : -1;
      gd.x = Phaser.Math.Clamp(gd.x + pushDir * 36, gd._minX, gd._maxX);
    }
  }

  private onHitBat(bt: BatSprite): void {
    if (this.invTimer > 0 || this.attackTimer > 0 || this.rollTimer > 0) return;
    if (bt._stun > 0) return;
    this.applyEnemyDamage(bt.x, 1);
  }

  private onHitGargoyle(gg: GargoyleSprite): void {
    if (this.invTimer > 0 || this.attackTimer > 0 || this.rollTimer > 0) return;
    if (gg._stun > 0) return;
    this.applyEnemyDamage(gg.x, 1);
  }

  private onHitBossCollision(): void {
    if (!this.boss || !this.boss.active || !this.bossActive) return;
    if (this.invTimer > 0 || this.attackTimer > 0 || this.rollTimer > 0) return;
    const result = this.applyEnemyDamage(this.boss.x, 1);
    if (result === 'parried') {
      this.boss._stun = 950;
    }
  }

  private onFireballHitPlayer(fb: Phaser.Physics.Arcade.Sprite): void {
    if (!fb.active) return;
    const fx = fb.x;
    const fy = fb.y;
    const fromFront = (fx - this.player.x) * this.facing > 0;
    fb.destroy();

    if (this.rollTimer > 0) return;
    if (this.shieldBuffMs > 0 || (this.shieldActive && fromFront)) {
      soundEngine.playShieldDeflect();
      this.spawnJewelBurst(fx, fy, 0x38bdf8, 12);
      const canReflect =
        this.hasSilverShield || this.equippedShield === 'silver' || this.equippedShield === 'aegis';
      if (canReflect && this.shieldActive && fromFront && this.reflectedBolts) {
        const bolt = this.reflectedBolts.create(
          this.player.x + this.facing * 26,
          this.player.y - 6,
          'fireball_gold'
        ) as Phaser.Physics.Arcade.Sprite;
        bolt.setDepth(148).setBlendMode(Phaser.BlendModes.ADD);
        (bolt.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
        bolt.setVelocity(this.facing * 560, 0);
        this.time.delayedCall(2200, () => {
          if (bolt.active) bolt.destroy();
        });
      }
      return;
    }

    this.applyEnemyDamage(fx, 1);
  }

  private applyEnemyDamage(
    sourceX: number,
    amount: number,
    reason: 'combat' | 'hazard' = 'combat'
  ): 'hit' | 'blocked' | 'parried' {
    if (this.shieldBuffMs > 0) {
      soundEngine.playShieldDeflect();
      this.spawnJewelBurst(this.player.x + this.facing * 20, this.player.y, 0xfde047, 14);
      return 'blocked';
    }

    const fromFront = (sourceX - this.player.x) * this.facing > 0;
    const parryWindow = this.equippedShield === 'aegis' ? 300 : 240;
    if (reason === 'combat' && this.shieldActive && fromFront) {
      const isParry = this.time.now - this.shieldRaisedAt <= parryWindow;
      if (isParry) {
        soundEngine.playParryClang();
        this.counterStrikeMs = 1400;
        this.invTimer = Math.max(this.invTimer, 420);
        this.addCombo(75);
        this.player.setVelocityX(-this.facing * 75);
        this.spawnJewelBurst(this.player.x + this.facing * 26, this.player.y - 6, 0xfde047, 22);
        this.spawnShockwave(this.player.x + this.facing * 24, this.player.y - 4, 0xfbbf24, 3.6);
        this.cameras.main.shake(140, 0.01);
        this.callbacks.onBanner('parrySuccessMsg', 'gold');
        this.emitSnapshot();
        return 'parried';
      }
      soundEngine.playShieldDeflect();
      this.player.setVelocityX(-this.facing * 115);
      this.spawnJewelBurst(this.player.x + this.facing * 22, this.player.y, 0x38bdf8, 14);
      return 'blocked';
    }

    if (
      reason === 'combat' &&
      this.hasSword &&
      fromFront &&
      !this.isHanging &&
      !this.isClimbing &&
      this.autoBlockCooldownMs <= 0
    ) {
      let autoChance = this.hasSilverShield ? 0.42 : 0.3;
      if (this.equippedShield === 'sapphire') autoChance += 0.08;
      if (this.equippedShield === 'aegis') autoChance += 0.15;
      if (this.equippedOutfit === 'sultan') autoChance += 0.1;
      if (Math.random() < autoChance) {
        this.autoBlockCooldownMs = 1100;
        this.autoBlockFlashMs = 240;
        this.invTimer = Math.max(this.invTimer, 220);
        soundEngine.playShieldDeflect();
        this.player.setVelocityX(-this.facing * 95);
        this.spawnJewelBurst(this.player.x + this.facing * 22, this.player.y, 0x38bdf8, 14);
        if (this.autoBlockBannerCooldown <= 0) {
          this.autoBlockBannerCooldown = 2600;
          this.callbacks.onBanner('autoBlockMsg', 'sapphire');
        }
        return 'blocked';
      }
    }

    const dir = this.player.x < sourceX ? -1 : 1;
    if (reason === 'hazard') {
      this.player.setVelocityY(-430);
    } else {
      this.player.setVelocityX(dir * 260);
      this.player.setVelocityY(-300);
    }

    this.hp = Math.max(0, this.hp - amount);
    this.invTimer = 1250;
    this.combo = 0;
    this.comboTimerMs = 0;
    this.setKnightMood('hurt', 1400);
    soundEngine.playHurt();
    this.cameras.main.shake(180, 0.012);
    this.emitSnapshot();

    if (this.hp <= 0) {
      if (this.continuesLeft > 0) {
        this.continuesLeft--;
        this.respawnAtCheckpoint();
      } else {
        this.triggerGameOver(reason);
      }
    }
    return 'hit';
  }

  private onItemPickup(it: CollectibleSprite): void {
    if (!it.active) return;
    const type = it._type as ItemType;
    const ix = it.x;
    const iy = it.y;
    it.destroy();
    soundEngine.playItem();
    this.score += 120;

    const glowMap: Record<ItemType, number> = {
      health: 0xf43f5e,
      sword: 0x38bdf8,
      shield: 0xfacc15,
      armor: 0x34d399,
    };
    this.spawnJewelBurst(ix, iy, glowMap[type], 20);
    this.cameras.main.flash(110, 255, 240, 200);
    this.setKnightMood('heroic', 1600);

    if (type === 'health') {
      if (this.hp < this.maxHp) {
        this.hp++;
        this.callbacks.onBanner('hpPlusMsg', 'ruby');
      } else {
        this.callbacks.onBanner('hpMaxMsg', 'gold');
      }
    } else if (type === 'sword') {
      this.swordBuffMs = 10000;
      this.callbacks.onBanner('swordBuffMsg', 'sapphire');
    } else if (type === 'shield') {
      this.shieldBuffMs = 10000;
      this.callbacks.onBanner('shieldBuffMsg', 'gold');
    } else if (type === 'armor') {
      this.maxHp++;
      this.hp++;
      this.callbacks.onBanner('armorBuffMsg', 'emerald');
    }
    this.emitSnapshot();
  }

  private onCoinPickup(coin: CollectibleSprite): void {
    if (!coin.active) return;
    const cx = coin.x;
    const cy = coin.y;
    coin.destroy();
    this.coins++;
    this.score += 25;
    soundEngine.playCoin(Math.max(1, this.combo));
    this.spawnJewelBurst(cx, cy, 0xfbbf24, 8);
    this.emitSnapshot();
  }

  private onKeyPickup(key: CollectibleSprite): void {
    if (!key.active) return;
    const type = key._type as KeyType;
    this.keys[type]++;
    this.score += 150;
    const kx = key.x;
    const ky = key.y;
    key.destroy();
    soundEngine.playKey();

    const col = type === 'bronze' ? 0xea580c : type === 'silver' ? 0xcbd5e1 : 0xfacc15;
    this.spawnJewelBurst(kx, ky, col, 18);
    const keyLabel = type === 'bronze' ? 'keyBronze' : type === 'silver' ? 'keySilver' : 'keyGold';
    this.callbacks.onBanner(
      'gotKeyMsg',
      type === 'gold' ? 'gold' : type === 'silver' ? 'silver' : 'bronze',
      keyLabel
    );
    this.emitSnapshot();
  }

  private onHazard(): void {
    if (this.invTimer > 0 || this.rollTimer > 0 || this.phase !== 'playing') return;
    if (this.shieldBuffMs > 0) {
      this.spawnJewelBurst(this.player.x, this.player.y, 0xfde047, 12);
      return;
    }
    this.callbacks.onBanner('spikeHitMsg', 'ruby');
    this.applyEnemyDamage(this.player.x, 1, 'hazard');
  }

  private respawnAtCheckpoint(): void {
    const rp = this.getRespawnPoint();
    this.hp = this.maxHp;
    this.invTimer = 1800;
    this.rollTimer = 0;
    this.attackTimer = 0;
    this.jumpsUsed = 0;
    this.isHanging = false;
    this.isClimbing = false;
    this.isCrouching = false;
    this.inSecretRoom = false;
    this.activeSecretArchId = null;
    this.dungeonWall?.setVisible(true);
    this.bgFog?.setVisible(true);
    this.cameras.main.setBounds(0, 0, this.activeWorldWidth, GAME_HEIGHT);
    this.fallPeakY = rp.y;
    this.wasGrounded = false;
    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    pBody.setAllowGravity(true);
    pBody.setSize(28, 62);
    pBody.setOffset(38, 50);
    pBody.reset(rp.x, rp.y);
    this.player.setVelocity(0, 0);
    this.player.clearTint();
    if (this.bossActive && !this.bossDefeated && this.boss) {
      this.bossActive = false;
      this.boss._state = 'idle';
      this.boss.setVelocity(0, 0);
      const spawnX =
        this.mode === 'campaign' && this.activeBlueprint?.chapterBoss
          ? this.activeBlueprint.chapterBoss.x
          : BOSS_SPAWN_X;
      const spawnY =
        this.mode === 'campaign' && this.activeBlueprint?.chapterBoss
          ? this.activeBlueprint.chapterBoss.y
          : DIFFICULTY_CONFIG[this.difficulty].bossHoverY;
      this.boss.setPosition(spawnX, spawnY);
      this.fireballs.clear(true, true);
    }
    soundEngine.playCheckpoint();
    this.cameras.main.flash(220, 120, 255, 190);
    this.spawnShockwave(rp.x, rp.y, 0x34d399, 4.5);
    this.spawnJewelBurst(rp.x, rp.y, 0x34d399, 24);
    this.setKnightMood('heroic', 1600);
    this.callbacks.onBanner('respawnMsg', 'emerald', `(${this.continuesLeft})`);
    this.emitSnapshot();
  }

  private getRespawnPoint(): { x: number; y: number } {
    if (this.lastCPIndex >= 0 && this.checkpoints[this.lastCPIndex]) {
      return { x: this.checkpoints[this.lastCPIndex].x, y: GROUND_Y - 80 };
    }
    return { x: this.levelStartX, y: this.levelStartY };
  }

  private startAngelRescue(): void {
    if (this.inRescue) return;
    this.inRescue = true;
    this.inSecretRoom = false;
    this.activeSecretArchId = null;
    this.dungeonWall?.setVisible(true);
    this.bgFog?.setVisible(true);
    this.isHanging = false;
    this.isClimbing = false;
    this.cameras.main.setBounds(0, 0, this.activeWorldWidth, GAME_HEIGHT);
    this.setKnightMood('heroic', 2600);
    soundEngine.playAngelRescue();
    this.callbacks.onBanner('angelRescueMsg', 'angel', `x${this.fallsLeft}`);
    this.emitSnapshot();

    const rp = this.getRespawnPoint();
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.enable = false;
    this.player.setVelocity(0, 0);

    this.cameras.main.stopFollow();
    this.cameras.main.flash(200, 255, 240, 220);

    const angel = this.add
      .image(this.player.x, -150, 'angel')
      .setDepth(500)
      .setScale(1.4)
      .setAlpha(0.96);

    this.tweens.add({
      targets: angel,
      scaleX: { from: 1.4, to: 1.48 },
      yoyo: true,
      repeat: -1,
      duration: 340,
    });

    this.tweens.add({
      targets: angel,
      y: this.player.y - 60,
      duration: 500,
      ease: 'Quad.in',
      onComplete: () => {
        this.player.setTint(0xfef08a);
        this.spawnShockwave(this.player.x, this.player.y, 0xfef08a, 4);
        this.spawnJewelBurst(this.player.x, this.player.y, 0xfef08a, 18);

        this.time.delayedCall(220, () => {
          this.tweens.add({
            targets: angel,
            y: GROUND_Y - 135,
            duration: 720,
            ease: 'Quad.out',
            onUpdate: () => {
              this.player.setPosition(angel.x, angel.y + 60);
            },
            onComplete: () => {
              this.tweens.add({
                targets: angel,
                x: rp.x,
                duration: 620,
                ease: 'Sine.inOut',
                onUpdate: () => {
                  this.player.setPosition(angel.x, angel.y + 60);
                },
                onComplete: () => {
                  this.tweens.add({
                    targets: angel,
                    y: rp.y - 60,
                    duration: 420,
                    ease: 'Quad.in',
                    onUpdate: () => {
                      this.player.setPosition(angel.x, angel.y + 60);
                    },
                    onComplete: () => {
                      this.player.setPosition(rp.x, rp.y);
                      body.enable = true;
                      body.setAllowGravity(true);
                      this.player.setVelocity(0, 0);
                      this.player.clearTint();

                      this.cameras.main.startFollow(this.player, true, 0.12, 0.12, 0, 50);
                      this.spawnShockwave(rp.x, rp.y, 0xffffee, 4.5);
                      this.spawnJewelBurst(rp.x, rp.y, 0xfef08a, 24);
                      this.cameras.main.shake(120, 0.004);

                      this.tweens.add({
                        targets: angel,
                        y: -200,
                        alpha: 0,
                        duration: 700,
                        ease: 'Quad.in',
                        onComplete: () => {
                          angel.destroy();
                          this.inRescue = false;
                        },
                      });
                    },
                  });
                },
              });
            },
          });
        });
      },
    });
  }

  private triggerGameOver(reason: 'combat' | 'hazard' | 'abyss'): void {
    this.phase = 'gameover';
    this.deathReason = reason;
    this.knightMood = 'hurt';
    this.restoreNormalSpeed();
    this.physics.pause();
    soundEngine.playDefeat();
    this.emitSnapshot();
  }

  private triggerVictory(): void {
    this.phase = 'victory';
    this.restoreNormalSpeed();
    this.player.setVelocity(0, 0);
    this.knightMood = 'happy';
    this.princessMood = 'happy';
    this.princess?.setTexture('princess_happy');
    soundEngine.playVictory();
    this.callbacks.onBanner('princessSavedMsg', 'gold');

    if (this.cage) {
      const cageRef = this.cage;
      this.tweens.add({
        targets: cageRef,
        alpha: 0,
        scaleX: 1.25,
        scaleY: 0.75,
        duration: 680,
        onComplete: () => cageRef.destroy(),
      });
    }

    const px = this.cage?.x ?? PRINCESS_X;
    this.spawnShockwave(px, GROUND_Y - 60, 0xfbbf24, 6);
    this.spawnJewelBurst(px, GROUND_Y - 70, 0xf472b6, 32);
    this.cameras.main.flash(420, 255, 220, 110);

    this.score += 1000 + this.hp * 200;
    if (this.mode === 'campaign') {
      const elapsedSec = Math.max(1, Math.round(this.campaignElapsedMs / 1000));
      this.callbacks.onCampaignLevelClear?.({
        levelId: this.campaignLevel,
        score: this.score,
        bonusMaxHp: this.bonusMaxHpThisLevel,
        secretCrystals: this.secretCrystalsThisLevel,
        elapsedSec,
      });
    }
    this.time.delayedCall(1200, () => {
      this.physics.pause();
      this.emitSnapshot();
    });
  }

  private applyCornerCorrection(): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (body.blocked.up || body.touching.up) {
      const leftEdge = body.left;
      const rightEdge = body.right;
      const topEdge = body.top;

      this.platforms.getChildren().forEach((obj) => {
        const pb = (obj as Phaser.GameObjects.GameObject & { body?: Phaser.Physics.Arcade.StaticBody }).body;
        if (!pb || !pb.checkCollision.down) return;
        if (Math.abs(topEdge - pb.bottom) < PHYSICS.CORNER_CORRECTION) {
          if (Math.abs(leftEdge - pb.right) < PHYSICS.CORNER_CORRECTION && body.velocity.x <= 0) {
            this.player.x += PHYSICS.CORNER_CORRECTION;
          }
          if (Math.abs(rightEdge - pb.left) < PHYSICS.CORNER_CORRECTION && body.velocity.x >= 0) {
            this.player.x -= PHYSICS.CORNER_CORRECTION;
          }
        }
      });
    }
  }

  private applyLedgeSnap(): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (body.velocity.y > 0 && !body.blocked.down) {
      this.platforms.getChildren().forEach((obj) => {
        const pb = (obj as Phaser.GameObjects.GameObject & { body?: Phaser.Physics.Arcade.StaticBody }).body;
        if (!pb || !pb.checkCollision.left) return;
        if (Math.abs(body.bottom - pb.top) < PHYSICS.LEDGE_SNAP && Math.abs(body.right - pb.left) < PHYSICS.LEDGE_SNAP) {
          this.player.x -= PHYSICS.LEDGE_SNAP;
        }
        if (Math.abs(body.bottom - pb.top) < PHYSICS.LEDGE_SNAP && Math.abs(body.left - pb.right) < PHYSICS.LEDGE_SNAP) {
          this.player.x += PHYSICS.LEDGE_SNAP;
        }
      });
    }
  }

  public update(t: number, rawDelta: number): void {
    // Animate gentle ambient clouds & fireflies even on Title screen
    const safeRawDt = Math.min(rawDelta, 50) / 1000;
    if (this.bgClouds) {
      this.bgClouds.tilePositionX += safeRawDt * 8;
    }
    this.fireflies.forEach((f) => {
      f.phase += safeRawDt * 1.4;
      f.sprite.x += f.speedX * safeRawDt;
      f.sprite.y = f.baseY + Math.sin(f.phase) * 14;
      if (f.sprite.x > GAME_WIDTH + 20) f.sprite.x = -20;
    });

    // Parallax tracking & 12-district sky/architecture progression OR Dungeon wall
    const camX = this.cameras.main.scrollX;
    const camCenter = camX + GAME_WIDTH * 0.5;
    if (this.mode === 'campaign') {
      if (this.dungeonWall) this.dungeonWall.tilePositionX = camX * 0.45;
      if (this.bgFog) this.bgFog.tilePositionX = camX * 0.65;
    } else {
      if (this.bgPalaceFar) this.bgPalaceFar.tilePositionX = camX * 0.14;
      if (this.bgPalaceMid) this.bgPalaceMid.tilePositionX = camX * 0.36;
      if (this.bgFog) this.bgFog.tilePositionX = camX * 0.65;

      this.districtChunks.forEach((chunk) => {
        chunk.sprite.x = chunk.worldX * 0.78 + camCenter * 0.22;
      });
    }

    if (this.phase !== 'playing' || this.inRescue || this.cutscenePaused) return;

    if (this.mode === 'campaign') {
      this.campaignElapsedMs += rawDelta;
      if (this.unarmedHintCooldown > 0) this.unarmedHintCooldown = Math.max(0, this.unarmedHintCooldown - rawDelta);
    } else {
      // District tracking & sky tint transition
      const px = this.player?.x ?? 100;
      const distIdx = DISTRICTS.findIndex((dm) => px >= dm.startX && px < dm.endX);
      const activeDist = distIdx >= 0 ? distIdx + 1 : 12;
      if (activeDist !== this.currentDistrict) {
        this.currentDistrict = activeDist;
        const meta = DISTRICTS[activeDist - 1];
        if (meta && this.bgSky) {
          this.bgSky.setTint(meta.skyTint);
        }
        if (activeDist > this.lastBannerDistrict) {
          this.lastBannerDistrict = activeDist;
          this.callbacks.onBanner('districtPrefix', meta?.bannerKind ?? 'gold', `${activeDist}`);
        }
      }
    }

    // Handle slow-motion recovery in real time
    if (this.slowMoRealMs > 0) {
      this.slowMoRealMs -= Math.min(rawDelta, 50);
      if (this.slowMoRealMs <= 0) {
        this.restoreNormalSpeed();
      }
    }

    const scaleFactor = this.slowMoRealMs > 0 ? 0.38 : 1;
    const d = Math.min(rawDelta, 50) * scaleFactor;
    const dt = d / 1000;

    if (this.counterStrikeMs > 0) this.counterStrikeMs = Math.max(0, this.counterStrikeMs - d);
    if (this.ledgeCooldown > 0) this.ledgeCooldown = Math.max(0, this.ledgeCooldown - d);
    if (this.guardBlockedHintCooldown > 0) this.guardBlockedHintCooldown = Math.max(0, this.guardBlockedHintCooldown - d);
    if (this.shadowSheatheHintCooldown > 0) this.shadowSheatheHintCooldown = Math.max(0, this.shadowSheatheHintCooldown - d);
    if (this.autoBlockCooldownMs > 0) this.autoBlockCooldownMs = Math.max(0, this.autoBlockCooldownMs - d);
    if (this.autoBlockFlashMs > 0) this.autoBlockFlashMs = Math.max(0, this.autoBlockFlashMs - d);
    if (this.autoBlockBannerCooldown > 0) this.autoBlockBannerCooldown = Math.max(0, this.autoBlockBannerCooldown - d);

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const canJump = body.blocked.down || body.touching.down;

    // Virtual Touch Edge Detection
    const vi = this.callbacks.virtualInput.current;
    const vJumpDown = vi.jumpPressed && !this.prevVirtualJump;
    const vAttackDown = vi.attackPressed && !this.prevVirtualAttack;
    const vRollDown = vi.rollPressed && !this.prevVirtualRoll;
    const vSwitchDown = vi.switchWeaponPressed && !this.prevVirtualSwitch;
    const vSheathDown = vi.sheathPressed && !this.prevVirtualSheath;
    const vInteractDown = vi.interactPressed && !this.prevVirtualInteract;
    this.prevVirtualJump = vi.jumpPressed;
    this.prevVirtualAttack = vi.attackPressed;
    this.prevVirtualRoll = vi.rollPressed;
    this.prevVirtualSwitch = vi.switchWeaponPressed;
    this.prevVirtualSheath = vi.sheathPressed;
    this.prevVirtualInteract = vi.interactPressed;

    // Archway proximity check (secret chambers)
    this.nearArchway = null;
    this.nearArchData = null;
    if (this.mode === 'campaign' && !this.archTransitioning && this.secretArches.length > 0) {
      if (this.inSecretRoom) {
        const activeArch = this.secretArches.find((a) => a.id === this.activeSecretArchId);
        if (
          activeArch &&
          Math.abs(this.player.x - activeArch.exitSprite.x) < 46 &&
          Math.abs(this.player.y - activeArch.exitSprite.y) < 76
        ) {
          this.nearArchway = 'exit';
          this.nearArchData = activeArch;
        }
      } else {
        for (const arch of this.secretArches) {
          if (
            arch.uncovered &&
            Math.abs(this.player.x - arch.enterSprite.x) < 46 &&
            Math.abs(this.player.y - arch.enterSprite.y) < 76
          ) {
            this.nearArchway = 'enter';
            this.nearArchData = arch;
            break;
          }
        }
      }
    }

    // Update contextual floating world prompt
    if (this.worldPromptText) {
      const dict = DICT[this.lang];
      if (this.isHanging) {
        this.worldPromptText
          .setText(dict.ledgeClimbPrompt)
          .setPosition(this.player.x, this.player.y - 58)
          .setVisible(true);
      } else if (this.nearArchway === 'enter' && this.nearArchData) {
        this.worldPromptText
          .setText(dict.enterArchPrompt)
          .setPosition(this.nearArchData.enterSprite.x, this.nearArchData.enterSprite.y - 68)
          .setVisible(true);
      } else if (this.nearArchway === 'exit' && this.nearArchData) {
        this.worldPromptText
          .setText(dict.exitArchPrompt)
          .setPosition(this.nearArchData.exitSprite.x, this.nearArchData.exitSprite.y - 68)
          .setVisible(true);
      } else {
        this.worldPromptText.setVisible(false);
      }
    }

    const moveLeft = this.cursors.left.isDown || this.kA.isDown || vi.left;
    const moveRight = this.cursors.right.isDown || this.kD.isDown || vi.right;
    const crouchHeld = this.kS.isDown || this.cursors.down.isDown || vi.crouchHeld;
    const upOrWDown =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.kW);
    const spaceDown = Phaser.Input.Keyboard.JustDown(this.kSpace);

    // Intercept W / Up / Touch interact when standing in an open Secret Archway
    if (
      !this.isHanging &&
      !this.isClimbing &&
      !this.archTransitioning &&
      this.nearArchway &&
      (upOrWDown || vInteractDown)
    ) {
      this.interactArchway();
      return;
    }

    if (this.archTransitioning) {
      this.player.setVelocity(0, 0);
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(this.k1)) this.castMagicCard('fire_wave');
    if (Phaser.Input.Keyboard.JustDown(this.k2)) this.castMagicCard('frost_nova');
    if (Phaser.Input.Keyboard.JustDown(this.k3)) this.castMagicCard('sand_slow');
    if (Phaser.Input.Keyboard.JustDown(this.k4)) this.castMagicCard('lightning');

    const jumpDown = spaceDown || upOrWDown || vJumpDown;
    const animSuffix = !this.hasSword ? '_unarmed' : this.swordDrawn ? '' : '_sheathed';

    // Smooth Ledge Climb-Up tween lock
    if (this.isClimbing) {
      body.setAllowGravity(false);
      this.player.setVelocity(0, 0);
      this.playerGlow.setPosition(this.player.x, this.player.y);
      this.playerShieldSprite?.setVisible(false);
      this.shieldAura.setVisible(false);
      this.updateDragons(dt, d);
      this.updateGuards(d);
      this.updateBats(dt, d);
      this.updateCritters(dt, d);
      this.updateGargoyles(dt, d);
      this.updateBoss(dt, d);
      this.updateCollectibles(dt);
      if (this.mode === 'campaign') this.updateCampaignMechanisms(d, dt);
      this.snapshotTimer += rawDelta;
      if (this.snapshotTimer >= 66) {
        this.snapshotTimer = 0;
        this.emitSnapshot();
      }
      return;
    }

    // Classic Prince of Persia Ledge Hang state
    if (this.isHanging) {
      body.setAllowGravity(false);
      this.player.setVelocity(0, 0);
      this.fallPeakY = this.player.y;
      this.jumpsUsed = 0;
      this.wasGrounded = false;
      this.shieldActive = false;

      if (this.isCrouching) {
        this.isCrouching = false;
        body.setSize(28, 62);
        body.setOffset(38, 50);
      }

      const hangAnim = this.getPlayerAnimKey('hang', animSuffix);
      if (this.player.anims.currentAnim?.key !== hangAnim) this.player.anims.play(hangAnim);
      this.playerShieldSprite?.setVisible(false);

      const pullInput =
        jumpDown ||
        (this.ledgeCooldown <= 0 && (this.cursors.up.isDown || this.kW.isDown || vi.jumpHeld));

      if (pullInput) {
        this.isHanging = false;
        this.isClimbing = true;
        this.ledgeCooldown = 280;
        body.setAllowGravity(false);
        this.player.setVelocity(0, 0);
        const climbAnim = this.getPlayerAnimKey('climb', animSuffix);
        this.player.anims.play(climbAnim, true);
        soundEngine.playJump(false);
        const midX = this.player.x + this.facing * 12;
        const midY = this.hangClimbY + 34;
        this.tweens.add({
          targets: this.player,
          x: midX,
          y: midY,
          duration: 110,
          ease: 'Sine.out',
          onComplete: () => {
            if (!this.player.active || this.inRescue) {
              this.isClimbing = false;
              return;
            }
            this.tweens.add({
              targets: this.player,
              x: this.hangClimbX,
              y: this.hangClimbY,
              duration: 125,
              ease: 'Quad.out',
              onComplete: () => {
                this.isClimbing = false;
                if (!this.player.active || this.inRescue) return;
                body.reset(this.hangClimbX, this.hangClimbY);
                body.setAllowGravity(true);
                this.player.setVelocity(0, 0);
                this.fallPeakY = this.hangClimbY;
                this.spawnJewelBurst(this.hangClimbX, this.hangClimbY + 42, 0xfbbf24, 6);
              },
            });
          },
        });
      } else if (crouchHeld && this.ledgeCooldown <= 0) {
        this.isHanging = false;
        this.ledgeCooldown = 380;
        body.setAllowGravity(true);
        this.fallPeakY = this.player.y;
        this.player.setVelocityY(70);
      }

      this.playerGlow.setPosition(this.player.x, this.player.y);
      this.shieldAura.setVisible(false);
      this.updateDragons(dt, d);
      this.updateGuards(d);
      this.updateBats(dt, d);
      this.updateCritters(dt, d);
      this.updateGargoyles(dt, d);
      this.updateBoss(dt, d);
      this.updateCollectibles(dt);
      if (this.mode === 'campaign') this.updateCampaignMechanisms(d, dt);
      this.snapshotTimer += rawDelta;
      if (this.snapshotTimer >= 66) {
        this.snapshotTimer = 0;
        this.emitSnapshot();
      }
      return;
    }

    // Track fall peak & landing impact damage
    if (!this.wasGrounded && canJump && !this.inRescue) {
      const drop = this.player.y - this.fallPeakY;
      if (drop > 265 && this.rollTimer <= 0 && this.invTimer <= 0 && this.shieldBuffMs <= 0) {
        const dmg = drop > 470 ? 2 : 1;
        soundEngine.playHardLanding();
        this.spawnJewelBurst(this.player.x, this.player.y + 34, 0xfbbf24, 14);
        this.callbacks.onBanner('fallDamageMsg', 'ruby');
        this.applyEnemyDamage(this.player.x, dmg, 'hazard');
      }
      this.fallPeakY = this.player.y;
    }
    if (canJump || body.velocity.y <= 0 || this.rollTimer > 0) {
      this.fallPeakY = canJump ? this.player.y : Math.min(this.fallPeakY, this.player.y);
    }
    this.wasGrounded = canJump;

    if (canJump) {
      this.jumpsUsed = 0;
      this.player._keepAirMomentum = false;
    }

    if (canJump) this.coyoteTimer = 120;
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - d);

    const maxJumps = this.mode === 'campaign' ? 1 : PHYSICS.MAX_JUMPS;
    const jumpVel = this.mode === 'campaign' ? 595 : PHYSICS.JUMP;
    const speedMult =
      (this.hasSword && !this.swordDrawn ? 1.06 : 1) * (this.equippedOutfit === 'crimson' ? 1.06 : 1);
    const runSpeed = PHYSICS.SPEED * speedMult;
    const airSpeed = PHYSICS.AIR_SPEED * speedMult;

    if (!canJump && this.coyoteTimer <= 0 && this.jumpsUsed === 0 && body.velocity.y <= 0) {
      this.jumpsUsed = 1;
    }

    if (jumpDown) {
      this.jumpBufferTimer = 120;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - d);
    }

    if (this.jumpBufferTimer > 0 && this.rollTimer <= 0) {
      if (this.coyoteTimer > 0) {
        this.player.setVelocityY(-jumpVel);
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.jumpingCut = false;
        this.jumpsUsed = 1;
        soundEngine.playJump(false);
        if (moveLeft) this.player.setVelocityX(-airSpeed);
        else if (moveRight) this.player.setVelocityX(airSpeed);
      } else if (this.jumpsUsed < maxJumps) {
        this.player.setVelocityY(-PHYSICS.DOUBLE_JUMP);
        this.jumpsUsed++;
        this.jumpBufferTimer = 0;
        this.jumpingCut = false;
        soundEngine.playJump(true);
        this.spawnShockwave(this.player.x, this.player.y + 18, 0x38bdf8, 3.2);
        this.spawnJewelBurst(this.player.x, this.player.y + 18, 0x7dd3fc, 10);
        if (moveLeft) this.player.setVelocityX(-airSpeed);
        else if (moveRight) this.player.setVelocityX(airSpeed);
      }
    }

    const jumpHeld = this.kSpace.isDown || this.cursors.up.isDown || this.kW.isDown || vi.jumpHeld;
    if (!jumpHeld && body.velocity.y < -420 && !this.jumpingCut) {
      this.player.setVelocityY(body.velocity.y * 0.65);
      this.jumpingCut = true;
    }
    if (canJump) this.jumpingCut = false;

    if (!canJump && body.velocity.y > 0) {
      body.velocity.y += PHYSICS.GRAVITY * (PHYSICS.FALL_MULT - 1) * dt;
    }
    if (!canJump && Math.abs(body.velocity.y) < PHYSICS.APEX_THRESHOLD && body.velocity.y !== 0) {
      body.velocity.y += PHYSICS.GRAVITY * (PHYSICS.APEX_GRAVITY_MULT - 1) * dt;
    }

    this.applyCornerCorrection();
    this.applyLedgeSnap();

    // Auto Ledge Grab when airborne near an edge
    if (
      !canJump &&
      !crouchHeld &&
      this.ledgeCooldown <= 0 &&
      this.rollTimer <= 0 &&
      this.attackTimer <= 0 &&
      body.velocity.y >= -260 &&
      body.velocity.y <= 590 &&
      this.tryGrabLedge(body, moveLeft, moveRight)
    ) {
      return;
    }

    if (this.hasSword && (Phaser.Input.Keyboard.JustDown(this.kE) || vSheathDown)) {
      this.toggleSwordSheathe();
    }

    if (this.hasSword && this.hasBow && (Phaser.Input.Keyboard.JustDown(this.kQ) || vSwitchDown)) {
      this.weapon = this.weapon === 'sword' ? 'bow' : 'sword';
      this.emitSnapshot();
    }

    if (
      (Phaser.Input.Keyboard.JustDown(this.kShift) || vRollDown) &&
      this.rollCooldown <= 0 &&
      this.attackTimer <= 0 &&
      canJump
    ) {
      const emeraldBonus = this.equippedOutfit === 'emerald' ? 70 : 0;
      this.rollTimer = (this.hasShadowRoll ? 340 : 300) + emeraldBonus;
      this.rollCooldown = 1100;
      this.invTimer = Math.max(this.invTimer, (this.hasShadowRoll ? 360 : 300) + emeraldBonus);
      this.player.setVelocityX(this.facing * 500);
      this.player.setTint(this.hasShadowRoll ? 0xa855f7 : 0xfbbf24);
      soundEngine.playRoll();
      if (this.hasSandFocus) {
        this.triggerSlowMo(440);
        soundEngine.playSandFocus();
      }
    }

    if (this.rollTimer > 0) {
      this.rollTimer -= d;
      this.player.setVelocityX(this.facing * 410);
      if (Math.random() < 0.4) {
        const dust = this.add.image(this.player.x, this.player.y + 26, 'glow_soft').setDepth(99).setScale(0.35).setAlpha(0.6);
        this.tweens.add({ targets: dust, alpha: 0, scale: 0.7, duration: 320, onComplete: () => dust.destroy() });
      }
      if (this.rollTimer <= 0) this.player.clearTint();
    }
    if (this.rollCooldown > 0) this.rollCooldown -= d;

    const pointerRight = this.input.activePointer.rightButtonDown() && !this.input.activePointer.wasTouch;
    const prevShield = this.shieldActive;
    this.shieldActive = (this.kK.isDown || pointerRight || vi.shieldHeld) && this.attackTimer <= 0 && this.rollTimer <= 0;
    if (this.shieldActive && !prevShield) {
      this.shieldRaisedAt = this.time.now;
      if (this.hasSword && !this.swordDrawn && this.weapon === 'sword') {
        this.swordDrawn = true;
        soundEngine.playSheatheToggle(true);
        this.emitSnapshot();
      }
    }

    // Crouch / Careful Slow-Step hitbox management
    const nextCrouch = canJump && crouchHeld && this.rollTimer <= 0 && this.attackTimer <= 0 && !this.shieldActive;
    if (nextCrouch !== this.isCrouching) {
      this.isCrouching = nextCrouch;
      if (nextCrouch) {
        body.setSize(28, 36);
        body.setOffset(38, 76);
      } else {
        body.setSize(28, 62);
        body.setOffset(38, 50);
      }
    }

    if (this.rollTimer > 0) {
      // handled above
    } else if (this.attackTimer > 0 && canJump) {
      this.player.setVelocityX(body.velocity.x * 0.85);
    } else if (this.shieldActive) {
      if (moveLeft) {
        this.player.setVelocityX(-runSpeed * 0.55);
        this.facing = -1;
        this.player.setFlipX(true);
      } else if (moveRight) {
        this.player.setVelocityX(runSpeed * 0.55);
        this.facing = 1;
        this.player.setFlipX(false);
      } else {
        this.player.setVelocityX(0);
      }
    } else if (this.isCrouching) {
      if (moveLeft) {
        this.player.setVelocityX(-runSpeed * 0.35);
        this.facing = -1;
        this.player.setFlipX(true);
      } else if (moveRight) {
        this.player.setVelocityX(runSpeed * 0.35);
        this.facing = 1;
        this.player.setFlipX(false);
      } else {
        this.player.setVelocityX(0);
      }
    } else if (!canJump) {
      if (moveLeft) {
        this.facing = -1;
        this.player.setFlipX(true);
        body.velocity.x = Math.max(-airSpeed, body.velocity.x - PHYSICS.AIR_ACCEL * dt);
      } else if (moveRight) {
        this.facing = 1;
        this.player.setFlipX(false);
        body.velocity.x = Math.min(airSpeed, body.velocity.x + PHYSICS.AIR_ACCEL * dt);
      } else {
        if (body.velocity.x > 600 * dt) body.velocity.x -= 600 * dt;
        else if (body.velocity.x < -600 * dt) body.velocity.x += 600 * dt;
        else body.velocity.x = 0;
      }
    } else {
      if (moveLeft) {
        this.facing = -1;
        this.player.setFlipX(true);
        body.velocity.x =
          body.velocity.x > -runSpeed + 10
            ? Math.max(-runSpeed, body.velocity.x - PHYSICS.GROUND_ACCEL * dt)
            : -runSpeed;
      } else if (moveRight) {
        this.facing = 1;
        this.player.setFlipX(false);
        body.velocity.x =
          body.velocity.x < runSpeed - 10
            ? Math.min(runSpeed, body.velocity.x + PHYSICS.GROUND_ACCEL * dt)
            : runSpeed;
      } else {
        if (body.velocity.x > PHYSICS.GROUND_DECEL * dt) body.velocity.x -= PHYSICS.GROUND_DECEL * dt;
        else if (body.velocity.x < -PHYSICS.GROUND_DECEL * dt) body.velocity.x += PHYSICS.GROUND_DECEL * dt;
        else body.velocity.x = 0;
      }
    }

    if (
      (Phaser.Input.Keyboard.JustDown(this.kJ) || Phaser.Input.Keyboard.JustDown(this.kF) || vAttackDown) &&
      this.attackTimer <= 0 &&
      this.rollTimer <= 0
    ) {
      this.tryAttack();
    }
    if (this.attackTimer > 0) this.attackTimer -= d;

    if (this.invTimer > 0) {
      this.invTimer -= d;
      this.player.setAlpha(Math.sin(t * 0.03) * 0.4 + 0.6);
      if (this.invTimer <= 0) this.player.setAlpha(1);
    }

    if (this.swordBuffMs > 0) this.swordBuffMs = Math.max(0, this.swordBuffMs - d);
    if (this.shieldBuffMs > 0) this.shieldBuffMs = Math.max(0, this.shieldBuffMs - d);

    if (this.comboTimerMs > 0) {
      this.comboTimerMs = Math.max(0, this.comboTimerMs - d);
      if (this.comboTimerMs <= 0) this.combo = 0;
    }

    if (this.moodResetTimer > 0) {
      this.moodResetTimer -= d;
      if (this.moodResetTimer <= 0) this.knightMood = 'calm';
    }

    // Player aura & shield visual sync
    this.playerGlow.setPosition(this.player.x, this.player.y);
    this.playerGlow.setTint(
      this.counterStrikeMs > 0
        ? 0xfde047
        : this.shieldBuffMs > 0
          ? 0xfacc15
          : this.swordBuffMs > 0
            ? 0x38bdf8
            : 0xffca3a
    );
    this.playerGlow.setAlpha(this.counterStrikeMs > 0 || this.shieldBuffMs > 0 || this.swordBuffMs > 0 ? 0.5 : 0.2);

    this.shieldAura.setPosition(this.player.x + this.facing * 8, this.player.y);
    this.shieldAura.setVisible(this.shieldActive || this.shieldBuffMs > 0 || this.autoBlockFlashMs > 0);
    if (this.shieldBuffMs > 0) {
      this.shieldAura.setFillStyle(0xfacc15, 0.22);
      this.shieldAura.setStrokeStyle(2.5, 0xfde047, 0.9);
    } else if (this.shieldActive && this.time.now - this.shieldRaisedAt <= (this.equippedShield === 'aegis' ? 300 : 240)) {
      this.shieldAura.setFillStyle(0xfde047, 0.28);
      this.shieldAura.setStrokeStyle(3, 0xfef08a, 1);
    } else {
      this.shieldAura.setFillStyle(0x38bdf8, 0.16);
      this.shieldAura.setStrokeStyle(2, 0x7dd3fc, 0.85);
    }

    if (this.playerShieldSprite) {
      const raised = this.shieldActive || this.autoBlockFlashMs > 0;
      this.playerShieldSprite
        .setVisible(!this.isHanging && !this.isClimbing && this.rollTimer <= 0)
        .setFlipX(this.facing < 0)
        .setPosition(
          this.player.x + (raised ? this.facing * 20 : -this.facing * 19),
          this.player.y + (this.isCrouching ? 12 : raised ? -5 : -3)
        )
        .setScale(raised ? 1.12 : 0.96);
    }

    // Player animation state (armed vs sheathed vs unarmed + active outfit)
    if (this.attackTimer > 0) {
      // let attack anim finish
    } else if (this.isCrouching) {
      const targetAnim = this.getPlayerAnimKey('crouch', animSuffix);
      if (this.player.anims.currentAnim?.key !== targetAnim) this.player.anims.play(targetAnim);
    } else if (!canJump) {
      const targetAnim = this.getPlayerAnimKey('jump', animSuffix);
      if (this.player.anims.currentAnim?.key !== targetAnim) this.player.anims.play(targetAnim);
    } else if (Math.abs(body.velocity.x) > 12) {
      const targetAnim = this.getPlayerAnimKey('run', animSuffix);
      if (this.player.anims.currentAnim?.key !== targetAnim) this.player.anims.play(targetAnim);
    } else {
      const targetAnim = this.getPlayerAnimKey('idle', animSuffix);
      if (this.player.anims.currentAnim?.key !== targetAnim) this.player.anims.play(targetAnim);
    }

    this.updateDragons(dt, d);
    this.updateGuards(d);
    this.updateBats(dt, d);
    this.updateCritters(dt, d);
    this.updateGargoyles(dt, d);
    this.updateBoss(dt, d);
    this.updateCollectibles(dt);

    if (this.mode === 'campaign') {
      this.updateCampaignMechanisms(d, dt);
    } else {
      // Checkpoints
      this.checkpoints.forEach((cp, i) => {
        if (this.player.x > cp.x && i > this.lastCPIndex) {
          this.lastCPIndex = i;
          this.hp = this.maxHp;
          this.score += 200;
          soundEngine.playCheckpoint();
          this.spawnJewelBurst(cp.x, cp.y, 0x34d399, 18);
          this.setKnightMood('heroic', 1500);
          this.princessCheerReaction();
          this.callbacks.onBanner('checkpointMsg', 'emerald');
          this.emitSnapshot();
        }
      });

      // Boss Arena Activation
      if (!this.bossActive && !this.bossDefeated && this.boss && this.player.x >= BOSS_ARENA_TRIGGER_X) {
        this.bossActive = true;
        this.boss._state = 'hover';
        soundEngine.playBossRoar();
        this.cameras.main.shake(260, 0.012);
        this.callbacks.onBanner('bossAwakens', 'ruby');
        this.emitSnapshot();
      }

      // Victory Check (requires Boss defeated)
      if (
        this.bossDefeated &&
        Math.abs(this.player.x - PRINCESS_X) < 105 &&
        Math.abs(this.player.y - (GROUND_Y - 58)) < 135
      ) {
        this.triggerVictory();
        return;
      }
    }

    // Pit fall -> Angel Guardian Rescue, then Continue checkpoint respawn
    if (!this.inRescue && this.player.y > GROUND_Y + 42 && body.velocity.y > 100) {
      if (this.fallsLeft > 0) {
        this.fallsLeft--;
        this.startAngelRescue();
      } else if (this.continuesLeft > 0) {
        this.continuesLeft--;
        this.respawnAtCheckpoint();
      } else {
        this.hp = 0;
        this.triggerGameOver('abyss');
        return;
      }
    }

    // Throttled HUD snapshot sync (~15Hz)
    this.snapshotTimer += rawDelta;
    if (this.snapshotTimer >= 66) {
      this.snapshotTimer = 0;
      this.emitSnapshot();
    }
  }

  private updateDragons(dt: number, d: number): void {
    const cfg = DIFFICULTY_CONFIG[this.difficulty];
    this.dragons.getChildren().forEach((obj) => {
      const dg = obj as DragonSprite;
      dg._ph += dt * 1.5;
      if (dg._stun > 0) {
        dg._stun -= d;
        dg.setVelocity(0, 0);
        if (dg._stun <= 0) dg._state = 'patrol';
        return;
      }

      if (dg._breed === 'emerald' || dg._breed === 'gold') {
        dg._fireTimer -= d;
        if (dg._fireTimer <= 0 && Math.abs(dg.x - this.player.x) < 460 && dg._state === 'patrol') {
          dg._fireTimer = dg._breed === 'gold' ? 2200 : 2650;
          const tex = dg._breed === 'emerald' ? 'fireball_emerald' : 'fireball_gold';
          const count = dg._breed === 'gold' ? 2 : 1;
          const baseA = Phaser.Math.Angle.Between(dg.x, dg.y, this.player.x, this.player.y - 10);
          for (let i = 0; i < count; i++) {
            const angle = baseA + (count === 2 ? (i === 0 ? -0.16 : 0.16) : 0);
            const fb = this.fireballs.create(dg.x, dg.y, tex) as Phaser.Physics.Arcade.Sprite;
            fb.setDepth(145).setBlendMode(Phaser.BlendModes.ADD);
            (fb.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
            fb.setVelocity(
              Math.cos(angle) * (cfg.bossFireSpeed * 0.85),
              Math.sin(angle) * (cfg.bossFireSpeed * 0.85)
            );
            this.time.delayedCall(2800, () => {
              if (fb.active) fb.destroy();
            });
          }
        }
      }

      if (dg._state === 'patrol') {
        const patrolSpeed = dg._breed === 'sapphire' ? 68 : 50;
        dg.x += dg._dir * patrolSpeed * dt;
        dg.y = dg._baseY + Math.sin(dg._ph) * (dg._breed === 'emerald' ? 20 : 12);
        if (dg.x < dg._origin - 160) dg._dir = 1;
        if (dg.x > dg._origin + 160) dg._dir = -1;
        dg.setFlipX(dg._dir < 0);
        const aggroX = dg._breed === 'sapphire' ? 270 : 220;
        const aggroY = dg._breed === 'sapphire' ? 170 : 90;
        if (Math.abs(dg.x - this.player.x) < aggroX && Math.abs(dg.y - this.player.y) < aggroY) {
          dg._state = 'charge';
          dg._charge = cfg.dragonChargeMs;
        }
      } else if (dg._state === 'charge') {
        dg._charge -= d;
        dg.setVelocity(0, 0);
        dg.setTint(0xff6b6b);
        if (dg._charge <= 0) {
          dg._state = 'dash';
          dg.clearTint();
          const dir = dg.x < this.player.x ? 1 : -1;
          dg.setFlipX(dir < 0);
          const spd = dg._breed === 'sapphire' ? cfg.dragonDashSpeed * 1.15 : cfg.dragonDashSpeed;
          dg.setVelocityX(dir * spd);
          dg.setVelocityY((this.player.y - dg.y) * 1.5);
        }
      } else if (dg._state === 'dash') {
        dg._dashTimer += d;
        if (dg._dashTimer > 560) {
          dg._state = 'stun';
          dg._stun = 650;
          dg._dashTimer = 0;
          dg.setVelocity(0, 0);
        }
      }
    });
  }

  private updateGuards(d: number): void {
    this.guards.getChildren().forEach((obj) => {
      const gd = obj as GuardSprite;
      if (gd._evadeCooldown > 0) gd._evadeCooldown = Math.max(0, gd._evadeCooldown - d);
      if (gd._stun > 0) {
        gd._stun -= d;
        gd.setVelocityX(0);
        if (gd._stun <= 0) {
          gd.clearTint();
          gd.anims.play(`guard_${gd._color}`, true);
        }
        return;
      }
      if (gd._openTimer > 0) {
        gd._openTimer = Math.max(0, gd._openTimer - d);
      }

      const dist = Math.abs(gd.x - this.player.x);
      const sameLevel = Math.abs(gd.y - this.player.y) < 60;
      const faceDir = this.player.x >= gd.x ? 1 : -1;

      if (gd._evadeTimer > 0) {
        gd._evadeTimer -= d;
        gd._dir = faceDir;
        gd.setVelocityX(-gd._dir * 205);
        gd.setTexture(`guard_${gd._color}_block`);
        if (gd._evadeTimer <= 0) {
          gd._blockTimer = 340;
        }
      } else if (gd._retreatTimer > 0) {
        gd._retreatTimer -= d;
        gd._dir = faceDir;
        gd.setVelocityX(-gd._dir * 135);
        gd.setTexture(`guard_${gd._color}_block`);
        if (gd._retreatTimer <= 0) {
          gd._windupTimer = 340;
        }
      } else if (gd._blockTimer > 0) {
        gd._blockTimer -= d;
        gd._dir = faceDir;
        gd.setVelocityX(0);
        gd.setTexture(`guard_${gd._color}_block`);
        if (gd._blockTimer <= 0) {
          gd._windupTimer = 340;
        }
      } else if (gd._windupTimer > 0) {
        gd._windupTimer -= d;
        gd.setVelocityX(0);
        gd.setTint(0xfde047);
        if (gd.anims.currentAnim?.key !== `guard_${gd._color}` || !gd.anims.isPlaying) {
          gd.anims.play(`guard_${gd._color}`, true);
        }
        if (gd._windupTimer <= 0) {
          gd.clearTint();
          gd._lungeTimer = 420;
        }
      } else if (gd._lungeTimer > 0) {
        gd._lungeTimer -= d;
        gd.setVelocityX(gd._dir * 235);
        if (gd._lungeTimer <= 0) {
          gd._openTimer = 680;
        }
      } else if (gd._openTimer > 0) {
        gd._dir = faceDir;
        gd.setVelocityX(0);
        if (gd.anims.currentAnim?.key !== `guard_${gd._color}` || !gd.anims.isPlaying) {
          gd.anims.play(`guard_${gd._color}`, true);
        }
      } else if (dist < 220 && sameLevel && gd.x > gd._minX + 12 && gd.x < gd._maxX - 12) {
        gd._dir = faceDir;
        if (gd._paceTimer > 0) {
          gd._paceTimer -= d;
          if (gd.anims.currentAnim?.key !== `guard_${gd._color}` || !gd.anims.isPlaying) {
            gd.anims.play(`guard_${gd._color}`, true);
          }
          gd.setVelocityX(gd._dir * gd._paceDir * 82);
          if (gd.x <= gd._minX + 16) gd._paceDir = gd._dir;
          if (gd.x >= gd._maxX - 16) gd._paceDir = -gd._dir;
          if (gd._paceTimer <= 0) {
            if (dist < 130 && this.hasSword && this.swordDrawn) {
              gd._blockTimer = 440;
            } else {
              gd._windupTimer = 340;
            }
          }
        } else if (dist >= 120) {
          gd._paceDir = Math.random() < 0.58 ? 1 : -1;
          gd._paceTimer = 340 + Math.random() * 200;
        } else if (this.hasSword && this.swordDrawn && Math.random() < 0.6) {
          gd._blockTimer = 480;
          gd.setVelocityX(0);
          gd.setTexture(`guard_${gd._color}_block`);
        } else {
          gd._windupTimer = 350;
        }
      } else {
        if (gd.anims.currentAnim?.key !== `guard_${gd._color}` || !gd.anims.isPlaying) {
          gd.anims.play(`guard_${gd._color}`, true);
        }
        gd.setVelocityX(gd._dir * 78);
        if (gd.x <= gd._minX) gd._dir = 1;
        if (gd.x >= gd._maxX) gd._dir = -1;
      }
      gd.setFlipX(gd._dir < 0);
    });
  }

  private updateBats(dt: number, d: number): void {
    this.bats.getChildren().forEach((obj) => {
      const bt = obj as BatSprite;
      bt._ph += dt * 3.5;
      if (bt._stun > 0) {
        bt._stun -= d;
        bt.setVelocity(0, 0);
        if (bt._stun <= 0) bt.clearTint();
        return;
      }
      if (bt._swoopCooldown > 0) bt._swoopCooldown -= d;

      if (bt._state === 'window_wait') {
        bt.x = (bt._windowX ?? bt._originX) + Math.sin(bt._ph * 0.6) * 5;
        bt.y = (bt._windowY ?? bt._baseY) + Math.cos(bt._ph * 0.8) * 3;
        if (this.inSecretRoom && Math.abs(this.player.x - bt.x) < 420) {
          bt._state = 'hover';
          soundEngine.playCritterAmbush();
          this.tweens.add({ targets: bt, scale: 1, alpha: 1, y: bt._baseY, duration: 360, ease: 'Quad.out' });
          this.callbacks.onBanner('moonBatAmbushMsg', 'sapphire');
        }
        return;
      }

      if (bt._state === 'hover') {
        bt.x = bt._originX + Math.sin(bt._ph * 0.45) * 85;
        bt.y = bt._baseY + Math.cos(bt._ph) * 14;
        bt.setFlipX(this.player.x < bt.x);
        if (bt._swoopCooldown <= 0 && Math.abs(bt.x - this.player.x) < 280 && this.player.y > bt.y) {
          bt._state = 'swoop';
          bt._swoopTimer = 760;
          const dir = this.player.x > bt.x ? 1 : -1;
          bt.setVelocity(dir * 240, 210);
        }
      } else {
        bt._swoopTimer -= d;
        if (bt._swoopTimer < 380) {
          bt.setVelocityY(-185);
        }
        if (bt._swoopTimer <= 0 || bt.y <= bt._baseY) {
          bt._state = 'hover';
          bt._swoopCooldown = 1600;
          bt.setVelocity(0, 0);
          bt.y = bt._baseY;
        }
      }
    });
  }

  private updateGargoyles(_dt: number, d: number): void {
    const cfg = DIFFICULTY_CONFIG[this.difficulty];
    this.gargoyles.getChildren().forEach((obj) => {
      const gg = obj as GargoyleSprite;
      if (gg._stun > 0) {
        gg._stun -= d;
        return;
      }
      const dist = Math.abs(gg.x - this.player.x);
      gg.setFlipX(this.player.x < gg.x);
      if (dist > 480) return;

      if (gg._telegraphTimer > 0) {
        gg._telegraphTimer -= d;
        if (gg._telegraphTimer <= 0) {
          gg.setTexture(`gargoyle_${gg._color}_0`);
          const tex =
            gg._color === 'jade' ? 'fireball_emerald' : gg._color === 'sandstone' ? 'fireball_gold' : 'fireball';
          const angle = Phaser.Math.Angle.Between(gg.x, gg.y - 12, this.player.x, this.player.y - 10);
          const fb = this.fireballs.create(gg.x, gg.y - 12, tex) as Phaser.Physics.Arcade.Sprite;
          fb.setDepth(145).setBlendMode(Phaser.BlendModes.ADD);
          (fb.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
          fb.setVelocity(Math.cos(angle) * (cfg.bossFireSpeed * 0.8), Math.sin(angle) * (cfg.bossFireSpeed * 0.8));
          this.time.delayedCall(2600, () => {
            if (fb.active) fb.destroy();
          });
        }
      } else {
        gg._fireTimer -= d;
        if (gg._fireTimer <= 0) {
          gg._fireTimer = this.difficulty === 'easy' ? 2700 : 2250;
          gg._telegraphTimer = 460;
          gg.setTexture(`gargoyle_${gg._color}_1`);
        }
      }
    });
  }

  private updateBoss(dt: number, d: number): void {
    if (!this.boss || !this.boss.active) return;
    const cfg = DIFFICULTY_CONFIG[this.difficulty];
    const b = this.boss;
    const isFlying = !b._kind || b._kind === 'sultan_dragon' || b._kind === 'wyvern';
    const isCaster = b._kind === 'jaffar' || b._kind === 'counselor' || b._kind === 'mirror_phantom';
    const minX = b._arenaMinX ?? (BOSS_ARENA_TRIGGER_X + 120);
    const maxX = b._arenaMaxX ?? (PRINCESS_X - 140);
    const anchorX = (minX + maxX) * 0.55;
    const hoverY = b._baseY ?? cfg.bossHoverY;

    b._ph += dt * (b._phase === 2 ? 2.2 : 1.5);

    if (!this.bossActive) {
      if (isFlying) {
        b.y = hoverY + Math.sin(b._ph) * 14;
      }
      return;
    }

    // Dragon sprite faces left by default (flipX when player > b.x); humanoids face right by default
    b.setFlipX(isFlying ? this.player.x > b.x : this.player.x < b.x);

    if (!isFlying) {
      // Grounded Chapter Bosses (Jaffar, Fat Master Guard, Bone Captain, Golem, etc.)
      if (isCaster) {
        b._teleTimer = (b._teleTimer ?? 2400) - d;
        if (b._teleTimer <= 0) {
          b._teleTimer = b._phase === 2 ? 2300 : 3200;
          this.spawnJewelBurst(b.x, b.y, 0xc084fc, 16);
          const nextX = this.player.x < anchorX ? maxX - 80 : minX + 80;
          b.setPosition(nextX, b.y);
          this.spawnJewelBurst(b.x, b.y, 0xf43f5e, 16);
        }
      }

      if (b._state === 'hover') {
        const dir = this.player.x > b.x ? 1 : -1;
        const dist = Math.abs(this.player.x - b.x);
        const speed = b._kind === 'fat_guard' ? 92 : isCaster ? 75 : 115;
        if (dist > 95) {
          b.x = Phaser.Math.Clamp(b.x + dir * speed * dt, minX, maxX);
        }
        b._fireTimer -= d;
        if (b._fireTimer <= 0) {
          b._fireTimer = b._phase === 2 ? cfg.bossFireIntervalMs * 0.8 : cfg.bossFireIntervalMs;
          this.bossShootFireballs(b._phase === 2 || isCaster ? 2 : 1);
        }
        b._stateTimer -= d;
        if (b._stateTimer <= 0) {
          b._state = 'telegraph';
          b._stateTimer = 550;
          b.setTint(0xf43f5e);
        }
      } else if (b._state === 'telegraph') {
        b._stateTimer -= d;
        if (b._stateTimer <= 0) {
          b.clearTint();
          b._state = 'dash';
          b._stateTimer = 460;
          const dir = this.player.x > b.x ? 1 : -1;
          b.setVelocityX(dir * (b._kind === 'fat_guard' ? 250 : 290));
        }
      } else if (b._state === 'dash') {
        b.x = Phaser.Math.Clamp(b.x, minX, maxX);
        b._stateTimer -= d;
        if (b._stateTimer <= 0) {
          b.setVelocity(0, 0);
          b._state = 'recover';
          b._stateTimer = 900;
        }
      } else if (b._state === 'recover') {
        b._stateTimer -= d;
        if (b._stateTimer <= 0) {
          b._state = 'hover';
          b._stateTimer = b._phase === 2 ? 2200 : 2800;
        }
      }
      return;
    }

    if (b._state === 'hover') {
      const targetX = anchorX + Math.sin(b._ph * 0.7) * Math.min(210, (maxX - minX) * 0.36);
      const targetY = hoverY + Math.cos(b._ph * 1.1) * 55;
      b.x = Phaser.Math.Linear(b.x, targetX, Math.min(1, dt * 2.5));
      b.y = Phaser.Math.Linear(b.y, targetY, Math.min(1, dt * 2.5));

      b._fireTimer -= d;
      if (b._fireTimer <= 0) {
        b._fireTimer = b._phase === 2 ? cfg.bossFireIntervalMs * 0.75 : cfg.bossFireIntervalMs;
        this.bossShootFireballs(b._phase === 2 ? (this.difficulty === 'easy' ? 2 : 3) : 1);
      }

      b._stateTimer -= d;
      if (b._stateTimer <= 0) {
        b._state = 'telegraph';
        b._stateTimer = this.difficulty === 'easy' ? 800 : 650;
        b.setTint(0xf43f5e);
      }
    } else if (b._state === 'telegraph') {
      b.setVelocity(0, 0);
      b._stateTimer -= d;
      if (b._stateTimer <= 0) {
        b.clearTint();
        b._state = 'dash';
        b._stateTimer = 680;
        const angle = Phaser.Math.Angle.Between(b.x, b.y, this.player.x, Math.min(GROUND_Y - 40, this.player.y));
        const speed = b._phase === 2 ? cfg.dragonDashSpeed + 100 : cfg.dragonDashSpeed + 40;
        b.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
        soundEngine.playBossRoar();
      }
    } else if (b._state === 'dash') {
      b._stateTimer -= d;
      if (b._stateTimer <= 0 || b.y > GROUND_Y - 55) {
        b.setVelocity(0, 0);
        b._state = 'recover';
        b._stateTimer = b._phase === 2 ? 1050 : 1350;
      }
    } else if (b._state === 'recover') {
      b.y = Phaser.Math.Linear(b.y, hoverY, Math.min(1, dt * 3));
      b._stateTimer -= d;
      if (b._stateTimer <= 0) {
        b._state = 'hover';
        b._stateTimer = b._phase === 2 ? 2800 : 3500;
      }
    }
  }

  private bossShootFireballs(count: number): void {
    if (!this.boss || !this.boss.active) return;
    const cfg = DIFFICULTY_CONFIG[this.difficulty];
    soundEngine.playFireball();
    const baseAngle = Phaser.Math.Angle.Between(this.boss.x, this.boss.y, this.player.x, this.player.y - 10);
    const spread = 0.24;
    for (let i = 0; i < count; i++) {
      const offset = count === 1 ? 0 : (i - (count - 1) / 2) * spread;
      const angle = baseAngle + offset;
      const fb = this.fireballs.create(this.boss.x - 40, this.boss.y, 'fireball') as Phaser.Physics.Arcade.Sprite;
      fb.setDepth(145).setBlendMode(Phaser.BlendModes.ADD);
      (fb.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      fb.setVelocity(Math.cos(angle) * cfg.bossFireSpeed, Math.sin(angle) * cfg.bossFireSpeed);
      this.time.delayedCall(3400, () => {
        if (fb.active) fb.destroy();
      });
    }
  }

  private updateCollectibles(dt: number): void {
    this.items.getChildren().forEach((obj) => {
      const it = obj as CollectibleSprite;
      it._ph += dt * 3;
      it.y = it._baseY + Math.sin(it._ph) * 6;
      it.scaleX = Math.cos(it._ph * 1.5);
      if (Math.abs(it.scaleX) < 0.2) it.scaleX = 0.2 * Math.sign(it.scaleX || 1);
    });

    this.coinsPickups.getChildren().forEach((obj) => {
      const c = obj as CollectibleSprite;
      if (!(c.body as Phaser.Physics.Arcade.Body).allowGravity) {
        c._ph = (c._ph || 0) + dt * 3.2;
        c.y = c._baseY + Math.sin(c._ph) * 4;
        c.scaleX = Math.cos(c._ph * 1.5);
        if (Math.abs(c.scaleX) < 0.2) c.scaleX = 0.2 * Math.sign(c.scaleX || 1);
      }
    });

    this.keyGroup.getChildren().forEach((obj) => {
      const k = obj as CollectibleSprite;
      k._ph += dt * 2.5;
      k.y = k._baseY + Math.sin(k._ph) * 5;
      k.scaleX = Math.cos(k._ph * 1.2);
      if (Math.abs(k.scaleX) < 0.22) k.scaleX = 0.22 * Math.sign(k.scaleX || 1);
    });
  }

  private createDungeonBackdrop(bp: CampaignLevelBlueprint): void {
    this.districtChunks = [];
    const wallKey = this.textures.exists(`bg_chapter_${bp.chapterId}`)
      ? `bg_chapter_${bp.chapterId}`
      : 'bg_dungeon_wall';
    this.dungeonWall = this.add
      .tileSprite(0, 0, GAME_WIDTH, 480, wallKey)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(5);

    this.bgFog = this.add
      .tileSprite(0, 360, GAME_WIDTH, 180, 'palace_fog')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(35)
      .setAlpha(0.55);

    this.fireflies = [];
    for (let i = 0; i < 24; i++) {
      const fx = Math.random() * GAME_WIDTH;
      const fy = 60 + Math.random() * (GAME_HEIGHT - 120);
      const sp = this.add
        .image(fx, fy, 'spark_diamond')
        .setScrollFactor(0)
        .setDepth(40)
        .setTint(0xfbbf24)
        .setScale(0.2 + Math.random() * 0.35)
        .setAlpha(0.25 + Math.random() * 0.4)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.fireflies.push({
        sprite: sp,
        speedX: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        baseY: fy,
      });
    }
  }

  private createCampaignGeometry(bp: CampaignLevelBlueprint): void {
    this.platforms = this.physics.add.staticGroup();
    this.boundaryWalls = this.physics.add.staticGroup();
    bp.groundSegments.forEach(([x, y, w]) => {
      const p = this.add.tileSprite(x + w / 2, y + 40, w, 80, 'ground').setDepth(50);
      this.physics.add.existing(p, true);
      const body = p.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(w, 80);
      this.platforms.add(p);
    });

    // Main world right boundary wall so player cannot walk into off-screen secret chambers
    const mainRightWall = this.add.rectangle(bp.worldWidth + 16, GAME_HEIGHT / 2, 32, GAME_HEIGHT + 300, 0x000000, 0);
    this.physics.add.existing(mainRightWall, true);
    this.boundaryWalls.add(mainRightWall);

    bp.platforms.forEach(([x, y, w]) => {
      const p = this.add.tileSprite(x + w / 2, y + 14, w, 32, 'platform').setDepth(50);
      this.physics.add.existing(p, true);
      const body = p.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(w, 18);
      body.setOffset(0, 2);
      body.checkCollision.up = true;
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
      this.platforms.add(p);
    });

    this.crumbleTiles = this.physics.add.staticGroup();
    bp.crumbleTiles.forEach((ct) => {
      const tile = this.crumbleTiles.create(ct.x + ct.w / 2, ct.y + 12, 'crumble_tile') as CrumbleSprite;
      tile.setDisplaySize(ct.w, 26).setDepth(51);
      tile.refreshBody();
      tile._originX = ct.x + ct.w / 2;
      tile._originY = ct.y + 12;
      tile._w = ct.w;
      tile._state = 'solid';
      tile._shakeMs = 0;
    });

    this.plates = this.physics.add.staticGroup();
    bp.plates.forEach((pl) => {
      const plate = this.plates.create(pl.x, pl.y - 6, 'plate_up') as PlateSprite;
      plate.setDepth(54);
      plate._id = pl.id;
      plate._gateId = pl.gateId;
      plate._durationMs = pl.durationMs;
      plate._pressed = false;
      plate._hidden = Boolean(pl.hidden);
    });

    this.gates = this.physics.add.staticGroup();
    bp.gates.forEach((gt) => {
      const gate = this.gates.create(gt.x, gt.y - gt.h / 2, 'iron_gate') as GateSprite;
      gate.setDisplaySize(36, gt.h).setDepth(65);
      gate.refreshBody();
      gate._id = gt.id;
      gate._closedY = gt.y - gt.h / 2;
      gate._openY = gt.y - gt.h - 48;
      gate._isOpen = false;
    });

    this.invisibleBridges = this.physics.add.staticGroup();
    (bp.invisibleBridge ?? []).forEach((ib) => {
      const slab = this.invisibleBridges.create(ib.x + ib.w / 2, ib.y + 12, 'invisible_bridge') as InvisibleBridgeSprite;
      slab.setDisplaySize(ib.w, 24).setDepth(52).setAlpha(0.18);
      slab.refreshBody();
      const body = slab.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(ib.w, 18);
      body.checkCollision.up = true;
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
      slab._originX = ib.x + ib.w / 2;
    });

    this.guillotines = this.physics.add.staticGroup();
    (bp.guillotines ?? []).forEach((gl) => {
      const blade = this.guillotines.create(gl.x, gl.y, 'guillotine_open') as GuillotineSprite;
      blade.setDepth(66);
      blade.refreshBody();
      const body = blade.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(28, 110);
      body.setOffset(9, 10);
      blade._closed = false;
      blade._timerMs = gl.offsetMs ?? 0;
      blade._periodMs = gl.periodMs;
    });

    this.arrowTargets = this.physics.add.staticGroup();
    (bp.arrowTargets ?? []).forEach((at) => {
      const tgt = this.arrowTargets.create(at.x, at.y, 'arrow_target') as ArrowTargetSprite;
      tgt.setDepth(64);
      tgt._id = at.id;
      tgt._gateId = at.gateId;
      tgt._hit = false;
    });

    (bp.torchHints ?? []).forEach((th) => {
      const t = this.add.image(th.x, th.y, 'torch_hint').setDepth(42);
      this.tweens.add({
        targets: t,
        alpha: { from: 0.72, to: 1 },
        duration: 500,
        yoyo: true,
        repeat: -1,
      });
    });

    this.hazards = this.physics.add.staticGroup();
    this.timedSpikes = this.physics.add.staticGroup();
    bp.spikes.forEach((h) => {
      if (h.timed) {
        const sp = this.timedSpikes.create(h.x + h.w / 2, h.y - 10, 'spikes') as TimedSpikeSprite;
        sp.setDisplaySize(h.w, 24).setDepth(55);
        sp.refreshBody();
        const body = sp.body as Phaser.Physics.Arcade.StaticBody;
        body.setSize(h.w - 6, 14);
        body.setOffset(3, 8);
        sp._extended = true;
        sp._timerMs = 0;
        sp._periodMs = h.periodMs ?? 2000;
      } else {
        const s = this.add.tileSprite(h.x + h.w / 2, h.y - 10, h.w, 24, 'spikes').setDepth(55);
        this.physics.add.existing(s, true);
        const body = s.body as Phaser.Physics.Arcade.StaticBody;
        body.setSize(h.w - 6, 12);
        body.setOffset(3, 10);
        this.hazards.add(s);
      }
    });

    this.secretWalls = this.physics.add.staticGroup();
    (bp.secretWalls ?? []).forEach((swData) => {
      const h = swData.h ?? 120;
      const sw = this.secretWalls.create(swData.x, swData.y - h / 2, 'secret_wall') as SecretWallSprite;
      sw.setDisplaySize(38, h).setDepth(63);
      sw.refreshBody();
      sw._reward = swData.reward;
      sw._broken = false;
    });

    this.dartShooters = [];
    this.darts = this.physics.add.group();
    (bp.dartTraps ?? []).forEach((dtData) => {
      const shooter = this.add.image(dtData.x, dtData.y, 'dart_shooter').setDepth(64);
      if (dtData.dir < 0) shooter.setFlipX(true);
      this.dartShooters.push({
        sprite: shooter,
        x: dtData.x,
        y: dtData.y,
        dir: dtData.dir,
        timerMs: dtData.offsetMs ?? 0,
        periodMs: dtData.periodMs,
      });
    });

    this.stonePresses = this.physics.add.group();
    (bp.stonePresses ?? []).forEach((spData) => {
      const press = this.stonePresses.create(spData.x, spData.topY, 'stone_press') as StonePressSprite;
      press.setDepth(68);
      press.setSize(68, 102).setOffset(5, 4);
      (press.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setImmovable(true);
      press._topY = spData.topY;
      press._bottomY = spData.bottomY;
      press._periodMs = spData.periodMs;
      press._timerMs = spData.offsetMs ?? 0;
      press._state = 'up';
      press._originX = spData.x;
    });
  }

  private createCampaignEntities(bp: CampaignLevelBlueprint): void {
    const cfg = DIFFICULTY_CONFIG[this.difficulty];
    this.dragons = this.physics.add.group();
    bp.dragons.forEach((dp) => {
      const d = this.dragons.create(dp.x, dp.y, `dragon_${dp.breed}_0`) as DragonSprite;
      d.setSize(64, 44).setOffset(63, 50).setDepth(90);
      (d.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      d._dir = dp.dir;
      d._baseY = dp.y;
      d._ph = Math.random() * 6;
      d._breed = dp.breed;
      const mhp = dp.breed === 'gold' ? cfg.dragonHp + 1 : cfg.dragonHp;
      d._hp = mhp;
      d._maxHp = mhp;
      d._stun = 0;
      d._charge = 0;
      d._dashTimer = 0;
      d._fireTimer = 1800 + Math.random() * 900;
      d._state = 'patrol';
      d._origin = dp.x;
      d.anims.play(`dragon_${dp.breed}`);
    });

    this.guards = this.physics.add.group();
    const campGuardHp = cfg.guardHp + 1;
    bp.guards.forEach((gp) => {
      const g = this.guards.create(gp.x, gp.y, `guard_${gp.color}_0`) as GuardSprite;
      g.setSize(28, 58).setOffset(28, 32).setDepth(88);
      g._dir = 1;
      g._minX = gp.minX;
      g._maxX = gp.maxX;
      g._hp = campGuardHp;
      g._maxHp = campGuardHp;
      g._stun = 0;
      g._windupTimer = 0;
      g._lungeTimer = 0;
      g._blockTimer = 0;
      g._openTimer = 0;
      g._retreatTimer = 0;
      g._blocksCount = 0;
      g._paceTimer = 0;
      g._paceDir = 1;
      g._evadeTimer = 0;
      g._evadeCooldown = 0;
      g._color = gp.color;
      g.anims.play(`guard_${gp.color}`);
    });

    this.bats = this.physics.add.group();
    bp.bats.forEach((bpBat) => {
      const b = this.bats.create(bpBat.x, bpBat.y, `bat_${bpBat.color}_0`) as BatSprite;
      b.setSize(34, 24).setOffset(21, 16).setDepth(91);
      (b.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      b._baseY = bpBat.y;
      b._originX = bpBat.x;
      b._ph = Math.random() * 6;
      b._hp = cfg.batHp;
      b._maxHp = cfg.batHp;
      b._stun = 0;
      b._swoopTimer = 0;
      b._swoopCooldown = 0;
      b._state = 'hover';
      b._color = bpBat.color;
      b.anims.play(`bat_${bpBat.color}`);
    });

    this.gargoyles = this.physics.add.group();
    bp.gargoyles.forEach((gg) => {
      const s = this.gargoyles.create(gg.x, gg.y, `gargoyle_${gg.color}_0`) as GargoyleSprite;
      s.setSize(36, 54).setOffset(20, 26).setDepth(87);
      (s.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      s._hp = cfg.gargoyleHp;
      s._maxHp = cfg.gargoyleHp;
      s._stun = 0;
      s._fireTimer = 1700 + Math.random() * 900;
      s._telegraphTimer = 0;
      s._color = gg.color;
    });

    this.boss = null;
    if (bp.chapterBoss) {
      const cb = bp.chapterBoss;
      const isFly = cb.kind === 'sultan_dragon' || cb.kind === 'wyvern';
      const isCaster = cb.kind === 'jaffar' || cb.kind === 'counselor' || cb.kind === 'mirror_phantom';
      const texKey =
        isFly
          ? 'boss_fly0'
          : cb.kind === 'fat_guard'
            ? 'fat_guard_0'
            : isCaster
              ? 'jaffar_0'
              : cb.kind === 'bone_captain'
                ? 'skeleton_0'
                : 'guard_obsidian_0';
      const b = this.physics.add.sprite(cb.x, cb.y, texKey) as BossSprite;
      b.setDepth(92);
      if (isFly) {
        b.setSize(110, 76).setOffset(75, 58);
        b.anims.play('boss_fly');
        if (cb.kind === 'wyvern') b.setTint(0x34d399);
      } else if (cb.kind === 'fat_guard') {
        b.setSize(56, 84).setOffset(27, 24);
        b.anims.play('fat_guard_idle');
      } else if (isCaster) {
        b.setSize(46, 86).setOffset(29, 24);
        b.anims.play('jaffar_float');
        if (cb.kind === 'mirror_phantom') b.setTint(0x818cf8);
        else if (cb.kind === 'counselor') b.setTint(0xc084fc);
      } else {
        b.setSize(40, 74).setOffset(20, 18);
        b.setScale(1.3);
        if (cb.kind === 'bone_captain') b.anims.play('skeleton_walk');
        else b.anims.play('guard_obsidian');
      }
      (b.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      b._hp = cb.hp;
      b._maxHp = cb.hp;
      b._ph = 0;
      b._state = 'idle';
      b._stateTimer = 1800;
      b._fireTimer = cfg.bossFireIntervalMs;
      b._stun = 0;
      b._phase = 1;
      b._kind = cb.kind;
      b._arenaMinX = cb.arenaMinX;
      b._arenaMaxX = (cb.princessX ?? bp.exitGate.x) - 120;
      b._baseY = cb.y;
      b._teleTimer = 2600;
      this.boss = b;

      if (cb.princessX) {
        this.cage = this.add.container(cb.princessX, GROUND_Y - 62).setDepth(95);
        this.cage.add(this.add.image(0, 0, 'cage'));
        this.princess = this.add.image(0, 8, 'princess').setScale(0.92);
        this.cage.add(this.princess);
        this.tweens.add({
          targets: this.princess,
          y: { from: 4, to: 12 },
          duration: 1400,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.inOut',
        });
      }
    }

    this.fireballs = this.physics.add.group();
    this.reflectedBolts = this.physics.add.group();
    this.items = this.physics.add.group();

    this.skeletons = this.physics.add.group();
    (bp.skeletons ?? []).forEach((sk) => {
      const s = this.skeletons.create(sk.x, sk.y, 'skeleton_0') as SkeletonSprite;
      s.setSize(28, 60).setOffset(28, 30).setDepth(88);
      s._dir = -1;
      s._minX = sk.minX;
      s._maxX = sk.maxX;
      s._collapsed = false;
      s._collapseMs = 0;
      s._stun = 0;
      s.anims.play('skeleton_walk');
    });

    if (bp.magicMirror) {
      this.magicMirror = this.add.image(bp.magicMirror.x, bp.magicMirror.y, 'magic_mirror').setDepth(48);
    }

    this.shadowTwins = this.physics.add.group();
    if (bp.shadowTwin) {
      const tw = bp.shadowTwin;
      const st = this.shadowTwins.create(tw.x, tw.y, 'shadow_twin_0') as ShadowTwinSprite;
      st.setSize(34, 70).setOffset(29, 26).setDepth(89);
      (st.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      st._dir = -1;
      st._minX = tw.minX;
      st._maxX = tw.maxX;
      st._mode = tw.mode;
      st._merged = false;
      st._stolen = false;
      st.anims.play('shadow_twin_idle');
    }

    this.potions = this.physics.add.group();
    bp.potions.forEach((pt) => {
      const tex = pt.kind === 'maxhp' ? 'potion_maxhp' : pt.kind === 'poison' ? 'potion_poison' : 'potion_heal';
      const spr = this.potions.create(pt.x, pt.y, tex) as PotionSprite;
      spr.setDepth(82);
      (spr.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      spr._kind = pt.kind;
      spr._baseY = pt.y;
      spr._ph = Math.random() * 6;
    });

    if (bp.swordPickup) {
      const sw = this.physics.add.sprite(bp.swordPickup.x, bp.swordPickup.y, 'sword_pedestal');
      sw.setDepth(82);
      (sw.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      this.swordPickup = sw;
      this.physics.add.overlap(this.player, sw, () => this.onPickupSword());
    }

    if (bp.relicPickup) {
      const rl = this.physics.add.sprite(bp.relicPickup.x, bp.relicPickup.y, 'relic_scroll') as Phaser.Physics.Arcade.Sprite & {
        _relic?: RelicUnlockType;
      };
      rl.setDepth(82);
      (rl.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      rl._relic = bp.relicPickup.relic;
      this.relicPickup = rl;
      this.physics.add.overlap(this.player, rl, () => this.onPickupRelic());
    }

    if (bp.mouseEvent) {
      if (!this.anims.exists('white_mouse_run')) {
        this.anims.create({
          key: 'white_mouse_run',
          frames: [{ key: 'white_mouse_0' }, { key: 'white_mouse_1' }],
          frameRate: 10,
          repeat: -1,
        });
      }
      this.whiteMouse = this.add.sprite(bp.mouseEvent.startX, bp.mouseEvent.y, 'white_mouse_0').setDepth(92).setVisible(false);
    }

    this.coinsPickups = this.physics.add.group();
    bp.coins.forEach(([x, y]) => {
      const c = this.coinsPickups.create(x, y, 'coin') as CollectibleSprite;
      c.setDepth(80);
      (c.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      c._ph = Math.random() * 6;
      c._baseY = y;
    });

    this.keyGroup = this.physics.add.staticGroup();
    bp.keys.forEach((k) => {
      const key = this.keyGroup.create(k.x, k.y, `key_${k.type}`) as CollectibleSprite;
      key.setDepth(80);
      key._type = k.type;
      key._baseY = k.y;
      key._ph = Math.random() * 6;
    });

    this.chestGroup = this.physics.add.staticGroup();
    bp.chests.forEach((c) => {
      const chest = this.chestGroup.create(c.x, c.y - 22, `chest_${c.type}`) as ChestSprite;
      chest.setDepth(70);
      chest._type = c.type;
    });

    this.arrows = this.physics.add.group();
    this.checkpoints = [];

    this.exitGateRequiresKey = bp.exitGate.requiresKey;
    const lockedByBoss = Boolean(bp.chapterBoss);
    this.exitGateOpen = !bp.exitGate.requiresKey && !lockedByBoss;
    const eg = this.physics.add.staticSprite(
      bp.exitGate.x,
      bp.exitGate.y - 66,
      this.exitGateOpen ? 'exit_gate_open' : 'exit_gate_closed'
    );
    eg.setDepth(62);
    this.exitGate = eg;

    if (bp.exitGate.requiresKey) {
      this.exitGateKeyBadge = this.add
        .image(bp.exitGate.x, bp.exitGate.y - 148, `gate_key_${bp.exitGate.requiresKey}`)
        .setDepth(64);
      this.tweens.add({
        targets: this.exitGateKeyBadge,
        y: bp.exitGate.y - 156,
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    }

    this.critters = this.physics.add.group();
    (bp.critters ?? []).forEach((cs) => this.spawnCritter(cs));

    this.specialChests = this.physics.add.staticGroup();
    (bp.specialChests ?? []).forEach((scSpec) => {
      const sc = this.specialChests.create(
        scSpec.x,
        scSpec.y,
        scSpec.kind === 'magic' ? 'chest_magic' : 'chest_armory'
      ) as SpecialChestSprite;
      sc.setDepth(71);
      sc._spec = scSpec;
      sc._opened = false;
    });

    this.magicWaves = this.physics.add.group();

    this.secretCrystals = this.physics.add.group();
    this.secretVases = this.physics.add.staticGroup();
    this.secretArches = [];
    this.secretRoomsTotalWidth = 0;
    const arches = bp.secretArches ?? [];
    const roomW = 1440;
    const roomSpacing = 2600;
    if (arches.length > 0) {
      this.secretRoomsTotalWidth = arches.length * roomSpacing + 1400;
    }
    arches.forEach((archSpec, idx) => {
      const roomX = bp.worldWidth + 1100 + idx * roomSpacing;
      const covered = Boolean(archSpec.coveredByWall);

      const enterSprite = this.add
        .image(archSpec.x, archSpec.y - 62, 'secret_arch_open')
        .setDepth(49)
        .setVisible(!covered);

      // Completely sealed chamber backdrop (2640px dark masonry void + 1440px secret wall) so zero main-hall parallax ever leaks!
      this.add.rectangle(roomX + roomW / 2, GAME_HEIGHT / 2, 2640, GAME_HEIGHT + 160, 0x0b0518).setDepth(4);
      this.add.tileSprite(roomX + roomW / 2, GAME_HEIGHT / 2, roomW, GAME_HEIGHT, 'secret_room_wall').setDepth(6);
      // Heavy stone side wings framing the room boundaries
      this.add.rectangle(roomX - 180, GAME_HEIGHT / 2, 360, GAME_HEIGHT + 120, 0x0f0722).setDepth(48);
      this.add.rectangle(roomX + roomW + 180, GAME_HEIGHT / 2, 360, GAME_HEIGHT + 120, 0x0f0722).setDepth(48);

      const floorTile = this.add.tileSprite(roomX + roomW / 2, GROUND_Y + 40, roomW, 80, 'ground').setDepth(50);
      this.physics.add.existing(floorTile, true);
      (floorTile.body as Phaser.Physics.Arcade.StaticBody).setSize(roomW, 80);
      this.platforms.add(floorTile);

      // Stone Pillars & Invisible walls bounding the secret room
      this.add.image(roomX + 24, GROUND_Y, 'secret_pillar').setOrigin(0.5, 1).setDepth(48);
      this.add.image(roomX + roomW - 24, GROUND_Y, 'secret_pillar').setOrigin(0.5, 1).setDepth(48);
      const leftWall = this.add.rectangle(roomX + 10, GAME_HEIGHT / 2, 20, GAME_HEIGHT + 160, 0x000000, 0);
      this.physics.add.existing(leftWall, true);
      this.boundaryWalls.add(leftWall);
      const rightWall = this.add.rectangle(roomX + roomW - 10, GAME_HEIGHT / 2, 20, GAME_HEIGHT + 160, 0x000000, 0);
      this.physics.add.existing(rightWall, true);
      this.boundaryWalls.add(rightWall);

      // Persian chamber carpets, weapon rack, falcon statues, and glowing braziers
      this.add.image(roomX + 350, GROUND_Y, 'prop_carpet').setOrigin(0.5, 1).setDepth(44);
      this.add.image(roomX + 980, GROUND_Y, 'prop_carpet').setOrigin(0.5, 1).setDepth(44);
      this.add.image(roomX + 250, GROUND_Y, 'prop_weapon_rack').setOrigin(0.5, 1).setDepth(45);
      this.add.image(roomX + 520, GROUND_Y, 'prop_statue').setOrigin(0.5, 1).setDepth(45);
      this.add.image(roomX + 1310, GROUND_Y, 'prop_statue').setOrigin(0.5, 1).setDepth(45);

      [roomX + 410, roomX + 860, roomX + 1210].forEach((bx) => {
        this.add.image(bx, GROUND_Y, 'prop_brazier').setOrigin(0.5, 1).setDepth(46);
        const ember = this.add
          .image(bx, GROUND_Y - 54, 'glow_soft')
          .setDepth(45)
          .setScale(1.15)
          .setAlpha(0.45)
          .setTint(0xf97316)
          .setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
          targets: ember,
          alpha: { from: 0.3, to: 0.62 },
          scale: { from: 1.05, to: 1.25 },
          duration: 850,
          yoyo: true,
          repeat: -1,
        });
      });

      // Warm chamber torches along the stone wall
      [roomX + 280, roomX + 720, roomX + 1120].forEach((tx) => {
        this.add.image(tx, GROUND_Y - 82, 'torch_hint').setDepth(42);
        const glow = this.add
          .image(tx, GROUND_Y - 94, 'glow_soft')
          .setDepth(41)
          .setScale(1.1)
          .setAlpha(0.45)
          .setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
          targets: glow,
          alpha: { from: 0.3, to: 0.55 },
          duration: 950,
          yoyo: true,
          repeat: -1,
        });
      });

      const exitSprite = this.add.image(roomX + 120, GROUND_Y - 62, 'secret_arch_exit').setDepth(49);

      // Breakable Persian Amphoras (slash or roll to smash for coins, heal potion, or sudden ambush!)
      const ambushChoices: Array<'snake' | 'scorpion' | 'rat'> = ['snake', 'scorpion', 'rat'];
      const vaseSpots: Array<{ x: number; gold: boolean; loot: SecretVaseSprite['_loot'] }> = [
        { x: roomX + 465, gold: false, loot: 'coins' },
        { x: roomX + 760, gold: true, loot: ambushChoices[(bp.levelId + idx) % 3] },
        { x: roomX + 1010, gold: idx % 2 === 0, loot: (bp.levelId + idx) % 2 === 0 ? 'heal' : 'coins' },
      ];
      vaseSpots.forEach((vs) => {
        const vase = this.secretVases.create(
          vs.x,
          GROUND_Y - 25,
          vs.gold ? 'secret_vase_gold' : 'secret_vase'
        ) as SecretVaseSprite;
        vase.setDepth(72);
        vase.refreshBody();
        vase._broken = false;
        vase._loot = vs.loot;
      });

      // Chamber treasures spread deeper inside the hall
      const coinCount = archSpec.coins ?? 6;
      for (let cIdx = 0; cIdx < coinCount; cIdx++) {
        const cx = roomX + 585 + cIdx * 54;
        const cy = GROUND_Y - 40;
        const coin = this.coinsPickups.create(cx, cy, 'coin') as CollectibleSprite;
        coin.setDepth(80);
        (coin.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
        coin._ph = cIdx * 0.7;
        coin._baseY = cy;
      }

      const rewardX = roomX + 1140;
      if (archSpec.reward === 'chest') {
        const chest = this.chestGroup.create(rewardX, GROUND_Y - 22, 'chest_simple') as ChestSprite;
        chest.setDepth(70);
        chest._type = 'simple';
      } else if (archSpec.reward === 'heal' || archSpec.reward === 'maxhp') {
        const tex = archSpec.reward === 'maxhp' ? 'potion_maxhp' : 'potion_heal';
        const pt = this.potions.create(rewardX, GROUND_Y - 36, tex) as PotionSprite;
        pt.setDepth(82);
        (pt.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
        pt._kind = archSpec.reward;
        pt._baseY = GROUND_Y - 36;
        pt._ph = 0;
      } else {
        const cr = this.secretCrystals.create(rewardX, GROUND_Y - 40, 'secret_crystal') as CollectibleSprite;
        cr.setDepth(83);
        (cr.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
        cr._ph = 0;
        cr._baseY = GROUND_Y - 40;
      }

      if (archSpec.specialChest) {
        const scX = roomX + 1235;
        const sc = this.specialChests.create(
          scX,
          GROUND_Y - 22,
          archSpec.specialChest.kind === 'magic' ? 'chest_magic' : 'chest_armory'
        ) as SpecialChestSprite;
        sc.setDepth(71);
        sc._spec = { ...archSpec.specialChest, x: scX, y: GROUND_Y - 22 };
        sc._opened = false;
      }

      // Grounded Ambush Guardians inside the Secret Chamber (crawling out of old sacks or crumbled wall hole!)
      const groundAmbushKind = ambushChoices[(bp.levelId + idx + 1) % 3];
      const groundOrigin: CritterOrigin =
        groundAmbushKind === 'rat'
          ? 'sacks'
          : groundAmbushKind === 'snake'
            ? 'wall_hole'
            : (bp.levelId + idx) % 2 === 0
              ? 'sacks'
              : 'wall_hole';
      this.spawnCritter({
        kind: groundAmbushKind,
        x: roomX + 690,
        y: GROUND_Y - 21,
        minX: roomX + 430,
        maxX: roomX + 990,
        ambush: true,
        origin: groundOrigin,
      });
      this.spawnCritter({
        kind: 'spider',
        x: roomX + 920,
        y: GROUND_Y - 225,
        minX: roomX + 740,
        maxX: roomX + 1140,
        dropY: GROUND_Y - 20,
      });
      if (archSpec.moonWindowBat) {
        const winX = roomX + 940;
        const winY = GROUND_Y - 290;
        this.add.image(winX, winY, 'secret_moon_window').setDepth(40);
        const batCol: BatColor = bp.chapterId >= 6 ? 'obsidian' : 'amethyst';
        const b = this.bats.create(winX, winY, `bat_${batCol}_0`) as BatSprite;
        b.setSize(34, 24).setOffset(21, 16).setDepth(91).setScale(0.55).setAlpha(0.45);
        (b.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
        b._baseY = GROUND_Y - 205;
        b._originX = roomX + 860;
        b._windowX = winX;
        b._windowY = winY;
        b._ph = idx * 1.4;
        b._hp = cfg.batHp;
        b._maxHp = cfg.batHp;
        b._stun = 0;
        b._swoopTimer = 0;
        b._swoopCooldown = 0;
        b._state = 'window_wait';
        b._color = batCol;
        b.anims.play(`bat_${batCol}`);
      }

      this.secretArches.push({
        id: archSpec.id,
        x: archSpec.x,
        y: archSpec.y,
        coveredByWall: covered,
        uncovered: !covered,
        enterSprite,
        exitSprite,
        roomX,
        reward: archSpec.reward,
        coins: coinCount,
      });
    });

    // Colliders & Overlaps
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.player, this.boundaryWalls);
    this.physics.add.collider(this.critters, this.platforms);
    this.physics.add.collider(this.critters, this.gates);
    this.physics.add.overlap(this.player, this.critters, (_, crObj) => this.onHitCritter(crObj as CritterSprite));
    this.physics.add.overlap(this.player, this.specialChests, (_, scObj) =>
      this.tryOpenSpecialChest(scObj as SpecialChestSprite)
    );
    this.physics.add.overlap(this.magicWaves, this.guards, (wObj, gdObj) => {
      const gd = gdObj as GuardSprite;
      if (gd.active) this.damageGuard(gd, 3, (wObj as Phaser.Physics.Arcade.Sprite).body?.velocity.x! >= 0 ? 1 : -1);
    });
    this.physics.add.overlap(this.magicWaves, this.dragons, (wObj, dgObj) => {
      const dg = dgObj as DragonSprite;
      if (dg.active) this.damageDragon(dg, 3, (wObj as Phaser.Physics.Arcade.Sprite).body?.velocity.x! >= 0 ? 1 : -1);
    });
    this.physics.add.overlap(this.magicWaves, this.bats, (wObj, btObj) => {
      const bt = btObj as BatSprite;
      if (bt.active) this.damageBat(bt, 3, (wObj as Phaser.Physics.Arcade.Sprite).body?.velocity.x! >= 0 ? 1 : -1);
    });
    this.physics.add.overlap(this.magicWaves, this.critters, (wObj, crObj) => {
      const cr = crObj as CritterSprite;
      if (cr.active && cr._state !== 'hidden')
        this.damageCritter(cr, 3, (wObj as Phaser.Physics.Arcade.Sprite).body?.velocity.x! >= 0 ? 1 : -1);
    });
    this.physics.add.overlap(this.magicWaves, this.skeletons, (_, skObj) => {
      const sk = skObj as SkeletonSprite;
      if (sk.active) this.destroySkeletonPermanently(sk);
    });
    this.physics.add.overlap(this.player, this.secretVases, (_, vObj) => {
      if (this.rollTimer > 0) this.breakSecretVase(vObj as SecretVaseSprite);
    });
    this.physics.add.overlap(this.player, this.secretCrystals, (_, crObj) => {
      const cr = crObj as CollectibleSprite;
      if (!cr.active) return;
      const cx = cr.x;
      const cy = cr.y;
      cr.destroy();
      this.secretCrystalsThisLevel++;
      this.score += 350;
      soundEngine.playSecretReveal();
      this.spawnJewelBurst(cx, cy, 0x38bdf8, 22);
      this.spawnShockwave(cx, cy, 0xfbbf24, 3.8);
      this.callbacks.onBanner('secretRoomMsg', 'sapphire');
      this.emitSnapshot();
    });
    this.physics.add.collider(this.player, this.invisibleBridges);
    this.physics.add.collider(this.player, this.crumbleTiles, (_, tileObj) =>
      this.onStepCrumble(tileObj as CrumbleSprite)
    );
    this.physics.add.collider(this.player, this.gates);
    this.physics.add.collider(this.guards, this.platforms);
    this.physics.add.collider(this.guards, this.gates);
    this.physics.add.collider(this.skeletons, this.platforms);
    this.physics.add.collider(this.skeletons, this.gates);
    this.physics.add.collider(this.coinsPickups, this.platforms);
    this.physics.add.overlap(this.player, this.plates, (_, plObj) => this.onStepPlate(plObj as PlateSprite));
    this.physics.add.overlap(this.player, this.potions, (_, ptObj) => this.onPickupPotion(ptObj as PotionSprite));
    this.physics.add.overlap(this.player, this.dragons, (_, dg) => this.onHitDragon(dg as DragonSprite));
    this.physics.add.overlap(this.player, this.guards, (_, gd) => this.onHitGuard(gd as GuardSprite));
    this.physics.add.overlap(this.player, this.bats, (_, bt) => this.onHitBat(bt as BatSprite));
    this.physics.add.overlap(this.player, this.gargoyles, (_, gg) => this.onHitGargoyle(gg as GargoyleSprite));
    this.physics.add.overlap(this.player, this.skeletons, (_, sk) => this.onHitSkeleton(sk as SkeletonSprite));
    this.physics.add.overlap(this.player, this.guillotines, (_, gl) => {
      if ((gl as GuillotineSprite)._closed) this.onHazard();
    });
    this.physics.add.overlap(this.skeletons, this.hazards, (skObj) =>
      this.destroySkeletonPermanently(skObj as SkeletonSprite)
    );
    this.physics.add.overlap(this.skeletons, this.timedSpikes, (skObj, spObj) => {
      if ((spObj as TimedSpikeSprite)._extended) this.destroySkeletonPermanently(skObj as SkeletonSprite);
    });
    this.physics.add.overlap(this.skeletons, this.guillotines, (skObj, glObj) => {
      if ((glObj as GuillotineSprite)._closed) this.destroySkeletonPermanently(skObj as SkeletonSprite);
    });
    this.physics.add.overlap(this.player, this.shadowTwins, (_, st) =>
      this.onTouchShadowTwin(st as ShadowTwinSprite)
    );
    if (this.boss) {
      this.physics.add.overlap(this.player, this.boss, () => this.onHitBossCollision());
      this.physics.add.overlap(this.arrows, this.boss, (arr) =>
        this.onArrowHitBoss(arr as Phaser.Physics.Arcade.Sprite)
      );
      this.physics.add.overlap(this.reflectedBolts, this.boss, (boltObj) => {
        const bolt = boltObj as Phaser.Physics.Arcade.Sprite;
        if (!bolt.active || !this.boss?.active || !this.bossActive) return;
        const dir = bolt.body && bolt.body.velocity.x >= 0 ? 1 : -1;
        bolt.destroy();
        this.damageBoss(2, dir, true);
      });
    }
    this.physics.add.overlap(this.player, this.fireballs, (_, fb) =>
      this.onFireballHitPlayer(fb as Phaser.Physics.Arcade.Sprite)
    );
    this.physics.add.overlap(this.player, this.coinsPickups, (_, c) => this.onCoinPickup(c as CollectibleSprite));
    this.physics.add.overlap(this.player, this.keyGroup, (_, k) => this.onKeyPickup(k as CollectibleSprite));
    this.physics.add.overlap(this.player, this.hazards, () => this.onHazard());
    this.physics.add.overlap(this.player, this.timedSpikes, (_, spObj) => {
      if ((spObj as TimedSpikeSprite)._extended) this.onHazard();
    });
    this.physics.add.overlap(this.player, this.exitGate, () => this.onTouchExitGate());

    this.physics.add.collider(this.player, this.secretWalls, (_, swObj) => {
      const sw = swObj as SecretWallSprite;
      if (sw.active && !sw._broken && this.rollTimer > 0) {
        this.revealSecretWall(sw);
      }
    });
    this.physics.add.overlap(this.arrows, this.secretWalls, (arrObj, swObj) => {
      const arr = arrObj as Phaser.Physics.Arcade.Sprite;
      const sw = swObj as SecretWallSprite;
      if (arr.active) arr.destroy();
      if (sw.active && !sw._broken) this.revealSecretWall(sw);
    });
    this.physics.add.overlap(this.player, this.darts, (_, dartObj) =>
      this.onDartHitPlayer(dartObj as Phaser.Physics.Arcade.Sprite)
    );
    this.physics.add.collider(this.darts, this.platforms, (dartObj) => {
      (dartObj as Phaser.Physics.Arcade.Sprite).destroy();
    });
    this.physics.add.collider(this.darts, this.gates, (dartObj) => {
      (dartObj as Phaser.Physics.Arcade.Sprite).destroy();
    });
    this.physics.add.overlap(this.player, this.stonePresses, (_, pressObj) =>
      this.onStonePressHitPlayer(pressObj as StonePressSprite)
    );
    this.physics.add.overlap(this.skeletons, this.stonePresses, (skObj, pressObj) => {
      const press = pressObj as StonePressSprite;
      if (press._state === 'slam' || press._state === 'hold') {
        this.destroySkeletonPermanently(skObj as SkeletonSprite);
      }
    });

    this.physics.add.overlap(this.arrows, this.arrowTargets, (arrObj, tgtObj) => {
      const arr = arrObj as Phaser.Physics.Arcade.Sprite;
      const tgt = tgtObj as ArrowTargetSprite;
      if (!arr.active || tgt._hit) return;
      arr.destroy();
      tgt._hit = true;
      tgt.setTexture('arrow_target_hit');
      soundEngine.playTargetHit();
      this.spawnJewelBurst(tgt.x, tgt.y, 0x34d399, 18);
      this.openGatesById(tgt._gateId, 0);
      this.callbacks.onBanner('arrowTargetHitMsg', 'emerald');
    });

    this.physics.add.overlap(this.arrows, this.dragons, (arr, dg) =>
      this.onArrowHitDragon(arr as Phaser.Physics.Arcade.Sprite, dg as DragonSprite)
    );
    this.physics.add.overlap(this.arrows, this.guards, (arrObj, gdObj) => {
      const arr = arrObj as Phaser.Physics.Arcade.Sprite;
      const gd = gdObj as GuardSprite;
      if (!arr.active || !gd.active) return;
      const dir = arr.body && arr.body.velocity.x >= 0 ? 1 : -1;
      arr.destroy();
      this.damageGuard(gd, 1, dir);
    });
    this.physics.add.overlap(this.arrows, this.skeletons, (arrObj, skObj) => {
      const arr = arrObj as Phaser.Physics.Arcade.Sprite;
      const sk = skObj as SkeletonSprite;
      if (!arr.active || !sk.active || sk._collapsed) return;
      const dir = arr.body && arr.body.velocity.x >= 0 ? 1 : -1;
      arr.destroy();
      this.damageSkeleton(sk, dir);
    });
    this.physics.add.overlap(this.arrows, this.bats, (arrObj, btObj) => {
      const arr = arrObj as Phaser.Physics.Arcade.Sprite;
      const bt = btObj as BatSprite;
      if (!arr.active || !bt.active) return;
      const dir = arr.body && arr.body.velocity.x >= 0 ? 1 : -1;
      arr.destroy();
      this.damageBat(bt, 1, dir);
    });
    this.physics.add.overlap(this.arrows, this.gargoyles, (arrObj, ggObj) => {
      const arr = arrObj as Phaser.Physics.Arcade.Sprite;
      const gg = ggObj as GargoyleSprite;
      if (!arr.active || !gg.active) return;
      const dir = arr.body && arr.body.velocity.x >= 0 ? 1 : -1;
      arr.destroy();
      this.damageGargoyle(gg, 1, dir);
    });
    this.physics.add.overlap(this.arrows, this.critters, (arrObj, crObj) => {
      const arr = arrObj as Phaser.Physics.Arcade.Sprite;
      const cr = crObj as CritterSprite;
      if (!arr.active || !cr.active || cr._state === 'hidden') return;
      const dir = arr.body && arr.body.velocity.x >= 0 ? 1 : -1;
      arr.destroy();
      this.damageCritter(cr, 1, dir);
    });
    this.physics.add.overlap(this.arrows, this.secretVases, (arrObj, vObj) => {
      const arr = arrObj as Phaser.Physics.Arcade.Sprite;
      const vase = vObj as SecretVaseSprite;
      if (!arr.active || !vase.active || vase._broken) return;
      arr.destroy();
      this.breakSecretVase(vase);
    });

    this.physics.add.overlap(this.reflectedBolts, this.gargoyles, (bObj, ggObj) => {
      const b = bObj as Phaser.Physics.Arcade.Sprite;
      const gg = ggObj as GargoyleSprite;
      if (!b.active || !gg.active) return;
      const dir = b.body && b.body.velocity.x >= 0 ? 1 : -1;
      b.destroy();
      this.damageGargoyle(gg, 2, dir);
    });
    this.physics.add.overlap(this.reflectedBolts, this.guards, (bObj, gdObj) => {
      const b = bObj as Phaser.Physics.Arcade.Sprite;
      const gd = gdObj as GuardSprite;
      if (!b.active || !gd.active) return;
      const dir = b.body && b.body.velocity.x >= 0 ? 1 : -1;
      b.destroy();
      this.damageGuard(gd, 2, dir);
    });
    this.physics.add.overlap(this.reflectedBolts, this.dragons, (bObj, dgObj) => {
      const b = bObj as Phaser.Physics.Arcade.Sprite;
      const dg = dgObj as DragonSprite;
      if (!b.active || !dg.active) return;
      const dir = b.body && b.body.velocity.x >= 0 ? 1 : -1;
      b.destroy();
      this.damageDragon(dg, 2, dir);
    });
  }

  private onStepCrumble(tile: CrumbleSprite): void {
    const pb = this.player.body as Phaser.Physics.Arcade.Body;
    if (tile._state !== 'solid' || !pb.blocked.down) return;
    if (pb.bottom > tile.y - 4) return;
    tile._state = 'shaking';
    tile._shakeMs = 360;
    soundEngine.playPlatePress();
  }

  private onStepPlate(plate: PlateSprite): void {
    if (plate._hidden || plate._pressed) return;
    this.activatePlate(plate);
  }

  private activatePlate(plate: PlateSprite): void {
    plate._pressed = true;
    plate.setTexture('plate_down');
    soundEngine.playPlatePress();
    this.openGatesById(plate._gateId, plate._durationMs, plate);
    if (!plate._hidden) {
      this.callbacks.onBanner(plate._durationMs > 0 ? 'gateClosingMsg' : 'platePressedMsg', 'emerald');
    }
  }

  private openGatesById(gateId: string, durationMs: number, sourcePlate?: PlateSprite): void {
    this.gates.getChildren().forEach((obj) => {
      const gate = obj as GateSprite;
      if (gate._id !== gateId || gate._isOpen) return;
      gate._isOpen = true;
      soundEngine.playGateMove();
      const body = gate.body as Phaser.Physics.Arcade.StaticBody;
      body.enable = false;
      this.tweens.add({
        targets: gate,
        y: gate._openY,
        duration: 380,
        ease: 'Quad.out',
      });

      if (durationMs > 0) {
        gate._closeTimer?.remove(false);
        gate._closeTimer = this.time.delayedCall(durationMs, () => {
          if (!gate.active || this.phase !== 'playing') return;
          gate._isOpen = false;
          soundEngine.playGateMove();
          this.tweens.add({
            targets: gate,
            y: gate._closedY,
            duration: 320,
            ease: 'Quad.in',
            onComplete: () => {
              if (!gate.active) return;
              gate.refreshBody();
              body.enable = true;
              if (sourcePlate && sourcePlate.active) {
                sourcePlate._pressed = false;
                sourcePlate.setTexture('plate_up');
              }
            },
          });
        });
      }
    });
  }

  private onPickupPotion(pt: PotionSprite): void {
    if (!pt.active) return;
    const kind = pt._kind;
    const px = pt.x;
    const py = pt.y;
    pt.destroy();

    if (kind === 'heal') {
      soundEngine.playItem();
      this.spawnJewelBurst(px, py, 0xf43f5e, 18);
      if (this.hp < this.maxHp) {
        this.hp++;
        this.callbacks.onBanner('potionHealMsg', 'ruby');
      } else {
        this.score += 100;
        this.callbacks.onBanner('hpMaxMsg', 'gold');
      }
    } else if (kind === 'maxhp') {
      soundEngine.playItem();
      this.bonusMaxHpThisLevel++;
      this.maxHp++;
      this.hp = this.maxHp;
      this.score += 250;
      this.spawnJewelBurst(px, py, 0xfacc15, 28);
      this.cameras.main.flash(160, 255, 225, 130);
      this.callbacks.onBanner('potionMaxHpMsg', 'gold');
    } else if (kind === 'poison') {
      soundEngine.playPoison();
      this.spawnJewelBurst(px, py, 0x22c55e, 18);
      this.callbacks.onBanner('potionPoisonMsg', 'emerald');
      this.applyEnemyDamage(px, 1, 'hazard');
    }
    this.emitSnapshot();
  }

  private onPickupSword(): void {
    if (!this.swordPickup || !this.swordPickup.active) return;
    const sx = this.swordPickup.x;
    const sy = this.swordPickup.y;
    this.swordPickup.destroy();
    this.swordPickup = null;
    this.hasSword = true;
    this.swordDrawn = true;
    this.player.anims.play('idle');
    this.score += 200;
    soundEngine.playSwordFound();
    this.spawnShockwave(sx, sy, 0x38bdf8, 4.5);
    this.spawnJewelBurst(sx, sy, 0xfacc15, 26);
    this.cameras.main.flash(180, 180, 235, 255);
    this.setKnightMood('heroic', 1800);
    this.callbacks.onBanner('swordFoundMsg', 'sapphire');
    this.emitSnapshot();
  }

  private onPickupRelic(): void {
    if (!this.relicPickup || !this.relicPickup.active) return;
    const relic = this.relicPickup._relic;
    const rx = this.relicPickup.x;
    const ry = this.relicPickup.y;
    this.relicPickup.destroy();
    this.relicPickup = null;
    this.score += 250;
    soundEngine.playSwordFound();
    this.spawnShockwave(rx, ry, 0xfacc15, 4.5);
    this.spawnJewelBurst(rx, ry, 0x38bdf8, 26);
    this.cameras.main.flash(180, 220, 240, 255);
    this.setKnightMood('heroic', 1800);

    if (relic === 'shadow_roll') {
      this.hasShadowRoll = true;
      this.callbacks.onBanner('shadowRollFoundMsg', 'sapphire');
    } else if (relic === 'bow') {
      this.hasBow = true;
      this.callbacks.onBanner('bowFoundMsg', 'gold');
    } else if (relic === 'silver_shield') {
      this.hasSilverShield = true;
      this.callbacks.onBanner('silverShieldFoundMsg', 'silver');
    } else if (relic === 'fire_blade') {
      this.hasFireBlade = true;
      this.callbacks.onBanner('fireBladeFoundMsg', 'ruby');
    } else if (relic === 'sand_focus') {
      this.hasSandFocus = true;
      this.callbacks.onBanner('sandFocusFoundMsg', 'gold');
    } else if (relic === 'dawn_blade') {
      this.hasDawnBlade = true;
      this.callbacks.onBanner('dawnBladeFoundMsg', 'gold');
    }
    this.emitSnapshot();
  }

  private onHitSkeleton(sk: SkeletonSprite): void {
    if (this.invTimer > 0 || this.attackTimer > 0 || this.rollTimer > 0) return;
    if (sk._collapsed || sk._stun > 0) return;
    this.applyEnemyDamage(sk.x, 1);
  }

  private damageSkeleton(sk: SkeletonSprite, dir: number): void {
    if (!sk.active || sk._collapsed) return;
    if (this.hasFireBlade || this.hasDawnBlade || this.equippedSword === 'flame' || this.equippedSword === 'dawn') {
      this.destroySkeletonPermanently(sk);
      return;
    }
    sk._collapsed = true;
    sk._collapseMs = 3000;
    sk.setVelocity(dir * 190, -140);
    sk.setTexture('skeleton_pile');
    sk.anims.stop();
    soundEngine.playSkeletonCollapse();
    this.spawnJewelBurst(sk.x, sk.y, 0xe2e8f0, 14);
    this.addCombo(35);
    this.callbacks.onBanner('skeletonCollapsedMsg', 'silver');
  }

  private destroySkeletonPermanently(sk: SkeletonSprite): void {
    if (!sk.active) return;
    soundEngine.playSkeletonCollapse();
    this.callbacks.onBanner('skeletonPitKillMsg', 'gold');
    this.killEnemy(sk, 0xe2e8f0, 140);
  }

  private onTouchShadowTwin(st: ShadowTwinSprite): void {
    if (!st.active || st._merged) return;
    if (st._mode === 'merge') {
      if (this.hasSword && this.swordDrawn) {
        if (this.shadowSheatheHintCooldown <= 0) {
          this.shadowSheatheHintCooldown = 2200;
          this.callbacks.onBanner('shadowSheatheHintMsg', 'sapphire');
        }
        return;
      }
      st._merged = true;
      soundEngine.playMirrorChime();
      this.spawnShockwave(st.x, st.y, 0xc084fc, 5);
      this.spawnJewelBurst(st.x, st.y, 0x818cf8, 28);
      this.bonusMaxHpThisLevel++;
      this.maxHp++;
      this.hp = this.maxHp;
      this.secretCrystalsThisLevel++;
      this.openGatesById('g88_merge', 0);
      this.callbacks.onBanner('shadowMergeMsg', 'sapphire');
      st.destroy();
      this.emitSnapshot();
    } else if (this.invTimer <= 0 && this.rollTimer <= 0) {
      this.applyEnemyDamage(st.x, 1);
    }
  }

  private onTouchExitGate(): void {
    if (this.phase !== 'playing') return;
    if (this.activeBlueprint?.chapterBoss && !this.bossDefeated) {
      if (this.unarmedHintCooldown <= 0) {
        this.unarmedHintCooldown = 1200;
        soundEngine.playLockedChest();
        this.callbacks.onBanner('chapterBossAwakensMsg', 'ruby');
      }
      return;
    }
    if (!this.exitGateOpen && this.exitGateRequiresKey) {
      if (this.keys[this.exitGateRequiresKey] > 0) {
        this.keys[this.exitGateRequiresKey]--;
        this.exitGateOpen = true;
        this.exitGate?.setTexture('exit_gate_open');
        this.exitGateKeyBadge?.setVisible(false);
        soundEngine.playChest(true);
        this.callbacks.onBanner('gateOpenedMsg', 'gold');
      } else {
        const keyLabel =
          this.exitGateRequiresKey === 'bronze'
            ? 'keyBronze'
            : this.exitGateRequiresKey === 'silver'
              ? 'keySilver'
              : 'keyGold';
        if (this.unarmedHintCooldown <= 0) {
          this.unarmedHintCooldown = 1200;
          soundEngine.playLockedChest();
          this.callbacks.onBanner('needKeyMsg', 'bronze', keyLabel);
        }
        return;
      }
    }

    if (this.exitGateOpen) {
      this.triggerCampaignLevelClear();
    }
  }

  private triggerCampaignLevelClear(): void {
    if (this.phase !== 'playing') return;
    this.phase = 'level_clear';
    this.restoreNormalSpeed();
    this.player.setVelocity(0, 0);
    this.knightMood = 'happy';
    soundEngine.playLevelClear();
    this.score += 500 + this.hp * 120;
    this.spawnShockwave(this.player.x, this.player.y, 0xfbbf24, 5);
    this.spawnJewelBurst(this.player.x, this.player.y, 0xfde047, 26);

    const elapsedSec = Math.max(1, Math.round(this.campaignElapsedMs / 1000));
    this.callbacks.onCampaignLevelClear?.({
      levelId: this.campaignLevel,
      score: this.score,
      bonusMaxHp: this.bonusMaxHpThisLevel,
      secretCrystals: this.secretCrystalsThisLevel,
      elapsedSec,
    });

    this.time.delayedCall(550, () => {
      if (this.phase === 'level_clear') {
        this.physics.pause();
        this.emitSnapshot();
      }
    });
  }

  private updateCampaignMechanisms(d: number, dt: number): void {
    if (this.fatGuardHintCooldown > 0) {
      this.fatGuardHintCooldown = Math.max(0, this.fatGuardHintCooldown - d);
    }

    // 1. Crumbling tiles countdown & respawn
    this.crumbleTiles.getChildren().forEach((obj) => {
      const tile = obj as CrumbleSprite;
      if (tile._state === 'shaking') {
        tile._shakeMs -= d;
        tile.x = tile._originX + (Math.random() - 0.5) * 4;
        if (tile._shakeMs <= 0) {
          tile._state = 'fallen';
          soundEngine.playCrumble();
          this.spawnJewelBurst(tile._originX, tile._originY, 0x94a3b8, 10);
          const body = tile.body as Phaser.Physics.Arcade.StaticBody;
          body.enable = false;
          this.tweens.add({
            targets: tile,
            y: tile._originY + 90,
            alpha: 0,
            duration: 320,
            onComplete: () => {
              if (!tile.active) return;
              this.time.delayedCall(4200, () => {
                if (!tile.active) return;
                tile.setPosition(tile._originX, tile._originY);
                tile.setAlpha(1);
                tile._state = 'solid';
                tile.refreshBody();
                body.enable = true;
              });
            },
          });
        }
      }
    });

    // 2. Timed spikes toggle
    this.timedSpikes.getChildren().forEach((obj) => {
      const sp = obj as TimedSpikeSprite;
      sp._timerMs += d;
      if (sp._timerMs >= sp._periodMs) {
        sp._timerMs = 0;
        sp._extended = !sp._extended;
        sp.setTexture(sp._extended ? 'spikes' : 'spikes_retracted');
      }
    });

    // 3. Guillotine blades
    this.guillotines?.getChildren().forEach((obj) => {
      const gl = obj as GuillotineSprite;
      gl._timerMs += d;
      if (gl._timerMs >= gl._periodMs) {
        gl._timerMs = 0;
        gl._closed = !gl._closed;
        gl.setTexture(gl._closed ? 'guillotine_closed' : 'guillotine_open');
        if (gl._closed && Math.abs(gl.x - this.player.x) < 420) {
          soundEngine.playGuillotineClang();
        }
      }
    });

    // 4. Resurrecting Skeletons (patrol, collapse, pit destruction)
    this.skeletons?.getChildren().slice().forEach((obj) => {
      const sk = obj as SkeletonSprite;
      if (!sk.active) return;
      if (sk.y > GROUND_Y + 34) {
        this.destroySkeletonPermanently(sk);
        return;
      }
      if (sk._collapsed) {
        sk._collapseMs -= d;
        const sb = sk.body as Phaser.Physics.Arcade.Body;
        if (sb.blocked.down || sb.touching.down) {
          sk.setVelocityX(0);
        }
        if (sk._collapseMs <= 0) {
          sk._collapsed = false;
          sk.setTexture('skeleton_0');
          sk.anims.play('skeleton_walk');
          this.spawnJewelBurst(sk.x, sk.y, 0xe2e8f0, 10);
        }
        return;
      }
      if (sk._lungeCooldown && sk._lungeCooldown > 0) sk._lungeCooldown = Math.max(0, sk._lungeCooldown - d);
      const distP = Math.abs(sk.x - this.player.x);
      const sameLv = Math.abs(sk.y - this.player.y) < 62;
      if (sameLv && distP < 175 && sk.x > sk._minX + 12 && sk.x < sk._maxX - 12) {
        sk._dir = this.player.x >= sk.x ? 1 : -1;
        const speed = distP < 110 && (sk._lungeCooldown ?? 0) <= 0 ? 145 : 94;
        if (speed > 120) sk._lungeCooldown = 1400;
        sk.setVelocityX(sk._dir * speed);
      } else {
        sk.setVelocityX(sk._dir * 86);
        if (sk.x <= sk._minX) sk._dir = 1;
        if (sk.x >= sk._maxX) sk._dir = -1;
      }
      sk.setFlipX(sk._dir < 0);
    });

    // 5. Magic Mirror shatter & Dark Shadow Twin patrol
    if (this.magicMirror && !this.mirrorShattered && Math.abs(this.player.x - this.magicMirror.x) < 95) {
      this.mirrorShattered = true;
      soundEngine.playMirrorChime();
      this.spawnShockwave(this.magicMirror.x, this.magicMirror.y, 0x818cf8, 5);
      this.spawnJewelBurst(this.magicMirror.x, this.magicMirror.y, 0xc084fc, 26);
      this.magicMirror.setAlpha(0.35);
      this.callbacks.onBanner('mirrorShatterMsg', 'sapphire');
    }

    this.shadowTwins?.getChildren().forEach((obj) => {
      const st = obj as ShadowTwinSprite;
      if (!st.active || st._merged) return;
      if (st._mode === 'steal' && !st._stolen) {
        st.x += st._dir * 95 * dt;
        if (st.x <= st._minX) st._dir = 1;
        if (st.x >= st._maxX) st._dir = -1;
        st.setFlipX(st._dir < 0);
      } else if (st._mode === 'reflect') {
        st.x += st._dir * 80 * dt;
        if (st.x <= st._minX) st._dir = 1;
        if (st.x >= st._maxX) st._dir = -1;
        st.setFlipX(st._dir < 0);
      }
    });

    // 6. Invisible Starlight Bridge shimmer near player
    this.invisibleBridges?.getChildren().forEach((obj) => {
      const ib = obj as InvisibleBridgeSprite;
      const dist = Math.abs(ib._originX - this.player.x);
      if (dist < 170) {
        ib.setAlpha(0.92);
        if (!this.invisibleBridgeNotified) {
          this.invisibleBridgeNotified = true;
          soundEngine.playMirrorChime();
          this.callbacks.onBanner('invisibleBridgeMsg', 'sapphire');
        }
      } else {
        ib.setAlpha(0.18);
      }
    });

    // 7. Campaign Boss Arena Trigger & Lv 120 Princess Cage check
    const cb = this.activeBlueprint?.chapterBoss;
    if (cb) {
      if (!this.bossActive && !this.bossDefeated && this.boss && this.player.x >= cb.arenaMinX) {
        this.bossActive = true;
        this.boss._state = 'hover';
        soundEngine.playBossRoar();
        this.cameras.main.shake(260, 0.012);
        this.callbacks.onBanner(
          cb.kind === 'jaffar'
            ? 'jaffarAwakensMsg'
            : cb.kind === 'sultan_dragon'
              ? 'bossAwakens'
              : 'chapterBossAwakensMsg',
          'ruby'
        );
        this.emitSnapshot();
      }
      if (
        cb.princessX &&
        this.bossDefeated &&
        Math.abs(this.player.x - cb.princessX) < 105 &&
        Math.abs(this.player.y - (GROUND_Y - 58)) < 135
      ) {
        this.triggerVictory();
        return;
      }
    }

    // 8. Potion float
    this.potions.getChildren().forEach((obj) => {
      const pt = obj as PotionSprite;
      pt._ph += dt * 3;
      pt.y = pt._baseY + Math.sin(pt._ph) * 4;
    });

    // 9. White Mouse helper trigger
    const me = this.activeBlueprint?.mouseEvent;
    if (me && this.whiteMouse && !this.mouseTriggered && this.player.x >= me.triggerX) {
      this.mouseTriggered = true;
      this.whiteMouse.setVisible(true);
      this.whiteMouse.anims.play('white_mouse_run');
      soundEngine.playMouseSqueak();
      this.secretCrystalsThisLevel++;
      this.callbacks.onBanner('mouseHelpMsg', 'angel');
      this.tweens.add({
        targets: this.whiteMouse,
        x: me.targetPlateX,
        duration: 1350,
        ease: 'Sine.inOut',
        onComplete: () => {
          soundEngine.playMouseSqueak();
          this.plates.getChildren().forEach((pObj) => {
            const plate = pObj as PlateSprite;
            if (plate._hidden) this.activatePlate(plate);
          });
          if (me.secretGateId) {
            this.openGatesById(me.secretGateId, 0);
          }
          if (this.whiteMouse) {
            this.tweens.add({
              targets: this.whiteMouse,
              alpha: 0,
              delay: 700,
              duration: 500,
              onComplete: () => this.whiteMouse?.destroy(),
            });
          }
        },
      });
    }

    // 10. Wall Dart Shooters
    this.dartShooters.forEach((ds) => {
      ds.timerMs += d;
      if (ds.timerMs >= ds.periodMs) {
        ds.timerMs = 0;
        if (Math.abs(ds.x - this.player.x) < 640) {
          soundEngine.playDartSnap();
          const dart = this.darts.create(ds.x + ds.dir * 18, ds.y, 'poison_dart') as Phaser.Physics.Arcade.Sprite;
          dart.setDepth(142);
          dart.setFlipX(ds.dir < 0);
          (dart.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
          dart.setVelocity(ds.dir * 420, 0);
          this.time.delayedCall(2600, () => {
            if (dart.active) dart.destroy();
          });
        }
      }
    });

    // 11. Crushing Stone Presses
    this.stonePresses?.getChildren().forEach((obj) => {
      const pr = obj as StonePressSprite;
      if (!pr.active) return;
      pr._timerMs += d;
      if (pr._state === 'up') {
        if (pr._timerMs >= pr._periodMs) {
          pr._timerMs = 0;
          pr._state = 'warn';
        }
      } else if (pr._state === 'warn') {
        pr.x = pr._originX + (Math.random() - 0.5) * 5;
        if (pr._timerMs >= 420) {
          pr.x = pr._originX;
          pr._timerMs = 0;
          pr._state = 'slam';
        }
      } else if (pr._state === 'slam') {
        pr.y = Math.min(pr._bottomY, pr.y + 820 * dt);
        if (pr.y >= pr._bottomY) {
          pr.y = pr._bottomY;
          pr._state = 'hold';
          pr._timerMs = 0;
          if (Math.abs(pr.x - this.player.x) < 540) {
            soundEngine.playStoneSlam();
            this.cameras.main.shake(120, 0.008);
          }
          this.spawnJewelBurst(pr.x, pr.y + 44, 0x94a3b8, 10);
        }
      } else if (pr._state === 'hold') {
        if (pr._timerMs >= 380) {
          pr._timerMs = 0;
          pr._state = 'rise';
        }
      } else if (pr._state === 'rise') {
        pr.y = Math.max(pr._topY, pr.y - 165 * dt);
        if (pr.y <= pr._topY) {
          pr.y = pr._topY;
          pr._state = 'up';
          pr._timerMs = 0;
        }
      }
    });
  }

  private tryGrabLedge(body: Phaser.Physics.Arcade.Body, moveLeft: boolean, moveRight: boolean): boolean {
    const platBodies: Phaser.Physics.Arcade.StaticBody[] = [];
    this.platforms?.getChildren().forEach((obj) => {
      const pb = (obj as Phaser.GameObjects.GameObject & { body?: Phaser.Physics.Arcade.StaticBody }).body;
      if (pb && pb.enable) platBodies.push(pb);
    });

    const hasAdjacentAtEdge = (edgeX: number, topY: number, side: 'left' | 'right'): boolean => {
      return platBodies.some((other) => {
        if (Math.abs(other.top - topY) > 12) return false;
        return side === 'left' ? Math.abs(other.right - edgeX) < 8 : Math.abs(other.left - edgeX) < 8;
      });
    };

    const hasCeilingAbove = (wx: number, wy: number): boolean => {
      return platBodies.some((other) => {
        if (!other.checkCollision.down) return false;
        return wx > other.left && wx < other.right && wy > other.top && wy < other.bottom;
      });
    };

    for (const pb of platBodies) {
      if (pb.width < 36) continue;
      if (pb.top < body.top - 22 || pb.top > body.top + 56) continue;

      const nearLeftEdge =
        Math.abs(body.right - pb.left) <= 24 &&
        (this.facing > 0 || moveRight || body.velocity.y >= -120) &&
        !hasAdjacentAtEdge(pb.left, pb.top, 'left') &&
        !hasCeilingAbove(pb.left + 22, pb.top - 58);

      if (nearLeftEdge) {
        this.isHanging = true;
        this.ledgeCooldown = 140;
        this.facing = 1;
        this.player.setFlipX(false);
        this.hangClimbX = pb.left + 22;
        this.hangClimbY = pb.top - 58;
        body.setAllowGravity(false);
        this.player.setVelocity(0, 0);
        this.player.setPosition(pb.left - 14, pb.top + 8);
        this.fallPeakY = this.player.y;
        this.jumpsUsed = 0;
        const animSuffix = !this.hasSword ? '_unarmed' : this.swordDrawn ? '' : '_sheathed';
        this.player.anims.play(this.getPlayerAnimKey('hang', animSuffix));
        soundEngine.playPlatePress();
        return true;
      }

      const nearRightEdge =
        Math.abs(body.left - pb.right) <= 24 &&
        (this.facing < 0 || moveLeft || body.velocity.y >= -120) &&
        !hasAdjacentAtEdge(pb.right, pb.top, 'right') &&
        !hasCeilingAbove(pb.right - 22, pb.top - 58);

      if (nearRightEdge) {
        this.isHanging = true;
        this.ledgeCooldown = 140;
        this.facing = -1;
        this.player.setFlipX(true);
        this.hangClimbX = pb.right - 22;
        this.hangClimbY = pb.top - 58;
        body.setAllowGravity(false);
        this.player.setVelocity(0, 0);
        this.player.setPosition(pb.right + 14, pb.top + 8);
        this.fallPeakY = this.player.y;
        this.jumpsUsed = 0;
        const animSuffix = !this.hasSword ? '_unarmed' : this.swordDrawn ? '' : '_sheathed';
        this.player.anims.play(this.getPlayerAnimKey('hang', animSuffix));
        soundEngine.playPlatePress();
        return true;
      }
    }
    return false;
  }

  private revealSecretWall(sw: SecretWallSprite): void {
    if (!sw.active || sw._broken) return;
    sw._broken = true;
    const sx = sw.x;
    const sy = sw.y;
    const reward = sw._reward;
    (sw.body as Phaser.Physics.Arcade.StaticBody).enable = false;

    soundEngine.playSecretReveal();
    this.spawnJewelBurst(sx, sy, 0xfbbf24, 24);
    this.spawnShockwave(sx, sy, 0xfde047, 4);
    this.cameras.main.shake(150, 0.009);
    this.callbacks.onBanner('secretRoomMsg', 'gold');

    this.secretArches.forEach((arch) => {
      if (arch.coveredByWall && !arch.uncovered && Math.abs(arch.x - sx) < 120) {
        arch.uncovered = true;
        arch.enterSprite.setVisible(true);
        this.spawnJewelBurst(arch.enterSprite.x, arch.enterSprite.y, 0x38bdf8, 16);
      }
    });

    this.tweens.add({
      targets: sw,
      alpha: 0,
      y: sy + 30,
      duration: 280,
      onComplete: () => sw.destroy(),
    });

    if (reward === 'crystal') {
      this.secretCrystalsThisLevel++;
      this.score += 350;
      for (let i = 0; i < 6; i++) {
        const c = this.coinsPickups.create(sx, sy - 10, 'coin') as CollectibleSprite;
        c.setDepth(80);
        (c.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
        c.setBounce(0.45, 0.45);
        c.setVelocity((Math.random() - 0.5) * 220, -180 - Math.random() * 160);
      }
      this.emitSnapshot();
    } else {
      const tex = reward === 'maxhp' ? 'potion_maxhp' : 'potion_heal';
      const spr = this.potions.create(sx, sy + 18, tex) as PotionSprite;
      spr.setDepth(82);
      (spr.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      spr._kind = reward;
      spr._baseY = sy + 18;
      spr._ph = 0;
    }
  }

  private onDartHitPlayer(dart: Phaser.Physics.Arcade.Sprite): void {
    if (!dart.active || this.phase !== 'playing') return;
    const dx = dart.x;
    const dy = dart.y;
    const fromFront = (dx - this.player.x) * this.facing > 0;
    dart.destroy();

    if (this.rollTimer > 0) return;
    if (this.shieldBuffMs > 0 || (this.shieldActive && fromFront)) {
      soundEngine.playShieldDeflect();
      this.spawnJewelBurst(dx, dy, 0x38bdf8, 12);
      return;
    }
    if (this.invTimer > 0) return;
    this.callbacks.onBanner('dartHitMsg', 'emerald');
    this.applyEnemyDamage(dx, 1, 'hazard');
  }

  private onStonePressHitPlayer(press: StonePressSprite): void {
    if (!press.active || this.phase !== 'playing' || this.invTimer > 0 || this.rollTimer > 0) return;
    if (press._state !== 'slam' && press._state !== 'hold') return;
    if (this.player.y < press.y) return;
    if (this.shieldBuffMs > 0) {
      this.spawnJewelBurst(this.player.x, this.player.y, 0xfde047, 12);
      return;
    }
    this.callbacks.onBanner('stonePressHitMsg', 'ruby');
    this.applyEnemyDamage(press.x, 1, 'hazard');
  }

  private emitSnapshot(): void {
    const targetX =
      this.mode === 'campaign' && this.activeBlueprint ? this.activeBlueprint.exitGate.x : PRINCESS_X;
    const playerXForPct = this.inSecretRoom ? this.archReturnX : (this.player?.x ?? this.levelStartX);
    const progressPct = Phaser.Math.Clamp((playerXForPct / Math.max(1, targetX)) * 100, 0, 100);
    const cfg = DIFFICULTY_CONFIG[this.difficulty];
    const levelTitle = this.activeBlueprint ? this.activeBlueprint.ruTitle : '';
    const levelStory = this.activeBlueprint ? this.activeBlueprint.ruIntro : '';

    this.callbacks.onSnapshot({
      mode: this.mode,
      phase: this.phase,
      difficulty: this.difficulty,
      hp: this.hp,
      maxHp: this.maxHp,
      continuesLeft: this.continuesLeft,
      maxContinues: this.maxContinues,
      hasSword: this.hasSword,
      hasBow: this.hasBow,
      hasShadowRoll: this.hasShadowRoll,
      hasSilverShield: this.hasSilverShield,
      hasFireBlade: this.hasFireBlade,
      hasSandFocus: this.hasSandFocus,
      hasDawnBlade: this.hasDawnBlade,
      swordDrawn: this.swordDrawn,
      inSecretRoom: this.inSecretRoom,
      nearArchway: this.nearArchway,
      exitKeyRequired: this.mode === 'campaign' && !this.exitGateOpen ? (this.exitGateRequiresKey ?? null) : null,
      weapon: this.weapon,
      shieldActive: this.shieldActive,
      isHanging: this.isHanging,
      isCrouching: this.isCrouching,
      counterStrikeMs: this.counterStrikeMs,
      coins: this.coins,
      score: this.score,
      keys: { ...this.keys },
      fallsLeft: this.fallsLeft,
      combo: this.combo,
      maxCombo: this.maxCombo,
      comboTimerPct: this.comboWindowMs > 0 ? Math.max(0, (this.comboTimerMs / this.comboWindowMs) * 100) : 0,
      swordBuffMs: this.swordBuffMs,
      shieldBuffMs: this.shieldBuffMs,
      progressPct,
      currentDistrict: this.currentDistrict,
      campaignChapter: this.campaignChapter,
      campaignLevel: this.campaignLevel,
      levelTitle,
      levelStory,
      campaignElapsedSec: Math.floor(this.campaignElapsedMs / 1000),
      totalCampaignTimeSec: (this.campaignProgress.totalCampaignTimeSec ?? 0) + Math.floor(this.campaignElapsedMs / 1000),
      bonusMaxHp: this.campaignProgress.bonusMaxHp + this.bonusMaxHpThisLevel,
      secretCrystals: this.campaignProgress.secretCrystals + this.secretCrystalsThisLevel,
      dragonsSlain: this.dragonsSlain,
      knightMood: this.knightMood,
      princessMood: this.princessMood,
      bossActive: this.bossActive,
      bossHp: this.boss ? this.boss._hp : 0,
      bossMaxHp: this.boss ? this.boss._maxHp : cfg.bossHp,
      bossPhase: this.boss ? this.boss._phase : 1,
      deathReason: this.deathReason,
      magicCards: { ...this.magicCards },
      equippedOutfit: this.equippedOutfit,
      equippedSword: this.equippedSword,
      equippedShield: this.equippedShield,
      unlockedOutfits: [...this.unlockedOutfits],
      unlockedSwords: [...this.unlockedSwords],
      unlockedShields: [...this.unlockedShields],
    });
  }

  private tryOpenSpecialChest(sc: SpecialChestSprite): void {
    if (!sc.active || sc._opened) return;
    sc._opened = true;
    const spec = sc._spec;
    const cx = sc.x;
    const cy = sc.y;
    sc.destroy();
    soundEngine.playGearUnlock();
    this.addCombo(140);
    this.spawnShockwave(cx, cy, spec.kind === 'magic' ? 0xd946ef : 0x10b981, 4.2);
    this.spawnJewelBurst(cx, cy, spec.kind === 'magic' ? 0xf0abfc : 0xfde047, 24);
    this.cameras.main.flash(140, 220, 245, 255);

    if (spec.kind === 'magic') {
      const card = spec.magicCard ?? 'fire_wave';
      this.magicCards[card] = Math.min(9, (this.magicCards[card] ?? 0) + 2);
      const floatIcon = this.add.image(cx, cy - 12, `card_${card}`).setDepth(180);
      this.tweens.add({ targets: floatIcon, y: cy - 64, alpha: 0, duration: 900, onComplete: () => floatIcon.destroy() });
      const cardNameMap: Record<MagicCardKind, keyof Translations> = {
        fire_wave: 'magicFireWave',
        frost_nova: 'magicFrostNova',
        sand_slow: 'magicSandSlow',
        lightning: 'magicLightning',
      };
      this.callbacks.onBanner('magicChestMsg', 'sapphire', cardNameMap[card]);
    } else {
      const cat = spec.gearCategory ?? 'sword';
      const id = spec.gearId ?? 'scimitar';
      if (cat === 'outfit') {
        const o = id as KnightOutfit;
        if (!this.unlockedOutfits.includes(o)) this.unlockedOutfits.push(o);
        this.equippedOutfit = o;
        const map: Record<KnightOutfit, keyof Translations> = {
          royal: 'outfitRoyal',
          crimson: 'outfitCrimson',
          emerald: 'outfitEmerald',
          sultan: 'outfitSultan',
        };
        this.callbacks.onBanner('armoryChestMsg', 'emerald', map[o]);
      } else if (cat === 'sword') {
        const s = id as SwordStyle;
        if (!this.unlockedSwords.includes(s)) this.unlockedSwords.push(s);
        this.equippedSword = s;
        if (!this.hasSword) {
          this.hasSword = true;
          this.swordDrawn = true;
        }
        const map: Record<SwordStyle, keyof Translations> = {
          royal: 'swordRoyal',
          scimitar: 'swordScimitar',
          flame: 'swordFlame',
          dawn: 'swordDawn',
        };
        this.callbacks.onBanner('armoryChestMsg', 'gold', map[s]);
      } else {
        const sh = id as ShieldStyle;
        if (!this.unlockedShields.includes(sh)) this.unlockedShields.push(sh);
        this.equippedShield = sh;
        this.playerShieldSprite?.setTexture(`shield_${sh}`);
        const map: Record<ShieldStyle, keyof Translations> = {
          oak: 'shieldRoyal',
          sapphire: 'shieldSapphire',
          silver: 'shieldSilver',
          aegis: 'shieldAegis',
        };
        this.callbacks.onBanner('armoryChestMsg', 'silver', map[sh]);
      }
      this.score += 250;
    }

    this.persistGearAndMagic();
    this.emitSnapshot();
  }

  private spawnCritter(spec: CritterSpec): CritterSprite {
    const cr = this.critters.create(spec.x, spec.y, `critter_${spec.kind}_0`) as CritterSprite;
    cr.setDepth(89);
    cr._kind = spec.kind;
    cr._dir = spec.x > spec.minX + 30 ? -1 : 1;
    cr._minX = spec.minX;
    cr._maxX = spec.maxX;
    cr._hp = spec.kind === 'scorpion' ? 2 : 1;
    cr._stun = 0;
    cr._triggerX = spec.x;
    cr._triggerY = spec.y;
    cr._baseY = spec.y;
    cr._dropY = spec.dropY ?? GROUND_Y - 20;
    cr._lungeTimer = 0;
    cr._cooldown = 0;
    cr._origin = spec.origin;

    if (spec.origin === 'sacks') {
      cr._propSprite = this.add.image(spec.x, GROUND_Y, 'prop_sacks').setOrigin(0.5, 1).setDepth(71);
    } else if (spec.origin === 'wall_hole') {
      cr._propSprite = this.add.image(spec.x, GROUND_Y, 'wall_crack_hole').setOrigin(0.5, 1).setDepth(47);
    }

    const body = cr.body as Phaser.Physics.Arcade.Body;
    if (spec.kind === 'spider') {
      cr.setSize(34, 28).setOffset(7, 5);
      body.setAllowGravity(false);
      cr._state = 'hang_wait';
      cr._webLine = this.add.graphics().setDepth(87);
    } else {
      cr.setSize(34, 24).setOffset(8, 12);
      if (spec.ambush) {
        cr._state = 'hidden';
        cr.setVisible(false);
        cr.setAlpha(0);
        body.setAllowGravity(false);
        body.enable = false;
      } else {
        cr._state = 'patrol';
        body.setAllowGravity(true);
      }
    }
    cr.anims.play(`critter_${spec.kind}`);
    return cr;
  }

  private updateCritters(dt: number, d: number): void {
    if (!this.critters) return;
    this.critters.getChildren().slice().forEach((obj) => {
      const cr = obj as CritterSprite;
      if (!cr.active) return;

      if (cr._cooldown > 0) cr._cooldown = Math.max(0, cr._cooldown - d);
      if (cr._stun > 0) {
        cr._stun -= d;
        cr.setVelocityX(0);
        if (cr._stun <= 0) cr.clearTint();
        return;
      }

      const distX = Math.abs(this.player.x - cr.x);
      const distY = Math.abs(this.player.y - cr.y);

      if (cr._state === 'hidden') {
        if (distX < 215 && Math.abs(this.player.y - cr._baseY) < 92) {
          cr._state = 'emerge';
          cr.setVisible(true);
          cr.setScale(cr._origin ? 0.5 : 1);
          const body = cr.body as Phaser.Physics.Arcade.Body;
          body.enable = true;
          body.setAllowGravity(true);
          const dir = this.player.x >= cr.x ? 1 : -1;
          cr._dir = dir;
          cr.setFlipX(dir < 0);
          cr.setVelocity(dir * 125, cr._origin ? -120 : -230);
          this.tweens.add({ targets: cr, alpha: 1, scale: 1, duration: 220, ease: 'Quad.out' });
          if (cr._origin === 'sacks') {
            cr._propSprite?.setTexture('prop_sacks_open');
            soundEngine.playSackRustle();
            this.spawnJewelBurst(cr.x, GROUND_Y - 14, 0xd6b888, 14);
            this.callbacks.onBanner('sackAmbushMsg', 'bronze');
          } else if (cr._origin === 'wall_hole') {
            soundEngine.playCrumble();
            this.spawnJewelBurst(cr.x, GROUND_Y - 18, 0x64748b, 14);
            this.callbacks.onBanner('wallHoleAmbushMsg', 'emerald');
          } else {
            soundEngine.playCritterAmbush();
            this.spawnJewelBurst(cr.x, cr.y, 0x10b981, 14);
            this.callbacks.onBanner('ambushMsg', 'ruby');
          }
        }
        return;
      }

      if (cr._state === 'emerge') {
        const body = cr.body as Phaser.Physics.Arcade.Body;
        if (body.blocked.down || body.touching.down) {
          cr._state = 'patrol';
        }
        return;
      }

      if (cr._kind === 'spider') {
        if (cr._state === 'hang_wait') {
          cr.y = cr._baseY + Math.sin(this.time.now * 0.004) * 5;
          if (cr._webLine) {
            cr._webLine.clear();
            cr._webLine.lineStyle(1.5, 0xcbd5e1, 0.72);
            cr._webLine.beginPath();
            cr._webLine.moveTo(cr.x, 0);
            cr._webLine.lineTo(cr.x, cr.y - 6);
            cr._webLine.strokePath();
          }
          if (distX < 145 && this.player.y > cr.y - 10) {
            cr._state = 'drop';
            soundEngine.playCritterAmbush();
            cr._webLine?.destroy();
            cr._webLine = undefined;
          }
          return;
        }
        if (cr._state === 'drop') {
          cr.y = Math.min(cr._dropY, cr.y + 420 * dt);
          if (cr.y >= cr._dropY) {
            cr.y = cr._dropY;
            cr._state = 'patrol';
            (cr.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
            this.spawnJewelBurst(cr.x, cr.y, 0x818cf8, 8);
          }
          return;
        }
      }

      if (cr._state === 'lunge') {
        cr._lungeTimer -= d;
        cr.setVelocityX(cr._dir * (cr._kind === 'rat' ? 235 : 205));
        if (cr._lungeTimer <= 0 || cr.x <= cr._minX || cr.x >= cr._maxX) {
          cr._state = 'patrol';
          cr._cooldown = 1150;
        }
      } else {
        const speed = cr._kind === 'rat' ? 112 : cr._kind === 'spider' ? 98 : 84;
        cr.setVelocityX(cr._dir * speed);
        if (cr.x <= cr._minX) cr._dir = 1;
        if (cr.x >= cr._maxX) cr._dir = -1;
        if (distX < 135 && distY < 56 && cr._cooldown <= 0) {
          cr._dir = this.player.x >= cr.x ? 1 : -1;
          cr._state = 'lunge';
          cr._lungeTimer = 340;
        }
      }
      cr.setFlipX(cr._dir < 0);
    });
  }

  private damageCritter(cr: CritterSprite, dmg: number, dir: number): void {
    if (!cr.active) return;
    cr._hp -= dmg;
    cr.setTint(0xffffff);
    this.time.delayedCall(90, () => {
      if (cr.active) cr.clearTint();
    });
    cr.x = Phaser.Math.Clamp(cr.x + dir * 24, cr._minX, cr._maxX);
    this.addCombo(35);
    const colMap: Record<CritterKind, number> = {
      snake: 0x10b981,
      scorpion: 0xf59e0b,
      spider: 0x818cf8,
      rat: 0xfda4af,
    };
    this.spawnJewelBurst(cr.x, cr.y, colMap[cr._kind], 14);
    if (cr._hp <= 0) {
      soundEngine.playCritterHit();
      cr._webLine?.destroy();
      cr._webLine = undefined;
      this.killEnemy(cr, colMap[cr._kind], 90);
    } else {
      cr._stun = 340;
      soundEngine.playCritterHit();
    }
  }

  private onHitCritter(cr: CritterSprite): void {
    if (!cr.active || cr._state === 'hidden') return;
    if (this.invTimer > 0 || this.attackTimer > 0 || this.rollTimer > 0 || cr._stun > 0) return;
    this.applyEnemyDamage(cr.x, 1, 'combat');
  }

  private breakSecretVase(vase: SecretVaseSprite): void {
    if (!vase.active || vase._broken) return;
    vase._broken = true;
    const vx = vase.x;
    const vy = vase.y;
    const loot = vase._loot;
    (vase.body as Phaser.Physics.Arcade.StaticBody).enable = false;
    soundEngine.playVaseBreak();
    this.spawnJewelBurst(vx, vy, 0xfbbf24, 18);
    this.cameras.main.shake(90, 0.005);
    vase.destroy();

    if (loot === 'coins') {
      const count = 4;
      for (let i = 0; i < count; i++) {
        const c = this.coinsPickups.create(vx, vy - 8, 'coin') as CollectibleSprite;
        c.setDepth(80);
        (c.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
        c.setBounce(0.45, 0.45);
        c.setVelocity((Math.random() - 0.5) * 240, -190 - Math.random() * 140);
      }
      this.callbacks.onBanner('vaseBreakMsg', 'gold');
    } else if (loot === 'heal') {
      const pt = this.potions.create(vx, vy - 12, 'potion_heal') as PotionSprite;
      pt.setDepth(82);
      (pt.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      pt._kind = 'heal';
      pt._baseY = vy - 12;
      pt._ph = 0;
      this.callbacks.onBanner('vaseBreakMsg', 'ruby');
    } else {
      const cr = this.spawnCritter({
        kind: loot,
        x: vx,
        y: GROUND_Y - 21,
        minX: vx - 220,
        maxX: vx + 220,
      });
      cr.setVelocity((this.player.x >= vx ? 1 : -1) * 90, -210);
      soundEngine.playCritterAmbush();
      this.callbacks.onBanner('ambushMsg', 'ruby');
    }
  }
}

