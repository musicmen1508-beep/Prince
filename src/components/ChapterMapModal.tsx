import { BookOpen, CheckCircle2, Lock, Map, Play, RotateCcw, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { ALL_120_LEVEL_SUMMARIES, CHAPTERS_META, getCampaignLevel } from '../game/campaignData';
import { Translations } from '../game/i18n';
import { CampaignProgress, Lang } from '../game/types';

interface ChapterMapModalProps {
  open: boolean;
  lang: Lang;
  t: Translations;
  progress: CampaignProgress;
  onClose: () => void;
  onStartLevel: (levelId: number) => void;
  onOpenBible: () => void;
  onResetProgress: () => void;
}

export function ChapterMapModal({
  open,
  lang,
  t,
  progress,
  onClose,
  onStartLevel,
  onOpenBible,
  onResetProgress,
}: ChapterMapModalProps) {
  const [selectedChapter, setSelectedChapter] = useState<number>(() =>
    Math.max(1, Math.min(12, Math.floor((progress.unlockedLevel - 1) / 10) + 1))
  );
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const activeChapterMeta = CHAPTERS_META[selectedChapter - 1] ?? CHAPTERS_META[0];
  const chapterLevels = ALL_120_LEVEL_SUMMARIES.filter((lv) => lv.chapterId === selectedChapter);
  const completedSet = new Set(progress.completedLevels);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="palace-panel w-full max-w-5xl h-[88vh] rounded-3xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-amber-400/20">
          <div className="flex items-center gap-3">
            <Map className="w-5 h-5 text-amber-300 shrink-0" />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-amber-200 leading-tight">
                {t.chapterMapBtn}
              </h2>
              <p className="text-xs text-amber-100/70 tabular-nums">
                {progress.completedLevels.length}/120 · {t.bonusHpLabel}: +{progress.bonusMaxHp} ·{' '}
                {t.crystalsLabel}: {progress.secretCrystals}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenBible}
              className="palace-hud-chip h-10 px-3.5 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 hover:border-amber-300/60 cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
              {t.bibleBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!confirmReset) {
                  setConfirmReset(true);
                  return;
                }
                onResetProgress();
                setConfirmReset(false);
              }}
              className="palace-hud-chip h-10 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-rose-200 hover:border-rose-400/60 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {confirmReset
                ? lang === 'ru'
                  ? 'Точно сбросить?'
                  : 'Confirm reset?'
                : lang === 'ru'
                  ? 'Сброс'
                  : 'Reset'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="palace-hud-chip h-10 w-10 rounded-xl flex items-center justify-center text-amber-200 hover:text-white cursor-pointer shrink-0"
              aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Two-column body: 12 Chapters Rail + Selected Chapter 10 Levels */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
          {/* Left: 12 Chapters */}
          <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-amber-400/15 overflow-y-auto p-4 space-y-2">
            {CHAPTERS_META.map((ch) => {
              const title = t.chapterTitles[ch.id - 1] ?? `${t.chapterPrefix} ${ch.id}`;
              const clearedInCh = ALL_120_LEVEL_SUMMARIES.filter(
                (lv) => lv.chapterId === ch.id && completedSet.has(lv.levelId)
              ).length;
              const selected = selectedChapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChapter(ch.id)}
                  className={`w-full text-left rounded-2xl p-3 border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#1f1242] border-amber-300/65'
                      : 'bg-[#0b061d]/75 border-amber-400/15 hover:border-amber-300/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-display text-sm font-bold text-amber-200 truncate">
                      {ch.id}. {title}
                    </span>
                    <span className="text-[11px] font-semibold text-amber-100/70 tabular-nums shrink-0">
                      {clearedInCh}/10
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-amber-100/60 tabular-nums">
                    <span>
                      {t.levelPrefix} {ch.startLevel}–{ch.endLevel}
                    </span>
                    <span className={ch.implemented ? 'text-emerald-300 font-semibold' : 'text-amber-200/55'}>
                      {ch.implemented
                        ? t.chapterStatusPlayable
                        : `${t.chapterStatusPlanned} ${ch.promptNumber}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: 10 Levels inside Selected Chapter */}
          <div className="md:col-span-7 overflow-y-auto p-4 sm:p-5 flex flex-col gap-4">
            <div className="border-b border-amber-400/15 pb-3">
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="font-display text-lg sm:text-xl font-bold text-amber-300">
                  {t.chapterPrefix} {activeChapterMeta.id}:{' '}
                  {t.chapterTitles[activeChapterMeta.id - 1]}
                </h3>
                <span className="text-xs font-semibold text-amber-200/70 tabular-nums whitespace-nowrap">
                  {activeChapterMeta.startLevel}–{activeChapterMeta.endLevel} / 120
                </span>
              </div>
              <p className="text-xs sm:text-sm text-amber-100/80 leading-relaxed">
                {lang === 'ru' ? activeChapterMeta.ruSummary : activeChapterMeta.enSummary}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {chapterLevels.map((lv) => {
                const isDone = completedSet.has(lv.levelId);
                const isPlayable = lv.levelId <= progress.unlockedLevel;
                const bp = getCampaignLevel(lv.levelId);
                return (
                  <div
                    key={lv.levelId}
                    className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                      isPlayable
                        ? 'bg-[#120b2e]/85 border-amber-400/25'
                        : 'bg-[#080516]/75 border-amber-400/10 opacity-75'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-amber-300 tabular-nums">
                          {t.levelPrefix} {lv.levelId}
                        </span>
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : !isPlayable ? (
                          <Lock className="w-3.5 h-3.5 text-amber-200/40 shrink-0" />
                        ) : null}
                      </div>
                      <div className="font-display text-sm font-bold text-amber-50 mb-1">
                        {lang === 'ru' ? lv.ruTitle : lv.enTitle}
                      </div>
                      {bp && (
                        <p className="text-[11px] text-amber-100/65 leading-snug line-clamp-2">
                          {lang === 'ru' ? bp.ruIntro : bp.enIntro}
                        </p>
                      )}
                    </div>

                    {isPlayable && (
                      <button
                        type="button"
                        onClick={() => onStartLevel(lv.levelId)}
                        className="jewel-btn-gold h-10 px-4 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-display font-extrabold text-amber-950 cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        {t.playBtn}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
