import React from 'react';

// ================= COBALT COFFEE POSTER DOODLES =================

export function CobaltCoffeeCupIcon({ color = '#0B4EA2', className = 'w-8 h-10' }) {
  return (
    <svg viewBox="0 0 48 60" fill="none" className={className} aria-hidden="true">
      {/* Lid */}
      <path d="M8 14h32l-2-6H10l-2 6Z" fill="#FFFFFF" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="6" y="14" width="36" height="5" rx="2" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
      {/* Cup body */}
      <path d="M10 19l4 35h20l4-35H10Z" fill="#FFFFFF" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      {/* Sleeve */}
      <path d="M12 28h24l-1.5 14h-21L12 28Z" fill={color} fillOpacity="0.12" stroke={color} strokeWidth="2" />
      <circle cx="24" cy="35" r="3.5" fill={color} />
    </svg>
  );
}

export function CobaltRadiantEye({ color = '#0B4EA2', className = 'w-11 h-8' }) {
  return (
    <svg viewBox="0 0 64 44" fill="none" className={className} aria-hidden="true">
      <path d="M8 22C15 11 24 8 32 8s17 3 24 14c-7 11-16 14-24 14S15 33 8 22Z" stroke={color} strokeWidth="2.2" />
      <circle cx="32" cy="22" r="7" stroke={color} strokeWidth="2.2" />
      <circle cx="32" cy="22" r="2.8" fill={color} />
      {/* Sun rays */}
      <path d="M32 2v4M20 4l2 4M44 4l-2 4M32 38v4M20 40l2-4M44 40l-2-4" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CobaltCoffeeBag({ color = '#0B4EA2', className = 'w-7 h-9' }) {
  return (
    <svg viewBox="0 0 40 50" fill="none" className={className} aria-hidden="true">
      <path d="M9 12h22l3 32H6l3-32Z" fill="#FFFFFF" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M11 12l2-6h14l2 6" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="13" y="21" width="14" height="12" rx="1.5" fill={color} />
      <circle cx="20" cy="27" r="2.5" fill="#FFFFFF" />
    </svg>
  );
}

export function CobaltCoffeeCartIllustration({ color = '#0B4EA2', storeName = 'COFFEE' }) {
  return (
    <svg viewBox="0 0 280 165" fill="none" className="w-full max-w-[260px] mx-auto" aria-hidden="true">
      {/* Ground line & cafe tiles */}
      <path d="M12 146h256" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="M40 154h60M130 154h90M80 160h110" stroke={color} strokeWidth="1.4" strokeOpacity="0.45" strokeLinecap="round" />

      {/* String lights */}
      <path d="M18 34Q80 56 140 30Q200 54 262 28" stroke={color} strokeWidth="1.5" strokeDasharray="3 3" />
      {[42, 74, 108, 174, 208, 240].map((cx, i) => (
        <circle key={i} cx={cx} cy={i % 2 === 0 ? 42 : 46} r="3" fill={i % 2 === 0 ? color : '#FFFFFF'} stroke={color} strokeWidth="1.5" />
      ))}

      {/* Van / Coffee Cart Body */}
      <rect x="64" y="42" width="152" height="90" rx="12" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
      {/* Roof Signboard */}
      <rect x="92" y="18" width="96" height="24" rx="4" fill="#FFFFFF" stroke={color} strokeWidth="2.2" />
      <text x="140" y="34" textAnchor="middle" fill={color} fontSize="11" fontWeight="900" fontFamily="Space Grotesk, sans-serif">
        {String(storeName || 'COFFEE').slice(0, 12).toUpperCase()}
      </text>

      {/* Striped Awning */}
      <path d="M60 52h160l-8 18H68l-8-18Z" fill="#FFFFFF" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
      {[76, 104, 132, 160, 188].map((x) => (
        <path key={x} d={`M${x} 52l-3 18h14l3-18H${x}Z`} fill={color} />
      ))}

      {/* Serving Window + Espresso Machine + Cups */}
      <rect x="78" y="70" width="124" height="34" fill={color} fillOpacity="0.08" stroke={color} strokeWidth="2" />
      {/* Espresso machine */}
      <rect x="92" y="80" width="26" height="24" rx="2" fill="#FFFFFF" stroke={color} strokeWidth="2" />
      <rect x="96" y="84" width="18" height="6" fill={color} />
      {/* Two cups on counter */}
      <path d="M138 92h10l-1.5 12h-7L138 92Z" fill="#FFFFFF" stroke={color} strokeWidth="1.8" />
      <path d="M156 92h10l-1.5 12h-7L156 92Z" fill={color} />
      {/* Counter shelf */}
      <rect x="72" y="104" width="136" height="6" rx="2" fill={color} />

      {/* Wheels */}
      <circle cx="98" cy="136" r="14" fill="#FFFFFF" stroke={color} strokeWidth="3" />
      <circle cx="98" cy="136" r="5" fill={color} />
      <circle cx="182" cy="136" r="14" fill="#FFFFFF" stroke={color} strokeWidth="3" />
      <circle cx="182" cy="136" r="5" fill={color} />

      {/* Potted Plants Left & Right */}
      <path d="M32 126h18l-3 20H35l-3-20Z" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="2" />
      <path d="M41 126c-8-12-8-22 0-28 8 6 8 16 0 28ZM41 122c-12-4-16-12-12-18M41 122c12-4 16-12 12-18" stroke={color} strokeWidth="2" strokeLinecap="round" />

      <path d="M232 126h18l-3 20h-12l-3-20Z" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="2" />
      <path d="M241 126c-8-12-8-22 0-28 8 6 8 16 0 28Z" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// ================= RETRO FAST-FOOD POSTER DOODLES =================

export function RetroCartoonEyes({ className = 'w-12 h-8' }) {
  return (
    <svg viewBox="0 0 64 42" fill="none" className={className} aria-hidden="true">
      <ellipse cx="21" cy="21" rx="13" ry="18" fill="#FFFFFF" stroke="#1A3A2F" strokeWidth="2.8" />
      <ellipse cx="43" cy="21" rx="13" ry="18" fill="#FFFFFF" stroke="#1A3A2F" strokeWidth="2.8" />
      <ellipse cx="25" cy="24" rx="4.5" ry="7" fill="#1A3A2F" />
      <ellipse cx="47" cy="24" rx="4.5" ry="7" fill="#1A3A2F" />
      <circle cx="27" cy="21" r="1.8" fill="#FFFFFF" />
      <circle cx="49" cy="21" r="1.8" fill="#FFFFFF" />
    </svg>
  );
}

export function RetroStarburstBadge({ color = '#E84A27', textTop = 'FRESH', textBottom = '& TASTY!' }) {
  return (
    <div className="relative inline-flex items-center justify-center w-16 h-16 -rotate-12 select-none shrink-0">
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden="true">
        <path
          d="M50 3l9 15 17-7 1 18 18 3-9 15 13 12-16 8 5 17-18-2-5 17-15-10-15 10-5-17-18 2 5-17-16-8 13-12-9-15 18-3 1-18 17 7L50 3Z"
          fill={color}
          stroke="#1A3A2F"
          strokeWidth="2.5"
        />
      </svg>
      <div
        className="relative z-10 text-center text-[9px] leading-tight text-white font-bold uppercase"
        style={{ fontFamily: "'Caveat Brush', cursive" }}
      >
        <div>{textTop}</div>
        <div>{textBottom}</div>
      </div>
    </div>
  );
}

export function RetroSodaCup({ color = '#FAF5EC', className = 'w-9 h-12' }) {
  return (
    <svg viewBox="0 0 48 64" fill="none" className={className} aria-hidden="true">
      <path d="M26 4l4 14" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <path d="M10 18h28l-4 40H14L10 18Z" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M7 18h34" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <path d="M12 30h24M13 42h22" stroke={color} strokeWidth="2" strokeDasharray="4 3" />
    </svg>
  );
}

export function RetroGlobeIcon({ color = '#E84A27', className = 'w-8 h-8' }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="16" stroke={color} strokeWidth="2.4" />
      <ellipse cx="20" cy="20" rx="8" ry="16" stroke={color} strokeWidth="2" />
      <path d="M4 20h32M7 12h26M7 28h26" stroke={color} strokeWidth="2" />
    </svg>
  );
}

export function RetroSquiggleArrow({ color = '#1A3A2F', className = 'w-10 h-6' }) {
  return (
    <svg viewBox="0 0 60 32" fill="none" className={className} aria-hidden="true">
      <path d="M4 6C16 2 34 6 48 22" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M40 22l9 2-1-9" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ================= BLACK ZINE / STREET CHALK DOODLES =================

export function ZineCatEars({ className = 'w-10 h-5' }) {
  return (
    <svg viewBox="0 0 60 28" fill="none" className={className} aria-hidden="true">
      <path d="M8 26L14 4l14 16M52 26L46 4 32 20" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" fill="#060606" />
      <circle cx="24" cy="20" r="2.2" fill="#FFFFFF" />
      <circle cx="36" cy="20" r="2.2" fill="#FFFFFF" />
    </svg>
  );
}

export function ZineRelaxCharacter({ className = 'w-32 h-16' }) {
  return (
    <svg viewBox="0 0 160 76" fill="none" className={className} aria-hidden="true">
      {/* Speech Bubble "RELAX!" */}
      <g transform="rotate(-14 78 22)">
        <rect x="52" y="6" width="56" height="22" rx="4" fill="#FFFFFF" />
        <text x="80" y="21" textAnchor="middle" fill="#060606" fontSize="11" fontWeight="900" fontFamily="Anton, sans-serif">
          RELAX!
        </text>
      </g>
      {/* Lounging doodle guy */}
      <path d="M12 68h136" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      {/* Legs crossed */}
      <path d="M22 66l24-22 18 22M46 66l26-16 26 16" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {/* Torso & relaxed arm */}
      <path d="M98 66c10-2 22-8 28-18" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
      {/* Head */}
      <ellipse cx="132" cy="44" rx="12" ry="9" fill="#060606" stroke="#FFFFFF" strokeWidth="2.8" />
      <circle cx="129" cy="43" r="1.5" fill="#FFFFFF" />
      <circle cx="136" cy="43" r="1.5" fill="#FFFFFF" />
      <path d="M128 48c2 2 6 2 8 0" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function ZinePeaceHand({ className = 'w-16 h-20' }) {
  return (
    <svg viewBox="0 0 80 100" fill="none" className={className} aria-hidden="true">
      {/* Rays */}
      <path d="M12 36l8 4M8 52h9M14 68l8-4M68 36l-8 4M72 52h-9M66 68l-8-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      {/* Peace fingers */}
      <path
        d="M34 52V18a5 5 0 0 1 10 0v28M44 46l8-28a5 5 0 0 1 9.5 3L53 54"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#060606"
      />
      {/* Palm & curled fingers */}
      <path
        d="M28 54c0-5 5-8 10-8h16c5 0 9 4 9 10v14c0 10-8 18-18 18h-2c-9 0-15-7-15-16V54Z"
        fill="#060606"
        stroke="#FFFFFF"
        strokeWidth="2.8"
      />
      <path d="M32 62h14M32 70h12" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ZineLightningDivider({ className = 'w-full h-5' }) {
  return (
    <svg viewBox="0 0 220 20" fill="none" className={className} aria-hidden="true">
      <path d="M0 10h92l12-7-6 14 14-7h108" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
