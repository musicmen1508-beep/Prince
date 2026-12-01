import { ReactionMood } from '../game/types';

interface PortraitProps {
  mood: ReactionMood;
  size?: number;
}

export function KnightPortrait({ mood, size = 44 }: PortraitProps) {
  const eyeColor =
    mood === 'fierce' ? '#f43f5e' : mood === 'hurt' ? '#fb7185' : mood === 'heroic' ? '#fde047' : '#38bdf8';
  const rimColor =
    mood === 'hurt'
      ? 'border-rose-400/70'
      : mood === 'heroic'
        ? 'border-amber-300/80'
        : mood === 'fierce'
          ? 'border-sky-300/80'
          : 'border-amber-400/40';

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-xl overflow-hidden border ${rimColor} bg-gradient-to-b from-[#2e1b5b] to-[#120929] shadow-inner shrink-0 transition-transform duration-200 ${
        mood === 'fierce' || mood === 'heroic' ? 'scale-105' : mood === 'hurt' ? 'scale-95' : 'scale-100'
      }`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <defs>
          <linearGradient id="kp-helm" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="60%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <linearGradient id="kp-plume" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#be123c" />
          </linearGradient>
        </defs>
        {/* Plume */}
        <path d="M26 10 Q14 14 18 26 L30 22 Z" fill="url(#kp-plume)" />
        {/* Shoulders */}
        <path d="M12 60 Q32 42 52 60 Z" fill="#475569" />
        <path d="M14 60 Q32 46 50 60 Z" fill="#d97706" opacity="0.5" />
        {/* Helmet */}
        <rect x="20" y="18" width="24" height="28" rx="6" fill="url(#kp-helm)" />
        {/* Visor */}
        <rect x="24" y="29" width="18" height="6" rx="2" fill="#0f172a" />
        {/* Expressive Eyes */}
        {mood === 'hurt' ? (
          <>
            <path d="M26 31 L30 33 M30 31 L26 33" stroke={eyeColor} strokeWidth="1.8" strokeLinecap="round" />
            <path d="M35 31 L39 33 M39 31 L35 33" stroke={eyeColor} strokeWidth="1.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="28" cy="32" r="2" fill={eyeColor} />
            <circle cx="37" cy="32" r="2" fill={eyeColor} />
          </>
        )}
        {/* Gold crest */}
        <rect x="30" y="15" width="4" height="10" rx="1.5" fill="#fbbf24" />
      </svg>
    </div>
  );
}

export function PrincessPortrait({ mood, size = 44 }: PortraitProps) {
  const isHappy = mood === 'happy' || mood === 'heroic';
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-xl overflow-hidden border border-pink-300/60 bg-gradient-to-b from-[#4a1942] to-[#1a0a24] shadow-inner shrink-0 transition-transform duration-200 ${
        isHappy ? 'scale-105' : 'scale-100'
      }`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        {/* Hair */}
        <circle cx="32" cy="31" r="16" fill="#78350f" />
        {/* Gown */}
        <path d="M16 62 L24 44 L40 44 L48 62 Z" fill="#db2777" />
        {/* Face */}
        <circle cx="32" cy="32" r="11" fill="#ffedd5" />
        {/* Eyes */}
        {isHappy ? (
          <>
            <path d="M26 31 Q28 28 30 31" stroke="#1c1917" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d="M34 31 Q36 28 38 31" stroke="#1c1917" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="28" cy="31" r="1.6" fill="#1c1917" />
            <circle cx="36" cy="31" r="1.6" fill="#1c1917" />
          </>
        )}
        {/* Smile */}
        <path
          d={isHappy ? 'M28 36 Q32 40 36 36' : 'M29 37 Q32 38 35 37'}
          stroke="#be123c"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />
        {/* Crown */}
        <path d="M22 22 L24 14 L29 19 L32 12 L35 19 L40 14 L42 22 Z" fill="#facc15" />
        <circle cx="32" cy="18" r="1.8" fill="#f43f5e" />
      </svg>
    </div>
  );
}
