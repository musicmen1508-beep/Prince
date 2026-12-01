import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, PHYSICS } from '../game/levelData';
import { KnightPalaceScene, SceneCallbacks } from '../game/PhaserScene';
import { BannerKind, CampaignProgress, Difficulty, GameSnapshot, VirtualInputState } from '../game/types';
import { Translations } from '../game/i18n';

interface GameCanvasProps {
  onSnapshot: (snap: GameSnapshot) => void;
  onBanner: (key: keyof Translations, kind: BannerKind, extra?: string) => void;
  onCampaignLevelClear: (payload: {
    levelId: number;
    score: number;
    bonusMaxHp: number;
    secretCrystals: number;
    elapsedSec: number;
  }) => void;
  onProgressUpdate?: (progress: CampaignProgress) => void;
  virtualInputRef: { current: VirtualInputState };
  sceneRef: { current: KnightPalaceScene | null };
  initialDifficulty: Difficulty;
}

export function GameCanvas({
  onSnapshot,
  onBanner,
  onCampaignLevelClear,
  onProgressUpdate,
  virtualInputRef,
  sceneRef,
  initialDifficulty,
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const initialDiffRef = useRef(initialDifficulty);

  useEffect(() => {
    if (!containerRef.current) return;

    const callbacks: SceneCallbacks = {
      onSnapshot,
      onBanner,
      onCampaignLevelClear,
      onProgressUpdate,
      virtualInput: virtualInputRef,
      initialDifficulty: initialDiffRef.current,
    };

    const scene = new KnightPalaceScene(callbacks);
    sceneRef.current = scene;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      backgroundColor: '#070418',
      parent: containerRef.current,
      antialias: true,
      roundPixels: false,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
      },
      render: {
        pixelArt: false,
        antialias: true,
        powerPreference: 'high-performance',
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: PHYSICS.GRAVITY },
          debug: false,
        },
      },
      scene: [scene],
    };

    const game = new Phaser.Game(config);

    return () => {
      sceneRef.current = null;
      game.destroy(true);
    };
  }, [onSnapshot, onBanner, onCampaignLevelClear, onProgressUpdate, virtualInputRef, sceneRef]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex items-center justify-center bg-[#070418]"
      aria-label="Game viewport"
    />
  );
}
