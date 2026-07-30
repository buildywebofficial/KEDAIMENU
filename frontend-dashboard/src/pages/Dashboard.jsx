import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { QRCodeCanvas } from 'qrcode.react' // <-- TAMBAHAN BARU

export default function Dashboard() {
  const navigate = useNavigate()
  
  const [storeData, setStoreData] = useState(null)
  const [menus, setMenus] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // --- Modal Tambah Kategori ---
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')

  // --- Modal Edit Kategori ---
  const [isEditCategoryModalOpen, setIsEditCategoryModalOpen] = useState(false)
  const [editCategoryData, setEditCategoryData] = useState({ id: '', name: '' })

  // --- Modal Tambah Item ---
  const [isItemModalOpen, setIsItemModalOpen] = useState(false)
  const [selectedCategoryId, setSelectedCategoryId] = useState(null)
  const [newItemData, setNewItemData] = useState({ name: '', price: '', description: '' })
  const [newItemImage, setNewItemImage] = useState(null) 

  // --- Modal Edit Item ---
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editItemData, setEditItemData] = useState({ id: '', name: '', price: '', description: '' })

  const fetchData = async () => {
    const token = localStorage.getItem('token')
    try {
      const resStore = await fetch('http://kedaimenu.test/backend/api/v1/store/qr', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const resMenu = await fetch('http://kedaimenu.test/backend/api/v1/menu/categories', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      const dataStore = await resStore.json()
      const dataMenu = await resMenu.json()

      if (dataStore.status === 'success') setStoreData(dataStore.data)
      if (dataMenu.status === 'success') setMenus(dataMenu.data || [])
    } catch (err) {
      setError('Gagal terhubung ke server backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { navigate('/'); return; }
    fetchData()
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/')
  }

  // --- FUNGSI UNDUH QR CODE ---
  const handleDownloadQR = (storeName) => {
    const canvas = document.getElementById('qr-canvas');
    if (!canvas) return;
    
    // Mengubah kanvas menjadi data gambar PNG
    const pngUrl = canvas.toDataURL("image/png");
    
    // Memicu unduhan
    const link = document.createElement("a");
    link.href = pngUrl;
    const safeStoreName = storeName ? storeName.replace(/\s+/g, '-').toLowerCase() : 'toko';
    link.download = `QR-Code-${safeStoreName}.png`; 
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 1. Fungsi Tambah Kategori
  const handleAddCategory = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    const token = localStorage.getItem('token')
    try {
      const res = await fetch('http://kedaimenu.test/backend/api/v1/menu/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: newCategoryName })
      })
      const data = await res.json()
      if (data.status === 'success') {
        setIsCategoryModalOpen(false)
        setNewCategoryName('')
        fetchData()
      } else { alert(data.message) }
    } catch (err) { alert('Terjadi kesalahan.') } finally { setIsSubmitting(false) }
  }

  // 1b. Fungsi Buka Modal Edit Kategori
  const openEditCategoryModal = (cat) => {
    setEditCategoryData({
      id: cat.id,
      name: cat.name || cat.category_name
    })
    setIsEditCategoryModalOpen(true)
  }

  // 1c. Fungsi Submit Edit Kategori
  const handleEditCategory = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    const token = localStorage.getItem('token')
    try {
      const res = await fetch('http://kedaimenu.test/backend/api/v1/menu/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ id: editCategoryData.id, name: editCategoryData.name })
      })
      const data = await res.json()
      if (data.status === 'success') {
        setIsEditCategoryModalOpen(false)
        fetchData() 
      } else { alert(data.message) }
    } catch (err) { alert('Gagal memperbarui kategori.') } finally { setIsSubmitting(false) }
  }

  // 1d. Fungsi Hapus Kategori
  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm('Yakin ingin menghapus kategori ini? Peringatan: Semua item di dalamnya mungkin akan ikut terhapus!')) return
    
    const token = localStorage.getItem('token')
    try {
      const res = await fetch('http://kedaimenu.test/backend/api/v1/menu/categories', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ id: categoryId })
      })
      const data = await res.json()
      if (data.status === 'success') {
        fetchData() 
      } else { alert(data.message) }
    } catch (err) { alert('Gagal menghapus kategori.') }
  }

  // 2. Fungsi Tambah Item Baru
  const handleAddItem = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    const token = localStorage.getItem('token')
    try {
      const formData = new FormData()
      formData.append('category_id', selectedCategoryId)
      formData.append('name', newItemData.name)
      formData.append('price', newItemData.price)
      formData.append('description', newItemData.description)
      if (newItemImage) formData.append('image', newItemImage)

      const res = await fetch('http://kedaimenu.test/backend/api/v1/menu/items', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      })
      const data = await res.json()
      if (data.status === 'success') {
        setIsItemModalOpen(false)
        setNewItemData({ name: '', price: '', description: '' })
        setNewItemImage(null)
        fetchData()
      } else { alert(data.message) }
    } catch (err) { alert('Gagal menambah item.') } finally { setIsSubmitting(false) }
  }

  // 3. Fungsi Buka Modal Edit & Isi Data Awal
  const openEditModal = (item) => {
    setEditItemData({
      id: item.id,
      name: item.name,
      price: item.price,
      description: item.description || ''
    })
    setIsEditModalOpen(true)
  }

  // 4. Fungsi Submit Edit Item
  const handleEditItem = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    const token = localStorage.getItem('token')
    try {
      const res = await fetch('http://kedaimenu.test/backend/api/v1/menu/items', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(editItemData)
      })
      const data = await res.json()
      if (data.status === 'success') {
        setIsEditModalOpen(false)
        fetchData() 
      } else { alert(data.message) }
    } catch (err) { alert('Gagal memperbarui item.') } finally { setIsSubmitting(false) }
  }

  // 5. Fungsi Hapus Item
  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Yakin ingin menghapus item ini?')) return
    
    const token = localStorage.getItem('token')
    try {
      const res = await fetch('http://kedaimenu.test/backend/api/v1/menu/items', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ id: itemId })
      })
      const data = await res.json()
      if (data.status === 'success') {
        fetchData() 
      } else { alert(data.message) }
    } catch (err) { alert('Gagal menghapus item.') }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><p className="text-pastel-primary animate-pulse font-medium">Memuat dasbor...</p></div>
  }

  return (
    <div className="min-h-screen p-8 flex flex-col items-center relative">
      <div className="w-full max-w-4xl bg-charcoal-light p-8 rounded-2xl border border-gray-800 shadow-2xl">
        
        {/* HEADER */}
        <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-800">
          <div>
            <h1 className="text-2xl font-bold text-pastel-primary">{storeData ? storeData.store_name : 'Panel Kontrol'}</h1>
            <p className="text-sm text-gray-400 mt-1">Kelola kedaimu dari sini.</p>
          </div>
          <button onClick={handleLogout} className="px-4 py-2 bg-red-900/20 text-red-400 border border-red-800 rounded-lg hover:bg-red-900/40 font-medium transition-colors">
            Keluar
          </button>
        </div>
        
        {error && <div className="mb-6 p-4 bg-red-900/30 border border-red-800 rounded-lg text-red-400 text-sm">{error}</div>}

        {/* INFO TOKO & QR CODE */}
        {storeData && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            <div className="p-6 bg-charcoal rounded-xl border border-gray-800 flex flex-col justify-center">
              <h2 className="text-lg font-semibold text-gray-200 mb-2">Tautan Menu Publik</h2>
              <p className="text-gray-400 text-sm mb-4">Bagikan tautan ini ke pelanggan atau letakkan QR Code di meja.</p>
              <a href={storeData.store_url} target="_blank" rel="noreferrer" className="inline-block px-4 py-3 bg-charcoal-dark text-pastel-primary text-center rounded-lg border border-gray-700 hover:border-pastel-primary break-all font-medium">
                {storeData.store_url}
              </a>
            </div>
            <div className="p-6 bg-charcoal rounded-xl border border-gray-800 flex flex-col items-center justify-center text-center">
              <h2 className="text-lg font-semibold text-gray-200 mb-4">QR Code E-Menu</h2>
              
                <div className="bg-white p-4 rounded-xl mb-4 flex items-center justify-center">
                    <QRCodeCanvas
                      id="qr-canvas"
                      value={storeData.store_url}
                      size={1000} // <-- 1. Resolusi asli gambar (1000x1000 pixel) untuk hasil cetak tajam
                      style={{ width: "220px", height: "220px" }} // <-- 2. Menahan tampilannya di layar agar tetap rapi
                      level={"H"}
                      includeMargin={true}
                      imageSettings={storeData.logo_base64 ? {
                        src: storeData.logo_base64,
                        height: 250, // <-- 3. Ukuran logo juga diperbesar secara proporsional
                        width: 250,
                        excavate: true,
                      } : undefined}
                    />
                  </div>
              
              <button 
                type="button"
                onClick={() => handleDownloadQR(storeData.store_name)} 
                className="px-6 py-2.5 bg-pastel-primary text-charcoal-dark font-bold rounded-lg text-sm hover:opacity-90 transition-opacity"
              >
                Cetak QR
              </button>
            </div>
          </div>
        )}

        {/* DAFTAR MENU (CRUD AREA) */}
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-100">Daftar Menu</h2>
            <button onClick={() => setIsCategoryModalOpen(true)} className="px-4 py-2 bg-pastel-primary text-charcoal-dark font-bold rounded-lg text-sm hover:opacity-90 transition-opacity">
              + Tambah Kategori
            </button>
          </div>

          <div className="space-y-6">
            {menus.length === 0 ? (
              <div className="p-8 text-center bg-charcoal rounded-xl border border-gray-800 border-dashed text-gray-500">Belum ada menu.</div>
            ) : (
              menus.map((cat) => (
                <div key={cat.id} className="p-6 bg-charcoal rounded-xl border border-gray-800">
                  <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
                    <h3 className="text-lg font-semibold text-pastel-secondary">{cat.name || cat.category_name}</h3>
                    
                    {/* TOMBOL AKSI KATEGORI */}
                    <div className="space-x-2 flex items-center">
                      <button 
                        onClick={() => openEditCategoryModal(cat)}
                        className="text-xs px-3 py-1 bg-gray-800 text-gray-300 rounded hover:text-white transition-colors"
                      >
                        Edit Kategori
                      </button>
                      <button 
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="text-xs px-3 py-1 bg-red-950/40 text-red-400 rounded border border-red-900/50 hover:bg-red-900/60 transition-colors"
                      >
                        Hapus Kategori
                      </button>
                      <button 
                        onClick={() => { setSelectedCategoryId(cat.id); setIsItemModalOpen(true); }} 
                        className="text-xs px-3 py-1 bg-pastel-accent/10 text-pastel-accent rounded border border-pastel-accent/20 hover:bg-pastel-accent/20 transition-colors"
                      >
                        + Item Baru
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-3 mt-4">
                    {cat.items?.map(item => (
                      <div key={item.id} className="flex justify-between items-center p-3 bg-charcoal-light rounded-lg border border-gray-800/50">
                        <div className="flex items-center space-x-4">
                          {item.image_url ? (
                            <img src={item.image_url} alt={item.name} className="w-12 h-12 rounded-md object-cover bg-charcoal" />
                          ) : (
                            <div className="w-12 h-12 rounded-md bg-charcoal border border-gray-700 flex items-center justify-center text-xs text-gray-500">Foto</div>
                          )}
                          <div>
                            <p className="font-medium text-gray-200">{item.name}</p>
                            {item.description && <p className="text-xs text-gray-400 mt-1 max-w-xs truncate">{item.description}</p>}
                            <p className="text-sm text-pastel-accent mt-1">Rp {parseInt(item.price).toLocaleString('id-ID')}</p>
                          </div>
                        </div>
                        <div className="space-x-2 flex items-center">
                          <button onClick={() => openEditModal(item)} className="text-xs px-3 py-1 text-gray-300 hover:text-white bg-gray-800 rounded transition-colors">Edit</button>
                          <button onClick={() => handleDeleteItem(item.id)} className="text-xs px-3 py-1 text-red-400 hover:text-red-300 bg-red-950/40 rounded border border-red-900/50 transition-colors">Hapus</button>
                        </div>
                      </div>
                    ))}
                    {(!cat.items || cat.items.length === 0) && <p className="text-sm text-gray-500 italic">Belum ada item di kategori ini.</p>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* --- MODAL TAMBAH KATEGORI --- */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-charcoal-light p-6 rounded-2xl border border-gray-800 w-full max-w-sm">
            <h3 className="text-xl font-bold text-gray-100 mb-4">Tambah Kategori</h3>
            <form onSubmit={handleAddCategory}>
              <input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="Nama Kategori..." className="w-full bg-charcoal border border-gray-700 rounded-lg px-4 py-3 text-gray-100 mb-6 focus:outline-none focus:border-pastel-primary" required />
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setIsCategoryModalOpen(false)} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">Batal</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-pastel-primary text-charcoal-dark font-bold rounded-lg hover:opacity-90 transition-opacity">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL EDIT KATEGORI --- */}
      {isEditCategoryModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-charcoal-light p-6 rounded-2xl border border-gray-800 w-full max-w-sm">
            <h3 className="text-xl font-bold text-gray-100 mb-4">Edit Kategori</h3>
            <form onSubmit={handleEditCategory}>
              <input type="text" value={editCategoryData.name} onChange={(e) => setEditCategoryData({...editCategoryData, name: e.target.value})} placeholder="Nama Kategori Baru..." className="w-full bg-charcoal border border-gray-700 rounded-lg px-4 py-3 text-gray-100 mb-6 focus:outline-none focus:border-pastel-primary" required />
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setIsEditCategoryModalOpen(false)} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">Batal</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-pastel-primary text-charcoal-dark font-bold rounded-lg hover:opacity-90 transition-opacity">Perbarui</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL TAMBAH ITEM --- */}
      {isItemModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-charcoal-light p-6 rounded-2xl border border-gray-800 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-100 mb-4">Tambah Item Menu</h3>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Foto Menu</label>
                <input type="file" accept="image/*" onChange={(e) => setNewItemImage(e.target.files[0])} className="w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-pastel-primary file:text-charcoal-dark font-bold cursor-pointer hover:file:opacity-90 transition-opacity" />
              </div>
              <input type="text" value={newItemData.name} onChange={(e) => setNewItemData({...newItemData, name: e.target.value})} placeholder="Nama Item" className="w-full bg-charcoal border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:border-pastel-primary" required />
              <input type="number" value={newItemData.price} onChange={(e) => setNewItemData({...newItemData, price: e.target.value})} placeholder="Harga" className="w-full bg-charcoal border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:border-pastel-primary" required />
              <textarea value={newItemData.description} onChange={(e) => setNewItemData({...newItemData, description: e.target.value})} placeholder="Deskripsi" rows="2" className="w-full bg-charcoal border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:border-pastel-primary"></textarea>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setIsItemModalOpen(false)} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">Batal</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-pastel-accent text-charcoal-dark font-bold rounded-lg hover:opacity-90 transition-opacity">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL EDIT ITEM --- */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-charcoal-light p-6 rounded-2xl border border-gray-800 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-100 mb-4">Edit Item Menu</h3>
            <form onSubmit={handleEditItem} className="space-y-4">
              <input type="text" value={editItemData.name} onChange={(e) => setEditItemData({...editItemData, name: e.target.value})} placeholder="Nama Item" className="w-full bg-charcoal border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:border-pastel-primary" required />
              <input type="number" value={editItemData.price} onChange={(e) => setEditItemData({...editItemData, price: e.target.value})} placeholder="Harga" className="w-full bg-charcoal border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:border-pastel-primary" required />
              <textarea value={editItemData.description} onChange={(e) => setEditItemData({...editItemData, description: e.target.value})} placeholder="Deskripsi" rows="2" className="w-full bg-charcoal border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:border-pastel-primary"></textarea>
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-800">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">Batal</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-pastel-primary text-charcoal-dark font-bold rounded-lg hover:opacity-90 transition-opacity">Perbarui</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}