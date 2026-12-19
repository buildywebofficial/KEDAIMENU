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

const formatRp = (val) =>
  `Rp ${Math.round(Number(val) || 0).toLocaleString('id-ID')}`;

export default function MenuPage() {
  const { storeId } = useParams();

  // Extract subdomain from hostname (e.g. lokabrew.kedaimenu.pro -> lokabrew)
  const host = window.location.hostname;
  const parts = host.split('.');
  let subdomain = null;
  const isIp = /^[0-9.]+$/.test(host);
  if (!isIp && parts.length >= 3 && parts[0] !== 'www' && parts[0] !== 'menu') {
    subdomain = parts[0];
  }

  const urlParams = new URLSearchParams(window.location.search);
  const querySubdomain = urlParams.get('subdomain');
  const effectiveSubdomain = subdomain || querySubdomain;
  const tableFromQr = urlParams.get('table') || '';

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
  const themeColor = storeInfo?.theme_color || '#BB7A46';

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
          <img
            src="/kedaimenu-logo.png"
            alt="KedaiMenu"
            className="h-10 w-auto mx-auto object-contain"
          />
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto">
            <QrCode size={24} />
          </div>
          <h1 className="font-display text-xl font-extrabold text-white">
            Selamat Datang di KedaiMenu
          </h1>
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

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-zinc-900 pb-28">
      <div className="max-w-2xl mx-auto min-h-screen flex flex-col">
        {/* IMMERSIVE STORE HERO */}
        <header
          className="relative px-5 pt-8 pb-7 text-white overflow-hidden sm:rounded-b-3xl shadow-sm"
          style={{
            background: `linear-gradient(145deg, ${themeColor} 0%, #141210 100%)`,
          }}
        >
          <div className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -left-8 -bottom-10 w-36 h-36 rounded-full bg-black/20 blur-xl" />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-white/95 p-1 shadow-lg overflow-hidden flex items-center justify-center shrink-0">
                {storeInfo?.logo_url ? (
                  <img
                    src={getFullImageUrl(storeInfo.logo_url)}
                    alt={storeInfo.name}
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <span
                    className="font-display font-extrabold text-xl"
                    style={{ color: themeColor }}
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
                <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight leading-tight truncate">
                  {storeInfo?.name || 'KedaiMenu'}
                </h1>
                {storeInfo?.slogan && (
                  <p className="text-xs text-white/80 mt-0.5 line-clamp-1">
                    {storeInfo.slogan}
                  </p>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* STICKY SEARCH & CATEGORY BAR */}
        <div className="sticky top-0 z-20 bg-[#F7F7F5]/95 backdrop-blur-md border-b border-zinc-200/80 px-4 py-3 space-y-3">
          <div className="relative">
            <Search size={16} className="text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kopi, makanan, atau minuman..."
              className="w-full bg-white border border-zinc-200/90 rounded-2xl pl-10 pr-9 py-2.5 text-sm text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-zinc-400 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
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
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all ${
                activeCat === 'All'
                  ? 'text-white shadow-sm'
                  : 'bg-white text-zinc-600 border border-zinc-200/80 hover:bg-zinc-100'
              }`}
              style={activeCat === 'All' ? { backgroundColor: themeColor } : undefined}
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
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all ${
                    active
                      ? 'text-white shadow-sm'
                      : 'bg-white text-zinc-600 border border-zinc-200/80 hover:bg-zinc-100'
                  }`}
                  style={active ? { backgroundColor: themeColor } : undefined}
                >
                  <IconComp size={13} />
                  <span>{c.name}</span>
                  <span className="opacity-75 text-[11px]">({c.items?.length || 0})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* MENU GRID */}
        <main className="flex-1 px-4 pt-5 pb-8">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="font-display text-base font-extrabold text-zinc-900">
              {activeCat === 'All' ? 'Semua Menu' : activeCat}
            </h2>
            <span className="text-xs font-medium text-zinc-500 tabular-nums">
              {displayItems.length} item
            </span>
          </div>

          {displayItems.length === 0 ? (
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-10 text-center">
              <Utensils size={28} className="mx-auto text-zinc-300 mb-2" />
              <p className="text-sm font-semibold text-zinc-600">Menu tidak ditemukan</p>
              <p className="text-xs text-zinc-400 mt-1">Coba kata kunci atau kategori lain.</p>
            </div>
          ) : (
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
                    className={`group bg-white rounded-2xl border border-zinc-200/70 overflow-hidden flex flex-col shadow-[0_2px_10px_rgba(0,0,0,0.025)] transition-all ${
                      soldOut
                        ? 'opacity-65'
                        : 'cursor-pointer hover:shadow-md active:scale-[0.99]'
                    }`}
                  >
                    <div className="relative aspect-[4/3] bg-zinc-100 overflow-hidden">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-300">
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
                          className="absolute top-2 right-2 min-w-[22px] h-[22px] px-1.5 rounded-full text-white text-[11px] font-extrabold flex items-center justify-center shadow"
                          style={{ backgroundColor: themeColor }}
                        >
                          {qtyInCart}
                        </span>
                      )}
                    </div>

                    <div className="p-3 flex flex-col flex-1 justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 truncate">
                          {item._categoryName}
                        </p>
                        <h3 className="font-display font-bold text-[13.5px] text-zinc-900 leading-snug line-clamp-2 mt-0.5">
                          {item.name}
                        </h3>
                        {item.description && (
                          <p className="text-[11px] text-zinc-500 line-clamp-2 mt-1 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1.5">
                        <span
                          className="font-display font-extrabold text-[13.5px] tabular-nums"
                          style={{ color: themeColor }}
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
                            className="w-8 h-8 rounded-xl text-white flex items-center justify-center shadow-sm active:scale-95 transition-transform"
                            style={{ backgroundColor: themeColor }}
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
        <footer className="px-4 py-6 text-center border-t border-zinc-200/70">
          <a
            href="https://kedaimenu.pro"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 opacity-75 hover:opacity-100 transition-opacity"
          >
            <span className="text-[11px] text-zinc-400 font-medium">Powered by</span>
            <img
              src="/kedaimenu-logo.png"
              alt="KedaiMenu"
              className="h-5 w-auto object-contain"
            />
          </a>
        </footer>
      </div>

      {/* FLOATING CART BAR */}
      {onlineOrderEnabled && cartCount > 0 && (
        <div className="fixed bottom-4 inset-x-0 px-4 z-30">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="max-w-lg mx-auto w-full text-white rounded-2xl px-4 py-3.5 shadow-xl flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
            style={{ backgroundColor: themeColor }}
          >
            <div className="flex items-center gap-2.5">
              <span className="bg-white/20 px-2.5 py-1 rounded-xl text-xs font-extrabold tabular-nums">
                {cartCount} item
              </span>
              <span className="font-display font-bold text-sm">Lihat Keranjang</span>
            </div>
            <div className="flex items-center gap-2 font-display font-extrabold text-sm tabular-nums">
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
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[88vh] flex flex-col animate-sheet"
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
                  <h2 className="font-display text-xl font-extrabold text-zinc-900 leading-snug">
                    {selectedItem.name}
                  </h2>
                  {Number(selectedItem.is_available ?? 1) === 0 && (
                    <span className="inline-block mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-600">
                      Stok Habis
                    </span>
                  )}
                </div>
                <span
                  className="font-display text-lg font-extrabold shrink-0 tabular-nums"
                  style={{ color: themeColor }}
                >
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
                    <div
                      key={group.id}
                      className="bg-zinc-50 rounded-2xl p-3.5 border border-zinc-100 space-y-2"
                    >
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
                  className="flex-1 py-3 rounded-xl text-white font-display font-bold text-sm shadow-sm"
                  style={{ backgroundColor: themeColor }}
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
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-sheet"
          >
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
              <h3 className="font-display font-extrabold text-base text-zinc-900">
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
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-100"
                  >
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
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Nama Pemesan *
                  </label>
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
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    No. WhatsApp (Opsional)
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-zinc-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Metode Pembayaran
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {['COD', 'QRIS'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`py-2 rounded-xl text-xs font-bold border transition ${
                          paymentMethod === m
                            ? 'text-white border-transparent'
                            : 'bg-white text-zinc-600 border-zinc-200'
                        }`}
                        style={paymentMethod === m ? { backgroundColor: themeColor } : undefined}
                      >
                        {m === 'COD' ? 'Bayar di Kasir' : 'QRIS'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Catatan (Opsional)
                  </label>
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

              <div className="flex items-center justify-between font-display font-extrabold text-base pt-2 border-t border-zinc-200">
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
                className="w-full py-3.5 rounded-xl text-white font-display font-bold text-sm shadow-md disabled:opacity-60"
                style={{ backgroundColor: themeColor }}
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
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl space-y-4 animate-sheet">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 size={30} />
            </div>
            <div>
              <h3 className="font-display text-xl font-extrabold text-zinc-900">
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
              className="w-full py-3 rounded-xl bg-zinc-900 text-white font-display font-bold text-sm"
            >
              Kembali ke Menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
