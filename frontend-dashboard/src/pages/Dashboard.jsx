import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import QRCodeStyling from 'qr-code-styling' // <-- GANTI: qrcode.react -> qr-code-styling (support dots rounded)

// --- Util: crop gambar (base64/url apapun) jadi lingkaran sempurna ---
// Hasilnya PNG dengan area di luar lingkaran transparan, jadi logo apapun
// bentuknya (kotak, persegi panjang, dll) akan selalu tampil BULAT di QR.
function cropImageToCircle(src, outputSize = 400) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    if (src && src.startsWith('http')) {
      img.crossOrigin = 'anonymous'
    }
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = outputSize
      canvas.height = outputSize
      const ctx = canvas.getContext('2d')

      // Clip jadi lingkaran
      ctx.beginPath()
      ctx.arc(outputSize / 2, outputSize / 2, outputSize / 2, 0, Math.PI * 2)
      ctx.closePath()
      ctx.clip()

      // Crop gambar sumber jadi persegi (cover-fit) sebelum digambar bulat
      const side = Math.min(img.width, img.height)
      const sx = (img.width - side) / 2
      const sy = (img.height - side) / 2
      ctx.drawImage(img, sx, sy, side, side, 0, 0, outputSize, outputSize)

      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => reject(new Error('Gagal memuat gambar logo.'))
    img.src = src
  })
}

export default function Dashboard() {
  const navigate = useNavigate()
  const qrContainerRef = useRef(null) // <-- elemen DOM tempat QR di-mount
  const qrCodeInstance = useRef(null) // <-- instance QRCodeStyling (persist antar render)
  const [circularLogo, setCircularLogo] = useState(null) // <-- logo yang sudah di-crop bulat
  
  const [storeData, setStoreData] = useState(null)
  const isLinkedToBuildyPOS = storeData?.sync_mode === 'buildypos_linked'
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
  const [editItemData, setEditItemData] = useState({ id: '', name: '', price: '', description: '', image_url: '' })
  const [editItemImage, setEditItemImage] = useState(null)

  const fetchData = async () => {
    const token = localStorage.getItem('token')
    try {
      const resStore = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/store/qr`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const resMenu = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/categories`, {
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

  // --- Crop logo toko jadi bulat setiap kali logo_base64 berubah ---
  useEffect(() => {
    let cancelled = false
    if (storeData?.logo_base64) {
      cropImageToCircle(storeData.logo_base64)
        .then((circleDataUrl) => { if (!cancelled) setCircularLogo(circleDataUrl) })
        .catch(() => { if (!cancelled) setCircularLogo(null) })
    } else {
      setCircularLogo(null)
    }
    return () => { cancelled = true }
  }, [storeData?.logo_base64])

  // --- Bikin / update QR Code (style rounded) setiap url atau logo berubah ---
  useEffect(() => {
    if (!storeData?.store_url || !qrContainerRef.current) return

    const options = {
      width: 1000, // <-- resolusi asli tetap tinggi buat hasil cetak tajam
      height: 1000,
      data: storeData.store_url,
      margin: 16,
      qrOptions: { errorCorrectionLevel: 'H' },
      dotsOptions: {
        type: 'rounded', // <-- modul QR jadi rounded, bukan kotak tajam
        color: '#1a1a1a',
      },
      cornersSquareOptions: {
        type: 'extra-rounded', // <-- 3 kotak besar di pojok dibulatin
        color: '#1a1a1a',
      },
      cornersDotOptions: {
        type: 'dot', // <-- titik tengah di tiap pojok jadi bulat
        color: '#1a1a1a',
      },
      backgroundOptions: { color: '#ffffff' },
      image: circularLogo || undefined,
      imageOptions: {
        crossOrigin: (circularLogo && circularLogo.startsWith('http')) ? 'anonymous' : undefined,
        margin: 8,
        imageSize: 0.25, // <-- proporsi logo ~250/1000, sama seperti sebelumnya
        hideBackgroundDots: true,
      },
    }

    if (!qrCodeInstance.current) {
      qrCodeInstance.current = new QRCodeStyling(options)
      qrContainerRef.current.innerHTML = ''
      qrCodeInstance.current.append(qrContainerRef.current)
    } else {
      qrCodeInstance.current.update(options)
    }

    // Tampilkan di layar 220x220 walau resolusi aslinya 1000x1000 (biar tetap tajam pas di-download)
    const el = qrContainerRef.current.querySelector('canvas, svg')
    if (el) {
      el.style.width = '220px'
      el.style.height = '220px'
      el.style.display = 'block'
    }
  }, [storeData?.store_url, circularLogo])

  // --- FUNGSI UNDUH QR CODE ---
  const handleDownloadQR = (storeName) => {
    if (!qrCodeInstance.current) return;

    const safeStoreName = storeName ? storeName.replace(/\s+/g, '-').toLowerCase() : 'toko';
    qrCodeInstance.current.download({ name: `QR-Code-${safeStoreName}`, extension: 'png' });
  };

  // 1. Fungsi Tambah Kategori
  const handleAddCategory = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    const token = localStorage.getItem('token')
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/categories`, {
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
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/categories`, {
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
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/categories`, {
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

      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/items`, {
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
      description: item.description || '',
      image_url: item.image_url || ''
    })
    setEditItemImage(null)
    setIsEditModalOpen(true)
  }

  // 4. Fungsi Submit Edit Item
  const handleEditItem = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      
      const formData = new FormData()
      formData.append('id', editItemData.id)
      formData.append('name', editItemData.name)
      formData.append('price', editItemData.price)
      formData.append('description', editItemData.description)
      if (editItemImage) {
        formData.append('image', editItemImage)
      }

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/items`, {
        method: 'POST', // Kita pakai POST karena bawa form-data (gambar)
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })
      
      const data = await response.json()
      if (data.status === 'success') {
        fetchData()
        setIsEditModalOpen(false)
        setEditItemImage(null)
      } else {
        alert(data.message)
      }
    } catch (err) {
      alert('Gagal mengupdate item menu.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 5. Fungsi Hapus Item
  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Yakin ingin menghapus item ini?')) return
    
    const token = localStorage.getItem('token')
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/items`, {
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
                    <div ref={qrContainerRef} className="w-[220px] h-[220px] flex items-center justify-center" />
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
            {!isLinkedToBuildyPOS ? (
              <button onClick={() => setIsCategoryModalOpen(true)} className="px-4 py-2 bg-pastel-primary text-charcoal-dark font-bold rounded-lg text-sm hover:opacity-90 transition-opacity">
              + Tambah Kategori
            </button>
            ) : (
              <span className="text-xs px-3 py-1.5 rounded-lg bg-blue-950/60 text-blue-300 border border-blue-800/60 font-semibold">
                🔒 Dikelola dari BuildyPOS
              </span>
            )}
          </div>

          {isLinkedToBuildyPOS && (
            <div className="mb-4 p-4 rounded-xl bg-blue-950/40 border border-blue-800/60 text-blue-200 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="font-bold text-blue-100">🔒 Menu & Harga Dikelola dari BuildyPOS</p>
                <p className="text-xs text-blue-300/90 mt-0.5">
                  Toko ini terhubung dengan BuildyPOS ({storeData?.buildypos_tenant_domain || 'linked'}). Edit produk, harga, & stok dilakukan di BuildyPOS lalu klik Sync.
                  {storeData?.last_synced_at ? ` Terakhir sync: ${storeData.last_synced_at}` : ''}
                </p>
              </div>
            </div>
          )}
          <div className="space-y-6">
            {menus.length === 0 ? (
              <div className="p-8 text-center bg-charcoal rounded-xl border border-gray-800 border-dashed text-gray-500">Belum ada menu.</div>
            ) : (
              menus.map((cat) => (
                <div key={cat.id} className="p-6 bg-charcoal rounded-xl border border-gray-800">
                  <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
                    <h3 className="text-lg font-semibold text-pastel-secondary">{cat.name || cat.category_name}</h3>
                    
                    {/* TOMBOL AKSI KATEGORI */}
                    {!isLinkedToBuildyPOS ? (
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
                    ) : (
                      <span className="text-[11px] px-2.5 py-1 rounded bg-gray-800 text-gray-400">Sync BuildyPOS</span>
                    )}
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
                        {!isLinkedToBuildyPOS ? (
                          <div className="space-x-2 flex items-center">
                            <button onClick={() => openEditModal(item)} className="text-xs px-3 py-1 text-gray-300 hover:text-white bg-gray-800 rounded transition-colors">Edit</button>
                            <button onClick={() => handleDeleteItem(item.id)} className="text-xs px-3 py-1 text-red-400 hover:text-red-300 bg-red-950/40 rounded border border-red-900/50 transition-colors">Hapus</button>
                          </div>
                        ) : (
                          <span className={`text-xs px-2.5 py-1 rounded font-semibold ${Number(item.is_available) === 1 ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/50' : 'bg-red-950/60 text-red-300 border border-red-800/50'}`}>
                            {Number(item.is_available) === 1 ? 'Tersedia' : 'Stok Habis'}
                          </span>
                        )}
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
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-400">Ganti Foto Menu (Opsional)</label>
                {editItemData.image_url && !editItemImage && (
                   <img src={editItemData.image_url} alt="Current" className="w-20 h-20 object-cover rounded-xl border border-gray-700" />
                )}
                <input type="file" accept="image/*" onChange={(e) => setEditItemImage(e.target.files[0])} className="w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-pastel-primary file:text-charcoal-dark font-bold cursor-pointer hover:file:opacity-90 transition-opacity" />
              </div>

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