import { useCallback, useEffect, useRef, useState } from 'react';
import { CampaignBibleModal } from './components/CampaignBibleModal';
import { ChapterCutsceneModal } from './components/ChapterCutsceneModal';
import { ChapterMapModal } from './components/ChapterMapModal';
import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { Overlays, TouchMode } from './components/Overlays';
import { TouchControls } from './components/TouchControls';
import { soundEngine } from './game/audio';
import {
  loadCampaignProgress,
  resetCampaignProgress,
  saveCampaignProgress,
} from './game/campaignData';
import { DICT, Translations } from './game/i18n';
import { DIFFICULTY_CONFIG } from './game/levelData';
import { KnightPalaceScene } from './game/PhaserScene';
import {
  BannerKind,
  CampaignProgress,
  Difficulty,
  GameBanner,
  GameSnapshot,
  Lang,
  MagicCardKind,
  VirtualInputState,
} from './game/types';

function makeInitialSnapshot(diff: Difficulty): GameSnapshot {
  const cfg = DIFFICULTY_CONFIG[diff];
  return {
    mode: 'arcade',
    phase: 'title',
    difficulty: diff,
    hp: cfg.maxHp,
    maxHp: cfg.maxHp,
    continuesLeft: cfg.continues,
    maxContinues: cfg.continues,
    hasSword: true,
    hasBow: true,
    hasShadowRoll: true,
    hasSilverShield: true,
    hasFireBlade: true,
    hasSandFocus: false,
    hasDawnBlade: false,
    swordDrawn: true,
    inSecretRoom: false,
    nearArchway: null,
    exitKeyRequired: null,
    weapon: 'sword',
    shieldActive: false,
    isHanging: false,
    isCrouching: false,
    counterStrikeMs: 0,
    coins: 0,
    score: 0,
    keys: { bronze: 0, silver: 0, gold: 0 },
    fallsLeft: cfg.falls,
    combo: 0,
    maxCombo: 0,
    comboTimerPct: 0,
    swordBuffMs: 0,
    shieldBuffMs: 0,
    progressPct: 0,
    currentDistrict: 1,
    campaignChapter: 1,
    campaignLevel: 1,
    levelTitle: '',
    levelStory: '',
    campaignElapsedSec: 0,
    totalCampaignTimeSec: 0,
    bonusMaxHp: 0,
    secretCrystals: 0,
    dragonsSlain: 0,
    knightMood: 'calm',
    princessMood: 'calm',
    bossActive: false,
    bossHp: cfg.bossHp,
    bossMaxHp: cfg.bossHp,
    bossPhase: 1,
    deathReason: null,
    magicCards: { fire_wave: 1, frost_nova: 0, sand_slow: 0, lightning: 0 },
    equippedOutfit: 'royal',
    equippedSword: 'royal',
    equippedShield: 'oak',
    unlockedOutfits: ['royal'],
    unlockedSwords: ['royal'],
    unlockedShields: ['oak'],
  };
}

function readStorage(key: string, fallback: string): string {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, val: string): void {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // ignore storage errors in restricted iframes
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => (readStorage('kp_lang', 'ru') === 'en' ? 'en' : 'ru'));
  const [difficulty, setDifficulty] = useState<Difficulty>(() => {
    const saved = readStorage('kp_diff', 'normal');
    return saved === 'easy' || saved === 'heroic' ? saved : 'normal';
  });
  const [muted, setMuted] = useState<boolean>(() => readStorage('kp_muted', 'false') === 'true');
  const [touchMode, setTouchMode] = useState<TouchMode>(() => {
    const saved = readStorage('kp_touch', 'auto');
    return saved === 'on' || saved === 'off' ? saved : 'auto';
  });
  const [bestScore, setBestScore] = useState<number>(() => {
    const parsed = Number(readStorage('kp_best', '0'));
    return Number.isFinite(parsed) ? parsed : 0;
  });
  const [campaignProgress, setCampaignProgress] = useState<CampaignProgress>(() => loadCampaignProgress());
  const [mapOpen, setMapOpen] = useState(false);
  const [bibleOpen, setBibleOpen] = useState(false);
  const [cutsceneChapter, setCutsceneChapter] = useState<number | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => makeInitialSnapshot(difficulty));
  const [rawBanner, setRawBanner] = useState<{
    id: number;
    key: keyof Translations;
    kind: BannerKind;
    extra?: string;
  } | null>(null);

  const sceneRef = useRef<KnightPalaceScene | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const bannerCounterRef = useRef(0);

  const virtualInputRef = useRef<VirtualInputState>({
    left: false,
    right: false,
    crouchHeld: false,
    jumpPressed: false,
    jumpHeld: false,
    attackPressed: false,
    shieldHeld: false,
    rollPressed: false,
    switchWeaponPressed: false,
    sheathPressed: false,
    interactPressed: false,
  });

  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    const checkTouch = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      setIsTouchDevice(coarse || hasTouch);
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  const handleSnapshot = useCallback((next: GameSnapshot) => {
    setSnapshot(next);
    if (next.phase === 'victory' || next.phase === 'gameover') {
      setBestScore((prev) => {
        if (next.score > prev) {
          writeStorage('kp_best', String(next.score));
          return next.score;
        }
        return prev;
      });
    }
  }, []);

  const handleBanner = useCallback((key: keyof Translations, kind: BannerKind, extra?: string) => {
    bannerCounterRef.current += 1;
    setRawBanner({ id: bannerCounterRef.current, key, kind, extra });
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setRawBanner(null);
    }, 2400);
  }, []);

  const handleCampaignLevelClear = useCallback(
    (payload: {
      levelId: number;
      score: number;
      bonusMaxHp: number;
      secretCrystals: number;
      elapsedSec: number;
    }) => {
      setCampaignProgress((prev) => {
        const completed = Array.from(new Set([...prev.completedLevels, payload.levelId])).sort((a, b) => a - b);
        const next: CampaignProgress = {
          ...prev,
          unlockedLevel: Math.min(120, Math.max(prev.unlockedLevel, payload.levelId + 1)),
          completedLevels: completed,
          bonusMaxHp: Math.min(12, prev.bonusMaxHp + payload.bonusMaxHp),
          secretCrystals: prev.secretCrystals + payload.secretCrystals,
          totalCampaignScore: prev.totalCampaignScore + payload.score,
          totalCampaignTimeSec: (prev.totalCampaignTimeSec ?? 0) + payload.elapsedSec,
          seenChapterIntros: prev.seenChapterIntros ?? [],
        };
        saveCampaignProgress(next);
        return next;
      });
      setBestScore((prev) => {
        if (payload.score > prev) {
          writeStorage('kp_best', String(payload.score));
          return payload.score;
        }
        return prev;
      });
    },
    []
  );

  const handleSelectDifficulty = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    writeStorage('kp_diff', diff);
    sceneRef.current?.setDifficulty(diff);
  }, []);

  const handleToggleLang = useCallback(() => {
    setLang((prev) => {
      const next = prev === 'ru' ? 'en' : 'ru';
      writeStorage('kp_lang', next);
      sceneRef.current?.setLang(next);
      return next;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.init();
      soundEngine.setMuted(next);
      writeStorage('kp_muted', String(next));
      return next;
    });
  }, []);

  const handleCycleTouch = useCallback(() => {
    setTouchMode((prev) => {
      const next: TouchMode = prev === 'auto' ? 'on' : prev === 'on' ? 'off' : 'auto';
      writeStorage('kp_touch', next);
      return next;
    });
  }, []);

  useEffect(() => {
    sceneRef.current?.setCutscenePaused(cutsceneChapter !== null);
  }, [cutsceneChapter, snapshot.phase]);

  const maybeOpenChapterCutscene = useCallback((levelId: number, progress: CampaignProgress) => {
    if (levelId % 10 !== 1) return progress;
    const chapterId = Math.floor((levelId - 1) / 10) + 1;
    const seen = progress.seenChapterIntros ?? [];
    if (seen.includes(chapterId)) return progress;
    const updated: CampaignProgress = {
      ...progress,
      seenChapterIntros: [...seen, chapterId],
    };
    saveCampaignProgress(updated);
    setCampaignProgress(updated);
    setCutsceneChapter(chapterId);
    return updated;
  }, []);

  const handleStartCampaign = useCallback(() => {
    setRawBanner(null);
    setMapOpen(false);
    setBibleOpen(false);
    const targetLevel = Math.max(1, Math.min(120, campaignProgress.unlockedLevel));
    const nextProg = maybeOpenChapterCutscene(targetLevel, campaignProgress);
    sceneRef.current?.startCampaignLevel(targetLevel, difficulty, nextProg);
  }, [campaignProgress, difficulty, maybeOpenChapterCutscene]);

  const handleStartCampaignLevel = useCallback(
    (levelId: number) => {
      setRawBanner(null);
      setMapOpen(false);
      setBibleOpen(false);
      const nextProg = maybeOpenChapterCutscene(levelId, campaignProgress);
      sceneRef.current?.startCampaignLevel(levelId, difficulty, nextProg);
    },
    [campaignProgress, difficulty, maybeOpenChapterCutscene]
  );

  const handleNextLevel = useCallback(() => {
    const nextLv = Math.min(120, snapshot.campaignLevel + 1);
    setRawBanner(null);
    const nextProg = maybeOpenChapterCutscene(nextLv, campaignProgress);
    sceneRef.current?.startCampaignLevel(nextLv, difficulty, nextProg);
  }, [snapshot.campaignLevel, difficulty, campaignProgress, maybeOpenChapterCutscene]);

  const handleStartArcade = useCallback(() => {
    setRawBanner(null);
    setMapOpen(false);
    setBibleOpen(false);
    setCutsceneChapter(null);
    sceneRef.current?.startGame(difficulty);
  }, [difficulty]);

  const handlePause = useCallback(() => {
    sceneRef.current?.togglePause();
  }, []);

  const handleRestart = useCallback(() => {
    setRawBanner(null);
    sceneRef.current?.restartGame(difficulty);
  }, [difficulty]);

  const handleReturnToTitle = useCallback(() => {
    setRawBanner(null);
    setMapOpen(false);
    setBibleOpen(false);
    sceneRef.current?.returnToTitle();
  }, []);

  const handleResetCampaign = useCallback(() => {
    const fresh = resetCampaignProgress();
    setCampaignProgress(fresh);
  }, []);

  // Global keyboard shortcuts for Pause & Quick Restart
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (cutsceneChapter !== null) return;
      if (e.key === 'Escape') {
        if (bibleOpen) {
          setBibleOpen(false);
          return;
        }
        if (mapOpen) {
          setMapOpen(false);
          return;
        }
        if (snapshot.phase === 'playing' || snapshot.phase === 'paused') {
          sceneRef.current?.togglePause();
        }
      } else if (
        (e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К') &&
        snapshot.phase !== 'title' &&
        !mapOpen &&
        !bibleOpen
      ) {
        handleRestart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [snapshot.phase, mapOpen, bibleOpen, cutsceneChapter, handleRestart]);

  const t = DICT[lang];

  const resolvedBanner: GameBanner | null = rawBanner
    ? (() => {
        const baseVal = t[rawBanner.key];
        const baseText =
          typeof baseVal === 'string' ? baseVal : typeof baseVal[0] === 'string' ? baseVal[0] : '';
        let text = baseText;
        if (rawBanner.key === 'districtPrefix' && rawBanner.extra) {
          const num = Number.parseInt(rawBanner.extra, 10);
          const name = Number.isFinite(num) ? t.districts[num - 1] : '';
          text = name ? `${t.districtPrefix} ${num}/12 · ${name}` : `${t.districtPrefix} ${rawBanner.extra}`;
        } else if (rawBanner.extra) {
          if (rawBanner.extra in t) {
            const extraVal = t[rawBanner.extra as keyof Translations];
            const extraText =
              typeof extraVal === 'string' ? extraVal : typeof extraVal[0] === 'string' ? extraVal[0] : '';
            text = `${baseText} ${extraText}`;
          } else {
            text = `${baseText} ${rawBanner.extra}`;
          }
        }
        return {
          id: rawBanner.id,
          kind: rawBanner.kind,
          text,
        };
      })()
    : null;

  const showTouchControls =
    snapshot.phase === 'playing' &&
    !mapOpen &&
    !bibleOpen &&
    cutsceneChapter === null &&
    (touchMode === 'on' || (touchMode === 'auto' && isTouchDevice));

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#070418]">
      <GameCanvas
        onSnapshot={handleSnapshot}
        onBanner={handleBanner}
        onCampaignLevelClear={handleCampaignLevelClear}
        onProgressUpdate={setCampaignProgress}
        virtualInputRef={virtualInputRef}
        sceneRef={sceneRef}
        initialDifficulty={difficulty}
      />

      {snapshot.phase !== 'title' && (
        <HUD
          snapshot={snapshot}
          t={t}
          lang={lang}
          muted={muted}
          banner={resolvedBanner}
          onToggleLang={handleToggleLang}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onToggleSheathe={() => sceneRef.current?.toggleSwordSheathe()}
          onInteractArch={() => sceneRef.current?.interactArchway()}
          onCastMagic={(kind: MagicCardKind) => sceneRef.current?.castMagicCard(kind)}
        />
      )}

      {showTouchControls && (
        <TouchControls
          virtualInputRef={virtualInputRef}
          weapon={snapshot.weapon}
          hasSword={snapshot.hasSword}
          swordDrawn={snapshot.swordDrawn}
          nearArchway={snapshot.nearArchway}
          magicCards={snapshot.magicCards}
          onCastMagic={(kind: MagicCardKind) => sceneRef.current?.castMagicCard(kind)}
          t={t}
        />
      )}

      <Overlays
        snapshot={snapshot}
        t={t}
        lang={lang}
        difficulty={difficulty}
        muted={muted}
        touchMode={touchMode}
        bestScore={bestScore}
        campaignProgress={campaignProgress}
        onStartCampaign={handleStartCampaign}
        onStartArcade={handleStartArcade}
        onOpenChapterMap={() => setMapOpen(true)}
        onOpenBible={() => setBibleOpen(true)}
        onNextLevel={handleNextLevel}
        onReturnToTitle={handleReturnToTitle}
        onResume={handlePause}
        onRestart={handleRestart}
        onSelectDifficulty={handleSelectDifficulty}
        onToggleLang={handleToggleLang}
        onToggleMute={handleToggleMute}
        onCycleTouch={handleCycleTouch}
        onEquipGear={(category, id) => sceneRef.current?.equipGear(category, id)}
        onWatchStory={() => {
          sceneRef.current?.togglePause();
          setCutsceneChapter(snapshot.campaignChapter);
        }}
      />

      <ChapterCutsceneModal
        open={cutsceneChapter !== null}
        chapterId={cutsceneChapter ?? 1}
        totalCampaignTimeSec={snapshot.totalCampaignTimeSec || campaignProgress.totalCampaignTimeSec || 0}
        t={t}
        lang={lang}
        onContinue={() => setCutsceneChapter(null)}
      />

      <ChapterMapModal
        open={mapOpen}
        lang={lang}
        t={t}
        progress={campaignProgress}
        onClose={() => setMapOpen(false)}
        onStartLevel={handleStartCampaignLevel}
        onOpenBible={() => {
          setMapOpen(false);
          setBibleOpen(true);
        }}
        onResetProgress={handleResetCampaign}
      />

      <CampaignBibleModal
        open={bibleOpen}
        lang={lang}
        onClose={() => setBibleOpen(false)}
      />
    </main>
  );
}
