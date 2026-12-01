import {
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Crown,
  Globe,
  Home,
  Lock,
  Map,
  Play,
  RotateCcw,
  Shield,
  Shirt,
  Smartphone,
  Sparkles,
  Sword,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import { getCampaignLevel } from '../game/campaignData';
import { Translations } from '../game/i18n';
import { DIFFICULTY_CONFIG } from '../game/levelData';
import { CampaignProgress, Difficulty, GameSnapshot, KnightOutfit, Lang, ShieldStyle, SwordStyle } from '../game/types';
import { KnightPortrait, PrincessPortrait } from './CharacterPortrait';

export type TouchMode = 'auto' | 'on' | 'off';

interface OverlaysProps {
  snapshot: GameSnapshot;
  t: Translations;
  lang: Lang;
  difficulty: Difficulty;
  muted: boolean;
  touchMode: TouchMode;
  bestScore: number;
  campaignProgress: CampaignProgress;
  onStartCampaign: () => void;
  onStartArcade: () => void;
  onOpenChapterMap: () => void;
  onOpenBible: () => void;
  onNextLevel: () => void;
  onReturnToTitle: () => void;
  onResume: () => void;
  onRestart: () => void;
  onSelectDifficulty: (diff: Difficulty) => void;
  onToggleLang: () => void;
  onToggleMute: () => void;
  onCycleTouch: () => void;
  onEquipGear: (category: 'outfit' | 'sword' | 'shield', id: string) => void;
  onWatchStory?: () => void;
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function Overlays({
  snapshot,
  t,
  lang,
  difficulty,
  muted,
  touchMode,
  bestScore,
  campaignProgress,
  onStartCampaign,
  onStartArcade,
  onOpenChapterMap,
  onOpenBible,
  onNextLevel,
  onReturnToTitle,
  onResume,
  onRestart,
  onSelectDifficulty,
  onToggleLang,
  onToggleMute,
  onCycleTouch,
  onEquipGear,
  onWatchStory,
}: OverlaysProps) {
  const {
    mode,
    phase,
    score,
    coins,
    dragonsSlain,
    maxCombo,
    deathReason,
    campaignLevel,
    campaignElapsedSec,
    secretCrystals,
  } = snapshot;

  if (phase === 'playing') return null;

  const touchLabel =
    touchMode === 'auto' ? t.touchAuto : touchMode === 'on' ? t.touchOn : t.touchOff;

  const diffOptions: { id: Difficulty; label: string }[] = [
    { id: 'easy', label: t.diffEasy },
    { id: 'normal', label: t.diffNormal },
    { id: 'heroic', label: t.diffHeroic },
  ];

  const activeCfg = DIFFICULTY_CONFIG[difficulty];

  if (phase === 'title') {
    const unlockedPlayable = Math.min(120, campaignProgress.unlockedLevel);
    const campaignCtaLabel =
      campaignProgress.unlockedLevel > 1
        ? `${t.campaignContinueBtn} (${t.levelPrefix} ${unlockedPlayable})`
        : t.campaignPlayBtn;

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-gradient-to-b from-[#070418]/75 via-[#13082e]/65 to-[#070418]/85 backdrop-blur-[3px]">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="palace-panel relative w-full max-w-2xl rounded-3xl p-5 sm:p-7 text-center max-h-[95vh] overflow-y-auto"
        >
          {/* Top Utility Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3 text-xs text-amber-200/80 font-semibold tabular-nums">
              {bestScore > 0 && (
                <span>
                  {t.bestLabel}: {bestScore.toLocaleString()}
                </span>
              )}
              {campaignProgress.completedLevels.length > 0 && (
                <span className="text-emerald-300">
                  {campaignProgress.completedLevels.length}/120
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCycleTouch}
                className="palace-hud-chip h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 hover:border-amber-300/60 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Smartphone className="w-3.5 h-3.5 text-amber-300" />
                {touchLabel}
              </button>
              <button
                type="button"
                onClick={onToggleLang}
                className="palace-hud-chip h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 hover:border-amber-300/60 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Globe className="w-3.5 h-3.5 text-amber-300" />
                {lang === 'ru' ? 'RU / EN' : 'EN / RU'}
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                className="palace-hud-chip h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 hover:border-amber-300/60 cursor-pointer whitespace-nowrap shrink-0"
              >
                {muted ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-300" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                )}
                {muted ? t.soundOff : t.soundOn}
              </button>
            </div>
          </div>

          {/* Knight & Princess Crest */}
          <div className="flex items-center justify-center gap-4 mb-2.5">
            <KnightPortrait mood="heroic" size={50} />
            <div className="h-10 w-10 rounded-full bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/30 border border-yellow-200/70">
              <Crown className="w-5 h-5 text-amber-950" />
            </div>
            <PrincessPortrait mood="happy" size={50} />
          </div>

          <p className="text-xs font-bold tracking-[0.22em] uppercase text-amber-300/90 mb-1">
            {t.subtitle}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 drop-shadow-[0_4px_18px_rgba(251,191,36,0.35)] mb-2 text-balance">
            {t.title}
          </h1>
          <p className="text-sm sm:text-base text-amber-100/85 max-w-lg mx-auto leading-relaxed mb-4">
            {t.tagline}
          </p>

          {/* Segmented Difficulty Selector */}
          <div className="flex flex-col items-center gap-1.5 mb-5">
            <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#0b061a]/90 border border-amber-400/25">
              {diffOptions.map((opt) => {
                const active = difficulty === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectDifficulty(opt.id)}
                    className={`px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 shadow-md shadow-amber-500/30'
                        : 'text-amber-100/75 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div className="text-xs text-amber-200/75 tabular-nums flex items-center gap-2">
              <span>{activeCfg.maxHp} HP</span>
              <span aria-hidden="true">·</span>
              <span>{activeCfg.continues} {t.continuesLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{activeCfg.falls} Angel</span>
            </div>
          </div>

          {/* Primary Campaign & Map Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl mx-auto mb-3">
            <button
              type="button"
              onClick={onStartCampaign}
              className="jewel-btn-gold w-full min-w-0 px-4 py-3.5 rounded-2xl inline-flex items-center justify-center gap-2 text-sm sm:text-base font-display font-extrabold text-amber-950 tracking-wide cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span className="truncate">{campaignCtaLabel}</span>
            </button>
            <button
              type="button"
              onClick={onOpenChapterMap}
              className="jewel-btn-sapphire w-full min-w-0 px-4 py-3.5 rounded-2xl inline-flex items-center justify-center gap-2 text-sm sm:text-base font-display font-bold text-white cursor-pointer"
            >
              <Map className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.chapterMapBtn}</span>
            </button>
          </div>

          {/* Secondary Arcade & Campaign Bible Actions */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-5">
            <button
              type="button"
              onClick={onStartArcade}
              className="palace-hud-chip h-10 px-4 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 hover:border-amber-300/60 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5 text-amber-300" />
              {t.arcadePlayBtn}
            </button>
            <button
              type="button"
              onClick={onOpenBible}
              className="palace-hud-chip h-10 px-4 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 hover:border-amber-300/60 cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
              {t.bibleBtn}
            </button>
          </div>

          {/* Clean Unboxed Controls Guide */}
          <div className="border-t border-amber-400/20 pt-3.5 text-xs text-amber-100/75 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span>{t.ctrlMove}</span>
              <span aria-hidden="true">·</span>
              <span>{t.ctrlCrouch}</span>
              <span aria-hidden="true">·</span>
              <span>{t.ctrlJump}</span>
              <span aria-hidden="true">·</span>
              <span>{t.ctrlAttack}</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span>{t.ctrlWeapon}</span>
              <span aria-hidden="true">·</span>
              <span>{t.ctrlShield}</span>
              <span aria-hidden="true">·</span>
              <span>{t.ctrlRoll}</span>
              <span aria-hidden="true">·</span>
              <span>{t.ctrlPause}</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-amber-200/90">
              <span>{t.ctrlSheath}</span>
              <span aria-hidden="true">·</span>
              <span>{t.magicCardsLabel}</span>
            </div>
            <p className="text-amber-300/90 font-medium inline-flex items-center justify-center gap-1.5 mt-1">
              <Sparkles className="w-3.5 h-3.5" />
              {t.angelHint}
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (phase === 'paused') {
    const outfitOptions: { id: KnightOutfit; label: string }[] = [
      { id: 'royal', label: t.outfitRoyal },
      { id: 'crimson', label: t.outfitCrimson },
      { id: 'emerald', label: t.outfitEmerald },
      { id: 'sultan', label: t.outfitSultan },
    ];
    const swordOptions: { id: SwordStyle; label: string }[] = [
      { id: 'royal', label: t.swordRoyal },
      { id: 'scimitar', label: t.swordScimitar },
      { id: 'flame', label: t.swordFlame },
      { id: 'dawn', label: t.swordDawn },
    ];
    const shieldOptions: { id: ShieldStyle; label: string }[] = [
      { id: 'oak', label: t.shieldRoyal },
      { id: 'sapphire', label: t.shieldSapphire },
      { id: 'silver', label: t.shieldSilver },
      { id: 'aegis', label: t.shieldAegis },
    ];

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.16 }}
          className="palace-panel w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl p-6 sm:p-7 text-center"
        >
          <h2 className="font-display text-3xl font-extrabold text-amber-300 mb-1.5">{t.pauseTitle}</h2>
          <p className="text-sm text-amber-100/75 mb-5">{t.pauseSubtitle}</p>

          <div className="flex flex-col gap-3 mb-4">
            <button
              type="button"
              onClick={onResume}
              className="jewel-btn-gold w-full py-3 rounded-2xl inline-flex items-center justify-center gap-2 font-display font-bold text-amber-950 text-base cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              {t.resumeBtn}
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="jewel-btn-sapphire w-full py-3 rounded-2xl inline-flex items-center justify-center gap-2 font-display font-bold text-white text-base cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              {t.restartBtn}
            </button>
          </div>

          {/* Knight Armory Selector */}
          <div className="mb-4 rounded-2xl border border-amber-400/25 bg-[#0e0722]/80 p-3 text-left">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2 text-center">
              {t.armoryTitle}
            </div>
            <div className="flex flex-col gap-2 text-[11px]">
              {/* Outfits */}
              <div>
                <div className="flex items-center gap-1 text-amber-200/75 font-semibold mb-1">
                  <Shirt className="w-3 h-3 text-amber-300" />
                  <span>{t.armoryOutfits}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {outfitOptions.map((opt) => {
                    const unlocked = snapshot.unlockedOutfits.includes(opt.id);
                    const equipped = snapshot.equippedOutfit === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onEquipGear('outfit', opt.id)}
                        title={unlocked ? opt.label : t.armoryLocked}
                        className={`rounded-lg px-2 py-1.5 border flex items-center justify-between gap-1 font-semibold transition-colors ${
                          equipped
                            ? 'border-amber-300 bg-amber-500/20 text-amber-100'
                            : unlocked
                              ? 'border-amber-400/25 bg-[#190e36]/80 text-amber-100/80 hover:border-amber-300/55 cursor-pointer'
                              : 'border-slate-700/40 bg-[#100920]/50 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {equipped ? (
                          <Check className="w-3 h-3 text-amber-300 shrink-0" />
                        ) : !unlocked ? (
                          <Lock className="w-3 h-3 opacity-60 shrink-0" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Swords */}
              <div>
                <div className="flex items-center gap-1 text-amber-200/75 font-semibold mb-1">
                  <Sword className="w-3 h-3 text-amber-300" />
                  <span>{t.armorySwords}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {swordOptions.map((opt) => {
                    const unlocked = snapshot.unlockedSwords.includes(opt.id);
                    const equipped = snapshot.equippedSword === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onEquipGear('sword', opt.id)}
                        title={unlocked ? opt.label : t.armoryLocked}
                        className={`rounded-lg px-2 py-1.5 border flex items-center justify-between gap-1 font-semibold transition-colors ${
                          equipped
                            ? 'border-amber-300 bg-amber-500/20 text-amber-100'
                            : unlocked
                              ? 'border-amber-400/25 bg-[#190e36]/80 text-amber-100/80 hover:border-amber-300/55 cursor-pointer'
                              : 'border-slate-700/40 bg-[#100920]/50 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {equipped ? (
                          <Check className="w-3 h-3 text-amber-300 shrink-0" />
                        ) : !unlocked ? (
                          <Lock className="w-3 h-3 opacity-60 shrink-0" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Shields */}
              <div>
                <div className="flex items-center gap-1 text-amber-200/75 font-semibold mb-1">
                  <Shield className="w-3 h-3 text-sky-300" />
                  <span>{t.armoryShields}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {shieldOptions.map((opt) => {
                    const unlocked = snapshot.unlockedShields.includes(opt.id);
                    const equipped = snapshot.equippedShield === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onEquipGear('shield', opt.id)}
                        title={unlocked ? opt.label : t.armoryLocked}
                        className={`rounded-lg px-2 py-1.5 border flex items-center justify-between gap-1 font-semibold transition-colors ${
                          equipped
                            ? 'border-sky-300 bg-sky-500/20 text-sky-100'
                            : unlocked
                              ? 'border-amber-400/25 bg-[#190e36]/80 text-amber-100/80 hover:border-sky-300/55 cursor-pointer'
                              : 'border-slate-700/40 bg-[#100920]/50 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {equipped ? (
                          <Check className="w-3 h-3 text-sky-300 shrink-0" />
                        ) : !unlocked ? (
                          <Lock className="w-3 h-3 opacity-60 shrink-0" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
            <button
              type="button"
              onClick={onOpenChapterMap}
              className="palace-hud-chip h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 hover:border-amber-300/60 cursor-pointer whitespace-nowrap"
            >
              <Map className="w-3.5 h-3.5 text-amber-300" />
              {t.chapterMapBtn}
            </button>
            <button
              type="button"
              onClick={onOpenBible}
              className="palace-hud-chip h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 hover:border-amber-300/60 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
              {t.bibleBtn}
            </button>
            {mode === 'campaign' && onWatchStory && (
              <button
                type="button"
                onClick={onWatchStory}
                className="palace-hud-chip h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 hover:border-amber-300/60 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                {t.watchStoryBtn}
              </button>
            )}
            <button
              type="button"
              onClick={onReturnToTitle}
              className="palace-hud-chip h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 hover:border-amber-300/60 cursor-pointer whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5 text-amber-300" />
              {lang === 'ru' ? 'Меню' : 'Menu'}
            </button>
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onCycleTouch}
              className="palace-hud-chip h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 cursor-pointer whitespace-nowrap"
            >
              <Smartphone className="w-3.5 h-3.5 text-amber-300" />
              {touchLabel}
            </button>
            <button
              type="button"
              onClick={onToggleLang}
              className="palace-hud-chip h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-amber-300" />
              {lang.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="palace-hud-chip h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 cursor-pointer whitespace-nowrap"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5 text-amber-300" />}
              {muted ? t.soundOff : t.soundOn}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (phase === 'level_clear') {
    const bp = getCampaignLevel(campaignLevel);
    const isChapterEnd = campaignLevel % 10 === 0 && campaignLevel < 120;
    const lvTitle = lang === 'ru' ? bp.ruTitle : bp.enTitle;
    const lvOutro = lang === 'ru' ? bp.ruOutro : bp.enOutro;

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="palace-panel w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 sm:p-7 text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-3">
            <KnightPortrait mood="happy" size={54} />
            {isChapterEnd && <PrincessPortrait mood="happy" size={54} />}
          </div>

          <p className="text-xs font-bold tracking-[0.2em] uppercase text-emerald-300 mb-1 tabular-nums">
            {t.chapterPrefix} {bp.chapterId}/12 · {t.levelPrefix} {campaignLevel}/120
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-amber-300 mb-2 text-balance">
            {isChapterEnd
              ? `${t.chapterPrefix} ${bp.chapterId}: ${t.chapterCompleteBanner}`
              : `${t.levelClearTitle}: ${lvTitle}`}
          </h2>
          <p className="text-sm text-amber-100/85 mb-5 leading-relaxed">
            {lvOutro}
          </p>

          {/* 4-Column Level Clear Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 text-center tabular-nums">
            <div className="palace-hud-chip rounded-2xl p-3">
              <div className="text-[11px] text-amber-200/70 mb-0.5">{t.scoreLabel}</div>
              <div className="text-lg font-bold text-amber-300">{score.toLocaleString()}</div>
            </div>
            <div className="palace-hud-chip rounded-2xl p-3">
              <div className="text-[11px] text-amber-200/70 mb-0.5">{t.timeLabel}</div>
              <div className="text-lg font-bold text-sky-300">{formatSec(campaignElapsedSec)}</div>
            </div>
            <div className="palace-hud-chip rounded-2xl p-3">
              <div className="text-[11px] text-amber-200/70 mb-0.5">{t.coinsLabel}</div>
              <div className="text-lg font-bold text-yellow-200">{coins}</div>
            </div>
            <div className="palace-hud-chip rounded-2xl p-3">
              <div className="text-[11px] text-amber-200/70 mb-0.5">{t.crystalsLabel}</div>
              <div className="text-lg font-bold text-emerald-300">{secretCrystals}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={onNextLevel}
              className="jewel-btn-gold w-full min-w-0 px-4 py-3.5 rounded-2xl inline-flex items-center justify-center gap-1.5 font-display font-extrabold text-amber-950 text-sm sm:text-base cursor-pointer"
            >
              <span className="truncate">{isChapterEnd ? t.nextChapterBtn : t.nextLevelBtn}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onOpenChapterMap}
              className="jewel-btn-sapphire w-full min-w-0 px-4 py-3.5 rounded-2xl inline-flex items-center justify-center gap-1.5 font-display font-bold text-white text-sm sm:text-base cursor-pointer"
            >
              <Map className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.backToMapBtn}</span>
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Victory or Game Over
  const isVictory = phase === 'victory';
  const defeatMsg =
    deathReason === 'hazard' ? t.defeatHazard : deathReason === 'abyss' ? t.defeatAbyss : t.defeatCombat;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="palace-panel w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 sm:p-7 text-center"
      >
        <div className="flex items-center justify-center gap-3 mb-4">
          <KnightPortrait mood={isVictory ? 'heroic' : 'hurt'} size={56} />
          {isVictory && <PrincessPortrait mood="happy" size={56} />}
        </div>

        <h2
          className={`font-display text-3xl sm:text-4xl font-extrabold mb-2 ${
            isVictory ? 'text-amber-300' : 'text-rose-400'
          }`}
        >
          {isVictory ? (mode === 'campaign' ? t.campaignVictoryTitle : t.victoryTitle) : t.defeatTitle}
        </h2>
        <p className="text-sm text-amber-100/80 mb-6">
          {isVictory ? (mode === 'campaign' ? t.campaignVictoryText : t.victoryText) : defeatMsg}
        </p>

        {/* 4-Column Run Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 text-center tabular-nums">
          <div className="palace-hud-chip rounded-2xl p-3">
            <div className="text-[11px] text-amber-200/70 mb-0.5">{t.scoreLabel}</div>
            <div className="text-lg font-bold text-amber-300">{score.toLocaleString()}</div>
          </div>
          <div className="palace-hud-chip rounded-2xl p-3">
            <div className="text-[11px] text-amber-200/70 mb-0.5">{t.coinsLabel}</div>
            <div className="text-lg font-bold text-yellow-200">{coins}</div>
          </div>
          <div className="palace-hud-chip rounded-2xl p-3">
            <div className="text-[11px] text-amber-200/70 mb-0.5">{t.dragonsLabel}</div>
            <div className="text-lg font-bold text-rose-300">{dragonsSlain}</div>
          </div>
          <div className="palace-hud-chip rounded-2xl p-3">
            <div className="text-[11px] text-amber-200/70 mb-0.5">{t.maxComboLabel}</div>
            <div className="text-lg font-bold text-sky-300">x{maxCombo}</div>
          </div>
        </div>

        <p className="text-xs text-amber-200/70 mb-5 tabular-nums">
          {t.bestLabel}: {Math.max(bestScore, score).toLocaleString()}
        </p>

        <div
          className={
            mode === 'campaign'
              ? 'grid grid-cols-1 sm:grid-cols-2 gap-3 w-full'
              : 'flex justify-center w-full'
          }
        >
          <button
            type="button"
            onClick={onRestart}
            className={`jewel-btn-gold ${
              mode === 'campaign' ? 'w-full min-w-0 px-4' : 'px-10'
            } py-3.5 rounded-2xl inline-flex items-center justify-center gap-2 font-display font-extrabold text-amber-950 text-sm sm:text-base cursor-pointer`}
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.playAgainBtn}</span>
          </button>

          {mode === 'campaign' && (
            <button
              type="button"
              onClick={onOpenChapterMap}
              className="jewel-btn-sapphire w-full min-w-0 px-4 py-3.5 rounded-2xl inline-flex items-center justify-center gap-2 font-display font-bold text-white text-sm sm:text-base cursor-pointer"
            >
              <Map className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.backToMapBtn}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onReturnToTitle}
          className="mt-4 palace-hud-chip h-9 px-4 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100/80 hover:text-white cursor-pointer"
        >
          <Home className="w-3.5 h-3.5" />
          {lang === 'ru' ? 'Главное меню' : 'Main Menu'}
        </button>
      </motion.div>
    </div>
  );
}
