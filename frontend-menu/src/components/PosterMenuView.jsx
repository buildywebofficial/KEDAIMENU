import { Search, X, Plus, Sparkles } from 'lucide-react';
import {
  CobaltCoffeeCupIcon,
  CobaltRadiantEye,
  CobaltCoffeeBag,
  CobaltCoffeeCartIllustration,
  RetroCartoonEyes,
  RetroStarburstBadge,
  RetroSodaCup,
  RetroGlobeIcon,
  RetroSquiggleArrow,
  ZineCatEars,
  ZineRelaxCharacter,
  ZinePeaceHand,
  ZineLightningDivider,
} from './PosterDoodles';

const formatRp = (val) =>
  `Rp ${Math.round(Number(val) || 0).toLocaleString('id-ID')}`;

// Reusable CSS checkerboard strip
const checkerStyle = (color, bg = 'transparent', size = 12) => ({
  backgroundColor: bg,
  backgroundImage: `
    linear-gradient(45deg, ${color} 25%, transparent 25%),
    linear-gradient(-45deg, ${color} 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, ${color} 75%),
    linear-gradient(-45deg, transparent 75%, ${color} 75%)
  `,
  backgroundSize: `${size}px ${size}px`,
  backgroundPosition: `0 0, 0 ${size / 2}px, ${size / 2}px -${size / 2}px, -${size / 2}px 0px`,
});

export default function PosterMenuView({
  mode, // 'cobalt' | 'retro_poster' | 'chalk_zine'
  storeInfo,
  categories,
  activeCat,
  setActiveCat,
  search,
  setSearch,
  onlineOrderEnabled,
  tableFromQr,
  themeColor,
  customBgUrl,
  bgOverlayOpacity,
  getFullImageUrl,
  getItemQtyInCart,
  onSelectItem,
  onQuickAdd,
}) {
  // Filter categories + items by activeCat and search
  const visibleCategories = categories
    .filter((c) => activeCat === 'All' || c.name === activeCat)
    .map((c) => {
      const q = search.trim().toLowerCase();
      const items = (c.items || []).filter(
        (it) =>
          !q ||
          it.name.toLowerCase().includes(q) ||
          (it.description && it.description.toLowerCase().includes(q)) ||
          c.name.toLowerCase().includes(q)
      );
      return { ...c, items };
    })
    .filter((c) => c.items.length > 0);

  const totalCount = categories.reduce((s, c) => s + (c.items?.length || 0), 0);

  // =========================================================
  // 1. COBALT COFFEE POSTER (Ref #1: White + Cobalt Checkerboard)
  // =========================================================
  if (mode === 'cobalt') {
    const blue = themeColor || '#0B4EA2';
    return (
      <div
        className="min-h-screen relative pb-28 overflow-x-hidden"
        style={{
          backgroundColor: '#F8FAFC',
          color: blue,
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}
      >
        {customBgUrl && (
          <>
            <div
              className="fixed inset-0 z-0 bg-cover bg-center pointer-events-none"
              style={{ backgroundImage: `url(${customBgUrl})` }}
            />
            <div
              className="fixed inset-0 z-0 pointer-events-none bg-white"
              style={{ opacity: Math.max(0.75, bgOverlayOpacity / 100) }}
            />
          </>
        )}

        <div className="relative z-10 max-w-2xl mx-auto min-h-screen flex">
          {/* Left Checkerboard Margin */}
          <div className="w-3.5 sm:w-5 shrink-0" style={checkerStyle(blue, '#F8FAFC', 14)} />

          {/* Center Poster Canvas */}
          <div className="flex-1 min-w-0 px-4 sm:px-6 pt-6 pb-8">
            {/* Giant MENU + Script Overlay Header */}
            <header className="text-center pb-4 border-b-2" style={{ borderColor: blue }}>
              <div className="relative inline-flex items-center justify-center gap-1">
                <div className="relative">
                  <div className="flex items-center justify-center">
                    <h1
                      className="text-[3.3rem] sm:text-[4.6rem] leading-[0.88] tracking-tighter uppercase select-none"
                      style={{ fontFamily: "'Dela Gothic One', 'Archivo Black', sans-serif", color: blue }}
                    >
                      MEN
                    </h1>
                    <div className="relative inline-flex items-center justify-center">
                      <span
                        className="text-[3.3rem] sm:text-[4.6rem] leading-[0.88] tracking-tighter uppercase select-none"
                        style={{ fontFamily: "'Dela Gothic One', 'Archivo Black', sans-serif", color: blue }}
                      >
                        U
                      </span>
                      <CobaltCoffeeCupIcon color={blue} className="w-6 h-8 sm:w-8 sm:h-10 absolute -top-1.5" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between -mt-4 sm:-mt-5 px-1">
                    <span
                      className="text-2xl sm:text-3xl -rotate-6 drop-shadow-[0_2px_0_#F8FAFC]"
                      style={{ fontFamily: "'Kaushan Script', cursive", color: blue }}
                    >
                      {storeInfo?.name || 'Coffee'}
                    </span>
                    <CobaltRadiantEye color={blue} className="w-10 h-7 sm:w-12 sm:h-8" />
                  </div>
                </div>
              </div>

              <div
                className="mt-3 pt-2 border-t flex items-center justify-between text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.14em]"
                style={{ borderColor: blue }}
              >
                <span className="truncate">{storeInfo?.slogan || 'FRESHLY BREWED DAILY'}</span>
                <span className="shrink-0 ml-2">
                  {tableFromQr ? `MEJA ${tableFromQr}` : onlineOrderEnabled ? '● OPEN' : 'CATALOG'}
                </span>
              </div>
            </header>

            {/* Search & Category Pills */}
            <div className="py-3.5 space-y-2.5 sticky top-0 z-20 bg-[#F8FAFC]/95 backdrop-blur">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: blue }} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari menu..."
                  className="w-full bg-white rounded-lg pl-9 pr-8 py-2 text-xs sm:text-sm font-medium focus:outline-none"
                  style={{ border: `1.5px solid ${blue}`, color: blue }}
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2"
                    style={{ color: blue }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={() => setActiveCat('All')}
                  className="shrink-0 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider transition"
                  style={
                    activeCat === 'All'
                      ? { backgroundColor: blue, color: '#FFFFFF' }
                      : { backgroundColor: '#FFFFFF', color: blue, border: `1.5px solid ${blue}` }
                  }
                >
                  All ({totalCount})
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveCat(c.name)}
                    className="shrink-0 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider transition"
                    style={
                      activeCat === c.name
                        ? { backgroundColor: blue, color: '#FFFFFF' }
                        : { backgroundColor: '#FFFFFF', color: blue, border: `1.5px solid ${blue}` }
                    }
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 2-Column Editorial Poster Sections on Desktop, 1-Column Clean on Mobile */}
            <main className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {visibleCategories.length === 0 ? (
                <div className="sm:col-span-2 text-center py-10 text-xs font-bold uppercase opacity-70">
                  Menu tidak ditemukan
                </div>
              ) : (
                visibleCategories.map((cat, catIdx) => (
                  <section key={cat.id} className="space-y-2.5">
                    {catIdx === 1 && <CobaltCoffeeBag color={blue} className="w-6 h-8 -mb-1" />}
                    <h2
                      className="text-lg sm:text-xl uppercase tracking-tight pb-1.5 border-b-[3px]"
                      style={{ fontFamily: "'Dela Gothic One', 'Archivo Black', sans-serif", borderColor: blue, color: blue }}
                    >
                      {cat.name}
                    </h2>

                    <div className="divide-y" style={{ borderColor: `${blue}25` }}>
                      {cat.items.map((item) => {
                        const qty = getItemQtyInCart(item.id);
                        const soldOut = Number(item.is_available ?? 1) === 0;
                        return (
                          <div
                            key={item.id}
                            onClick={() => onSelectItem(item)}
                            className={`py-2.5 flex items-start justify-between gap-2.5 cursor-pointer hover:bg-blue-50/70 px-1.5 -mx-1.5 rounded transition ${
                              soldOut ? 'opacity-50' : ''
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="font-extrabold text-xs sm:text-[13px] uppercase tracking-wide leading-tight">
                                  {item.name}
                                </span>
                                {qty > 0 && (
                                  <span
                                    className="text-[10px] font-extrabold px-1.5 rounded text-white"
                                    style={{ backgroundColor: blue }}
                                  >
                                    {qty}x
                                  </span>
                                )}
                              </div>
                              {item.description && (
                                <p className="text-[11px] opacity-75 leading-snug mt-0.5 line-clamp-2">
                                  {item.description}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-extrabold text-xs sm:text-[13px] tabular-nums">
                                {formatRp(item.price)}
                              </span>
                              {onlineOrderEnabled && !soldOut && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onQuickAdd(item);
                                  }}
                                  className="w-6 h-6 rounded flex items-center justify-center text-white active:scale-95"
                                  style={{ backgroundColor: blue }}
                                  aria-label={`Tambah ${item.name}`}
                                >
                                  <Plus size={13} strokeWidth={2.5} />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ))
              )}
            </main>

            <div className="mt-8 pt-2">
              <CobaltCoffeeCartIllustration color={blue} storeName={storeInfo?.name} />
            </div>

            <footer className="mt-4 pt-4 border-t-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest" style={{ borderColor: blue }}>
              <span>{storeInfo?.name}</span>
              <a href="https://kedaimenu.pro" target="_blank" rel="noreferrer" className="opacity-75 hover:opacity-100">
                Powered by KedaiMenu
              </a>
            </footer>
          </div>

          {/* Right Checkerboard Margin */}
          <div className="w-3.5 sm:w-5 shrink-0" style={checkerStyle(blue, '#F8FAFC', 14)} />
        </div>
      </div>
    );
  }

  // =========================================================
  // 2. RETRO FAST-FOOD POSTER (Ref #2: Cream + Forest Green + Fiery Orange)
  // =========================================================
  if (mode === 'retro_poster') {
    const orange = themeColor || '#E84A27';
    const forest = '#1A3A2F';
    const cream = '#F3EBDD';

    return (
      <div
        className="min-h-screen relative pb-28 overflow-x-hidden"
        style={{
          backgroundColor: cream,
          color: forest,
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}
      >
        {customBgUrl && (
          <>
            <div
              className="fixed inset-0 z-0 bg-cover bg-center pointer-events-none"
              style={{ backgroundImage: `url(${customBgUrl})` }}
            />
            <div
              className="fixed inset-0 z-0 pointer-events-none"
              style={{ backgroundColor: cream, opacity: Math.max(0.75, bgOverlayOpacity / 100) }}
            />
          </>
        )}

        <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 pt-5 pb-8">
          {/* Giant Retro Poster Masthead */}
          <header className="pb-4">
            <div className="flex items-center justify-between gap-2">
              <div className="relative">
                <h1
                  className="text-[3.5rem] sm:text-[5rem] leading-[0.85] tracking-tighter uppercase"
                  style={{ fontFamily: "'Bowlby One', 'Archivo Black', sans-serif", color: forest }}
                >
                  MENU
                </h1>
                <Sparkles
                  size={24}
                  className="absolute -right-5 bottom-1"
                  style={{ color: orange }}
                />
              </div>
              <div className="text-right text-sm sm:text-base uppercase leading-[0.95] -rotate-6 pt-1" style={{ color: forest, fontFamily: "'Caveat Brush', cursive" }}>
                <div>GOOD</div>
                <div>FOOD</div>
                <div style={{ color: orange }}>GOOD</div>
                <div>MOOD</div>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <span
                className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-white shrink-0"
                style={{ backgroundColor: orange }}
              >
                {storeInfo?.name || 'FAST FOOD'}
              </span>
              <div className="h-[2px] flex-1" style={{ backgroundColor: `${forest}35` }} />
              <span className="text-[10px] font-bold uppercase tracking-wider shrink-0">
                {tableFromQr ? `MEJA ${tableFromQr}` : storeInfo?.slogan || 'FRESH & TASTY'}
              </span>
            </div>
          </header>

          {/* Search & Pills */}
          <div className="py-2.5 space-y-2.5 sticky top-0 z-20" style={{ backgroundColor: `${cream}F2` }}>
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: forest }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari burger, kopi, snack..."
                className="w-full rounded-xl pl-9 pr-8 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none bg-[#FAF5EC]"
                style={{ border: `2px solid ${forest}`, color: forest }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: forest }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setActiveCat('All')}
                className="shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold uppercase transition"
                style={
                  activeCat === 'All'
                    ? { backgroundColor: orange, color: '#FFFFFF' }
                    : { backgroundColor: '#FAF5EC', color: forest, border: `1.5px solid ${forest}` }
                }
              >
                Semua ({totalCount})
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCat(c.name)}
                  className="shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold uppercase transition"
                  style={
                    activeCat === c.name
                      ? { backgroundColor: forest, color: cream }
                      : { backgroundColor: '#FAF5EC', color: forest, border: `1.5px solid ${forest}` }
                  }
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Alternating Orange & Forest Green Poster Sections */}
          <main className="mt-4 space-y-6">
            {visibleCategories.length === 0 ? (
              <div className="text-center py-10 text-sm font-bold">Menu tidak ditemukan.</div>
            ) : (
              visibleCategories.map((cat, idx) => {
                const isOrange = idx % 2 === 0;
                const headColor = isOrange ? orange : forest;
                return (
                  <section key={cat.id} className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <h2
                        className="text-2xl sm:text-3xl uppercase tracking-tight leading-none shrink-0"
                        style={{ fontFamily: "'Bowlby One', 'Archivo Black', sans-serif", color: headColor }}
                      >
                        {cat.name}
                      </h2>
                      <div
                        className="h-3.5 flex-1 rounded-sm opacity-85"
                        style={checkerStyle(headColor, 'transparent', 10)}
                      />
                      {idx === 0 && <RetroStarburstBadge color={orange} textTop="FRESH" textBottom="& TASTY!" />}
                      {idx === 1 && <RetroCartoonEyes className="w-11 h-7 shrink-0" />}
                      {idx === 2 && <RetroSquiggleArrow color={forest} className="w-10 h-6 shrink-0" />}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {cat.items.map((item) => {
                        const qty = getItemQtyInCart(item.id);
                        const soldOut = Number(item.is_available ?? 1) === 0;
                        const imgUrl = getFullImageUrl(item.image_url);
                        return (
                          <article
                            key={item.id}
                            onClick={() => onSelectItem(item)}
                            className={`p-3 rounded-xl flex items-center gap-3 cursor-pointer transition active:scale-[0.99] bg-[#FAF5EC] ${
                              soldOut ? 'opacity-55' : ''
                            }`}
                            style={{ border: `1.5px solid ${headColor}35` }}
                          >
                            {imgUrl && (
                              <img
                                src={imgUrl}
                                alt={item.name}
                                className="w-14 h-14 rounded-xl object-cover shrink-0 border border-black/10"
                                loading="lazy"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="font-extrabold text-xs sm:text-sm uppercase leading-tight" style={{ color: forest }}>
                                  {item.name}
                                </h3>
                                <span
                                  className="font-extrabold text-xs sm:text-sm tabular-nums shrink-0"
                                  style={{ color: headColor }}
                                >
                                  {formatRp(item.price)}
                                </span>
                              </div>
                              {item.description && (
                                <p className="text-[11px] opacity-75 line-clamp-2 mt-0.5 leading-snug">
                                  {item.description}
                                </p>
                              )}
                              {onlineOrderEnabled && !soldOut && (
                                <div className="mt-1.5 flex items-center justify-end">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onQuickAdd(item);
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase text-white"
                                    style={{ backgroundColor: headColor }}
                                  >
                                    <Plus size={11} strokeWidth={3} />
                                    {qty > 0 ? `Di Keranjang (${qty})` : 'Pesan'}
                                  </button>
                                </div>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                );
              })
            )}
          </main>

          <div className="mt-6 rounded-2xl p-4 flex items-center justify-between gap-3 text-[#FAF5EC]" style={{ backgroundColor: orange }}>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-extrabold opacity-85">SPECIAL VIBES</p>
              <p className="text-lg font-extrabold leading-tight" style={{ fontFamily: "'Bowlby One', sans-serif" }}>
                {storeInfo?.slogan || 'QUALITY FOOD FOR GOOD PEOPLE'}
              </p>
            </div>
            <RetroSodaCup color="#FAF5EC" className="w-9 h-12 shrink-0" />
          </div>

          {/* Authentic Retro Poster Footer with Barcode + Checkerboard */}
          <footer className="mt-8 pt-4 border-t-2 flex flex-wrap items-center justify-between gap-3" style={{ borderColor: forest }}>
            <div className="flex items-center gap-2.5">
              <RetroGlobeIcon color={orange} className="w-7 h-7 shrink-0" />
              <div className="flex items-end gap-[2px] h-6" aria-hidden="true">
                {[3, 1, 2, 4, 1, 2, 3, 1, 2, 1, 4, 2].map((w, i) => (
                  <span key={i} style={{ width: `${w}px`, height: '100%', backgroundColor: forest }} />
                ))}
              </div>
              <span className="text-[10px] font-extrabold uppercase leading-tight">
                EAT · DRINK<br />REPEAT
              </span>
            </div>
            <div className="w-20 h-4" style={checkerStyle(forest, 'transparent', 10)} />
            <a
              href="https://kedaimenu.pro"
              target="_blank"
              rel="noreferrer"
              className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border"
              style={{ borderColor: forest, color: forest }}
            >
              KedaiMenu
            </a>
          </footer>
        </div>
      </div>
    );
  }

  // =========================================================
  // 3. BLACK ZINE / STREET CHALK (Ref #3: Pure Black + White Brush + Dotted Leaders)
  // =========================================================
  return (
    <div
      className="min-h-screen relative pb-28 overflow-x-hidden"
      style={{
        backgroundColor: '#060606',
        color: '#FFFFFF',
        fontFamily: "'Barlow Condensed', 'Space Grotesk', system-ui, sans-serif",
      }}
    >
      {customBgUrl && (
        <>
          <div
            className="fixed inset-0 z-0 bg-cover bg-center pointer-events-none"
            style={{ backgroundImage: `url(${customBgUrl})` }}
          />
          <div
            className="fixed inset-0 z-0 pointer-events-none bg-black"
            style={{ opacity: Math.max(0.75, bgOverlayOpacity / 100) }}
          />
        </>
      )}

      <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 pt-6 pb-8">
        {/* Punk / Zine Tilted Sticker Masthead */}
        <header className="flex items-center justify-between gap-3 pb-5 border-b border-white/25">
          <div>
            <div className="relative inline-block">
              <ZineCatEars className="w-9 h-5 -mb-1.5 ml-3 relative z-10" />
              <div className="inline-block bg-white text-black px-3.5 py-1.5 -rotate-2 shadow-[4px_4px_0_rgba(255,255,255,0.25)]">
              <h1
                className="text-2xl sm:text-3xl uppercase tracking-wide leading-none"
                style={{ fontFamily: "'Anton', sans-serif" }}
              >
                {storeInfo?.name || 'STREET ZINE'}
              </h1>
            </div>
            </div>
            {storeInfo?.slogan && (
              <p className="text-xs text-zinc-400 mt-2.5 italic">{storeInfo.slogan}</p>
            )}
          </div>
          <div className="text-right">
            <span className="inline-block text-[10px] font-bold uppercase tracking-widest border border-white/60 px-2.5 py-1">
              {tableFromQr ? `MEJA ${tableFromQr}` : onlineOrderEnabled ? 'OPEN ORDER' : 'MENU'}
            </span>
          </div>
        </header>

        {/* Search & Chalk Category Pills */}
        <div className="py-3.5 space-y-2.5 sticky top-0 z-20 bg-[#060606]/95 backdrop-blur">
          <div className="relative">
            <Search size={15} className="text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu..."
              className="w-full bg-[#111111] border border-white/30 rounded-md pl-9 pr-8 py-2 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setActiveCat('All')}
              className={`shrink-0 px-3 py-1 text-[11px] font-bold uppercase tracking-wider border transition ${
                activeCat === 'All'
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent text-zinc-300 border-white/35 hover:border-white'
              }`}
            >
              All ({totalCount})
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCat(c.name)}
                className={`shrink-0 px-3 py-1 text-[11px] font-bold uppercase tracking-wider border transition ${
                  activeCat === c.name
                    ? 'bg-white text-black border-white'
                    : 'bg-transparent text-zinc-300 border-white/35 hover:border-white'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Zine Category Blocks with Dotted Leaders */}
        <main className="mt-4 space-y-7">
          {visibleCategories.length === 0 ? (
            <div className="text-center py-10 text-xs text-zinc-400">Menu tidak ditemukan.</div>
          ) : (
            visibleCategories.map((cat, zIdx) => (
              <section key={cat.id}>
                {zIdx === 1 && (
                  <div className="flex justify-end -mt-2 mb-1">
                    <ZineRelaxCharacter className="w-36 h-16" />
                  </div>
                )}
                {zIdx === 2 && (
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <ZineLightningDivider className="flex-1 h-4" />
                    <ZinePeaceHand className="w-12 h-14 shrink-0" />
                  </div>
                )}
                <h2
                  className="text-xl sm:text-2xl uppercase tracking-wide mb-2 -rotate-1 inline-block"
                  style={{ fontFamily: "'Permanent Marker', cursive" }}
                >
                  {cat.name}
                </h2>

                <div className="border-t-[1.5px] border-l-[1.5px] border-white/80 pl-3.5 pt-2.5 space-y-2">
                  {cat.items.map((item) => {
                    const qty = getItemQtyInCart(item.id);
                    const soldOut = Number(item.is_available ?? 1) === 0;
                    return (
                      <div
                        key={item.id}
                        onClick={() => onSelectItem(item)}
                        className={`group py-1 cursor-pointer hover:bg-white/[0.06] px-1.5 -mx-1.5 rounded transition ${
                          soldOut ? 'opacity-45 line-through' : ''
                        }`}
                      >
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-semibold text-sm sm:text-base tracking-wide text-white shrink-0 max-w-[62%] truncate">
                            {item.name}
                          </span>
                          {qty > 0 && (
                            <span className="text-[10px] font-extrabold px-1.5 bg-white text-black rounded-sm shrink-0">
                              {qty}x
                            </span>
                          )}
                          <span className="flex-1 border-b border-dotted border-white/40 mx-1 translate-y-[-3px]" />
                          <span className="font-bold text-sm sm:text-base tabular-nums text-white shrink-0">
                            {formatRp(item.price)}
                          </span>
                          {onlineOrderEnabled && !soldOut && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onQuickAdd(item);
                              }}
                              className="ml-1 w-5 h-5 bg-white text-black flex items-center justify-center rounded-sm shrink-0 active:scale-95"
                              aria-label={`Tambah ${item.name}`}
                            >
                              <Plus size={12} strokeWidth={3} />
                            </button>
                          )}
                        </div>
                        {item.description && (
                          <p className="text-[11px] text-zinc-400 italic mt-0.5 line-clamp-1">
                            {item.description}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </main>

        <footer className="mt-10 pt-4 border-t border-white/20 flex items-center justify-between text-[11px] text-zinc-500">
          <span style={{ fontFamily: "'Permanent Marker', cursive" }} className="text-zinc-300">
            RELAX &amp; ENJOY!
          </span>
          <a href="https://kedaimenu.pro" target="_blank" rel="noreferrer" className="hover:text-white">
            Powered by KedaiMenu
          </a>
        </footer>
      </div>
    </div>
  );
}
