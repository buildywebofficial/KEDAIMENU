import React from 'react';

export function ThemeHeroDecoration({ templateId, accent = '#BB7A46' }) {
  switch (templateId) {
    case 'neo_retro':
      return (
        <>
          {/* Retro Milkshake + Starburst Sticker in Hero */}
          <svg
            viewBox="0 0 90 90"
            fill="none"
            className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 -rotate-6 drop-shadow-[3px_3px_0_#1A1A1A]"
            aria-hidden="true"
          >
            <path
              d="M45 4l8 13 15-6 1 15 15 3-8 13 11 10-14 7 4 15-15-2-5 14-12-9-12 9-5-14-15 2 4-15-14-7 11-10-8-13 15-3 1-15 15 6L45 4Z"
              fill="#FFD447"
              stroke="#1A1A1A"
              strokeWidth="2.5"
            />
            {/* Burger doodle inside */}
            <path d="M28 43c0-8 7-13 17-13s17 5 17 13H28Z" fill="#D9381E" stroke="#1A1A1A" strokeWidth="2.2" />
            <path d="M26 47h38" stroke="#1A1A1A" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M28 52h34c0 5-4 8-10 8H38c-6 0-10-3-10-8Z" fill="#F4A259" stroke="#1A1A1A" strokeWidth="2.2" />
          </svg>
        </>
      );

    case 'y2k_street':
      return (
        <div className="relative shrink-0 flex items-center gap-1.5" aria-hidden="true">
          {/* Y2K Chrome Sparkle + Wireframe Globe */}
          <svg viewBox="0 0 80 80" fill="none" className="w-16 h-16 sm:w-20 sm:h-20">
            <circle cx="42" cy="40" r="24" stroke={accent} strokeWidth="2" strokeOpacity="0.9" />
            <ellipse cx="42" cy="40" rx="11" ry="24" stroke={accent} strokeWidth="1.6" strokeOpacity="0.8" />
            <path d="M18 40h48M22 28h40M22 52h40" stroke={accent} strokeWidth="1.5" strokeOpacity="0.7" />
            {/* 4-point Y2K star */}
            <path d="M15 10l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z" fill={accent} />
            <path d="M68 56l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill="#FF3CAC" />
          </svg>
        </div>
      );

    case 'modern_groovy':
      return (
        <div className="relative shrink-0 flex items-center" aria-hidden="true">
          {/* 70s Groovy Daisy Flower + Smiley Coffee Cup */}
          <svg viewBox="0 0 96 84" fill="none" className="w-16 h-14 sm:w-20 sm:h-16 rotate-6">
            {/* Groovy daisy */}
            <g transform="translate(18 12)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <ellipse
                  key={deg}
                  cx="20"
                  cy="8"
                  rx="5.5"
                  ry="9"
                  fill="#FFE39F"
                  stroke="#2D1E17"
                  strokeWidth="1.6"
                  transform={`rotate(${deg} 20 20)`}
                />
              ))}
              <circle cx="20" cy="20" r="7.5" fill="#F59E0B" stroke="#2D1E17" strokeWidth="1.8" />
              <circle cx="17.5" cy="19" r="1.1" fill="#2D1E17" />
              <circle cx="22.5" cy="19" r="1.1" fill="#2D1E17" />
              <path d="M17.5 22.5c1.5 1.5 3.5 1.5 5 0" stroke="#2D1E17" strokeWidth="1.3" strokeLinecap="round" />
            </g>
            {/* Little cute cup */}
            <path d="M58 38h24l-3 28H61l-3-28Z" fill="#FFFBF2" stroke="#2D1E17" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M55 38h30l-2-6H57l-2 6Z" fill="#FFE39F" stroke="#2D1E17" strokeWidth="2.2" />
            <circle cx="67" cy="50" r="1.4" fill="#2D1E17" />
            <circle cx="73" cy="50" r="1.4" fill="#2D1E17" />
            <path d="M67 54c2 2 4 2 6 0" stroke="#2D1E17" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'dark_editorial':
      return (
        <svg viewBox="0 0 80 80" fill="none" className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 opacity-90" aria-hidden="true">
          {/* Fine-line champagne cocktail / coupe glass + diamond star */}
          <path d="M22 24h36c0 12-8 20-18 20s-18-8-18-20Z" stroke={accent} strokeWidth="1.6" />
          <path d="M40 44v22M28 66h24" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M26 30h28" stroke={accent} strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.7" />
          <path d="M64 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill={accent} />
          <circle cx="16" cy="18" r="2" fill={accent} fillOpacity="0.6" />
        </svg>
      );

    case 'japanese_fusion':
      return (
        <div className="relative shrink-0 flex items-center gap-2" aria-hidden="true">
          {/* Traditional Red Hanko Stamp + Sakura Blossom */}
          <svg viewBox="0 0 90 80" fill="none" className="w-16 h-14 sm:w-20 sm:h-16">
            {/* Sakura branch */}
            <path d="M4 60Q32 48 64 16" stroke="#F5F1E8" strokeWidth="1.6" strokeOpacity="0.55" strokeLinecap="round" />
            <g transform="translate(18 32)">
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse key={deg} cx="10" cy="4" rx="3" ry="5" fill="#FBCFE8" fillOpacity="0.85" transform={`rotate(${deg} 10 10)`} />
              ))}
              <circle cx="10" cy="10" r="2" fill="#C83E2B" />
            </g>
            {/* Red Hanko Seal */}
            <rect x="46" y="18" width="32" height="44" rx="4" fill={accent} stroke="#F5F1E8" strokeWidth="1.5" />
            <text x="62" y="38" textAnchor="middle" fill="#F5F1E8" fontSize="14" fontWeight="700" fontFamily="Shippori Mincho, serif">美</text>
            <text x="62" y="55" textAnchor="middle" fill="#F5F1E8" fontSize="14" fontWeight="700" fontFamily="Shippori Mincho, serif">味</text>
          </svg>
        </div>
      );

    case 'moody_photo':
      return (
        <svg viewBox="0 0 84 80" fill="none" className="w-16 h-14 sm:w-18 sm:h-16 shrink-0" aria-hidden="true">
          {/* Fine Dining Gold Cloche + Sparkle */}
          <circle cx="42" cy="22" r="4" stroke={accent} strokeWidth="1.8" />
          <path d="M14 54c0-15.5 12.5-28 28-28s28 12.5 28 28H14Z" stroke={accent} strokeWidth="1.8" fill={accent} fillOpacity="0.08" />
          <path d="M8 58h68" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M22 46c3-8 10-14 18-15" stroke={accent} strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.65" />
          <path d="M68 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill={accent} />
        </svg>
      );

    default:
      // Clean Classic: subtle botanical coffee leaf + cup line art
      return (
        <svg viewBox="0 0 80 76" fill="none" className="w-14 h-14 shrink-0 opacity-90" aria-hidden="true">
          <path d="M16 32h34v18c0 9-7 16-17 16s-17-7-17-16V32Z" stroke="#FFFFFF" strokeWidth="2" fill="#FFFFFF" fillOpacity="0.12" />
          <path d="M50 36h6a6 6 0 0 1 0 12h-6" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M24 24c0-4 4-6 4-10M34 24c0-4 4-6 4-10M44 24c0-4 4-6 4-10" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.75" />
        </svg>
      );
  }
}

export function ThemeHeroBottomBorder({ templateId, accent = '#BB7A46' }) {
  if (templateId === 'neo_retro') {
    return (
      <div
        className="h-3 w-full"
        style={{
          backgroundImage: `
            linear-gradient(45deg, #1A1A1A 25%, transparent 25%),
            linear-gradient(-45deg, #1A1A1A 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #1A1A1A 75%),
            linear-gradient(-45deg, transparent 75%, #1A1A1A 75%)
          `,
          backgroundSize: '12px 12px',
          backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
          backgroundColor: '#FFF7E8',
        }}
      />
    );
  }

  if (templateId === 'modern_groovy') {
    return (
      <svg viewBox="0 0 360 18" preserveAspectRatio="none" className="w-full h-4 block -mt-1" aria-hidden="true">
        <path
          d="M0 0h360v6c-30 12-60 12-90 0s-60-12-90 0-60 12-90 0-60-12-90 0V0Z"
          fill={accent}
          fillOpacity="0.25"
        />
      </svg>
    );
  }

  if (templateId === 'y2k_street') {
    return (
      <div
        className="h-[3px] w-full"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent}, #FF3CAC, ${accent}, transparent)`,
        }}
      />
    );
  }

  if (templateId === 'japanese_fusion') {
    return (
      <div className="flex items-center justify-center gap-3 py-1.5 opacity-70" aria-hidden="true">
        <span className="h-[1px] flex-1 bg-[#1C1917]/20" />
        <span className="text-[10px] tracking-[0.35em] font-bold text-[#C83E2B]">◆ お品書き ◆</span>
        <span className="h-[1px] flex-1 bg-[#1C1917]/20" />
      </div>
    );
  }

  if (templateId === 'dark_editorial' || templateId === 'moody_photo') {
    return (
      <div className="flex items-center justify-center gap-3 py-1.5" aria-hidden="true">
        <span className="h-[1px] flex-1" style={{ backgroundColor: `${accent}35` }} />
        <span className="text-[10px] tracking-[0.3em] uppercase" style={{ color: accent }}>✦ CURATED MENU ✦</span>
        <span className="h-[1px] flex-1" style={{ backgroundColor: `${accent}35` }} />
      </div>
    );
  }

  return null;
}

export function ThemeFooterDoodle({ templateId, accent = '#BB7A46' }) {
  if (templateId === 'japanese_fusion') {
    return (
      <svg viewBox="0 0 120 46" fill="none" className="w-24 h-10 mx-auto mb-3 opacity-80" aria-hidden="true">
        {/* Ramen / Matcha Bowl + Chopsticks */}
        <path d="M24 22h72c0 14-14 22-36 22S24 36 24 22Z" stroke="#1C1917" strokeWidth="2" fill="#FBF9F4" />
        <path d="M44 44h32" stroke="#1C1917" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M36 14l48-8M38 18l50-4" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        <path d="M48 10c0-3 3-4 3-7M60 9c0-3 3-4 3-7M72 10c0-3 3-4 3-7" stroke="#1C1917" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.6" />
      </svg>
    );
  }

  if (templateId === 'modern_groovy') {
    return (
      <div className="flex items-center justify-center gap-2 mb-3 text-xs font-extrabold tracking-wider uppercase" style={{ color: accent }}>
        <span>✿</span>
        <span>GOOD VIBES · GREAT TASTE</span>
        <span>✿</span>
      </div>
    );
  }

  if (templateId === 'y2k_street') {
    return (
      <div className="flex items-center justify-center gap-2 mb-3 text-[11px] font-extrabold tracking-[0.2em] uppercase" style={{ color: accent }}>
        <span>✦</span>
        <span>Y2K STREET FLAVORS</span>
        <span>✦</span>
      </div>
    );
  }

  if (templateId === 'neo_retro') {
    return (
      <div className="flex items-center justify-center gap-2 mb-3 text-[11px] font-black uppercase tracking-widest text-[#1A1A1A]">
        <span>★</span>
        <span>SERVING FRESH DAILY</span>
        <span>★</span>
      </div>
    );
  }

  return null;
}
