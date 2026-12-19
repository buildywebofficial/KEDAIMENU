import { useState, useEffect } from 'react';

export default function OrdersPage() {
  const userData = JSON.parse(localStorage.getItem('user'));
  const storeId = userData ? userData.store_id : null;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State untuk menampung data pesanan yang mau dicetak
  const [printOrder, setPrintOrder] = useState(null);

  const fetchOrders = async () => {
    if (!storeId) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/order/list?store_id=${storeId}`);
      const data = await res.json();
      if (data.status === 'success') {
        setOrders(data.data);
      }
    } catch (error) {
      console.error("Gagal memuat pesanan:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!storeId) {
      setLoading(false);
      return;
    }
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, [storeId]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    if (!storeId) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/order/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderId, store_id: storeId, status: newStatus })
      });
      const data = await res.json();
      if (data.status === 'success') {
        fetchOrders();
      } else {
        alert(data.message || 'Gagal mengubah status');
      }
    } catch (error) {
      alert("Terjadi kesalahan koneksi server.");
    }
  };

  // Fungsi memicu dialog print browser
  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] text-pastel-primary flex items-center justify-center font-bold">Memuat data pesanan...</div>;
  }

  if (!storeId) {
    return <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] text-red-500 flex items-center justify-center font-bold">Sesi tidak valid. Silakan login ulang.</div>;
  }

  const activeOrders = orders.filter(o => ['pending', 'processing', 'ready'].includes(o.status));

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] text-zinc-900 dark:text-zinc-100 p-6 md:p-10 font-sans pb-20">
      <header className="mb-8 border-b border-zinc-200/80 dark:border-white/[0.08] pb-6 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 dark:text-white">Live Orders</h1>
          <p className="text-sm text-gray-500 mt-1">Pantau dan kelola pesanan masuk secara real-time.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-900/20 px-3 py-1.5 rounded-full border border-emerald-900/50">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Sistem Aktif
        </div>
      </header>

      {activeOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-[#111114] rounded-3xl border border-zinc-200/80 dark:border-white/[0.08] shadow-lg">
          <p className="text-xl font-bold text-gray-400">Belum ada pesanan aktif.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeOrders.map((order) => (
            <div key={order.id} className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] flex flex-col overflow-hidden shadow-lg transition-all hover:border-gray-700">
              
              <div className={`px-5 py-3 border-b flex justify-between items-center ${
                order.status === 'pending' ? 'bg-orange-500/10 border-orange-900/30' :
                order.status === 'processing' ? 'bg-blue-500/10 border-blue-900/30' :
                'bg-emerald-500/10 border-emerald-900/30'
              }`}>
                <span className="font-black text-zinc-900 dark:text-white text-lg">#{order.id}</span>
                <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                  order.status === 'pending' ? 'text-orange-400 bg-orange-950' :
                  order.status === 'processing' ? 'text-blue-400 bg-blue-950' :
                  'text-emerald-400 bg-emerald-950'
                }`}>
                  {order.status}
                </span>
              </div>

              <div className="p-5 flex-grow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm text-gray-400 font-medium">Pemesan</p>
                    <p className="text-lg font-bold text-pastel-primary">{order.customer_name}</p>
                  </div>
                  {/* Tombol Buka Struk */}
                  <button 
                    onClick={() => setPrintOrder(order)}
                    className="p-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors border border-gray-700"
                    title="Cetak Struk"
                  >
                    🖨️
                  </button>
                </div>

                <div className="space-y-3 bg-[#FAFAFA] dark:bg-[#09090B] rounded-xl p-4 border border-zinc-200/80 dark:border-white/[0.08]">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-start text-sm">
                      <div className="flex gap-3">
                        <span className="font-bold text-gray-300">{item.qty}x</span>
                        <span className="text-gray-400">{item.item_name_snapshot}</span>
                      </div>
                      <span className="text-gray-500 font-medium">
                        {(parseFloat(item.price_at_order) * item.qty).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 border-t border-zinc-200/80 dark:border-white/[0.08] bg-[#111113]">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm font-bold text-gray-500">Total Harga</span>
                  <span className="text-xl font-black text-zinc-900 dark:text-white">Rp {parseFloat(order.total).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex gap-2">
                  {order.status === 'pending' && (
                    <button onClick={() => handleUpdateStatus(order.id, 'processing')} className="flex-1 bg-blue-500 hover:bg-blue-600 text-zinc-900 dark:text-white font-bold py-3 rounded-xl transition-colors">Proses</button>
                  )}
                  {order.status === 'processing' && (
                    <button onClick={() => handleUpdateStatus(order.id, 'ready')} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-[#0a0a0c] font-bold py-3 rounded-xl transition-colors">Siap Saji</button>
                  )}
                  {order.status === 'ready' && (
                    <button onClick={() => handleUpdateStatus(order.id, 'completed')} className="flex-1 bg-gray-700 hover:bg-gray-600 text-zinc-900 dark:text-white font-bold py-3 rounded-xl transition-colors">Selesai</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL PREVIEW STRUK */}
      {printOrder && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#111114] p-6 rounded-3xl border border-zinc-200/80 dark:border-white/[0.08] shadow-2xl flex flex-col items-center w-full max-w-md">
            
            <div className="w-full flex justify-between items-center mb-6 no-print">
              <h3 className="font-bold text-zinc-900 dark:text-white text-lg">Preview Struk</h3>
              <button onClick={() => setPrintOrder(null)} className="text-gray-500 hover:text-zinc-900 dark:text-white font-bold">Tutup ✕</button>
            </div>

            {/* AREA YANG AKAN DICETAK (Simulasi Kertas) */}
            <div id="printable-receipt" className="bg-white text-black p-6 w-full max-w-[320px] font-mono text-sm leading-tight border border-gray-200 shadow-sm mx-auto">
              <div className="text-center mb-4">
                <h2 className="text-xl font-black mb-1 tracking-widest uppercase">KedaiMenu</h2>
                <p className="text-xs text-gray-600">Terima kasih atas kunjungannya!</p>
              </div>
              
              <div className="border-b-2 border-dashed border-gray-400 my-3"></div>
              
              <div className="flex justify-between text-xs mb-1">
                <span>Order: #{printOrder.id}</span>
                <span>{new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div className="flex justify-between text-xs mb-3">
                <span>Pelanggan:</span>
                <span className="font-bold">{printOrder.customer_name}</span>
              </div>

              <div className="border-b-2 border-dashed border-gray-400 my-3"></div>

              <div className="space-y-2 mb-4">
                {printOrder.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start text-xs">
                    <div className="pr-2">
                      <div className="font-bold">{item.item_name_snapshot}</div>
                      <div className="text-gray-600">{item.qty} x {parseFloat(item.price_at_order).toLocaleString('id-ID')}</div>
                    </div>
                    <div className="font-bold pt-3">
                      {(parseFloat(item.price_at_order) * item.qty).toLocaleString('id-ID')}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-b-2 border-dashed border-gray-400 my-3"></div>

              <div className="flex justify-between text-base font-black uppercase mt-2">
                <span>Total</span>
                <span>Rp {parseFloat(printOrder.total).toLocaleString('id-ID')}</span>
              </div>

              <div className="text-center mt-8 text-xs text-gray-500">
                Layanan didukung oleh KedaiMenu
              </div>
            </div>

            {/* Tombol Eksekusi Print (Tidak ikut tercetak) */}
            <button 
              onClick={handlePrint}
              className="mt-6 w-full bg-pastel-primary text-[#0a0a0c] font-black py-3 rounded-xl hover:scale-105 transition-transform flex items-center justify-center gap-2 no-print"
            >
              <span>🖨️</span> Cetak Sekarang
            </button>
          </div>
        </div>
      )}
    </div>
  );
}