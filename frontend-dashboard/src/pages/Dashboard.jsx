import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCodeStyling from 'qr-code-styling';
import {
  Plus,
  Search,
  Download,
  ExternalLink,
  Copy,
  Check,
  Pencil,
  Trash2,
  Lock,
  UtensilsCrossed,
  FolderOpen,
  QrCode,
  Sparkles,
  X,
  Image as ImageIcon,
} from 'lucide-react';

function cropImageToCircle(src, outputSize = 400) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (src && src.startsWith('http')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = outputSize;
      canvas.height = outputSize;
      const ctx = canvas.getContext('2d');
      ctx.beginPath();
      ctx.arc(outputSize / 2, outputSize / 2, outputSize / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2;
      const sy = (img.height - side) / 2;
      ctx.drawImage(img, sx, sy, side, side, 0, 0, outputSize, outputSize);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('Gagal memuat gambar logo.'));
    img.src = src;
  });
}

export default function Dashboard() {
  const navigate = useNavigate();
  const qrContainerRef = useRef(null);
  const qrCodeInstance = useRef(null);

  const [circularLogo, setCircularLogo] = useState(null);
  const [storeData, setStoreData] = useState(null);
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search & QR Table
  const [searchQuery, setSearchQuery] = useState('');
  const [tableLabel, setTableLabel] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Modals
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const [isEditCategoryModalOpen, setIsEditCategoryModalOpen] = useState(false);
  const [editCategoryData, setEditCategoryData] = useState({ id: '', name: '' });

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [newItemData, setNewItemData] = useState({ name: '', price: '', description: '' });
  const [newItemImage, setNewItemImage] = useState(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editItemData, setEditItemData] = useState({
    id: '',
    name: '',
    price: '',
    description: '',
    image_url: '',
  });
  const [editItemImage, setEditItemImage] = useState(null);

  const isLinkedToBuildyPOS = storeData?.sync_mode === 'buildypos_linked';

  const qrTargetUrl = useMemo(() => {
    const base = storeData?.store_url || '';
    if (!base) return '';
    const trimmed = tableLabel.trim();
    return trimmed ? `${base}?table=${encodeURIComponent(trimmed)}` : base;
  }, [storeData?.store_url, tableLabel]);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    try {
      const [resStore, resMenu] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/store/qr`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/categories`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      const dataStore = await resStore.json();
      const dataMenu = await resMenu.json();

      if (dataStore.status === 'success') setStoreData(dataStore.data);
      if (dataMenu.status === 'success') setMenus(dataMenu.data || []);
    } catch {
      setError('Gagal terhubung ke server backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const rawLogo = storeData?.logo_base64 || storeData?.logo_url;
    if (!rawLogo) {
      setCircularLogo(null);
      return;
    }
    const fullSrc =
      rawLogo.startsWith('data:') || rawLogo.startsWith('http')
        ? rawLogo
        : `${import.meta.env.VITE_API_BASE_URL}${rawLogo}`;

    cropImageToCircle(fullSrc, 400)
      .then((cropped) => setCircularLogo(cropped))
      .catch(() => setCircularLogo(null));
  }, [storeData?.logo_base64, storeData?.logo_url]);

  useEffect(() => {
    if (!qrTargetUrl || !qrContainerRef.current) return;

    const options = {
      width: 220,
      height: 220,
      type: 'canvas',
      data: qrTargetUrl,
      image: circularLogo || undefined,
      margin: 8,
      qrOptions: { errorCorrectionLevel: 'H' },
      dotsOptions: { color: '#09090B', type: 'rounded' },
      cornersSquareOptions: { color: '#09090B', type: 'extra-rounded' },
      cornersDotOptions: { color: '#09090B', type: 'dot' },
      backgroundOptions: { color: '#ffffff' },
      imageOptions: {
        crossOrigin: 'anonymous',
        margin: 6,
        imageSize: 0.36,
        hideBackgroundDots: true,
      },
    };

    if (!qrCodeInstance.current) {
      qrCodeInstance.current = new QRCodeStyling(options);
      qrContainerRef.current.innerHTML = '';
      qrCodeInstance.current.append(qrContainerRef.current);
    } else {
      qrCodeInstance.current.update(options);
    }
  }, [qrTargetUrl, circularLogo]);

  const handleDownloadQR = () => {
    if (!qrCodeInstance.current) return;
    const suffix = tableLabel.trim()
      ? `-${tableLabel.trim().toLowerCase().replace(/\s+/g, '-')}`
      : '';
    const storeSlug = (storeData?.store_name || 'kedaimenu').toLowerCase().replace(/\s+/g, '-');
    qrCodeInstance.current.download({ name: `qr-${storeSlug}${suffix}`, extension: 'png' });
  };

  const handleCopyUrl = () => {
    if (!qrTargetUrl) return;
    navigator.clipboard?.writeText(qrTargetUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 1800);
  };

  // --- CRUD Handlers (preserving exact existing API contracts) ---
  const handleAddCategory = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newCategoryName }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setIsCategoryModalOpen(false);
        setNewCategoryName('');
        fetchData();
      } else {
        alert(data.message);
      }
    } catch {
      alert('Terjadi kesalahan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditCategoryModal = (cat) => {
    setEditCategoryData({ id: cat.id, name: cat.name || cat.category_name });
    setIsEditCategoryModalOpen(true);
  };

  const handleEditCategory = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/categories`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: editCategoryData.id, name: editCategoryData.name }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setIsEditCategoryModalOpen(false);
        fetchData();
      } else {
        alert(data.message);
      }
    } catch {
      alert('Gagal memperbarui kategori.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm('Yakin ingin menghapus kategori ini? Semua item di dalamnya bisa ikut terhapus.')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/categories`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: categoryId }),
      });
      const data = await res.json();
      if (data.status === 'success') fetchData();
      else alert(data.message);
    } catch {
      alert('Gagal menghapus kategori.');
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('category_id', selectedCategoryId);
    formData.append('name', newItemData.name);
    formData.append('price', newItemData.price);
    formData.append('description', newItemData.description);
    if (newItemImage) formData.append('image', newItemImage);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/items`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (data.status === 'success') {
        setIsItemModalOpen(false);
        setNewItemData({ name: '', price: '', description: '' });
        setNewItemImage(null);
        fetchData();
      } else {
        alert(data.message);
      }
    } catch {
      alert('Gagal menambah item.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditModal = (item) => {
    setEditItemData({
      id: item.id,
      name: item.name,
      price: item.price,
      description: item.description || '',
      image_url: item.image_url || '',
    });
    setEditItemImage(null);
    setIsEditModalOpen(true);
  };

  const handleEditItem = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('id', editItemData.id);
    formData.append('name', editItemData.name);
    formData.append('price', editItemData.price);
    formData.append('description', editItemData.description);
    if (editItemImage) formData.append('image', editItemImage);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/items`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (data.status === 'success') {
        setIsEditModalOpen(false);
        fetchData();
      } else {
        alert(data.message);
      }
    } catch {
      alert('Gagal memperbarui item.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Hapus item menu ini?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/menu/items`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: itemId }),
      });
      const data = await res.json();
      if (data.status === 'success') fetchData();
      else alert(data.message);
    } catch {
      alert('Gagal menghapus item.');
    }
  };

  const totalItems = useMemo(
    () => menus.reduce((acc, cat) => acc + (cat.items?.length || 0), 0),
    [menus]
  );

  const filteredMenus = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return menus;
    return menus
      .map((cat) => {
        const catMatch = (cat.name || cat.category_name || '').toLowerCase().includes(q);
        const matchedItems = (cat.items || []).filter(
          (it) =>
            it.name.toLowerCase().includes(q) ||
            (it.description && it.description.toLowerCase().includes(q))
        );
        if (catMatch) return cat;
        if (matchedItems.length > 0) return { ...cat, items: matchedItems };
        return null;
      })
      .filter(Boolean);
  }, [menus, searchQuery]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-7 h-7 rounded-full border-2 border-zinc-300 dark:border-zinc-700 border-t-amber-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 max-w-xl mx-auto">
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-white/[0.08]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Toko Aktif
            </span>
            {isLinkedToBuildyPOS ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                <Lock size={11} /> BuildyPOS Linked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <Sparkles size={11} /> Standalone
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            {storeData?.store_name || 'Dashboard Toko'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Kelola katalog menu digital, harga, dan QR Code meja untuk pelanggan Anda.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {storeData?.store_url && (
            <a
              href={storeData.store_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#111114] text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/[0.06] transition-colors"
            >
              <ExternalLink size={14} /> Lihat Menu Publik
            </a>
          )}
          {!isLinkedToBuildyPOS && (
            <button
              type="button"
              onClick={() => setIsCategoryModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 transition-opacity shadow-sm"
            >
              <Plus size={15} /> Kategori Baru
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-4">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-medium">
            <span>Total Kategori</span>
            <FolderOpen size={15} className="text-amber-500" />
          </div>
          <p className="font-display text-2xl font-extrabold text-zinc-900 dark:text-white mt-2 tabular-nums">
            {menus.length}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-4">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-medium">
            <span>Total Item Menu</span>
            <UtensilsCrossed size={15} className="text-emerald-500" />
          </div>
          <p className="font-display text-2xl font-extrabold text-zinc-900 dark:text-white mt-2 tabular-nums">
            {totalItems}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-4">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-medium">
            <span>Mode Katalog</span>
            <Lock size={15} className={isLinkedToBuildyPOS ? 'text-blue-500' : 'text-zinc-400'} />
          </div>
          <p className="font-display text-lg font-bold text-zinc-900 dark:text-white mt-2 truncate">
            {isLinkedToBuildyPOS ? 'BuildyPOS SoT' : 'Standalone'}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-4">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-medium">
            <span>QR Menu Publik</span>
            <QrCode size={15} className="text-amber-500" />
          </div>
          <p className="text-xs font-medium text-amber-600 dark:text-amber-400 mt-2.5 truncate">
            {storeData?.store_url?.replace(/^https?:\/\//, '') || '-'}
          </p>
        </div>
      </div>

      {/* BuildyPOS Linked Lock Banner */}
      {isLinkedToBuildyPOS && (
        <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-900 dark:text-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-300 shrink-0 mt-0.5">
              <Lock size={16} />
            </div>
            <div>
              <p className="text-sm font-bold">Menu & Harga Dikelola dari BuildyPOS</p>
              <p className="text-xs text-blue-700/80 dark:text-blue-300/80 mt-0.5">
                Toko ini terhubung dengan BuildyPOS ({storeData?.buildypos_tenant_domain || 'linked'}). Perubahan produk, harga, dan stok otomatis disinkronkan dari BuildyPOS.
                {storeData?.last_synced_at ? ` Terakhir sync: ${storeData.last_synced_at}.` : ''}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: QR Meja Studio */}
        <div className="lg:col-span-4 bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-4 lg:sticky lg:top-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-base text-zinc-900 dark:text-white">
                QR Code Meja
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Cetak & tempel di meja pelanggan
              </p>
            </div>
            <QrCode size={18} className="text-amber-500" />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
              Label Meja (Opsional)
            </label>
            <input
              type="text"
              value={tableLabel}
              onChange={(e) => setTableLabel(e.target.value)}
              placeholder="Kosong = QR Umum, atau isi: Meja 01"
              className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200/70 dark:border-white/[0.06]">
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-zinc-200/80">
              <div ref={qrContainerRef} className="w-[220px] h-[220px] flex items-center justify-center" />
            </div>
            {tableLabel.trim() && (
              <span className="mt-3 text-xs font-bold px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                {tableLabel.trim()}
              </span>
            )}
            <p className="text-[11px] text-zinc-500 mt-2 text-center break-all max-w-full">
              {qrTargetUrl}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition-colors"
            >
              {copiedUrl ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
              {copiedUrl ? 'Disalin' : 'Salin Link'}
            </button>
            <button
              type="button"
              onClick={handleDownloadQR}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 transition-colors"
            >
              <Download size={14} /> Unduh PNG
            </button>
          </div>
        </div>

        {/* Right: Catalog & Categories */}
        <div className="lg:col-span-8 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search size={16} className="text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama menu atau kategori..."
              className="w-full bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-xl pl-10 pr-4 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          {filteredMenus.length === 0 ? (
            <div className="bg-white dark:bg-[#111114] rounded-2xl border border-dashed border-zinc-300 dark:border-white/10 p-12 text-center">
              <UtensilsCrossed size={28} className="mx-auto text-zinc-400 mb-3" />
              <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                {searchQuery ? 'Menu tidak ditemukan' : 'Belum ada kategori menu'}
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                {searchQuery
                  ? 'Coba kata kunci lain.'
                  : 'Mulai dengan menambahkan kategori pertama Anda.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMenus.map((cat) => (
                <section
                  key={cat.id}
                  className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden"
                >
                  <div className="px-5 py-3.5 border-b border-zinc-200/70 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2 bg-zinc-50/70 dark:bg-white/[0.02]">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-sm text-zinc-900 dark:text-white">
                        {cat.name || cat.category_name}
                      </h3>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-zinc-200/70 dark:bg-white/[0.07] text-zinc-600 dark:text-zinc-400 tabular-nums">
                        {cat.items?.length || 0}
                      </span>
                    </div>

                    {!isLinkedToBuildyPOS ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditCategoryModal(cat)}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/70 dark:hover:bg-white/[0.08] transition-colors"
                          title="Edit kategori"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                          title="Hapus kategori"
                        >
                          <Trash2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategoryId(cat.id);
                            setIsItemModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25 transition-colors"
                        >
                          <Plus size={13} /> Item
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-500">
                        Sync BuildyPOS
                      </span>
                    )}
                  </div>

                  <div className="divide-y divide-zinc-100 dark:divide-white/[0.05]">
                    {cat.items?.length > 0 ? (
                      cat.items.map((item) => {
                        const imgSrc = item.image_url
                          ? item.image_url.startsWith('http')
                            ? item.image_url
                            : `${import.meta.env.VITE_API_BASE_URL}${item.image_url}`
                          : null;
                        const soldOut = Number(item.is_available ?? 1) === 0;

                        return (
                          <div
                            key={item.id}
                            className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-50/80 dark:hover:bg-white/[0.02] transition-colors"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-[#18181B] border border-zinc-200/70 dark:border-white/[0.06] overflow-hidden flex items-center justify-center shrink-0">
                                {imgSrc ? (
                                  <img
                                    src={imgSrc}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                  />
                                ) : (
                                  <ImageIcon size={18} className="text-zinc-400" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                                    {item.name}
                                  </p>
                                  {soldOut && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/15 text-red-500 shrink-0">
                                      Habis
                                    </span>
                                  )}
                                </div>
                                {item.description && (
                                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-md mt-0.5">
                                    {item.description}
                                  </p>
                                )}
                                <p className="text-xs font-bold text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
                                  Rp {parseInt(item.price || 0, 10).toLocaleString('id-ID')}
                                </p>
                              </div>
                            </div>

                            {!isLinkedToBuildyPOS ? (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(item)}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.07] transition-colors"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteItem(item.id)}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-500 hover:bg-red-500/10 transition-colors"
                                >
                                  Hapus
                                </button>
                              </div>
                            ) : (
                              <span
                                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                                  soldOut
                                    ? 'bg-red-500/10 text-red-500'
                                    : 'bg-emerald-500/10 text-emerald-500'
                                }`}
                              >
                                {soldOut ? 'Stok Habis' : 'Tersedia'}
                              </span>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="px-5 py-6 text-xs text-zinc-500 italic">
                        Belum ada item di kategori ini.
                      </div>
                    )}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MODAL TAMBAH KATEGORI */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-base text-zinc-900 dark:text-white">
                Tambah Kategori
              </h3>
              <button onClick={() => setIsCategoryModalOpen(false)} className="text-zinc-400 hover:text-zinc-200">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Misal: Signature Coffee, Non-Coffee..."
                className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold disabled:opacity-50"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT KATEGORI */}
      {isEditCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-base text-zinc-900 dark:text-white">
                Edit Kategori
              </h3>
              <button onClick={() => setIsEditCategoryModalOpen(false)} className="text-zinc-400 hover:text-zinc-200">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEditCategory} className="space-y-4">
              <input
                type="text"
                value={editCategoryData.name}
                onChange={(e) => setEditCategoryData({ ...editCategoryData, name: e.target.value })}
                className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditCategoryModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-500"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-zinc-950 text-xs font-bold disabled:opacity-50"
                >
                  Perbarui
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH ITEM */}
      {isItemModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-base text-zinc-900 dark:text-white">
                Tambah Item Menu
              </h3>
              <button onClick={() => setIsItemModalOpen(false)} className="text-zinc-400 hover:text-zinc-200">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddItem} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">Foto Menu</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setNewItemImage(e.target.files[0])}
                  className="w-full text-xs text-zinc-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-amber-500/15 file:text-amber-600 dark:file:text-amber-400 file:font-semibold"
                />
              </div>
              <input
                type="text"
                value={newItemData.name}
                onChange={(e) => setNewItemData({ ...newItemData, name: e.target.value })}
                placeholder="Nama Menu"
                className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                required
              />
              <input
                type="number"
                value={newItemData.price}
                onChange={(e) => setNewItemData({ ...newItemData, price: e.target.value })}
                placeholder="Harga (Rp)"
                className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                required
              />
              <textarea
                value={newItemData.description}
                onChange={(e) => setNewItemData({ ...newItemData, description: e.target.value })}
                placeholder="Deskripsi singkat (opsional)"
                rows="2"
                className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsItemModalOpen(false)} className="px-4 py-2 text-xs font-semibold text-zinc-500">
                  Batal
                </button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded-xl bg-amber-500 text-zinc-950 text-xs font-bold disabled:opacity-50">
                  Simpan Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT ITEM */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-base text-zinc-900 dark:text-white">
                Edit Item Menu
              </h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-zinc-400 hover:text-zinc-200">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEditItem} className="space-y-3.5">
              <input
                type="text"
                value={editItemData.name}
                onChange={(e) => setEditItemData({ ...editItemData, name: e.target.value })}
                placeholder="Nama Menu"
                className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                required
              />
              <input
                type="number"
                value={editItemData.price}
                onChange={(e) => setEditItemData({ ...editItemData, price: e.target.value })}
                placeholder="Harga (Rp)"
                className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
                required
              />
              <textarea
                value={editItemData.description}
                onChange={(e) => setEditItemData({ ...editItemData, description: e.target.value })}
                placeholder="Deskripsi"
                rows="2"
                className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">Ganti Foto (Opsional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEditItemImage(e.target.files[0])}
                  className="w-full text-xs text-zinc-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-amber-500/15 file:text-amber-600 dark:file:text-amber-400 file:font-semibold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 text-xs font-semibold text-zinc-500">
                  Batal
                </button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded-xl bg-amber-500 text-zinc-950 text-xs font-bold disabled:opacity-50">
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
