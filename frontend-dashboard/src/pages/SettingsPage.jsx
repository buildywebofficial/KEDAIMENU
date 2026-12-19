import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Palette, Store, Music, MessageCircle, Save, CheckCircle2 } from 'lucide-react';

const THEME_PRESETS = ['#BB7A46', '#0059D9', '#059669', '#D97706', '#E11D48', '#7C3AED', '#18181B'];

export default function SettingsPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    slogan: '',
    theme_color: '#BB7A46',
    order_online_enabled: 0,
  });

  const [logoPreview, setLogoPreview] = useState(null);
  const [selectedLogoFile, setSelectedLogoFile] = useState(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const getFullImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http') || path.startsWith('blob:')) return path;
    return `${import.meta.env.VITE_API_BASE_URL}${path}`;
  };

  useEffect(() => {
    const fetchStoreData = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/');
        return;
      }
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/store/qr`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.status === 'success' && data.data) {
          setFormData({
            name: data.data.store_name || data.data.name || '',
            slogan: data.data.slogan || '',
            theme_color: data.data.theme_color || '#BB7A46',
            order_online_enabled: Number(data.data.order_online_enabled ?? 1),
          });
          if (data.data.logo_url) {
            setLogoPreview(getFullImageUrl(data.data.logo_url));
          }
        }
      } catch (error) {
        console.error('Gagal memuat pengaturan:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStoreData();
  }, [navigate]);

  const handleLogoSelection = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran gambar terlalu besar! Maksimal 2MB.');
      return;
    }
    setSelectedLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleUploadLogoAction = async () => {
    if (!selectedLogoFile) return;
    setIsUploadingLogo(true);
    const token = localStorage.getItem('token');
    const uploadData = new FormData();
    uploadData.append('logo', selectedLogoFile);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/store/upload-logo`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: uploadData,
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSelectedLogoFile(null);
        if (data.data?.logo_url) setLogoPreview(getFullImageUrl(data.data.logo_url));
        setSavedNotice('Logo kedai berhasil diperbarui.');
        setTimeout(() => setSavedNotice(''), 3000);
      } else {
        alert(data.message || 'Gagal mengunggah logo.');
      }
    } catch {
      alert('Terjadi kesalahan sistem saat menyimpan gambar.');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 1 : 0) : value,
    }));
  };

  const handleSubmitSettings = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('token');
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    const storeId = userData?.store_id || null;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/store/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ store_id: storeId, ...formData }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSavedNotice('Pengaturan profil toko berhasil disimpan.');
        setTimeout(() => setSavedNotice(''), 3000);
      } else {
        alert(data.message || 'Gagal menyimpan pengaturan.');
      }
    } catch {
      alert('Gagal terhubung ke server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-7 h-7 rounded-full border-2 border-zinc-300 dark:border-zinc-700 border-t-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="pb-6 border-b border-zinc-200 dark:border-white/[0.08]">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Pengaturan Toko
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Atur identitas brand, warna tema halaman menu publik, dan fitur operasional kedai.
        </p>
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Logo + Live Mini Preview */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-4">
            <h2 className="font-display font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
              <Store size={15} className="text-amber-500" /> Logo Kedai
            </h2>

            <div className="flex flex-col items-center gap-3">
              <div className="w-24 h-24 rounded-full bg-zinc-100 dark:bg-[#09090B] border-2 border-zinc-200 dark:border-white/10 overflow-hidden flex items-center justify-center">
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <span className="font-display font-extrabold text-2xl text-zinc-400">
                    {(formData.name || 'K').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-white/[0.05]">
                <Upload size={14} /> Pilih Logo (Max 2MB)
                <input type="file" accept="image/*" onChange={handleLogoSelection} className="hidden" />
              </label>

              {selectedLogoFile && (
                <button
                  type="button"
                  onClick={handleUploadLogoAction}
                  disabled={isUploadingLogo}
                  className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold disabled:opacity-50"
                >
                  {isUploadingLogo ? 'Mengunggah...' : 'Simpan Logo Baru'}
                </button>
              )}
            </div>
          </div>

          {/* Live Theme Card Preview */}
          <div className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Preview Tema Publik
            </p>
            <div
              className="rounded-xl p-4 text-white shadow-sm"
              style={{
                background: `linear-gradient(135deg, ${formData.theme_color} 0%, #09090B 100%)`,
              }}
            >
              <p className="font-display font-bold text-base truncate">{formData.name || 'Nama Kedai'}</p>
              <p className="text-xs text-white/80 mt-0.5 truncate">
                {formData.slogan || 'Slogan kedai Anda akan tampil di sini'}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Main Settings Form */}
        <form
          onSubmit={handleSubmitSettings}
          className="lg:col-span-8 bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Nama Kedai
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Slogan / Tagline
              </label>
              <input
                type="text"
                name="slogan"
                value={formData.slogan}
                onChange={handleChange}
                placeholder="Misal: Kopi segar setiap hari"
                className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              <Palette size={14} className="text-amber-500" /> Warna Tema Brand
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              {THEME_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, theme_color: hex }))}
                  className={`w-8 h-8 rounded-xl border-2 transition-transform ${
                    formData.theme_color === hex ? 'border-white scale-110 ring-2 ring-amber-500' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
              <input
                type="color"
                name="theme_color"
                value={formData.theme_color}
                onChange={handleChange}
                className="w-9 h-8 rounded-lg border border-zinc-200 dark:border-white/10 bg-transparent cursor-pointer"
              />
              <span className="text-xs font-mono text-zinc-500">{formData.theme_color}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-200/70 dark:border-white/[0.06] space-y-3">
            <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200/70 dark:border-white/[0.06] cursor-pointer">
              <div>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">Terima Pesanan Online</p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Aktifkan agar pelanggan bisa memesan langsung dari QR Menu.
                </p>
              </div>
              <input
                type="checkbox"
                name="order_online_enabled"
                checked={formData.order_online_enabled === 1}
                onChange={handleChange}
                className="w-5 h-5 rounded accent-amber-500"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200/70 dark:border-white/[0.06] flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                  <Music size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">Musik Latar Kedai</p>
                  <p className="text-[11px] text-zinc-500">Ambience audio untuk halaman menu</p>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200/70 dark:border-white/[0.06] flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                  <MessageCircle size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">WhatsApp Gateway</p>
                  <p className="text-[11px] text-zinc-500">Notifikasi pesanan otomatis via WA</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-zinc-200/70 dark:border-white/[0.06]">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Save size={15} />
              {isSubmitting ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
