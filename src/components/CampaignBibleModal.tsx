import { BookOpen, Check, Copy, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import campaignBibleMd from '../../CAMPAIGN_120_BIBLE.md?raw';
import { Lang } from '../game/types';

interface CampaignBibleModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

type BibleTab = 'all' | 'lore' | 'levels' | 'prompts';

interface PromptEntry {
  num: number;
  title: string;
  body: string;
}

function parsePrompts(md: string): PromptEntry[] {
  const promptsSectionIdx = md.indexOf('## 4.');
  if (promptsSectionIdx < 0) return [];
  const slice = md.slice(promptsSectionIdx);
  const blocks = slice.split(/\n### /).slice(1);
  return blocks.map((blk, i) => {
    const lines = blk.split('\n');
    const title = lines[0]?.trim() ?? `Промт ${i + 1}`;
    const body = lines
      .slice(1)
      .join('\n')
      .replace(/^>\s?/gm, '')
      .trim();
    return { num: i + 1, title, body };
  });
}

export function CampaignBibleModal({ open, lang, onClose }: CampaignBibleModalProps) {
  const [activeTab, setActiveTab] = useState<BibleTab>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const prompts = useMemo(() => parsePrompts(campaignBibleMd), []);

  const filteredLines = useMemo(() => {
    let source = campaignBibleMd;
    const s1 = campaignBibleMd.indexOf('## 1.');
    const s3 = campaignBibleMd.indexOf('## 3.');
    const s4 = campaignBibleMd.indexOf('## 4.');

    if (activeTab === 'lore' && s1 >= 0 && s3 > s1) {
      source = campaignBibleMd.slice(0, s3);
    } else if (activeTab === 'levels' && s3 >= 0) {
      source = s4 > s3 ? campaignBibleMd.slice(s3, s4) : campaignBibleMd.slice(s3);
    }

    const q = query.trim().toLowerCase();
    const lines = source.split('\n');
    if (!q) return lines;
    return lines.filter(
      (line) =>
        line.toLowerCase().includes(q) ||
        line.startsWith('## ') ||
        line.startsWith('### ')
    );
  }, [activeTab, query]);

  if (!open) return null;

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  const tabs: { id: BibleTab; label: string }[] =
    lang === 'ru'
      ? [
          { id: 'all', label: 'Весь документ' },
          { id: 'lore', label: 'Сюжет и рост' },
          { id: 'levels', label: '120 уровней' },
          { id: 'prompts', label: 'Промты (1–12)' },
        ]
      : [
          { id: 'all', label: 'Full Bible' },
          { id: 'lore', label: 'Lore & Scaling' },
          { id: 'levels', label: '120 Levels' },
          { id: 'prompts', label: 'Prompts (1–12)' },
        ];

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
            <BookOpen className="w-5 h-5 text-amber-300 shrink-0" />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-amber-200 leading-tight">
                {lang === 'ru'
                  ? 'Хроника 120 Уровней и План Развития'
                  : '120-Level Campaign Chronicle & Roadmap'}
              </h2>
              <p className="text-xs text-amber-100/65 tabular-nums">
                CAMPAIGN_120_BIBLE.md · 12 Chapters · 120 Levels · 12 Self-Prompts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => copyText('full_md', campaignBibleMd)}
              className="palace-hud-chip h-10 px-3.5 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-100 hover:border-amber-300/60 cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedId === 'full_md' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-amber-300" />
              )}
              {copiedId === 'full_md'
                ? lang === 'ru'
                  ? 'Скопировано'
                  : 'Copied'
                : lang === 'ru'
                  ? 'Копировать MD'
                  : 'Copy MD'}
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

        {/* Navigation & Search Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-amber-400/15 bg-[#0a0518]/60">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#070414] border border-amber-400/20">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-amber-400 text-amber-950'
                    : 'text-amber-100/75 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab !== 'prompts' && (
            <div className="relative flex-1 min-w-[210px] max-w-xs">
              <Search className="w-4 h-4 text-amber-300/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'ru' ? 'Поиск по 120 уровням...' : 'Search 120 levels...'}
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#070414] border border-amber-400/25 text-xs text-amber-50 placeholder:text-amber-200/40 focus:outline-none focus:border-amber-300/70"
              />
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 text-left space-y-4">
          {activeTab === 'prompts' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {prompts.map((p) => (
                <div
                  key={p.num}
                  className="rounded-2xl border border-amber-400/25 bg-[#0b061d]/90 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="font-display text-sm font-bold text-amber-300">{p.title}</h3>
                      <span className="text-[11px] font-semibold text-amber-200/60 tabular-nums">
                        #{p.num}/12
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-amber-50/85 leading-relaxed">{p.body}</p>
                  </div>
                  <div className="flex justify-end pt-2 border-t border-amber-400/10">
                    <button
                      type="button"
                      onClick={() => copyText(`p_${p.num}`, p.body)}
                      className="palace-hud-chip h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200 hover:text-white cursor-pointer whitespace-nowrap"
                    >
                      {copiedId === `p_${p.num}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedId === `p_${p.num}`
                        ? lang === 'ru'
                          ? 'Скопировано'
                          : 'Copied'
                        : lang === 'ru'
                          ? 'Копировать промт'
                          : 'Copy prompt'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2 max-w-4xl mx-auto">
              {filteredLines.map((line, idx) => {
                if (line.startsWith('# ')) {
                  return (
                    <h1 key={idx} className="font-display text-2xl sm:text-3xl font-extrabold text-amber-300 pt-2">
                      {line.slice(2)}
                    </h1>
                  );
                }
                if (line.startsWith('## ')) {
                  return (
                    <h2
                      key={idx}
                      className="font-display text-xl font-bold text-amber-200 pt-5 pb-1 border-b border-amber-400/20"
                    >
                      {line.slice(3)}
                    </h2>
                  );
                }
                if (line.startsWith('### ')) {
                  return (
                    <h3 key={idx} className="font-display text-base sm:text-lg font-bold text-sky-300 pt-4">
                      {line.slice(4)}
                    </h3>
                  );
                }
                if (line.startsWith('> ')) {
                  return (
                    <p
                      key={idx}
                      className="text-xs sm:text-sm text-amber-100/85 bg-[#120b2d]/80 border border-amber-400/20 rounded-xl px-4 py-2.5 leading-relaxed"
                    >
                      {line.slice(2).replace(/\*\*/g, '')}
                    </p>
                  );
                }
                if (line.startsWith('|')) {
                  return (
                    <div
                      key={idx}
                      className="font-mono text-[11px] sm:text-xs text-amber-100/80 whitespace-pre-wrap bg-[#090518]/70 px-3 py-1 rounded"
                    >
                      {line}
                    </div>
                  );
                }
                if (line.startsWith('---')) {
                  return <hr key={idx} className="border-amber-400/15 my-3" />;
                }
                if (/^\d+\.\s/.test(line) || line.startsWith('- ')) {
                  return (
                    <p key={idx} className="text-xs sm:text-sm text-amber-50/85 pl-3 leading-relaxed">
                      {line.replace(/\*\*/g, '')}
                    </p>
                  );
                }
                if (!line.trim()) return <div key={idx} className="h-1" />;
                return (
                  <p key={idx} className="text-xs sm:text-sm text-amber-100/80 leading-relaxed">
                    {line.replace(/\*\*/g, '')}
                  </p>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
