import { Hourglass, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { Translations } from '../game/i18n';
import { Lang } from '../game/types';
import { PrincessPortrait } from './CharacterPortrait';

interface ChapterCutsceneModalProps {
  open: boolean;
  chapterId: number;
  totalCampaignTimeSec: number;
  t: Translations;
  lang: Lang;
  onContinue: () => void;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function JaffarPortrait({ size = 56 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative rounded-xl overflow-hidden border border-purple-400/60 bg-gradient-to-b from-[#2e0b3a] to-[#0f0618] shadow-inner shrink-0"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        {/* Cloak shoulders */}
        <path d="M10 62 L20 40 L44 40 L54 62 Z" fill="#4c1d95" />
        <path d="M22 62 L32 43 L42 62 Z" fill="#991b1b" opacity="0.85" />
        {/* Face */}
        <ellipse cx="32" cy="31" rx="10" ry="12" fill="#d6b89c" />
        {/* Goatee */}
        <path d="M29 40 L32 49 L35 40 Z" fill="#1e1b4b" />
        {/* Glowing Eyes */}
        <circle cx="28" cy="29" r="1.9" fill="#fde047" />
        <circle cx="36" cy="29" r="1.9" fill="#fde047" />
        {/* Tall Vizier Turban & Ruby */}
        <path d="M18 24 Q32 8 46 24 L43 29 Q32 23 21 29 Z" fill="#1e1b4b" stroke="#a855f7" strokeWidth="1.4" />
        <path d="M32 13 L35 18 L32 23 L29 18 Z" fill="#f43f5e" />
      </svg>
    </div>
  );
}

export function ChapterCutsceneModal({
  open,
  chapterId,
  totalCampaignTimeSec,
  t,
  lang,
  onContinue,
}: ChapterCutsceneModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onContinue]);

  if (!open) return null;

  const safeIdx = Math.max(0, Math.min(11, chapterId - 1));
  const sceneData = t.chapterCutscenes[safeIdx] ?? t.chapterCutscenes[0];
  const chapterTitle = t.chapterTitles[safeIdx] ?? '';
  const sandRemainingPct = Math.max(6, Math.min(100, ((3600 - Math.min(3600, totalCampaignTimeSec)) / 3600) * 100));
  const sandRank =
    totalCampaignTimeSec <= 1800
      ? t.hourglassRankGold
      : totalCampaignTimeSec <= 3600
        ? t.hourglassRankSilver
        : t.hourglassRankBronze;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050212]/88 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="palace-panel w-full max-w-2xl rounded-3xl p-5 sm:p-7 max-h-[92vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-amber-300/90 tabular-nums">
              {t.chapterPrefix} {chapterId}/12 · {chapterTitle}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-amber-100 mt-0.5">
              {lang === 'ru' ? 'Покои Башни и Песочные Часы' : 'Tower Chambers & Hourglass of Fate'}
            </h2>
          </div>

          <div className="palace-hud-chip rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs font-bold tabular-nums">
            <Hourglass className="w-4 h-4 text-amber-300 animate-pulse" />
            <span className="text-amber-200">{formatClock(totalCampaignTimeSec)} / 60:00</span>
            <span className="text-amber-400/40" aria-hidden="true">·</span>
            <span className="text-emerald-300">{sandRank}</span>
          </div>
        </div>

        {/* Classic Split Stage: Princess · Hourglass · Jaffar */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_110px_1fr] gap-4 items-center mb-5">
          {/* Princess Tower */}
          <div className="palace-hud-chip rounded-2xl p-4 border-pink-400/35 flex flex-col gap-2.5">
            <div className="flex items-center gap-3">
              <PrincessPortrait mood="calm" size={54} />
              <div>
                <div className="text-xs font-bold text-pink-300 uppercase tracking-wider">
                  {t.cutscenePrincessLabel}
                </div>
                <div className="text-[11px] text-amber-100/60">
                  {lang === 'ru' ? 'Мольба сквозь витражи' : 'Whisper across the night'}
                </div>
              </div>
            </div>
            <p className="text-sm text-amber-50/95 leading-relaxed italic">
              «{sceneData.princessLine}»
            </p>
          </div>

          {/* Animated Hourglass Core */}
          <div className="flex flex-col items-center justify-center py-2">
            <div className="relative w-20 h-28 flex items-center justify-center">
              <svg viewBox="0 0 80 112" className="w-full h-full drop-shadow-[0_0_16px_rgba(251,191,36,0.35)]">
                {/* Brass Frame */}
                <rect x="12" y="6" width="56" height="7" rx="3" fill="#d97706" stroke="#fde047" strokeWidth="1.5" />
                <rect x="12" y="99" width="56" height="7" rx="3" fill="#d97706" stroke="#fde047" strokeWidth="1.5" />
                <line x1="18" y1="13" x2="18" y2="99" stroke="#b45309" strokeWidth="2.5" />
                <line x1="62" y1="13" x2="62" y2="99" stroke="#b45309" strokeWidth="2.5" />
                {/* Glass Bulbs */}
                <path
                  d="M22 13 L58 13 Q56 44 43 56 Q56 68 58 99 L22 99 Q24 68 37 56 Q24 44 22 13 Z"
                  fill="rgba(30, 27, 75, 0.72)"
                  stroke="#93c5fd"
                  strokeWidth="1.6"
                />
                {/* Top Sand Reserve */}
                <path
                  d={`M${25 + (100 - sandRemainingPct) * 0.11} ${54 - (sandRemainingPct / 100) * 34} L${55 - (100 - sandRemainingPct) * 0.11} ${54 - (sandRemainingPct / 100) * 34} L41 55 L39 55 Z`}
                  fill="#fbbf24"
                />
                {/* Falling Stream */}
                <line x1="40" y1="56" x2="40" y2="96" stroke="#fde047" strokeWidth="2" strokeDasharray="3 3" />
                {/* Bottom Accumulated Sand */}
                <path d="M25 97 Q40 76 55 97 Z" fill="#f59e0b" />
              </svg>
            </div>
            <span className="text-[11px] font-bold text-amber-300/90 tabular-nums mt-1">
              {t.hourglassLabel}
            </span>
          </div>

          {/* Jaffar */}
          <div className="palace-hud-chip rounded-2xl p-4 border-purple-400/35 flex flex-col gap-2.5">
            <div className="flex items-center gap-3">
              <JaffarPortrait size={54} />
              <div>
                <div className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                  {t.cutsceneJaffarLabel}
                </div>
                <div className="text-[11px] text-amber-100/60">
                  {lang === 'ru' ? 'Тронный зал цитадели' : 'Citadel throne room'}
                </div>
              </div>
            </div>
            <p className="text-sm text-purple-100/95 leading-relaxed italic">
              «{sceneData.jaffarLine}»
            </p>
          </div>
        </div>

        {/* Narrator Prompt & Single-line CTA */}
        <div className="rounded-2xl bg-[#100826]/90 border border-amber-400/25 px-4 py-3 mb-5 flex items-center gap-2.5 text-xs sm:text-sm text-amber-100/90">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{sceneData.narratorLine}</span>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={onContinue}
            className="jewel-btn-gold px-8 py-3.5 rounded-2xl font-display font-extrabold text-amber-950 text-sm sm:text-base cursor-pointer whitespace-nowrap"
          >
            {t.cutsceneContinueBtn}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
