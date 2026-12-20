import { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Clock, ExternalLink, RefreshCw, Store } from 'lucide-react';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'https://api.kedaimenu.pro/api/v1').replace(/\/$/, '');
const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, '');

const FILTER_TABS = [
  { key: 'all', label: 'Semua' },
  { key: 'pending', label: 'Menunggu' },
  { key: 'approved', label: 'Disetujui' },
  { key: 'rejected', label: 'Ditolak' },
];

export default function AdminPaymentsPage() {
  const [data, setData] = useState({ submissions: [], stores: [] });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const token = localStorage.getItem('token') || '';

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${API_BASE_URL}/admin/payments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Gagal memuat data pembayaran.');
      setData(json.data || { submissions: [], stores: [] });
    } catch (err) {
      setError(err.message || 'Gagal memuat data pembayaran.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleAction = async (submissionId, action) => {
    let adminNotes = '';
    if (action === 'reject') {
      adminNotes = window.prompt('Alasan penolakan (opsional):', 'Bukti transfer tidak terbaca / nominal belum sesuai');
      if (adminNotes === null) return;
    } else {
      if (!window.confirm('Approve pembayaran ini dan aktifkan toko?')) return;
    }

    setBusyId(submissionId);
    setNotice('');
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          submission_id: submissionId,
          action,
          admin_notes: adminNotes,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Gagal memproses pembayaran.');
      setNotice(json.message || 'Status pembayaran diperbarui.');
      await fetchPayments();
    } catch (err) {
      setError(err.message || 'Gagal memproses pembayaran.');
    } finally {
      setBusyId(null);
    }
  };

  const submissions = data.submissions || [];
  const counts = {
    all: submissions.length,
    pending: submissions.filter((s) => s.status === 'pending').length,
    approved: submissions.filter((s) => s.status === 'approved').length,
    rejected: submissions.filter((s) => s.status === 'rejected').length,
  };
  const filteredSubmissions = statusFilter === 'all'
    ? submissions
    : submissions.filter((s) => s.status === statusFilter);

  const badgeClass = (status) => {
    if (status === 'active' || status === 'approved') return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400';
    if (status === 'trial') return 'bg-blue-500/15 text-blue-600 dark:text-blue-400';
    if (status === 'grace' || status === 'pending') return 'bg-amber-500/15 text-amber-600 dark:text-amber-400';
    return 'bg-red-500/15 text-red-600 dark:text-red-400';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-500 uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" /> Superadmin Panel
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">Approval Pembayaran &amp; Lifecycle Kedai</h1>
        </div>
        <button
          onClick={fetchPayments}
          className="inline-flex items-center justify-center gap-2 px-4 min-h-[40px] rounded-xl bg-white dark:bg-[#111113] border border-zinc-200 dark:border-white/[0.1] text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-white/[0.06] transition self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          {notice}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-semibold text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Payment Submissions */}
      <div className="rounded-2xl bg-white dark:bg-[#111113] border border-zinc-200 dark:border-white/[0.08] p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500 shrink-0" />
            Bukti Transfer Masuk ({counts.pending} Pending)
          </h2>

          {/* Status Filter Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {FILTER_TABS.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-amber-500 text-zinc-950 shadow-xs'
                      : 'bg-zinc-100 dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none font-bold ${
                    active ? 'bg-zinc-950/15 text-zinc-950' : 'bg-zinc-200/80 dark:bg-white/[0.08] text-zinc-600 dark:text-zinc-300'
                  }`}>
                    {counts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-zinc-500">Memuat data...</div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="py-10 text-center text-sm text-zinc-500">
            {statusFilter === 'all' ? 'Belum ada bukti transfer masuk.' : `Tidak ada pembayaran dengan status "${FILTER_TABS.find((t) => t.key === statusFilter)?.label}".`}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredSubmissions.map((s) => (
              <div key={s.id} className="p-4 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200/80 dark:border-white/[0.07] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-zinc-900 dark:text-white">{s.store_name}</span>
                    <span className="text-xs font-mono text-zinc-500">({s.subdomain}.kedaimenu.pro)</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${badgeClass(s.status)}`}>{s.status}</span>
                  </div>
                  <div className="text-xs text-zinc-500">
                    Paket: <strong className="text-zinc-800 dark:text-zinc-200">{s.billing_cycle === 'yearly' ? 'Tahunan (365h)' : 'Bulanan (30h)'}</strong> · Nominal: <strong className="text-zinc-800 dark:text-zinc-200">Rp {Number(s.amount).toLocaleString('id-ID')}</strong> · Owner: {s.owner_email}
                  </div>
                  {s.notes && <div className="text-xs text-zinc-500">Catatan: {s.notes}</div>}
                  <div className="text-[11px] text-zinc-400">Dikirim: {s.created_at}</div>
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <a
                    href={`${API_ORIGIN}${s.proof_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg bg-zinc-200/70 dark:bg-white/[0.08] text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:opacity-80"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Lihat Bukti
                  </a>
                  {s.status === 'pending' && (
                    <>
                      <button
                        disabled={busyId === s.id}
                        onClick={() => handleAction(s.id, 'approve')}
                        className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        disabled={busyId === s.id}
                        onClick={() => handleAction(s.id, 'reject')}
                        className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-500 text-xs font-bold disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Tolak
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* All Stores Lifecycle Overview */}
      <div className="rounded-2xl bg-white dark:bg-[#111113] border border-zinc-200 dark:border-white/[0.08] p-5">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 mb-4">
          <Store className="w-4 h-4 text-amber-500" />
          Semua Kedai ({data.stores?.length || 0})
        </h2>

        {/* Mobile Card View (< md) — zero horizontal scroll, zero clipped columns */}
        <div className="space-y-3 md:hidden">
          {(data.stores || []).map((st) => (
            <div key={st.id} className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200/80 dark:border-white/[0.07] space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-zinc-900 dark:text-white truncate">{st.name}</div>
                  <div className="text-xs font-mono text-zinc-500 truncate">{st.subdomain}.kedaimenu.pro</div>
                </div>
                <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${badgeClass(st.sub_status || st.status)}`}>
                  {st.sub_status || st.status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-200/60 dark:border-white/[0.06] text-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500 block">Mode &amp; Plan</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">{st.sync_mode} · {(st.plan || '-').toUpperCase()}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500 block">Berakhir</span>
                  <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-300">{st.end_date || '-'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-white/[0.08] text-zinc-500 uppercase tracking-wider">
                <th className="py-2.5 pr-4">Kedai</th>
                <th className="py-2.5 pr-4">Mode</th>
                <th className="py-2.5 pr-4">Plan</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Berakhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/70 dark:divide-white/[0.05]">
              {(data.stores || []).map((st) => (
                <tr key={st.id}>
                  <td className="py-3 pr-4 font-semibold text-zinc-900 dark:text-white">
                    {st.name} <span className="font-mono text-zinc-500 font-normal">({st.subdomain})</span>
                  </td>
                  <td className="py-3 pr-4 text-zinc-500">{st.sync_mode}</td>
                  <td className="py-3 pr-4 uppercase font-semibold text-zinc-700 dark:text-zinc-300">{st.plan || '-'}</td>
                  <td className="py-3 pr-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${badgeClass(st.sub_status || st.status)}`}>
                      {st.sub_status || st.status}
                    </span>
                  </td>
                  <td className="py-3 font-mono text-zinc-500">{st.end_date || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
