import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, DoorOpen, Repeat, Shield, Sparkles, Sword, Wind } from 'lucide-react';
import { Translations } from '../game/i18n';
import { MagicCardKind, VirtualInputState, WeaponType } from '../game/types';

interface TouchControlsProps {
  virtualInputRef: { current: VirtualInputState };
  weapon: WeaponType;
  hasSword: boolean;
  swordDrawn: boolean;
  nearArchway: 'enter' | 'exit' | null;
  magicCards: Record<MagicCardKind, number>;
  onCastMagic: (kind: MagicCardKind) => void;
  t: Translations;
}

export function TouchControls({
  virtualInputRef,
  weapon,
  hasSword,
  swordDrawn,
  nearArchway,
  magicCards,
  onCastMagic,
  t,
}: TouchControlsProps) {
  const firstAvailableCard = (['fire_wave', 'frost_nova', 'sand_slow', 'lightning'] as MagicCardKind[]).find(
    (k) => (magicCards?.[k] ?? 0) > 0
  );
  const setFlag = (key: keyof VirtualInputState, val: boolean) => {
    virtualInputRef.current[key] = val;
  };

  const bindHold = (key: keyof VirtualInputState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setFlag(key, true);
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      setFlag(key, false);
    },
    onPointerCancel: () => setFlag(key, false),
    onLostPointerCapture: () => setFlag(key, false),
  });

  const bindJump = () => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setFlag('jumpPressed', true);
      setFlag('jumpHeld', true);
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      setFlag('jumpPressed', false);
      setFlag('jumpHeld', false);
    },
    onPointerCancel: () => {
      setFlag('jumpPressed', false);
      setFlag('jumpHeld', false);
    },
    onLostPointerCapture: () => {
      setFlag('jumpPressed', false);
      setFlag('jumpHeld', false);
    },
  });

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between p-3 sm:p-5 select-none">
      {/* Left Movement Cluster */}
      <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          {...bindHold('left')}
          className="palace-hud-chip h-14 w-14 sm:h-16 sm:w-16 rounded-2xl flex items-center justify-center text-amber-100 active:scale-95 active:border-amber-300 transition-transform"
          aria-label="Move Left"
        >
          <ArrowLeft className="w-7 h-7" />
        </button>
        <button
          type="button"
          {...bindHold('crouchHeld')}
          className="palace-hud-chip h-14 w-12 sm:h-16 sm:w-14 rounded-2xl flex items-center justify-center text-amber-200 active:scale-95 active:border-amber-300 transition-transform"
          aria-label="Crouch or Drop"
        >
          <ArrowDown className="w-6 h-6" />
        </button>
        <button
          type="button"
          {...bindHold('right')}
          className="palace-hud-chip h-14 w-14 sm:h-16 sm:w-16 rounded-2xl flex items-center justify-center text-amber-100 active:scale-95 active:border-amber-300 transition-transform"
          aria-label="Move Right"
        >
          <ArrowRight className="w-7 h-7" />
        </button>
      </div>

      {/* Right Action Cluster */}
      <div className="pointer-events-auto flex items-end gap-2.5 sm:gap-3">
        <div className="flex flex-col items-end gap-2.5">
          <div className="flex items-center gap-2.5">
            {nearArchway && (
              <button
                type="button"
                {...bindHold('interactPressed')}
                className="jewel-btn-gold h-12 px-3 rounded-xl flex items-center justify-center gap-1.5 text-amber-950 font-bold text-xs active:scale-95"
                aria-label={nearArchway === 'enter' ? t.enterArchBtn : t.exitArchBtn}
              >
                <DoorOpen className="w-4 h-4" />
                <span>{nearArchway === 'enter' ? t.enterArchBtn : t.exitArchBtn}</span>
              </button>
            )}
            {firstAvailableCard && (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onCastMagic(firstAvailableCard);
                }}
                className="palace-hud-chip h-12 px-2.5 rounded-xl flex items-center justify-center gap-1 text-violet-200 border-violet-400/55 active:scale-95"
                aria-label={t.magicCardsLabel}
              >
                <Sparkles className="w-4 h-4 text-violet-300" />
                <span className="text-xs font-bold tabular-nums">{magicCards[firstAvailableCard]}</span>
              </button>
            )}
            {hasSword && (
              <button
                type="button"
                {...bindHold('sheathPressed')}
                className={`palace-hud-chip h-12 w-12 rounded-xl flex items-center justify-center active:scale-95 ${
                  swordDrawn ? 'text-amber-300 border-amber-400/50' : 'text-slate-300 opacity-80'
                }`}
                aria-label={swordDrawn ? t.swordDrawnLabel : t.swordSheathedLabel}
              >
                <Sword className={`w-5 h-5 ${swordDrawn ? '' : 'rotate-45 opacity-70'}`} />
              </button>
            )}
            <button
              type="button"
              {...bindHold('switchWeaponPressed')}
              className="palace-hud-chip h-12 w-12 rounded-xl flex items-center justify-center text-amber-200 active:scale-95"
              aria-label="Switch Weapon"
            >
              <Repeat className="w-5 h-5" />
            </button>
            <button
              type="button"
              {...bindHold('rollPressed')}
              className="palace-hud-chip h-12 w-12 rounded-xl flex items-center justify-center text-amber-200 active:scale-95"
              aria-label="Dodge Roll"
            >
              <Wind className="w-5 h-5" />
            </button>
            <button
              type="button"
              {...bindHold('shieldHeld')}
              className="jewel-btn-sapphire h-12 w-12 rounded-xl flex items-center justify-center text-white"
              aria-label="Shield"
            >
              <Shield className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              {...bindHold('attackPressed')}
              className="jewel-btn-gold h-14 w-14 sm:h-16 sm:w-16 rounded-2xl flex items-center justify-center text-amber-950 font-bold"
              aria-label={weapon === 'sword' ? 'Sword Attack' : 'Bow Attack'}
            >
              <Sword className="w-7 h-7" />
            </button>
            <button
              type="button"
              {...bindJump()}
              className="jewel-btn-sapphire h-16 w-16 sm:h-[70px] sm:w-[70px] rounded-2xl flex items-center justify-center text-white font-bold"
              aria-label="Jump"
            >
              <ArrowUp className="w-8 h-8" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
