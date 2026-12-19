import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Utensils,
  Search,
  X,
  Coffee,
  Pizza,
  Beef,
  IceCream,
  Soup,
  Sparkles,
  Image as ImageIcon,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  QrCode,
} from 'lucide-react';
import { getThemeTemplate, getFontPreset } from '../config/themePresets';
import PosterMenuView from '../components/PosterMenuView';

const formatRp = (val) =>
  `Rp ${Math.round(Number(val) || 0).toLocaleString('id-ID')}`;

export default function MenuPage() {
  const { storeId } = useParams();

  // Extract subdomain from hostname (ignoring IPv4 addresses)
  const host = window.location.hostname;
  const parts = host.split('.');
  const isIp = /^[0-9.]+$/.test(host);
  let subdomain = null;
  if (!isIp && parts.length >= 3 && parts[0] !== 'www' && parts[0] !== 'menu') {
    subdomain = parts[0];
  }

  const urlParams = new URLSearchParams(window.location.search);
  const querySubdomain = urlParams.get('subdomain');
  const effectiveSubdomain = subdomain || querySubdomain;
  const tableFromQr = urlParams.get('table') || '';

  // Optional live-preview query overrides (non-destructive)
  const previewTemplate = urlParams.get('template');
  const previewLayout = urlParams.get('layout');
  const previewFont = urlParams.get('font');

  const [storeInfo, setStoreInfo] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeCat, setActiveCat] = useState('All');
  const [search, setSearch] = useState('');

  // Detail & Addon sheet
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalQty, setModalQty] = useState(1);

  // Cart & Checkout
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [orderNotes, setOrderNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(null);

  const getFullImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${import.meta.env.VITE_API_BASE_URL}${path}`;
  };

  useEffect(() => {
    const fetchPublicMenu = async () => {
      try {
        let apiUrl = `${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/public`;
        if (effectiveSubdomain) {
          apiUrl += `?subdomain=${encodeURIComponent(effectiveSubdomain)}`;
        } else if (storeId) {
          apiUrl += `?store_id=${encodeURIComponent(storeId)}`;
        }

        const response = await fetch(apiUrl);
        const data = await response.json();

        if (data.status === 'success') {
          setStoreInfo(data.data.store);
          setCategories(data.data.categories || []);

          if (data.data.store?.name) {
            document.title = `${data.data.store.name} — Menu Digital`;
          }
          if (data.data.store?.logo_url) {
            const logoUrl = data.data.store.logo_url.startsWith('http')
              ? data.data.store.logo_url
              : `${import.meta.env.VITE_API_BASE_URL}${data.data.store.logo_url}`;
            let link = document.querySelector("link[rel~='icon']");
            if (!link) {
              link = document.createElement('link');
              link.rel = 'icon';
              document.head.appendChild(link);
            }
            link.href = logoUrl;
          }
        } else {
          setError(data.message || 'Toko tidak ditemukan.');
        }
      } catch (err) {
        setError('Gagal memuat menu toko. ' + (err.message || ''));
      } finally {
        setLoading(false);
      }
    };

    if (storeId || effectiveSubdomain) {
      fetchPublicMenu();
    } else {
      setLoading(false);
      setError('WELCOME');
    }
  }, [storeId, effectiveSubdomain]);

  const getCategoryIcon = (catName) => {
    const name = (catName || '').toLowerCase();
    if (name.includes('pizza')) return Pizza;
    if (name.includes('kopi') || name.includes('minum') || name.includes('coffee') || name.includes('tea') || name.includes('mojito')) return Coffee;
    if (name.includes('burger') || name.includes('daging') || name.includes('steak')) return Beef;
    if (name.includes('dessert') || name.includes('manis') || name.includes('es')) return IceCream;
    if (name.includes('sup') || name.includes('kuah') || name.includes('soto')) return Soup;
    return Utensils;
  };

  const allItems = useMemo(
    () =>
      categories.flatMap((c) =>
        (c.items || []).map((it) => ({ ...it, _categoryName: c.name }))
      ),
    [categories]
  );

  const displayItems = useMemo(() => {
    const base =
      activeCat === 'All'
        ? allItems
        : (categories.find((c) => c.name === activeCat)?.items || []).map((it) => ({
            ...it,
            _categoryName: activeCat,
          }));
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (it) =>
        it.name.toLowerCase().includes(q) ||
        (it.description && it.description.toLowerCase().includes(q)) ||
        (it._categoryName && it._categoryName.toLowerCase().includes(q))
    );
  }, [allItems, categories, activeCat, search]);

  const onlineOrderEnabled = Number(storeInfo?.order_online_enabled ?? 0) === 1;

  // Resolve Theme Studio tokens
  const tplId = previewTemplate || storeInfo?.theme_template || 'classic';
  const tpl = getThemeTemplate(tplId);
  const layoutMode = previewLayout || (previewTemplate ? tpl.defaultLayout : storeInfo?.menu_layout) || tpl.defaultLayout || 'grid';
  const fontId = previewFont || (previewTemplate ? tpl.defaultFont : storeInfo?.font_preset) || tpl.defaultFont || 'modern';
  const font = getFontPreset(fontId);
  const themeColor = previewTemplate ? tpl.defaultColor : (storeInfo?.theme_color || tpl.defaultColor);
  const btnTextColor = tpl.accentTextOnBtn || '#FFFFFF';

  const customBgUrl = getFullImageUrl(storeInfo?.bg_image_url);
  const bgOverlayOpacity =
    storeInfo?.bg_overlay_opacity !== undefined ? Number(storeInfo.bg_overlay_opacity) : 55;

  const addToCart = (item, qty = 1) => {
    if (!onlineOrderEnabled || Number(item.is_available ?? 1) === 0) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + qty } : c));
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          price: Number(item.price) || 0,
          image_url: item.image_url,
          qty,
        },
      ];
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);
  const cartTotal = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart]);
  const getItemQtyInCart = (id) => cart.find((c) => c.id === id)?.qty || 0;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim()) {
      setOrderError('Nama pemesan wajib diisi.');
      return;
    }

    setSubmitting(true);
    setOrderError('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/order/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id: storeInfo.id,
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim() || null,
          payment_method: paymentMethod,
          order_type: tableFromQr ? 'dine_in' : 'takeaway',
          notes: [tableFromQr ? `Meja: ${tableFromQr}` : '', orderNotes.trim()]
            .filter(Boolean)
            .join(' | '),
          items: cart.map((c) => ({ menu_item_id: c.id, qty: c.qty })),
        }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setOrderSuccess({
          order_id: data.data?.order_id,
          total: data.data?.total ?? cartTotal,
          buildypos_order_code: data.data?.buildypos_order_code || null,
          customer_name: customerName.trim(),
        });
        setCart([]);
        setCartOpen(false);
        setOrderNotes('');
      } else {
        setOrderError(data.message || 'Gagal mengirim pesanan.');
      }
    } catch {
      setOrderError('Gagal terhubung ke server. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090B] flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 rounded-full border-2 border-white/15 border-t-amber-400 animate-spin" />
        <p className="text-xs text-zinc-400 font-medium">Memuat menu...</p>
      </div>
    );
  }

  if (error === 'WELCOME') {
    return (
      <div className="min-h-screen bg-[#09090B] text-zinc-100 flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-[#111114] border border-white/10 rounded-3xl p-8 text-center shadow-2xl space-y-4">
          <img src="/kedaimenu-logo.png" alt="KedaiMenu" className="h-12 w-auto mx-auto object-contain" />
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto">
            <QrCode size={24} />
          </div>
          <h1 className="font-display text-xl font-extrabold text-white">Selamat Datang di KedaiMenu</h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Silakan <span className="text-amber-400 font-semibold">Scan QR Code</span> di meja Anda untuk membuka menu digital dan memesan langsung.
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white rounded-2xl border border-zinc-200 p-6 text-center">
          <p className="text-sm font-semibold text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  const cardSurfaceStyle = {
    backgroundColor: customBgUrl ? tpl.cardGlassBg : tpl.cardBg,
    border: tpl.cardBorder,
    boxShadow: tpl.cardShadow,
    borderRadius: tpl.cardRadius,
    backdropFilter: customBgUrl ? 'blur(12px)' : undefined,
  };

  if (tpl.posterMode) {
    return (
      <>
        <PosterMenuView
          mode={tpl.posterMode}
          storeInfo={storeInfo}
          categories={categories}
          activeCat={activeCat}
          setActiveCat={setActiveCat}
          search={search}
          setSearch={setSearch}
          onlineOrderEnabled={onlineOrderEnabled}
          tableFromQr={tableFromQr}
          themeColor={themeColor}
          customBgUrl={customBgUrl}
          bgOverlayOpacity={bgOverlayOpacity}
          getFullImageUrl={getFullImageUrl}
          getItemQtyInCart={getItemQtyInCart}
          onSelectItem={(item) => {
            setSelectedItem(item);
            setModalQty(1);
          }}
          onQuickAdd={(item) => addToCart(item, 1)}
        />

        {/* FLOATING CART BAR */}
        {onlineOrderEnabled && cartCount > 0 && (
          <div className="fixed bottom-4 inset-x-0 px-4 z-30">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="max-w-lg mx-auto w-full rounded-2xl px-4 py-3.5 shadow-xl flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
              style={{
                backgroundColor: themeColor,
                color: btnTextColor,
                border: tpl.posterMode === 'chalk_zine' ? '2px solid #FFFFFF' : undefined,
              }}
            >
              <div className="flex items-center gap-2.5">
                <span className="bg-black/15 px-2.5 py-1 rounded-xl text-xs font-extrabold tabular-nums">
                  {cartCount} item
                </span>
                <span className="font-bold text-sm" style={{ fontFamily: font.heading }}>
                  Lihat Keranjang
                </span>
              </div>
              <div className="flex items-center gap-2 font-extrabold text-sm tabular-nums" style={{ fontFamily: font.heading }}>
                <span>{formatRp(cartTotal)}</span>
                <ShoppingBag size={16} />
              </div>
            </button>
          </div>
        )}

        {/* ITEM DETAIL MODAL */}
        {selectedItem && (
          <div
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white text-zinc-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[88vh] flex flex-col animate-sheet"
            >
              <div className="relative h-56 bg-zinc-100 shrink-0">
                {selectedItem.image_url ? (
                  <img src={getFullImageUrl(selectedItem.image_url)} alt={selectedItem.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-300">
                    <ImageIcon size={52} />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 text-zinc-700 flex items-center justify-center shadow"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="p-5 overflow-y-auto flex-1 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-extrabold text-zinc-900 leading-snug">{selectedItem.name}</h2>
                  <span className="text-lg font-extrabold shrink-0 tabular-nums" style={{ color: tpl.posterMode === 'chalk_zine' ? '#09090B' : themeColor }}>
                    {formatRp(selectedItem.price)}
                  </span>
                </div>
                {selectedItem.description && (
                  <p className="text-sm text-zinc-500 leading-relaxed">{selectedItem.description}</p>
                )}
              </div>
              {onlineOrderEnabled && Number(selectedItem.is_available ?? 1) === 1 && (
                <div className="p-4 border-t border-zinc-100 bg-zinc-50 flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-xl px-2 py-1.5">
                    <button type="button" onClick={() => setModalQty((q) => Math.max(1, q - 1))} className="w-7 h-7 rounded-lg bg-zinc-100 flex items-center justify-center">
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-sm font-bold tabular-nums">{modalQty}</span>
                    <button type="button" onClick={() => setModalQty((q) => Math.min(99, q + 1))} className="w-7 h-7 rounded-lg bg-zinc-100 flex items-center justify-center">
                      <Plus size={14} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(selectedItem, modalQty);
                      setSelectedItem(null);
                    }}
                    className="flex-1 py-3 rounded-xl font-bold text-sm shadow-sm bg-zinc-900 text-white"
                  >
                    Tambah · {formatRp(Number(selectedItem.price) * modalQty)}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CART & CHECKOUT DRAWER */}
        {cartOpen && (
          <div onClick={() => setCartOpen(false)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
            <form onClick={(e) => e.stopPropagation()} onSubmit={handleCheckout} className="bg-white text-zinc-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-sheet">
              <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
                <h3 className="font-extrabold text-base text-zinc-900">Keranjang Pesanan</h3>
                <button type="button" onClick={() => setCartOpen(false)} className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-500">
                  <X size={18} />
                </button>
              </div>
              <div className="p-5 overflow-y-auto flex-1 space-y-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-100">
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-zinc-900 truncate">{item.name}</p>
                      <p className="text-xs font-bold tabular-nums text-zinc-600">{formatRp(item.price * item.qty)}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button type="button" onClick={() => updateCartQty(item.id, -1)} className="w-7 h-7 rounded-lg bg-zinc-100 flex items-center justify-center">
                        {item.qty === 1 ? <Trash2 size={13} className="text-red-500" /> : <Minus size={13} />}
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{item.qty}</span>
                      <button type="button" onClick={() => updateCartQty(item.id, 1)} className="w-7 h-7 rounded-lg bg-zinc-100 flex items-center justify-center">
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                ))}
                <div className="space-y-2.5 bg-zinc-50 p-3.5 rounded-2xl">
                  <input type="text" required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Nama Pemesan *" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm" />
                  <input type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="No. WhatsApp (Opsional)" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm" />
                  <input type="text" value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)} placeholder="Catatan pesanan (opsional)" className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm" />
                </div>
                {orderError && <div className="p-2.5 rounded-xl bg-red-50 text-red-600 text-xs">{orderError}</div>}
                <div className="flex justify-between font-extrabold text-base pt-1">
                  <span>Total</span>
                  <span>{formatRp(cartTotal)}</span>
                </div>
              </div>
              <div className="p-4 border-t border-zinc-100 bg-zinc-50">
                <button type="submit" disabled={submitting} className="w-full py-3.5 rounded-xl bg-zinc-900 text-white font-bold text-sm disabled:opacity-60">
                  {submitting ? 'Mengirim...' : `Kirim Pesanan · ${formatRp(cartTotal)}`}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ORDER SUCCESS MODAL */}
        {orderSuccess && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white text-zinc-900 rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 size={30} />
              </div>
              <h3 className="text-xl font-extrabold">Pesanan Terkirim!</h3>
              <p className="text-xs text-zinc-500">Order {orderSuccess.buildypos_order_code || '#' + orderSuccess.order_id} — {formatRp(orderSuccess.total)}</p>
              <button type="button" onClick={() => setOrderSuccess(null)} className="w-full py-3 rounded-xl bg-zinc-900 text-white font-bold text-sm">
                Kembali ke Menu
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div
      className="min-h-screen relative pb-28 transition-colors"
      style={{
        backgroundColor: tpl.pageBg,
        color: tpl.textPrimary,
        fontFamily: font.body,
      }}
    >
      {/* Fixed Custom Background Image + Contrast Overlay */}
      {customBgUrl && (
        <>
          <div
            className="fixed inset-0 z-0 bg-cover bg-center pointer-events-none"
            style={{ backgroundImage: `url(${customBgUrl})` }}
          />
          <div
            className="fixed inset-0 z-0 pointer-events-none"
            style={{
              backgroundColor: tpl.isDark ? '#000000' : '#09090B',
              opacity: bgOverlayOpacity / 100,
            }}
          />
        </>
      )}

      <div className="relative z-10 max-w-2xl mx-auto min-h-screen flex flex-col">
        {/* IMMERSIVE STORE HERO */}
        <header
          className="relative px-5 pt-8 pb-7 overflow-hidden sm:rounded-b-3xl"
          style={{
            background: customBgUrl
              ? 'rgba(10,10,12,0.45)'
              : tpl.heroGradient(themeColor),
            color: tpl.heroText,
            borderBottom: tpl.id === 'neo_retro' ? '2px solid #1A1A1A' : undefined,
            backdropFilter: customBgUrl ? 'blur(10px)' : undefined,
          }}
        >
          <div className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="w-14 h-14 rounded-2xl bg-white/95 p-1 shadow-lg overflow-hidden flex items-center justify-center shrink-0"
                style={tpl.id === 'neo_retro' ? { border: '2px solid #1A1A1A' } : undefined}
              >
                {storeInfo?.logo_url ? (
                  <img
                    src={getFullImageUrl(storeInfo.logo_url)}
                    alt={storeInfo.name}
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <span
                    className="font-extrabold text-xl"
                    style={{ color: themeColor, fontFamily: font.heading }}
                  >
                    {(storeInfo?.name || 'K').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  {onlineOrderEnabled ? (
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/25">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Buka · Bisa Pesan
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/15 text-white/85">
                      Katalog Menu
                    </span>
                  )}
                  {tableFromQr && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-white">
                      {tableFromQr}
                    </span>
                  )}
                </div>
                <h1
                  className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight truncate"
                  style={{ fontFamily: font.heading }}
                >
                  {storeInfo?.name || 'KedaiMenu'}
                </h1>
                {storeInfo?.slogan && (
                  <p className="text-xs opacity-85 mt-0.5 line-clamp-1">{storeInfo.slogan}</p>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* STICKY SEARCH & CATEGORY BAR */}
        <div
          className="sticky top-0 z-20 backdrop-blur-md px-4 py-3 space-y-3"
          style={{
            backgroundColor: customBgUrl
              ? tpl.isDark
                ? 'rgba(9,9,11,0.72)'
                : 'rgba(255,255,255,0.78)'
              : tpl.stickyBg,
            borderBottom: tpl.cardBorder,
          }}
        >
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: tpl.textMuted }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kopi, makanan, atau minuman..."
              className="w-full rounded-2xl pl-10 pr-9 py-2.5 text-sm focus:outline-none"
              style={{
                backgroundColor: tpl.inputBg,
                color: tpl.textPrimary,
                border: tpl.pillBorder,
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: tpl.textMuted }}
                aria-label="Hapus pencarian"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setActiveCat('All')}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all"
              style={
                activeCat === 'All'
                  ? { backgroundColor: themeColor, color: btnTextColor, border: tpl.id === 'neo_retro' ? '2px solid #1A1A1A' : '1px solid transparent' }
                  : { backgroundColor: tpl.pillBg, border: tpl.pillBorder, color: tpl.pillText }
              }
            >
              <Utensils size={13} />
              <span>Semua</span>
              <span className="opacity-75 text-[11px]">({allItems.length})</span>
            </button>

            {categories.map((c) => {
              const IconComp = getCategoryIcon(c.name);
              const active = activeCat === c.name;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCat(c.name)}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all"
                  style={
                    active
                      ? { backgroundColor: themeColor, color: btnTextColor, border: tpl.id === 'neo_retro' ? '2px solid #1A1A1A' : '1px solid transparent' }
                      : { backgroundColor: tpl.pillBg, border: tpl.pillBorder, color: tpl.pillText }
                  }
                >
                  <IconComp size={13} />
                  <span>{c.name}</span>
                  <span className="opacity-75 text-[11px]">({c.items?.length || 0})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* MENU SECTION */}
        <main className="flex-1 px-4 pt-5 pb-8">
          <div className="flex items-center justify-between mb-3.5">
            <h2
              className="text-base sm:text-lg font-extrabold"
              style={{
                fontFamily: font.heading,
                color: customBgUrl ? '#FFFFFF' : tpl.textPrimary,
              }}
            >
              {activeCat === 'All' ? 'Semua Menu' : activeCat}
            </h2>
            <span
              className="text-xs font-medium tabular-nums"
              style={{ color: customBgUrl ? 'rgba(255,255,255,0.8)' : tpl.textMuted }}
            >
              {displayItems.length} item
            </span>
          </div>

          {displayItems.length === 0 ? (
            <div className="p-10 text-center" style={cardSurfaceStyle}>
              <Utensils size={28} className="mx-auto opacity-40 mb-2" />
              <p className="text-sm font-semibold">Menu tidak ditemukan</p>
              <p className="text-xs opacity-60 mt-1">Coba kata kunci atau kategori lain.</p>
            </div>
          ) : layoutMode === 'list' ? (
            /* LAYOUT: LIST EDITORIAL */
            <div className="space-y-3">
              {displayItems.map((item) => {
                const soldOut = Number(item.is_available ?? 1) === 0;
                const qtyInCart = getItemQtyInCart(item.id);
                const imgUrl = getFullImageUrl(item.image_url);

                return (
                  <article
                    key={item.id}
                    onClick={() => {
                      setSelectedItem(item);
                      setModalQty(1);
                    }}
                    className={`p-3 flex items-center gap-3.5 transition-all ${
                      soldOut ? 'opacity-60' : 'cursor-pointer active:scale-[0.99]'
                    }`}
                    style={cardSurfaceStyle}
                  >
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-black/10 shrink-0">
                      {imgUrl ? (
                        <img src={imgUrl} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center opacity-30">
                          <ImageIcon size={24} />
                        </div>
                      )}
                      {soldOut && (
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-bold">
                          Habis
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider opacity-60 truncate">
                        {item._categoryName}
                      </p>
                      <h3
                        className="font-bold text-[15px] leading-snug line-clamp-1 mt-0.5"
                        style={{ fontFamily: font.heading }}
                      >
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-xs opacity-70 line-clamp-2 mt-0.5 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <span
                          className="font-extrabold text-sm tabular-nums"
                          style={{ color: themeColor, fontFamily: font.heading }}
                        >
                          {formatRp(item.price)}
                        </span>
                        {onlineOrderEnabled && !soldOut && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(item, 1);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold shadow-sm active:scale-95 transition-transform"
                            style={{ backgroundColor: themeColor, color: btnTextColor }}
                          >
                            <Plus size={14} strokeWidth={2.5} />
                            {qtyInCart > 0 ? <span>({qtyInCart})</span> : <span>Tambah</span>}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : layoutMode === 'photo_focus' ? (
            /* LAYOUT: PHOTO FOCUS (High-End Moody Food Photography) */
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {displayItems.map((item) => {
                const soldOut = Number(item.is_available ?? 1) === 0;
                const qtyInCart = getItemQtyInCart(item.id);
                const imgUrl = getFullImageUrl(item.image_url);

                return (
                  <article
                    key={item.id}
                    onClick={() => {
                      setSelectedItem(item);
                      setModalQty(1);
                    }}
                    className={`group relative aspect-[3/4] overflow-hidden flex flex-col justify-end transition-all ${
                      soldOut ? 'opacity-65' : 'cursor-pointer active:scale-[0.99]'
                    }`}
                    style={cardSurfaceStyle}
                  >
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.name}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-zinc-900 flex items-center justify-center text-zinc-600">
                        <ImageIcon size={36} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />

                    {soldOut && (
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                        Habis
                      </span>
                    )}
                    {qtyInCart > 0 && !soldOut && (
                      <span
                        className="absolute top-2.5 right-2.5 min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-extrabold flex items-center justify-center shadow"
                        style={{ backgroundColor: themeColor, color: btnTextColor }}
                      >
                        {qtyInCart}
                      </span>
                    )}

                    <div className="relative z-10 p-3 text-white">
                      <p className="text-[10px] uppercase tracking-wider text-white/70 truncate">
                        {item._categoryName}
                      </p>
                      <h3
                        className="font-bold text-sm leading-snug line-clamp-2 mt-0.5"
                        style={{ fontFamily: font.heading }}
                      >
                        {item.name}
                      </h3>
                      <div className="flex items-center justify-between mt-2">
                        <span
                          className="font-extrabold text-sm tabular-nums"
                          style={{ color: themeColor, fontFamily: font.heading }}
                        >
                          {formatRp(item.price)}
                        </span>
                        {onlineOrderEnabled && !soldOut && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(item, 1);
                            }}
                            className="w-8 h-8 rounded-xl flex items-center justify-center shadow active:scale-95"
                            style={{ backgroundColor: themeColor, color: btnTextColor }}
                            aria-label={`Tambah ${item.name}`}
                          >
                            <Plus size={15} strokeWidth={2.5} />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            /* LAYOUT: GRID 2 KOLOM (DEFAULT) */
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {displayItems.map((item) => {
                const soldOut = Number(item.is_available ?? 1) === 0;
                const qtyInCart = getItemQtyInCart(item.id);
                const imgUrl = getFullImageUrl(item.image_url);

                return (
                  <article
                    key={item.id}
                    onClick={() => {
                      setSelectedItem(item);
                      setModalQty(1);
                    }}
                    className={`group overflow-hidden flex flex-col transition-all ${
                      soldOut ? 'opacity-65' : 'cursor-pointer active:scale-[0.99]'
                    }`}
                    style={cardSurfaceStyle}
                  >
                    <div className="relative aspect-[4/3] bg-black/5 overflow-hidden">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center opacity-30">
                          <ImageIcon size={32} strokeWidth={1.4} />
                        </div>
                      )}

                      {soldOut && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold shadow">
                          Habis
                        </span>
                      )}

                      {qtyInCart > 0 && !soldOut && (
                        <span
                          className="absolute top-2 right-2 min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-extrabold flex items-center justify-center shadow"
                          style={{ backgroundColor: themeColor, color: btnTextColor }}
                        >
                          {qtyInCart}
                        </span>
                      )}
                    </div>

                    <div className="p-3 flex flex-col flex-1 justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider opacity-60 truncate">
                          {item._categoryName}
                        </p>
                        <h3
                          className="font-bold text-[13.5px] leading-snug line-clamp-2 mt-0.5"
                          style={{ fontFamily: font.heading }}
                        >
                          {item.name}
                        </h3>
                        {item.description && (
                          <p className="text-[11px] opacity-70 line-clamp-2 mt-1 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1.5">
                        <span
                          className="font-extrabold text-[13.5px] tabular-nums"
                          style={{ color: themeColor, fontFamily: font.heading }}
                        >
                          {formatRp(item.price)}
                        </span>

                        {onlineOrderEnabled && !soldOut && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(item, 1);
                            }}
                            className="w-8 h-8 rounded-xl flex items-center justify-center shadow-sm active:scale-95 transition-transform"
                            style={{
                              backgroundColor: themeColor,
                              color: btnTextColor,
                              border: tpl.id === 'neo_retro' ? '2px solid #1A1A1A' : undefined,
                            }}
                            aria-label={`Tambah ${item.name}`}
                          >
                            <Plus size={16} strokeWidth={2.5} />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>

        {/* CLEAN BRAND FOOTER */}
        <footer className="px-4 py-6 text-center" style={{ borderTop: tpl.cardBorder }}>
          <a
            href="https://kedaimenu.pro"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 opacity-75 hover:opacity-100 transition-opacity"
          >
            <span className="text-[11px] font-medium" style={{ color: customBgUrl ? '#E4E4E7' : tpl.textMuted }}>
              Powered by
            </span>
            <img src="/kedaimenu-logo.png" alt="KedaiMenu" className="h-7 w-auto object-contain" />
          </a>
        </footer>
      </div>

      {/* FLOATING CART BAR */}
      {onlineOrderEnabled && cartCount > 0 && (
        <div className="fixed bottom-4 inset-x-0 px-4 z-30">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="max-w-lg mx-auto w-full rounded-2xl px-4 py-3.5 shadow-xl flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
            style={{
              backgroundColor: themeColor,
              color: btnTextColor,
              border: tpl.id === 'neo_retro' ? '2px solid #1A1A1A' : undefined,
            }}
          >
            <div className="flex items-center gap-2.5">
              <span className="bg-black/15 px-2.5 py-1 rounded-xl text-xs font-extrabold tabular-nums">
                {cartCount} item
              </span>
              <span className="font-bold text-sm" style={{ fontFamily: font.heading }}>
                Lihat Keranjang
              </span>
            </div>
            <div className="flex items-center gap-2 font-extrabold text-sm tabular-nums" style={{ fontFamily: font.heading }}>
              <span>{formatRp(cartTotal)}</span>
              <ShoppingBag size={16} />
            </div>
          </button>
        </div>
      )}

      {/* ITEM DETAIL BOTTOM SHEET */}
      {selectedItem && (
        <div
          onClick={() => setSelectedItem(null)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-zinc-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[88vh] flex flex-col animate-sheet"
          >
            <div className="relative h-56 bg-zinc-100 shrink-0">
              {selectedItem.image_url ? (
                <img
                  src={getFullImageUrl(selectedItem.image_url)}
                  alt={selectedItem.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-300">
                  <ImageIcon size={52} />
                </div>
              )}
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 backdrop-blur text-zinc-700 flex items-center justify-center shadow"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-zinc-900 leading-snug" style={{ fontFamily: font.heading }}>
                    {selectedItem.name}
                  </h2>
                  {Number(selectedItem.is_available ?? 1) === 0 && (
                    <span className="inline-block mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-600">
                      Stok Habis
                    </span>
                  )}
                </div>
                <span className="text-lg font-extrabold shrink-0 tabular-nums" style={{ color: themeColor }}>
                  {formatRp(selectedItem.price)}
                </span>
              </div>

              {selectedItem.description && (
                <p className="text-sm text-zinc-500 leading-relaxed">{selectedItem.description}</p>
              )}

              {selectedItem.addon_groups?.length > 0 && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-800 uppercase tracking-wider">
                    <Sparkles size={14} style={{ color: themeColor }} />
                    <span>Pilihan Add-on</span>
                  </div>
                  {selectedItem.addon_groups.map((group) => (
                    <div key={group.id} className="bg-zinc-50 rounded-2xl p-3.5 border border-zinc-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-xs text-zinc-900">{group.name}</h4>
                        <span className="text-[10px] font-semibold text-zinc-500 bg-zinc-200/70 px-2 py-0.5 rounded-full">
                          {group.is_required === 1 ? 'Wajib' : 'Opsional'}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {group.options?.map((opt) => (
                          <div key={opt.id} className="flex justify-between text-xs text-zinc-600">
                            <span>{opt.name}</span>
                            <span className="font-semibold tabular-nums">
                              {Number(opt.price) > 0 ? `+${formatRp(opt.price)}` : 'Gratis'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {onlineOrderEnabled && Number(selectedItem.is_available ?? 1) === 1 && (
              <div className="p-4 border-t border-zinc-100 bg-zinc-50 flex items-center gap-3">
                <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-xl px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 rounded-lg bg-zinc-100 flex items-center justify-center"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-6 text-center text-sm font-bold tabular-nums">{modalQty}</span>
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => Math.min(99, q + 1))}
                    className="w-7 h-7 rounded-lg bg-zinc-100 flex items-center justify-center"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(selectedItem, modalQty);
                    setSelectedItem(null);
                  }}
                  className="flex-1 py-3 rounded-xl font-bold text-sm shadow-sm"
                  style={{ backgroundColor: themeColor, color: btnTextColor }}
                >
                  Tambah · {formatRp(Number(selectedItem.price) * modalQty)}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CART & CHECKOUT DRAWER */}
      {cartOpen && (
        <div
          onClick={() => setCartOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCheckout}
            className="bg-white text-zinc-900 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-sheet"
          >
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
              <h3 className="font-extrabold text-base text-zinc-900" style={{ fontFamily: font.heading }}>
                Keranjang Pesanan
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-500"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-5">
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-100">
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-zinc-900 truncate">{item.name}</p>
                      <p className="text-xs font-bold tabular-nums mt-0.5" style={{ color: themeColor }}>
                        {formatRp(item.price * item.qty)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, -1)}
                        className="w-7 h-7 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-700"
                      >
                        {item.qty === 1 ? <Trash2 size={13} className="text-red-500" /> : <Minus size={13} />}
                      </button>
                      <span className="w-6 text-center text-sm font-bold tabular-nums">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, 1)}
                        className="w-7 h-7 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-700"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Nama Pemesan *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama Anda"
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-zinc-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">No. WhatsApp (Opsional)</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-zinc-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Metode Pembayaran</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['COD', 'QRIS'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className="py-2 rounded-xl text-xs font-bold border transition"
                        style={
                          paymentMethod === m
                            ? { backgroundColor: themeColor, color: btnTextColor, borderColor: 'transparent' }
                            : { backgroundColor: '#FFFFFF', color: '#52525B', borderColor: '#E4E4E7' }
                        }
                      >
                        {m === 'COD' ? 'Bayar di Kasir' : 'QRIS'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Catatan (Opsional)</label>
                  <input
                    type="text"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Misal: less sugar, es sedikit..."
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-zinc-400"
                  />
                </div>
              </div>

              {orderError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
                  {orderError}
                </div>
              )}

              <div className="flex items-center justify-between font-extrabold text-base pt-2 border-t border-zinc-200">
                <span>Total</span>
                <span className="tabular-nums" style={{ color: themeColor }}>
                  {formatRp(cartTotal)}
                </span>
              </div>
            </div>

            <div className="p-4 border-t border-zinc-100 bg-zinc-50">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl font-bold text-sm shadow-md disabled:opacity-60"
                style={{ backgroundColor: themeColor, color: btnTextColor }}
              >
                {submitting ? 'Mengirim Pesanan...' : `Kirim Pesanan · ${formatRp(cartTotal)}`}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ORDER SUCCESS MODAL */}
      {orderSuccess && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-zinc-900 rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl space-y-4 animate-sheet">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 size={30} />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-zinc-900" style={{ fontFamily: font.heading }}>
                Pesanan Terkirim!
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                Terima kasih, <strong>{orderSuccess.customer_name}</strong>. Pesanan Anda sedang diproses kasir.
              </p>
            </div>
            <div className="bg-zinc-50 rounded-2xl p-3.5 text-xs space-y-1 border border-zinc-100">
              <div className="flex justify-between">
                <span className="text-zinc-500">No. Order</span>
                <span className="font-bold text-zinc-900">
                  {orderSuccess.buildypos_order_code || `#${orderSuccess.order_id}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Total</span>
                <span className="font-extrabold tabular-nums" style={{ color: themeColor }}>
                  {formatRp(orderSuccess.total)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOrderSuccess(null)}
              className="w-full py-3 rounded-xl bg-zinc-900 text-white font-bold text-sm"
            >
              Kembali ke Menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
