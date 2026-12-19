import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  Palette,
  Store,
  Music,
  MessageCircle,
  Save,
  CheckCircle2,
  Sparkles,
  LayoutGrid,
  Type,
  Image as ImageIcon,
  Trash2,
  Smartphone,
} from 'lucide-react';
import {
  TEMPLATE_LIST,
  MENU_LAYOUTS,
  FONT_LIST,
  getThemeTemplate,
  getFontPreset,
} from '../config/themePresets';

const THEME_PRESETS = ['#BB7A46', '#D9381E', '#C8FF00', '#D85A30', '#D4A373', '#C83E2B', '#E5B869', '#0059D9'];

// Client-side image compression before uploading custom background (max 1440px, JPEG 0.82)
function compressBackgroundImage(file, maxWidth = 1440, quality = 0.82) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(new File([blob], 'background.jpg', { type: 'image/jpeg' }));
          } else {
            resolve(file);
          }
        },
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export default function SettingsPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    slogan: '',
    theme_color: '#BB7A46',
    theme_template: 'classic',
    menu_layout: 'grid',
    font_preset: 'modern',
    bg_overlay_opacity: 55,
    order_online_enabled: 1,
  });

  // Logo state
  const [logoPreview, setLogoPreview] = useState(null);
  const [selectedLogoFile, setSelectedLogoFile] = useState(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  // Custom Background state
  const [bgPreview, setBgPreview] = useState(null);
  const [selectedBgFile, setSelectedBgFile] = useState(null);
  const [isUploadingBg, setIsUploadingBg] = useState(false);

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
            theme_template: data.data.theme_template || 'classic',
            menu_layout: data.data.menu_layout || 'grid',
            font_preset: data.data.font_preset || 'modern',
            bg_overlay_opacity:
              data.data.bg_overlay_opacity !== undefined ? Number(data.data.bg_overlay_opacity) : 55,
            order_online_enabled: Number(data.data.order_online_enabled ?? 1),
          });
          if (data.data.logo_url) setLogoPreview(getFullImageUrl(data.data.logo_url));
          if (data.data.bg_image_url) setBgPreview(getFullImageUrl(data.data.bg_image_url));
        }
      } catch (error) {
        console.error('Gagal memuat pengaturan:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStoreData();
  }, [navigate]);

  const showNotice = (msg) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(''), 3200);
  };

  const handleSelectTemplate = (tpl) => {
    setFormData((prev) => ({
      ...prev,
      theme_template: tpl.id,
      theme_color: tpl.defaultColor,
      font_preset: tpl.defaultFont,
      menu_layout: tpl.defaultLayout,
    }));
  };

  // Logo handlers
  const handleLogoSelection = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran logo maksimal 2MB.');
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
        showNotice('Logo kedai berhasil diperbarui.');
      } else {
        alert(data.message || 'Gagal mengunggah logo.');
      }
    } catch {
      alert('Gagal mengunggah logo ke server.');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  // Background handlers
  const handleBgSelection = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const compressed = await compressBackgroundImage(file, 1440, 0.82);
    if (compressed.size > 3 * 1024 * 1024) {
      alert('Ukuran gambar background maksimal 3MB.');
      return;
    }
    setSelectedBgFile(compressed);
    setBgPreview(URL.createObjectURL(compressed));
  };

  const handleUploadBgAction = async () => {
    if (!selectedBgFile) return;
    setIsUploadingBg(true);
    const token = localStorage.getItem('token');
    const fd = new FormData();
    fd.append('background', selectedBgFile);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/store/upload-background`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSelectedBgFile(null);
        if (data.data?.bg_image_url) setBgPreview(getFullImageUrl(data.data.bg_image_url));
        showNotice('Background kustom berhasil disimpan!');
      } else {
        alert(data.message || 'Gagal mengunggah background.');
      }
    } catch {
      alert('Terjadi kesalahan saat mengunggah background.');
    } finally {
      setIsUploadingBg(false);
    }
  };

  const handleDeleteBg = async () => {
    if (!bgPreview) return;
    setIsUploadingBg(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/store/upload-background`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.status === 'success') {
        setBgPreview(null);
        setSelectedBgFile(null);
        showNotice('Background kustom dihapus.');
      } else {
        alert(data.message || 'Gagal menghapus background.');
      }
    } catch {
      alert('Gagal terhubung ke server.');
    } finally {
      setIsUploadingBg(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 1 : 0) : type === 'range' ? Number(value) : value,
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
        showNotice('Tema & pengaturan toko berhasil disimpan!');
      } else {
        alert(data.message || 'Gagal menyimpan pengaturan.');
      }
    } catch {
      alert('Gagal terhubung ke server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeTemplate = getThemeTemplate(formData.theme_template);
  const activeFont = getFontPreset(formData.font_preset);
  const accentColor = formData.theme_color || activeTemplate.defaultColor;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-7 h-7 rounded-full border-2 border-zinc-300 dark:border-zinc-700 border-t-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 mb-1.5">
            <Sparkles size={11} /> Theme Studio
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Pengaturan & Desain Toko
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Pilih template estetik, layout kartu, font, hingga upload background kustom untuk menu publik Anda.
          </p>
        </div>
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Controls (7 cols) */}
        <form onSubmit={handleSubmitSettings} className="lg:col-span-7 space-y-6">
          {/* 1. Template Picker */}
          <section className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-4">
            <div>
              <h2 className="font-display font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
                <Sparkles size={15} className="text-amber-500" /> Pilih Template Desain (7 Gaya)
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Klik satu template untuk otomatis menerapkan palet warna, font, dan layout terbaiknya.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TEMPLATE_LIST.map((tpl) => {
                const selected = formData.theme_template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl)}
                    className={`text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                      selected
                        ? 'border-amber-500 bg-amber-500/5 ring-2 ring-amber-500/25'
                        : 'border-zinc-200 dark:border-white/[0.08] hover:border-zinc-400 dark:hover:border-white/20'
                    }`}
                  >
                    {/* Mini visual swatch */}
                    <div
                      className="w-12 h-12 rounded-lg shrink-0 p-1.5 flex flex-col justify-between border border-black/10"
                      style={{ backgroundColor: tpl.previewBg }}
                    >
                      <div
                        className="w-full h-3 rounded-sm"
                        style={{ backgroundColor: tpl.previewAccent }}
                      />
                      <div className="grid grid-cols-2 gap-1">
                        <div
                          className="h-4 rounded-sm"
                          style={{
                            backgroundColor: tpl.previewCard,
                            border: tpl.id === 'neo_retro' ? '1px solid #1A1A1A' : 'none',
                          }}
                        />
                        <div
                          className="h-4 rounded-sm"
                          style={{
                            backgroundColor: tpl.previewCard,
                            border: tpl.id === 'neo_retro' ? '1px solid #1A1A1A' : 'none',
                          }}
                        />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                        {tpl.name}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-0.5 leading-snug">
                        {tpl.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Layout, Font & Accent Color */}
          <section className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-5">
            <div>
              <h2 className="font-display font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2 mb-3">
                <LayoutGrid size={15} className="text-amber-500" /> Layout Kartu Menu
              </h2>
              <div className="grid grid-cols-3 gap-2.5">
                {MENU_LAYOUTS.map((l) => {
                  const active = formData.menu_layout === l.id;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, menu_layout: l.id }))}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        active
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-zinc-200 dark:border-white/[0.08] hover:border-zinc-400'
                      }`}
                    >
                      <p className="text-xs font-bold text-zinc-900 dark:text-white">{l.name}</p>
                      <p className="text-[10px] text-zinc-500 mt-0.5 leading-tight">{l.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="font-display font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2 mb-3">
                <Type size={15} className="text-amber-500" /> Pasangan Font
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {FONT_LIST.map((f) => {
                  const active = formData.font_preset === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, font_preset: f.id }))}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-zinc-200 dark:border-white/[0.08] hover:border-zinc-400'
                      }`}
                    >
                      <p
                        className="text-sm font-bold text-zinc-900 dark:text-white truncate"
                        style={{ fontFamily: f.heading }}
                      >
                        {f.name}
                      </p>
                      <p className="text-[10px] text-zinc-500 truncate">{f.sample}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-900 dark:text-white mb-2">
                <Palette size={14} className="text-amber-500" /> Warna Aksen Brand
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {THEME_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, theme_color: hex }))}
                    className={`w-7 h-7 rounded-lg border-2 transition-transform ${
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
                  className="w-8 h-7 rounded-lg border border-zinc-200 dark:border-white/10 bg-transparent cursor-pointer"
                />
                <span className="text-xs font-mono text-zinc-500">{formData.theme_color}</span>
              </div>
            </div>
          </section>

          {/* 3. Custom Background Upload + Overlay Opacity */}
          <section className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
                  <ImageIcon size={15} className="text-amber-500" /> Background Kustom
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Upload foto suasana kedai / tekstur sendiri. Otomatis dikompres agar tetap ringan di HP.
                </p>
              </div>
              {bgPreview && (
                <button
                  type="button"
                  onClick={handleDeleteBg}
                  disabled={isUploadingBg}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 size={13} /> Hapus
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-dashed border-zinc-300 dark:border-white/20 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-white/[0.04]">
                <Upload size={14} /> {bgPreview ? 'Ganti Gambar Background' : 'Upload Background (JPG/PNG/WEBP)'}
                <input type="file" accept="image/*" onChange={handleBgSelection} className="hidden" />
              </label>

              {selectedBgFile && (
                <button
                  type="button"
                  onClick={handleUploadBgAction}
                  disabled={isUploadingBg}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold disabled:opacity-50"
                >
                  {isUploadingBg ? 'Mengunggah...' : 'Simpan Background'}
                </button>
              )}
            </div>

            {bgPreview && (
              <div className="space-y-2 pt-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-zinc-600 dark:text-zinc-300">
                    Gelapkan Overlay (agar teks tetap tajam)
                  </span>
                  <span className="font-mono font-bold text-amber-500">{formData.bg_overlay_opacity}%</span>
                </div>
                <input
                  type="range"
                  name="bg_overlay_opacity"
                  min={0}
                  max={85}
                  step={5}
                  value={formData.bg_overlay_opacity}
                  onChange={handleChange}
                  className="w-full accent-amber-500"
                />
              </div>
            )}
          </section>

          {/* 4. Store Identity & Operational */}
          <section className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-4">
            <h2 className="font-display font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
              <Store size={15} className="text-amber-500" /> Profil & Logo Kedai
            </h2>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <span className="font-display font-bold text-lg text-zinc-400">
                    {(formData.name || 'K').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-white/[0.05]">
                  <Upload size={13} /> Pilih Logo
                  <input type="file" accept="image/*" onChange={handleLogoSelection} className="hidden" />
                </label>
                {selectedLogoFile && (
                  <button
                    type="button"
                    onClick={handleUploadLogoAction}
                    disabled={isUploadingLogo}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 text-zinc-950 text-xs font-bold disabled:opacity-50"
                  >
                    {isUploadingLogo ? 'Uploading...' : 'Simpan Logo'}
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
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
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Slogan
                </label>
                <input
                  type="text"
                  name="slogan"
                  value={formData.slogan}
                  onChange={handleChange}
                  placeholder="Kopi segar setiap hari"
                  className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200/70 dark:border-white/[0.06] cursor-pointer">
              <div>
                <p className="text-xs font-bold text-zinc-900 dark:text-white">Terima Pesanan Online</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Aktifkan keranjang & checkout pelanggan di menu QR.</p>
              </div>
              <input
                type="checkbox"
                name="order_online_enabled"
                checked={formData.order_online_enabled === 1}
                onChange={handleChange}
                className="w-5 h-5 rounded accent-amber-500"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200/70 dark:border-white/[0.06] flex items-center gap-2.5">
                <Music size={15} className="text-amber-500 shrink-0" />
                <div>
                  <p className="text-[11px] font-bold text-zinc-800 dark:text-zinc-200">Musik Latar</p>
                  <p className="text-[10px] text-zinc-500">Ambience audio kedai</p>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200/70 dark:border-white/[0.06] flex items-center gap-2.5">
                <MessageCircle size={15} className="text-emerald-500 shrink-0" />
                <div>
                  <p className="text-[11px] font-bold text-zinc-800 dark:text-zinc-200">WA Gateway</p>
                  <p className="text-[10px] text-zinc-500">Notifikasi order WA</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold hover:opacity-90 disabled:opacity-50 shadow-sm"
              >
                <Save size={15} />
                {isSubmitting ? 'Menyimpan...' : 'Simpan Tema & Pengaturan'}
              </button>
            </div>
          </section>
        </form>

        {/* RIGHT COLUMN: Sticky Live Mobile Phone Preview (5 cols) */}
        <div className="lg:col-span-5 lg:sticky lg:top-6">
          <div className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone size={16} className="text-amber-500" />
                <span className="font-display font-bold text-sm text-zinc-900 dark:text-white">
                  Live Preview HP
                </span>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-white/[0.07] text-zinc-600 dark:text-zinc-300">
                {activeTemplate.name}
              </span>
            </div>

            {/* Phone Mockup Frame */}
            <div className="mx-auto w-full max-w-[310px] rounded-[2rem] border-[6px] border-zinc-900 dark:border-zinc-800 shadow-2xl overflow-hidden">
              <div
                className="relative min-h-[480px] overflow-hidden"
                style={{
                  backgroundColor: activeTemplate.pageBg,
                  color: activeTemplate.textPrimary,
                  fontFamily: activeFont.body,
                  backgroundImage: bgPreview ? `url(${bgPreview})` : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {bgPreview && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundColor: activeTemplate.isDark ? '#000000' : '#09090B',
                      opacity: formData.bg_overlay_opacity / 100,
                    }}
                  />
                )}

                <div className="relative z-10">
                  {/* Mock Hero */}
                  <div
                    className="px-4 pt-6 pb-5"
                    style={{
                      background: bgPreview ? 'rgba(0,0,0,0.28)' : activeTemplate.heroGradient(accentColor),
                      color: activeTemplate.heroText,
                      backdropFilter: bgPreview ? 'blur(8px)' : undefined,
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-white/95 overflow-hidden flex items-center justify-center shrink-0">
                        {logoPreview ? (
                          <img src={logoPreview} alt="logo" className="w-full h-full object-cover" />
                        ) : (
                          <span className="font-bold text-sm" style={{ color: accentColor }}>
                            {(formData.name || 'K').charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p
                          className="font-extrabold text-sm leading-tight truncate"
                          style={{ fontFamily: activeFont.heading }}
                        >
                          {formData.name || 'Kedai Anda'}
                        </p>
                        <p className="text-[10px] opacity-80 truncate mt-0.5">
                          {formData.slogan || 'Slogan kedai tampil di sini'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Mock Pills */}
                  <div className="px-3.5 py-2.5 flex gap-1.5 overflow-hidden">
                    <span
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold"
                      style={{
                        backgroundColor: accentColor,
                        color: activeTemplate.accentTextOnBtn || '#FFFFFF',
                      }}
                    >
                      Semua
                    </span>
                    <span
                      className="px-2.5 py-1 rounded-full text-[10px] font-semibold"
                      style={{
                        backgroundColor: activeTemplate.pillBg,
                        border: activeTemplate.pillBorder,
                        color: activeTemplate.pillText,
                      }}
                    >
                      Coffee
                    </span>
                    <span
                      className="px-2.5 py-1 rounded-full text-[10px] font-semibold"
                      style={{
                        backgroundColor: activeTemplate.pillBg,
                        border: activeTemplate.pillBorder,
                        color: activeTemplate.pillText,
                      }}
                    >
                      Snacks
                    </span>
                  </div>

                  {/* Mock Menu Cards according to selected layout */}
                  <div
                    className={`px-3.5 pb-5 ${
                      formData.menu_layout === 'list' ? 'space-y-2.5' : 'grid grid-cols-2 gap-2.5'
                    }`}
                  >
                    {[
                      { name: 'Signature Latte', price: 'Rp 24.000', desc: 'Espresso house blend & susu creamy' },
                      { name: 'Matcha Cloud', price: 'Rp 28.000', desc: 'Uji matcha premium dengan oat foam' },
                    ].map((sample) => (
                      <div
                        key={sample.name}
                        className={`overflow-hidden ${formData.menu_layout === 'list' ? 'flex items-center gap-2.5 p-2' : ''}`}
                        style={{
                          backgroundColor: bgPreview ? activeTemplate.cardGlassBg : activeTemplate.cardBg,
                          border: activeTemplate.cardBorder,
                          boxShadow: activeTemplate.cardShadow,
                          borderRadius: activeTemplate.cardRadius,
                          backdropFilter: bgPreview ? 'blur(10px)' : undefined,
                        }}
                      >
                        {formData.menu_layout === 'photo_focus' ? (
                          <div
                            className="relative h-32 p-2.5 flex flex-col justify-end"
                            style={{
                              background: `linear-gradient(180deg, ${accentColor}55 0%, #0D0C0B 95%)`,
                            }}
                          >
                            <p
                              className="text-xs font-bold text-white leading-tight"
                              style={{ fontFamily: activeFont.heading }}
                            >
                              {sample.name}
                            </p>
                            <p className="text-[11px] font-extrabold mt-0.5" style={{ color: accentColor }}>
                              {sample.price}
                            </p>
                          </div>
                        ) : formData.menu_layout === 'list' ? (
                          <>
                            <div
                              className="w-12 h-12 rounded-lg shrink-0"
                              style={{ backgroundColor: `${accentColor}30` }}
                            />
                            <div className="min-w-0 flex-1">
                              <p
                                className="text-xs font-bold truncate"
                                style={{ fontFamily: activeFont.heading }}
                              >
                                {sample.name}
                              </p>
                              <p className="text-[10px] truncate opacity-70">{sample.desc}</p>
                              <p className="text-[11px] font-extrabold mt-0.5" style={{ color: accentColor }}>
                                {sample.price}
                              </p>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="h-20" style={{ backgroundColor: `${accentColor}26` }} />
                            <div className="p-2">
                              <p
                                className="text-[11px] font-bold truncate"
                                style={{ fontFamily: activeFont.heading }}
                              >
                                {sample.name}
                              </p>
                              <p className="text-[11px] font-extrabold mt-1" style={{ color: accentColor }}>
                                {sample.price}
                              </p>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
