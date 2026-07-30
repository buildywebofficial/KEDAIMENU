import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SettingsPage() {
  const navigate = useNavigate();
  
  // State untuk Data Teks & Pengaturan
  const [formData, setFormData] = useState({
    name: '',
    slogan: '',
    theme_color: '#BB7A46', 
    order_online_enabled: 0
  });
  
  // State khusus untuk Logo
  const [logoPreview, setLogoPreview] = useState(null); 
  const [selectedLogoFile, setSelectedLogoFile] = useState(null); 
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper function untuk merender URL gambar dari backend
  const getFullImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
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
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        
        if (data.status === 'success' && data.data) {
          setFormData({
            name: data.data.store_name || data.data.name || '',
            slogan: data.data.slogan || '',
            theme_color: data.data.theme_color || '#BB7A46',
            order_online_enabled: data.data.order_online_enabled || 0
          });
          
          if (data.data.logo_url) {
            setLogoPreview(getFullImageUrl(data.data.logo_url));
          }
        }
      } catch (error) {
        console.error("Gagal memuat pengaturan:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStoreData();
  }, [navigate]);

  // --- LOGIKA UPLOAD LOGO ---
  const handleLogoSelection = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Ukuran gambar terlalu besar! Maksimal 2MB.");
        return;
      }
      setSelectedLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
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
        headers: { 
          'Authorization': `Bearer ${token}` 
        },
        body: uploadData
      });
      
      // Tambahan proteksi jika server membalas dengan HTML error
      if (!res.ok && res.status !== 400 && res.status !== 403) {
          throw new Error(`Server Error: ${res.status}`);
      }
      
      const data = await res.json();
      
      if (data.status === 'success') {
        alert('✅ Logo kedai berhasil diperbarui!');
        setSelectedLogoFile(null); 
        if (data.data?.logo_url) {
          setLogoPreview(getFullImageUrl(data.data.logo_url));
        }
      } else {
        alert(data.message || 'Gagal mengunggah logo.');
      }
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan sistem saat menyimpan gambar ke server.");
    } finally {
      setIsUploadingLogo(false);
    }
  };

  // --- LOGIKA SIMPAN PENGATURAN TEKS ---
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 1 : 0) : value
    }));
  };

  const handleSubmitSettings = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('token');
    const userData = JSON.parse(localStorage.getItem('user'));
    const storeId = userData ? userData.store_id : null;
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/store/update`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ ...formData, store_id: storeId })
      });
      
      const data = await res.json();
      if (data.status === 'success') {
        alert('✅ Pengaturan profil & operasional berhasil diperbarui!');
      } else {
        alert(data.message || 'Gagal memperbarui pengaturan.');
      }
    } catch (error) {
      alert("Terjadi kesalahan koneksi ke server saat menyimpan profil.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#0a0a0c] text-[#BB7A46] flex items-center justify-center font-bold">Memuat Pengaturan...</div>;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-gray-200 p-6 md:p-10 font-sans pb-20">
      <header className="mb-8 border-b border-gray-800 pb-6">
        <h1 className="text-3xl font-black text-white">Pengaturan Kedai</h1>
        <p className="text-sm text-gray-500 mt-1">Sesuaikan identitas visual dan operasional kedaimu di sini.</p>
      </header>

      <div className="max-w-2xl space-y-8">
        
        {/* --- KOTAK 1: LOGO KEDAI --- */}
        <div className="bg-[#151518] border border-gray-800 rounded-3xl p-8 shadow-xl">
          <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-800 pb-2">Logo Kedai</h2>
          
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-32 h-32 shrink-0 bg-[#0a0a0c] rounded-full overflow-hidden border-2 border-gray-700 flex items-center justify-center relative group">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo Preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl text-gray-600">📷</span>
              )}
              
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity pointer-events-none">
                <span className="text-xs font-bold text-white">Ubah</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3 text-center md:text-left">
              <p className="text-sm text-gray-400">Gunakan format <strong className="text-gray-300">JPG, PNG, atau WEBP</strong>. Ukuran maksimal 2MB. Rasio 1:1 (Kotak) disarankan.</p>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <label className="bg-[#0a0a0c] border border-gray-700 hover:border-gray-500 text-gray-300 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition-colors text-center">
                  Pilih Gambar
                  <input 
                    type="file" 
                    accept="image/jpeg, image/png, image/webp" 
                    onChange={handleLogoSelection} 
                    className="hidden" 
                  />
                </label>

                <button 
                  onClick={handleUploadLogoAction}
                  disabled={!selectedLogoFile || isUploadingLogo}
                  style={selectedLogoFile ? { backgroundColor: formData.theme_color } : {}}
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold text-[#0a0a0c] transition-all text-center ${
                    selectedLogoFile 
                      ? 'shadow-[0_4px_15px_rgba(0,0,0,0.3)] hover:scale-105' 
                      : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {isUploadingLogo ? 'Mengunggah...' : 'Unggah & Simpan Logo'}
                </button>
              </div>
              
              {selectedLogoFile && (
                <p className="text-xs text-emerald-400 font-medium">✨ Gambar terpilih: {selectedLogoFile.name}</p>
              )}
            </div>
          </div>
        </div>

        {/* --- KOTAK 2: PROFIL & OPERASIONAL --- */}
        <form onSubmit={handleSubmitSettings} className="bg-[#151518] border border-gray-800 rounded-3xl p-8 shadow-xl">
          
          <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-800 pb-2">Profil Kedai</h2>
          
          <div className="space-y-5 mb-10">
            <div>
              <label className="block text-sm font-bold text-gray-400 mb-2">Nama Kedai</label>
              <input 
                type="text" name="name" required
                value={formData.name} onChange={handleChange}
                className="w-full bg-[#0a0a0c] border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#BB7A46] transition-colors"
                placeholder="Misal: KedaiMenu"
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-400 mb-2">Slogan (Halaman Depan)</label>
              <input 
                type="text" name="slogan"
                value={formData.slogan} onChange={handleChange}
                className="w-full bg-[#0a0a0c] border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#BB7A46] transition-colors"
                placeholder="Misal: Good Food Good Mood!"
              />
            </div>
          </div>

          <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-800 pb-2">Identitas Visual</h2>
          
          <div className="mb-10 flex items-center gap-6 bg-[#0a0a0c] p-4 rounded-2xl border border-gray-800">
            <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-gray-700 shrink-0">
              <input 
                type="color" name="theme_color"
                value={formData.theme_color} onChange={handleChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="w-full h-full pointer-events-none" style={{ backgroundColor: formData.theme_color }}></div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-1">Warna Tema Utama</label>
              <div className="flex gap-2 items-center">
                <code className="bg-[#151518] text-gray-400 px-3 py-1 rounded-lg text-sm border border-gray-700">{formData.theme_color.toUpperCase()}</code>
                <span className="text-xs text-gray-500">(Klik warna)</span>
              </div>
            </div>
          </div>

          <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-800 pb-2">Operasional</h2>
          
          <div className="mb-10">
            <label className="flex items-center gap-4 cursor-pointer p-4 bg-[#0a0a0c] border border-gray-800 rounded-2xl hover:border-gray-700 transition-colors">
              <div className="relative">
                <input 
                  type="checkbox" name="order_online_enabled"
                  checked={formData.order_online_enabled === 1} onChange={handleChange}
                  className="sr-only" 
                />
                <div className={`block w-14 h-8 rounded-full transition-colors ${formData.order_online_enabled ? 'bg-emerald-500' : 'bg-gray-700'}`}></div>
                <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${formData.order_online_enabled ? 'translate-x-6' : ''}`}></div>
              </div>
              <div>
                <div className="font-bold text-gray-200">Terima Pesanan Online</div>
                <div className="text-xs text-gray-500 mt-1">Nyalakan agar pelanggan bisa memesan via QR Code. Matikan jika kedai sedang tutup.</div>
              </div>
            </label>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-800">
            <button 
              type="submit" 
              disabled={isSubmitting}
              style={{ backgroundColor: formData.theme_color, boxShadow: `0 5px 20px ${formData.theme_color}40` }}
              className="text-[#0a0a0c] font-black px-10 py-3.5 rounded-xl hover:scale-105 transition-transform disabled:opacity-50"
            >
              {isSubmitting ? 'Menyimpan...' : 'Simpan Pengaturan Profil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}