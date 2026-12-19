import { useState, useEffect } from 'react';

export default function HistoryPage() {
  // Mengambil data user dari localStorage secara dinamis
  const userData = JSON.parse(localStorage.getItem('user'));
  const storeId = userData ? userData.store_id : null;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!storeId) {
        setLoading(false);
        return; // Hentikan pencarian jika tidak ada sesi toko
      }

      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/order/list?store_id=${storeId}`);
        const data = await res.json();
        if (data.status === 'success') {
          setOrders(data.data);
        }
      } catch (error) {
        console.error("Gagal memuat riwayat pesanan:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [storeId]);

  if (loading) {
    return <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] text-pastel-primary flex items-center justify-center font-bold">Memuat riwayat...</div>;
  }

  // Tampilan jika user belum login atau sesi habis
  if (!storeId) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] text-red-500 flex items-center justify-center font-bold">
        Sesi tidak valid. Silakan login ulang dari halaman utama.
      </div>
    );
  }

  // Filter hanya pesanan yang sudah selesai atau dibatalkan
  const historyOrders = orders.filter(o => ['completed', 'cancelled'].includes(o.status));

  // Hitung total pendapatan (hanya dari pesanan yang completed)
  const totalRevenue = historyOrders
    .filter(o => o.status === 'completed')
    .reduce((sum, order) => sum + parseFloat(order.total), 0);

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] text-zinc-900 dark:text-zinc-100 p-6 md:p-10 font-sans pb-20">
      <header className="mb-8 border-b border-zinc-200/80 dark:border-white/[0.08] pb-6 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 dark:text-white">Riwayat Pesanan</h1>
          <p className="text-sm text-gray-500 mt-1">Rekap semua pesanan yang telah selesai atau dibatalkan.</p>
        </div>
        
        {/* Kartu Ringkasan Pendapatan */}
        <div className="bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.08] px-6 py-4 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-pastel-primary/10 flex items-center justify-center text-pastel-primary text-xl">
            💰
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400">Total Pendapatan</p>
            <p className="text-xl font-black text-zinc-900 dark:text-white">Rp {totalRevenue.toLocaleString('id-ID')}</p>
          </div>
        </div>
      </header>

      {historyOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-[#111114] rounded-3xl border border-zinc-200/80 dark:border-white/[0.08] shadow-lg">
          <p className="text-xl font-bold text-gray-400">Belum ada riwayat pesanan.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden shadow-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#111113] border-b border-zinc-200/80 dark:border-white/[0.08] text-sm font-bold text-gray-400">
                <th className="py-4 px-6">ID Pesanan</th>
                <th className="py-4 px-6">Pelanggan</th>
                <th className="py-4 px-6">Waktu</th>
                <th className="py-4 px-6">Total</th>
                <th className="py-4 px-6">Status</th>
              </tr>
            </thead>
            <tbody>
              {historyOrders.map((order) => {
                const orderDate = new Date(order.created_at).toLocaleString('id-ID', {
                  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                });

                return (
                  <tr key={order.id} className="border-b border-zinc-200/80 dark:border-white/[0.08] hover:bg-[#1a1a1f] transition-colors">
                    <td className="py-4 px-6 font-black text-zinc-900 dark:text-white">#{order.id}</td>
                    <td className="py-4 px-6 font-medium text-gray-300">{order.customer_name}</td>
                    <td className="py-4 px-6 text-sm text-gray-500">{orderDate}</td>
                    <td className="py-4 px-6 font-bold text-pastel-primary">
                      Rp {parseFloat(order.total).toLocaleString('id-ID')}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                        order.status === 'completed' 
                          ? 'text-gray-300 bg-gray-800 border border-gray-600' 
                          : 'text-red-400 bg-red-950 border border-red-900/50'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}