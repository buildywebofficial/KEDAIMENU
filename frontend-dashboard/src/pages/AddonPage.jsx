import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, AlertCircle } from 'lucide-react';

export default function AddonPage() {
  const [addonGroups, setAddonGroups] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State untuk Modal Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    selection_type: 'single', // single | multiple
    is_required: 0,
    options: [{ name: '', price: 0 }], // Baris add-ons
    linked_menus: [] // Array of menu_item_id
  });

  const themeColor = '#BB7A46'; // Cokelat khas KedaiMenu

  useEffect(() => {
    fetchData();
  }, []);

const fetchData = async () => {
  setLoading(true);

  const token = localStorage.getItem("token");

  try {
    const [addonRes, menuRes] = await Promise.all([
      fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/addons`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
      fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/items`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
    ]);

    const addonData = await addonRes.json();
    const menuData = await menuRes.json();

    console.log("Addon:", addonData);
    console.log("Menu :", menuData);

    if (addonData.status === "success") {
      setAddonGroups(addonData.data || []);
    }

    if (menuData.status === "success") {
      setMenuItems(menuData.data || []);
    }
  } catch (err) {
    console.error("Gagal memuat data", err);
  } finally {
    setLoading(false);
  }
};
  // --- LOGIKA FORM MODAL ---
  const openModal = (group = null) => {
    if (group) {
      setFormData({
        id: group.id,
        name: group.name,
        selection_type: group.selection_type,
        is_required: group.is_required,
        options: group.addons?.length > 0 ? group.addons : [{ name: '', price: 0 }],
        linked_menus: group.linked_menus || []
      });
    } else {
      setFormData({
        id: null,
        name: '',
        selection_type: 'single',
        is_required: 0,
        options: [{ name: '', price: 0 }],
        linked_menus: []
      });
    }
    setIsModalOpen(true);
  };

  // Dinamis Add/Remove Opsi (Topping)
  const handleAddOption = () => {
    setFormData(prev => ({ ...prev, options: [...prev.options, { name: '', price: 0 }] }));
  };

  const handleRemoveOption = (index) => {
    setFormData(prev => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index)
    }));
  };

  const handleOptionChange = (index, field, value) => {
    const newOptions = [...formData.options];
    newOptions[index][field] = value;
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  // Toggle Pilihan Menu Tertaut
  const toggleMenuLink = (menuId) => {
    setFormData(prev => {
      const isLinked = prev.linked_menus.includes(menuId);
      return {
        ...prev,
        linked_menus: isLinked 
          ? prev.linked_menus.filter(id => id !== menuId)
          : [...prev.linked_menus, menuId]
      };
    });
  };

  // Simpan Data ke API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('token');
    
    // Filter opsi kosong
    const cleanData = {
      ...formData,
      options: formData.options.filter(opt => opt.name.trim() !== '')
    };

    if (cleanData.options.length === 0) {
      alert("Harap isi minimal 1 pilihan Add-on!");
      setIsSubmitting(false);
      return;
    }

    try {
      // Arahkan ke berkas PHP yang tepat
      const url = cleanData.id 
        ? `${import.meta.env.VITE_API_BASE_URL}/api/v1/addons/update` 
        : `${import.meta.env.VITE_API_BASE_URL}/api/v1/addons/create`;
      
      const res = await fetch(url, {
        method: cleanData.id ? 'PUT' : 'POST', // Pastikan create.php menerima POST dan update.php menerima PUT
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(cleanData)
      });
      
      const result = await res.json();
      if (result.status === 'success') {
        alert("Grup Add-on berhasil disimpan!");
        setIsModalOpen(false);
        fetchData(); // Refresh data
      } else {
        alert(result.message || "Gagal menyimpan data.");
      }
    } catch (err) {
      alert("Terjadi kesalahan server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] text-[#BB7A46] font-bold flex items-center justify-center">Memuat Data...</div>;

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] text-zinc-900 dark:text-zinc-100 p-6 md:p-10 font-sans">
      <div className="max-w-4xl mx-auto">
        
        {/* HEADER */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 border-b border-zinc-200/80 dark:border-white/[0.08] pb-6">
          <div>
            <h1 className="text-3xl font-black text-zinc-900 dark:text-white">Ekstra & Varian</h1>
            <p className="text-sm text-gray-500 mt-1">Kelola pilihan tambahan (topping, level pedas) untuk menu kedaimu.</p>
          </div>
          <button 
            onClick={() => openModal()}
            style={{ backgroundColor: themeColor }}
            className="flex items-center gap-2 text-[#0a0a0c] font-bold px-6 py-3 rounded-xl hover:scale-105 transition-transform"
          >
            <Plus size={18} strokeWidth={3} /> Buat Grup Baru
          </button>
        </header>

        {/* LIST GRUP ADD-ON */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {addonGroups.length === 0 ? (
            <div className="col-span-full bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.08] rounded-3xl p-10 text-center flex flex-col items-center">
              <AlertCircle size={48} className="text-gray-600 mb-4" />
              <p className="text-gray-400 font-medium">Belum ada Add-on yang dibuat.</p>
            </div>
          ) : (
            addonGroups.map(group => (
              <div key={group.id} className="bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl p-6 shadow-xl relative group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{group.name}</h3>
                    <div className="flex gap-2 mt-1.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-gray-800 text-gray-400">
                        {group.selection_type === 'single' ? 'Pilih Satu' : 'Pilih Banyak'}
                      </span>
                      {group.is_required === 1 && (
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-red-900/30 text-red-400 border border-red-900/50">
                          Wajib
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openModal(group)} className="p-2 text-gray-400 hover:text-zinc-900 dark:text-white bg-[#FAFAFA] dark:bg-[#09090B] rounded-lg border border-zinc-200/80 dark:border-white/[0.08]"><Edit2 size={16} /></button>
                    <button className="p-2 text-red-500 hover:text-red-400 bg-[#FAFAFA] dark:bg-[#09090B] rounded-lg border border-zinc-200/80 dark:border-white/[0.08]"><Trash2 size={16} /></button>
                  </div>
                </div>
                
                <div className="space-y-2 mb-4">
                  {group.addons?.map(opt => (
                    <div key={opt.id} className="flex justify-between text-sm border-b border-zinc-200/80 dark:border-white/[0.08] pb-1">
                      <span className="text-gray-300">{opt.name}</span>
                      <span className="text-gray-500">
                        {parseFloat(opt.price) > 0 ? `+Rp ${parseFloat(opt.price).toLocaleString('id-ID')}` : 'Gratis'}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-zinc-200/80 dark:border-white/[0.08]">
                  <p className="text-xs font-bold text-gray-500 mb-2">Tersedia untuk {group.linked_menus?.length || 0} Menu:</p>
                  <p className="text-xs text-gray-400 truncate">
                    {menuItems.filter(m => group.linked_menus?.includes(m.id)).map(m => m.name).join(', ') || '-'}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* --- MODAL FORM --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#111114] w-full max-w-2xl max-h-[90vh] rounded-[2rem] border border-zinc-200/80 dark:border-white/[0.08] shadow-2xl flex flex-col overflow-hidden">
            
            <div className="px-6 py-5 border-b border-zinc-200/80 dark:border-white/[0.08] flex justify-between items-center bg-[#1a1a1f]">
              <h2 className="text-xl font-black text-zinc-900 dark:text-white">{formData.id ? 'Edit Grup Add-on' : 'Buat Grup Add-on Baru'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-zinc-900 dark:text-white p-1"><X size={24} /></button>
            </div>
            
            <div className="p-6 overflow-y-auto no-scrollbar flex-1">
              <form id="addonForm" onSubmit={handleSubmit} className="space-y-8">
                
                {/* SETTING GRUP */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-400 mb-2">Nama Grup <span className="text-red-500">*</span></label>
                    <input 
                      type="text" required
                      value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Misal: Pilihan Susu, Level Pedas"
                      className="w-full bg-[#FAFAFA] dark:bg-[#09090B] border border-gray-700 rounded-xl px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:border-[#BB7A46]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-400 mb-2">Aturan Pilihan</label>
                      <select 
                        value={formData.selection_type} onChange={(e) => setFormData({...formData, selection_type: e.target.value})}
                        className="w-full bg-[#FAFAFA] dark:bg-[#09090B] border border-gray-700 rounded-xl px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:border-[#BB7A46]"
                      >
                        <option value="single">Hanya Boleh Pilih 1 (Single)</option>
                        <option value="multiple">Bisa Pilih Banyak (Multiple)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-400 mb-2">Sifat</label>
                      <select 
                        value={formData.is_required} onChange={(e) => setFormData({...formData, is_required: parseInt(e.target.value)})}
                        className="w-full bg-[#FAFAFA] dark:bg-[#09090B] border border-gray-700 rounded-xl px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:border-[#BB7A46]"
                      >
                        <option value={0}>Opsional (Boleh Dilewati)</option>
                        <option value={1}>Wajib Pilih (Required)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* DAFTAR PILIHAN (ITEMS) */}
                <div className="bg-[#FAFAFA] dark:bg-[#09090B] rounded-2xl p-5 border border-zinc-200/80 dark:border-white/[0.08]">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-4 flex justify-between items-center">
                    Daftar Pilihan (Topping/Varian)
                  </h3>
                  
                  <div className="space-y-3">
                    {formData.options.map((opt, index) => (
                      <div key={index} className="flex gap-3 items-start">
                        <div className="flex-1">
                          <input 
                            type="text" required
                            placeholder="Nama pilihan (Misal: Oat Milk)"
                            value={opt.name} onChange={(e) => handleOptionChange(index, 'name', e.target.value)}
                            className="w-full bg-white dark:bg-[#111114] border border-gray-700 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#BB7A46]"
                          />
                        </div>
                        <div className="w-1/3">
                          <div className="relative">
                            <span className="absolute left-3 top-2 text-sm text-gray-500">Rp</span>
                            <input 
                              type="number" min="0" required
                              value={opt.price} onChange={(e) => handleOptionChange(index, 'price', e.target.value)}
                              className="w-full bg-white dark:bg-[#111114] border border-gray-700 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#BB7A46]"
                            />
                          </div>
                        </div>
                        {formData.options.length > 1 && (
                          <button type="button" onClick={() => handleRemoveOption(index)} className="p-2 bg-red-900/20 text-red-400 rounded-lg border border-red-900/50 hover:bg-red-900/40 mt-0.5">
                            <X size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  <button type="button" onClick={handleAddOption} className="mt-4 flex items-center gap-1.5 text-xs font-bold text-[#BB7A46] hover:text-zinc-900 dark:text-white transition-colors">
                    <Plus size={14} /> Tambah Baris Pilihan
                  </button>
                </div>

                {/* HUBUNGKAN KE MENU */}
                <div>
                  <h3 className="text-sm font-bold text-gray-400 mb-3">Terapkan Add-on ini ke Menu:</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-48 overflow-y-auto no-scrollbar bg-[#FAFAFA] dark:bg-[#09090B] p-4 rounded-xl border border-zinc-200/80 dark:border-white/[0.08]">
                    {menuItems.length === 0 ? (
                      <p className="text-xs text-gray-500 col-span-full">Tidak ada menu tersedia. Buat menu terlebih dahulu.</p>
                    ) : (
                      menuItems.map(menu => (
                        <label key={menu.id} className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer border transition-colors ${formData.linked_menus.includes(menu.id) ? 'bg-[#BB7A46]/10 border-[#BB7A46] text-[#BB7A46]' : 'bg-white dark:bg-[#111114] border-gray-700 text-gray-400'}`}>
                          <input 
                            type="checkbox" 
                            className="sr-only"
                            checked={formData.linked_menus.includes(menu.id)}
                            onChange={() => toggleMenuLink(menu.id)}
                          />
                          <div className={`w-4 h-4 rounded-[4px] border flex items-center justify-center ${formData.linked_menus.includes(menu.id) ? 'bg-[#BB7A46] border-[#BB7A46]' : 'border-gray-500'}`}>
                            {formData.linked_menus.includes(menu.id) && <svg className="w-3 h-3 text-[#0a0a0c]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>}
                          </div>
                          <span className="text-xs font-bold truncate">{menu.name}</span>
                        </label>
                      ))
                    )}
                  </div>
                </div>

              </form>
            </div>
            
            <div className="px-6 py-4 border-t border-zinc-200/80 dark:border-white/[0.08] bg-[#1a1a1f] flex justify-end gap-3">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-gray-400 hover:text-zinc-900 dark:text-white transition-colors">Batal</button>
              <button 
                type="submit" form="addonForm" disabled={isSubmitting}
                style={{ backgroundColor: themeColor }}
                className="px-6 py-2.5 rounded-xl font-bold text-[#0a0a0c] shadow-lg hover:scale-105 transition-transform disabled:opacity-50"
              >
                {isSubmitting ? 'Menyimpan...' : 'Simpan Grup'}
              </button>
            </div>

          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}