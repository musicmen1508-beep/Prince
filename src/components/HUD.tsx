import { Ban, Clock, DoorOpen, Flame, Hourglass, KeyRound, Pause, RotateCcw, Shield, Snowflake, Sparkles, Sword, Volume2, VolumeX, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getCampaignLevel } from '../game/campaignData';
import { Translations } from '../game/i18n';
import { GameBanner, GameSnapshot, Lang, MagicCardKind } from '../game/types';
import { KnightPortrait, PrincessPortrait } from './CharacterPortrait';

interface HUDProps {
  snapshot: GameSnapshot;
  t: Translations;
  lang: Lang;
  muted: boolean;
  banner: GameBanner | null;
  onToggleLang: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onToggleSheathe: () => void;
  onInteractArch: () => void;
  onCastMagic: (kind: MagicCardKind) => void;
}

const BANNER_COLORS: Record<GameBanner['kind'], string> = {
  gold: 'text-amber-200 border-amber-400/50 bg-[#1e1036]/90',
  ruby: 'text-rose-200 border-rose-400/55 bg-[#2a0c1e]/90',
  sapphire: 'text-sky-200 border-sky-400/55 bg-[#0c1c36]/90',
  emerald: 'text-emerald-200 border-emerald-400/55 bg-[#0c2620]/90',
  angel: 'text-yellow-100 border-amber-200/70 bg-[#2a1f45]/90',
  bronze: 'text-orange-200 border-orange-400/55 bg-[#28150c]/90',
  silver: 'text-slate-100 border-slate-300/55 bg-[#1b2234]/90',
};

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function HUD({
  snapshot,
  t,
  lang,
  muted,
  banner,
  onToggleLang,
  onToggleMute,
  onPause,
  onToggleSheathe,
  onInteractArch,
  onCastMagic,
}: HUDProps) {
  const {
    mode,
    hp,
    maxHp,
    continuesLeft,
    hasSword,
    swordDrawn,
    nearArchway,
    exitKeyRequired,
    weapon,
    shieldActive,
    coins,
    score,
    keys,
    fallsLeft,
    combo,
    comboTimerPct,
    swordBuffMs,
    shieldBuffMs,
    counterStrikeMs,
    progressPct,
    currentDistrict,
    campaignChapter,
    campaignLevel,
    campaignElapsedSec,
    totalCampaignTimeSec,
    knightMood,
    princessMood,
    bossActive,
    bossHp,
    bossMaxHp,
    bossPhase,
    magicCards,
  } = snapshot;

  const bp = mode === 'campaign' ? getCampaignLevel(campaignLevel) : undefined;
  const activeLevelTitle = bp ? (lang === 'ru' ? bp.ruTitle : bp.enTitle) : '';
  const exitKeyLabel =
    exitKeyRequired === 'bronze'
      ? t.keyBronze
      : exitKeyRequired === 'silver'
        ? t.keySilver
        : exitKeyRequired === 'gold'
          ? t.keyGold
          : '';

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-2 p-2.5 sm:p-3.5">
      {/* Main Top HUD Row */}
      <div className="flex items-start justify-between gap-2 sm:gap-4">
        {/* Left: Knight Portrait, Hearts, Weapon/Shield, Rescues & Continues */}
        <div className="flex flex-col gap-1.5 max-w-[44%] sm:max-w-none">
          <div className="palace-hud-chip flex items-center gap-2.5 rounded-2xl px-2.5 py-1.5">
            <KnightPortrait mood={knightMood} size={40} />
            <div className="flex flex-col gap-1">
              {/* Faceted Ruby Hearts */}
              <div className="flex items-center gap-1" aria-label={`HP ${hp} of ${maxHp}`}>
                {Array.from({ length: maxHp }).map((_, i) => {
                  const filled = i < hp;
                  return (
                    <svg key={i} viewBox="0 0 24 24" className="w-5 h-5 drop-shadow">
                      <path
                        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                        fill={filled ? '#fb3758' : '#26183d'}
                        stroke={filled ? '#fda4af' : '#4c356e'}
                        strokeWidth="1.5"
                      />
                      {filled && <circle cx="8.5" cy="7.5" r="1.6" fill="#fff1f2" opacity="0.85" />}
                    </svg>
                  );
                })}
                <span className="ml-1 text-xs font-semibold text-amber-100/80 tabular-nums">
                  {hp}/{maxHp}
                </span>
              </div>

              {/* Weapon, Shield, Angel rescues, Continues */}
              <div className="flex items-center gap-2 text-xs font-semibold">
                {hasSword && weapon === 'sword' ? (
                  <button
                    type="button"
                    onClick={onToggleSheathe}
                    className={`pointer-events-auto inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-1.5 py-0.5 border transition-colors cursor-pointer ${
                      swordDrawn
                        ? 'text-amber-200 border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25'
                        : 'text-slate-300 border-slate-400/35 bg-slate-700/30 hover:bg-slate-600/40'
                    }`}
                    title={t.ctrlSheath}
                  >
                    <Sword className={`w-3.5 h-3.5 ${swordDrawn ? 'text-amber-300' : 'opacity-65'}`} />
                    {swordDrawn ? t.swordDrawnLabel : t.swordSheathedLabel}
                  </button>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1 whitespace-nowrap ${
                      hasSword ? 'text-amber-300' : 'text-rose-300'
                    }`}
                  >
                    {hasSword ? <Sword className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                    {!hasSword ? t.unarmedLabel : t.bowLabel}
                  </span>
                )}
                <span className="text-amber-400/40" aria-hidden="true">·</span>
                <span
                  className={`inline-flex items-center gap-1 whitespace-nowrap ${
                    shieldActive || shieldBuffMs > 0 ? 'text-sky-300' : 'text-slate-400'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  {t.shieldLabel}
                </span>
                <span className="text-amber-400/40" aria-hidden="true">·</span>
                <span
                  className="inline-flex items-center gap-1 text-yellow-200 tabular-nums whitespace-nowrap"
                  title={t.angelHint}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  {fallsLeft}
                </span>
                <span className="text-amber-400/40" aria-hidden="true">·</span>
                <span
                  className="inline-flex items-center gap-1 text-emerald-300 tabular-nums whitespace-nowrap"
                  title={t.continuesLabel}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {continuesLeft}
                </span>
              </div>
            </div>
          </div>

          {/* Active Timed Buffs, Gate Key & Archway Reminder */}
          {(swordBuffMs > 0 || shieldBuffMs > 0 || counterStrikeMs > 0 || exitKeyRequired || nearArchway) && (
            <div className="flex flex-wrap items-center gap-2 px-1 text-xs font-semibold tabular-nums">
              {nearArchway && (
                <button
                  type="button"
                  onClick={onInteractArch}
                  className="pointer-events-auto palace-hud-chip rounded-lg px-2.5 py-0.5 border-amber-300/70 text-amber-100 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <DoorOpen className="w-3.5 h-3.5 text-amber-300" />
                  {nearArchway === 'enter' ? t.enterArchPrompt : t.exitArchPrompt}
                </button>
              )}
              {exitKeyRequired && (
                <span className="palace-hud-chip rounded-lg px-2 py-0.5 text-amber-200 inline-flex items-center gap-1">
                  <KeyRound className="w-3 h-3 text-amber-300" />
                  {t.needKeyMsg} {exitKeyLabel}
                </span>
              )}
              {counterStrikeMs > 0 && (
                <span className="palace-hud-chip rounded-lg px-2 py-0.5 border-amber-300/70 text-yellow-200 inline-flex items-center gap-1">
                  <Sword className="w-3 h-3 text-amber-300" />
                  {t.counterReadyLabel} · {(counterStrikeMs / 1000).toFixed(1)}s
                </span>
              )}
              {swordBuffMs > 0 && (
                <span className="palace-hud-chip rounded-lg px-2 py-0.5 text-sky-300">
                  {t.swordLabel} x2 · {Math.ceil(swordBuffMs / 1000)}s
                </span>
              )}
              {shieldBuffMs > 0 && (
                <span className="palace-hud-chip rounded-lg px-2 py-0.5 text-amber-300">
                  {t.shieldLabel} · {Math.ceil(shieldBuffMs / 1000)}s
                </span>
              )}
            </div>
          )}

          {/* Compact Magic Cards Bar (1-4) */}
          <div className="flex flex-wrap items-center gap-1.5 px-0.5 text-[11px] font-bold tabular-nums">
            {(
              [
                {
                  kind: 'fire_wave' as MagicCardKind,
                  hotkey: '1',
                  label: t.magicFireWave,
                  icon: Flame,
                  activeClass: 'border-orange-400/55 bg-orange-950/75 text-orange-200 hover:border-orange-300',
                  iconClass: 'text-orange-400',
                },
                {
                  kind: 'frost_nova' as MagicCardKind,
                  hotkey: '2',
                  label: t.magicFrostNova,
                  icon: Snowflake,
                  activeClass: 'border-sky-400/55 bg-sky-950/75 text-sky-200 hover:border-sky-300',
                  iconClass: 'text-sky-300',
                },
                {
                  kind: 'sand_slow' as MagicCardKind,
                  hotkey: '3',
                  label: t.magicSandSlow,
                  icon: Hourglass,
                  activeClass: 'border-amber-400/55 bg-amber-950/75 text-amber-200 hover:border-amber-300',
                  iconClass: 'text-amber-300',
                },
                {
                  kind: 'lightning' as MagicCardKind,
                  hotkey: '4',
                  label: t.magicLightning,
                  icon: Zap,
                  activeClass: 'border-violet-400/55 bg-violet-950/75 text-violet-200 hover:border-violet-300',
                  iconClass: 'text-violet-300',
                },
              ] as const
            ).map((card) => {
              const count = magicCards?.[card.kind] ?? 0;
              const Icon = card.icon;
              return (
                <button
                  key={card.kind}
                  type="button"
                  onClick={() => onCastMagic(card.kind)}
                  title={`${card.hotkey}: ${card.label}`}
                  className={`pointer-events-auto inline-flex items-center gap-1 rounded-lg px-2 py-0.5 border transition-all cursor-pointer ${
                    count > 0
                      ? card.activeClass
                      : 'border-slate-600/35 bg-[#120b24]/60 text-slate-400/70 opacity-65 hover:opacity-90'
                  }`}
                >
                  <span className="text-[10px] opacity-75">{card.hotkey}</span>
                  <Icon className={`w-3 h-3 ${count > 0 ? card.iconClass : 'text-slate-500'}`} />
                  <span>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Campaign Level Progress OR Arcade Progress Track OR Boss Health Bar */}
        <div className="hidden md:flex flex-col items-center justify-center flex-1 max-w-md pt-0.5">
          {bossActive ? (
            <div className="palace-hud-chip w-full rounded-2xl px-4 py-2 border-rose-500/50">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="font-display text-rose-200 tracking-wide inline-flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  {t.bossName} {bossPhase === 2 ? 'II' : ''}
                </span>
                <span className="text-rose-200 tabular-nums">
                  {bossHp}/{bossMaxHp}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-[#1a0a18] border border-rose-500/40 overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-600 via-red-500 to-amber-400 transition-all duration-150"
                  style={{ width: `${Math.max(0, (bossHp / Math.max(1, bossMaxHp)) * 100)}%` }}
                />
              </div>
            </div>
          ) : mode === 'campaign' ? (
            <div className="palace-hud-chip w-full rounded-2xl px-3.5 py-2 flex items-center gap-3">
              <div className="flex-1 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-semibold text-amber-200/90 tabular-nums gap-2">
                  <span className="truncate max-w-[195px]">
                    {t.chapterPrefix} {campaignChapter}/12 · {t.levelPrefix} {campaignLevel}/120 · {activeLevelTitle}
                  </span>
                  <div className="inline-flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <Clock className="w-3 h-3" />
                      {formatTime(campaignElapsedSec)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 ${
                        totalCampaignTimeSec <= 1800
                          ? 'text-yellow-300'
                          : totalCampaignTimeSec <= 3600
                            ? 'text-sky-300'
                            : 'text-orange-300'
                      }`}
                      title={t.hourglassLabel}
                    >
                      <Hourglass className="w-3 h-3" />
                      {formatTime(totalCampaignTimeSec)}/60:00
                    </span>
                  </div>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#110824] border border-amber-400/25 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-emerald-400 transition-all duration-150"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="palace-hud-chip w-full rounded-2xl px-3.5 py-2 flex items-center gap-2.5">
              <div className="flex-1 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-semibold text-amber-200/85 tabular-nums gap-2">
                  <span className="truncate max-w-[200px]">
                    {currentDistrict}/12 · {t.districts[currentDistrict - 1] ?? ''}
                  </span>
                  <span className="shrink-0">{Math.round(progressPct)}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#110824] border border-amber-400/25 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-pink-400 transition-all duration-150"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
              <PrincessPortrait mood={princessMood} size={32} />
            </div>
          )}
        </div>

        {/* Right: Coins, Score, Keys, Controls */}
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-2">
            <div className="palace-hud-chip rounded-2xl px-3 py-1.5 flex items-center gap-3 text-xs sm:text-sm font-bold tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-amber-300 whitespace-nowrap">
                <span className="inline-block w-3 h-3 rounded-full bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-700 ring-1 ring-yellow-200/60" />
                {coins}
              </span>
              <span className="text-amber-400/40" aria-hidden="true">/</span>
              <span className="text-amber-50 whitespace-nowrap">
                {score.toLocaleString()}
              </span>
              <span className="hidden sm:inline text-amber-400/40" aria-hidden="true">·</span>
              <span className="hidden sm:inline-flex items-center gap-2 text-xs font-semibold">
                <span className="text-orange-300">B:{keys.bronze}</span>
                <span className="text-slate-200">S:{keys.silver}</span>
                <span className="text-yellow-300">G:{keys.gold}</span>
              </span>
            </div>

            {/* Utility Controls */}
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleLang}
                className="palace-hud-chip h-9 px-2.5 rounded-xl text-xs font-bold text-amber-200 hover:text-white hover:border-amber-300/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Switch Language"
              >
                {lang.toUpperCase()}
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                className="palace-hud-chip h-9 w-9 rounded-xl flex items-center justify-center text-amber-200 hover:text-white hover:border-amber-300/60 transition-colors cursor-pointer shrink-0"
                aria-label={muted ? t.soundOff : t.soundOn}
              >
                {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={onPause}
                className="palace-hud-chip h-9 w-9 rounded-xl flex items-center justify-center text-amber-200 hover:text-white hover:border-amber-300/60 transition-colors cursor-pointer shrink-0"
                aria-label={t.pauseTitle}
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Combo Meter */}
          <AnimatePresence>
            {combo >= 2 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.85, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85, y: -6 }}
                transition={{ duration: 0.16 }}
                className="palace-hud-chip rounded-xl px-3 py-1 border-amber-300/60 flex flex-col gap-1 min-w-[116px]"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="font-display text-amber-300 tracking-wider">{t.comboLabel}</span>
                  <span className="text-white tabular-nums">x{combo}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-black/40 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500"
                    style={{ width: `${comboTimerPct}%` }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile Boss Bar fallback (visible below md when boss is active) */}
      {bossActive && (
        <div className="md:hidden palace-hud-chip mx-auto w-full max-w-xs rounded-xl px-3 py-1.5 border-rose-500/50">
          <div className="flex items-center justify-between text-[11px] font-bold mb-1">
            <span className="font-display text-rose-200">{t.bossName}</span>
            <span className="text-rose-200 tabular-nums">
              {bossHp}/{bossMaxHp}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#1a0a18] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-rose-600 to-amber-400"
              style={{ width: `${Math.max(0, (bossHp / Math.max(1, bossMaxHp)) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Animated Milestone Banner */}
      <AnimatePresence>
        {banner && (
          <motion.div
            key={banner.id}
            initial={{ opacity: 0, y: -12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="mx-auto mt-1"
          >
            <div
              className={`rounded-2xl border px-5 py-2 font-display text-sm sm:text-base font-bold tracking-wide shadow-xl backdrop-blur-md ${
                BANNER_COLORS[banner.kind]
              }`}
            >
              {banner.text}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
