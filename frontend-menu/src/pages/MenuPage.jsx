import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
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
  Info
} from 'lucide-react'

export default function MenuPage() {
  let { storeId } = useParams() 
  
  // Ekstrak subdomain dari hostname
  const host = window.location.hostname
  const parts = host.split('.')
  let subdomain = null
  // Misal: lokabrew.kedaimenu.pro -> lokabrew
  if (parts.length >= 3 && parts[0] !== 'www' && parts[0] !== 'menu') {
    subdomain = parts[0]
  }

  const [storeInfo, setStoreInfo] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeCat, setActiveCat] = useState('All')

  // State untuk Modal Detail Menu (Katalog)
  const [selectedItem, setSelectedItem] = useState(null)

  const getFullImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${import.meta.env.VITE_API_BASE_URL}${path}`;
  };

  useEffect(() => {
    const fetchPublicMenu = async () => {
      try {
        let apiUrl = `${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/public`
        if (subdomain) {
          apiUrl += `?subdomain=${subdomain}`
        } else if (storeId) {
          apiUrl += `?store_id=${storeId}`
        }

        const response = await fetch(apiUrl)
        const data = await response.json()
        
        if (data.status === 'success') {
          setStoreInfo(data.data.store)
          setCategories(data.data.categories)
          
          // --- SET DYNAMIC TITLE & FAVICON ---
          if (data.data.store.name) {
            document.title = `${data.data.store.name} - Menu`;
          }
          if (data.data.store.logo_url) {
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
          setError(data.message)
        }
      } catch (err) {
        console.error("Detailed error:", err);
        setError('Gagal memuat menu toko. Error: ' + (err.message || err.toString()))
      } finally {
        setLoading(false)
      }
    }
    
    if (storeId || subdomain) {
      fetchPublicMenu()
    } else {
      setLoading(false)
      setError('WELCOME')
    }
  }, [storeId, subdomain])

  // --- HELPER UNTUK IKON KATEGORI DINAMIS ---
  const getCategoryIcon = (catName, isActive) => {
    const name = catName.toLowerCase();
    const colorClass = isActive ? "text-white" : "text-gray-500";
    const size = 26;

    if (name.includes('pizza')) return <Pizza size={size} className={colorClass} strokeWidth={1.5} />;
    if (name.includes('kopi') || name.includes('minum') || name.includes('coffee') || name.includes('tea')) return <Coffee size={size} className={colorClass} strokeWidth={1.5} />;
    if (name.includes('burger') || name.includes('daging') || name.includes('steak')) return <Beef size={size} className={colorClass} strokeWidth={1.5} />;
    if (name.includes('dessert') || name.includes('manis') || name.includes('es')) return <IceCream size={size} className={colorClass} strokeWidth={1.5} />;
    if (name.includes('sup') || name.includes('kuah') || name.includes('soto')) return <Soup size={size} className={colorClass} strokeWidth={1.5} />;
    
    return <Utensils size={size} className={colorClass} strokeWidth={1.5} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  if (error === 'WELCOME') {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center p-6 text-center">
        <div className="bg-[#1e1e1e] p-8 rounded-3xl border border-gray-800 shadow-2xl">
          <div className="text-4xl mb-4">📱</div>
          <h1 className="text-xl font-bold text-gray-200 mb-2">Selamat Datang di KedaiMenu</h1>
          <p className="text-gray-400 text-sm">
            Silakan <span className="text-orange-500 font-bold">Scan QR Code</span> di meja Anda untuk melihat menu dan memesan.
          </p>
        </div>
      </div>
    )
  }

  if (error) return <div className="min-h-screen bg-gray-50 text-red-500 flex items-center justify-center">{error}</div>

  const allItems = categories.flatMap(c => c.items || [])
  const displayItems = activeCat === 'All' ? allItems : categories.find(c => c.name === activeCat)?.items || []

  // WARNA TEMA DINAMIS
  const themeColor = storeInfo?.theme_color || '#BB7A46';

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-gray-800 font-sans relative pb-28">
      <div className="max-w-md mx-auto min-h-screen bg-[#F8F9FA] shadow-sm">
        
        {/* HEADER SECTION */}
        <div className="flex justify-between items-center px-6 pt-10 pb-6">
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Katalog Menu</h1>
            {storeInfo?.order_online_enabled == 1 ? (
               <p className="text-xs font-bold text-emerald-500 mt-1 flex items-center gap-1.5">
                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Kedai Buka
               </p>
            ) : (
               <p className="text-xs font-bold text-red-500 mt-1">Tutup Sementara</p>
            )}
          </div>
          
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100 overflow-hidden shrink-0">
            {storeInfo?.logo_url ? (
              <img src={getFullImageUrl(storeInfo.logo_url)} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="font-black text-lg" style={{ color: themeColor }}>
                {storeInfo?.name ? storeInfo.name.charAt(0).toUpperCase() : 'K'}
              </span>
            )}
          </div>
        </div>

        {/* SEARCH BAR */}
        <div className="px-6 mb-8">
          <div className="w-full bg-white border border-gray-100 rounded-2xl py-3.5 px-4 flex items-center gap-3 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
            <Search size={20} className="text-gray-400" />
            <input 
              type="text" 
              placeholder="Cari makanan atau minuman..." 
              className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder-gray-400 font-medium"
              readOnly
            />
          </div>
        </div>

        {/* CATEGORY PILLS */}
        <div className="flex gap-4 px-6 overflow-x-auto no-scrollbar pb-6">
          <button onClick={() => setActiveCat('All')} className="flex flex-col items-center gap-2 group">
            <div 
              className={`w-16 h-16 rounded-[1.2rem] flex items-center justify-center transition-all duration-300 shadow-sm ${activeCat === 'All' ? 'text-white' : 'bg-white border border-gray-50'}`}
              style={activeCat === 'All' ? { backgroundColor: themeColor, boxShadow: `0 8px 20px ${themeColor}40` } : {}}
            >
              <Utensils size={26} className={activeCat === 'All' ? 'text-white' : 'text-gray-500'} strokeWidth={1.5} />
            </div>
            <span className={`text-xs font-bold ${activeCat === 'All' ? 'text-gray-900' : 'text-gray-400'}`}>Semua</span>
          </button>
          
          {categories.map((c) => (
            <button key={c.id} onClick={() => setActiveCat(c.name)} className="flex flex-col items-center gap-2 group">
              <div 
                className={`w-16 h-16 rounded-[1.2rem] flex items-center justify-center transition-all duration-300 shadow-sm ${activeCat === c.name ? 'text-white' : 'bg-white border border-gray-50'}`}
                style={activeCat === c.name ? { backgroundColor: themeColor, boxShadow: `0 8px 20px ${themeColor}40` } : {}}
              >
                {getCategoryIcon(c.name, activeCat === c.name)}
              </div>
              <span className={`text-xs font-bold ${activeCat === c.name ? 'text-gray-900' : 'text-gray-400'}`}>{c.name}</span>
            </button>
          ))}
        </div>

        {/* PROMO BANNER */}
        {storeInfo?.slogan && (
          <div className="px-6 mb-8">
            <h2 className="text-lg font-black text-gray-900 mb-3">Special For You</h2>
            <div 
              className="w-full rounded-[1.5rem] p-6 relative overflow-hidden shadow-md flex items-center"
              style={{ background: `linear-gradient(135deg, ${themeColor}, ${themeColor}dd)` }}
            >
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
              <div className="absolute -left-4 -bottom-4 w-24 h-24 bg-black/10 rounded-full blur-lg pointer-events-none"></div>
              
              <div className="relative z-10 w-2/3">
                <p className="text-white/80 text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Sparkles size={12} /> Highlight
                </p>
                <h3 className="text-xl font-black text-white leading-tight">
                  {storeInfo.slogan}
                </h3>
              </div>
            </div>
          </div>
        )}

        {/* MENU GRID */}
        <div className="px-6 mb-4">
          <h2 className="text-lg font-black text-gray-900 mb-4">Daftar Menu</h2>
        </div>

        <div className="grid grid-cols-2 gap-4 px-6">
          {displayItems.length === 0 ? (
            <div className="col-span-2 py-10 text-center text-gray-400 font-medium bg-white rounded-2xl border border-gray-100 shadow-sm">Belum ada menu di kategori ini.</div>
          ) : (
            displayItems.map((item) => (
              <div 
                key={item.id} 
                onClick={() => setSelectedItem(item)}
                className="bg-white rounded-[1.5rem] p-3 flex flex-col relative shadow-[0_4px_15px_rgba(0,0,0,0.03)] border border-gray-50 cursor-pointer hover:shadow-md transition-shadow"
              >
                {/* Foto Makanan */}
                <div className="w-full aspect-square rounded-[1rem] bg-gray-50 flex items-center justify-center overflow-hidden mb-3 relative border border-gray-100">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon size={32} className="text-gray-300" strokeWidth={1} />
                  )}
                  {item.addon_groups && item.addon_groups.length > 0 && (
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur text-[9px] font-bold px-2 py-1 rounded-full text-gray-600 shadow-sm">
                      +Varian
                    </div>
                  )}
                </div>
                
                <h3 className="font-bold text-sm text-gray-900 line-clamp-1 mb-1 px-1">{item.name}</h3>
                <div className="flex items-center justify-between mt-auto px-1 pt-2">
                  <span className="font-black text-sm" style={{ color: themeColor }}>
                    Rp {parseFloat(item.price).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* BOTTOM INFO BAR (Katalog Mode) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white rounded-t-[2rem] shadow-[0_-10px_40px_rgba(0,0,0,0.06)] border-t border-gray-50 pb-safe">
        <div className="max-w-md mx-auto px-6 py-5 flex items-center justify-center gap-3">
          <Info size={20} style={{ color: themeColor }} />
          <p className="text-sm font-bold text-gray-700">Silakan pesan langsung ke Kasir/Pelayan.</p>
        </div>
      </div>

      {/* MODAL DETAIL MENU (Muncul saat kartu diklik) */}
      {selectedItem && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-gray-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2rem] overflow-hidden shadow-2xl animate-slide-up flex flex-col max-h-[90vh]">
            
            {/* Bagian Gambar (Hero) */}
            <div className="relative h-64 bg-gray-100 shrink-0">
              {selectedItem.image_url ? (
                <img src={selectedItem.image_url} alt={selectedItem.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon size={64} className="text-gray-300" />
                </div>
              )}
              {/* Tombol Close Mengambang */}
              <button 
                onClick={() => setSelectedItem(null)} 
                className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-white/80 backdrop-blur-md rounded-full shadow-lg text-gray-700 hover:bg-white transition-colors"
              >
                <X size={20} strokeWidth={2.5} />
              </button>
            </div>

            {/* Area Scroll Content */}
            <div className="p-6 overflow-y-auto no-scrollbar pb-10">
              <div className="flex justify-between items-start mb-2">
                <h2 className="text-2xl font-black text-gray-900 leading-tight pr-4">{selectedItem.name}</h2>
                <span className="text-xl font-black shrink-0" style={{ color: themeColor }}>
                  Rp {parseFloat(selectedItem.price).toLocaleString('id-ID')}
                </span>
              </div>
              
              {selectedItem.description ? (
                <p className="text-sm text-gray-500 leading-relaxed mb-6">{selectedItem.description}</p>
              ) : (
                <div className="mb-6"></div>
              )}

              {/* DAFTAR ADD-ONS (Read Only) */}
              {selectedItem.addon_groups && selectedItem.addon_groups.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles size={16} style={{ color: themeColor }} />
                    <h3 className="font-bold text-gray-900">Pilihan Tersedia</h3>
                  </div>
                  
                  {selectedItem.addon_groups.map(group => (
                    <div key={group.id} className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                      <div className="flex justify-between items-center mb-3 pb-3 border-b border-gray-200">
                        <div>
                          <h4 className="font-bold text-gray-900 text-sm">{group.name}</h4>
                          <p className="text-[10px] text-gray-500 mt-0.5">
                            {group.is_required === 1 ? 'Wajib Pilih' : 'Opsional'}
                          </p>
                        </div>
                        <span className="text-[10px] uppercase font-bold text-gray-500 bg-gray-200 px-2.5 py-1 rounded-full">
                          {group.selection_type === 'single' ? 'Pilih Satu' : 'Bisa Banyak'}
                        </span>
                      </div>
                      
                      <div className="space-y-2.5">
                        {group.options?.map(opt => (
                          <div key={opt.id} className="flex justify-between items-center text-sm">
                            <span className="text-gray-700 font-medium">{opt.name}</span>
                            <span className="text-gray-500 text-xs">
                              {parseFloat(opt.price) > 0 ? `+Rp ${parseFloat(opt.price).toLocaleString('id-ID')}` : 'Gratis'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Floating Logo KedaiMenu */}
      <div className="fixed bottom-24 right-4 z-[50] opacity-80 hover:opacity-100 transition-opacity">
        <a href="https://kedaimenu.pro" target="_blank" rel="noopener noreferrer" className="flex items-center block">
          <img src="/kedaimenu-logo.png" alt="KedaiMenu" className="w-32 h-auto object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" />
        </a>
      </div>

      {/* Animasi & CSS Tambahan */}
      <style dangerouslySetInnerHTML={{__html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up { animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 1rem); }
      `}} />
    </div>
  )
}