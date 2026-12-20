import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, XCircle, Clock, ExternalLink, RefreshCw } from 'lucide-react';

const formatRp = (val) => `Rp ${Math.round(Number(val) || 0).toLocaleString('id-ID')}`;

export default function AdminPaymentsPage() {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const fetchAll = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/admin/payments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.status === 'success') {
        setSubmissions(json.data.submissions || []);
        setStores(json.data.stores || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleAction = async (submissionId, action) => {
    let rejectReason = '';
    if (action === 'reject') {
      rejectReason = window.prompt('Alasan penolakan:', 'Nominal tidak sesuai / bukti buram');
      if (rejectReason === null) return;
    }
    setBusyId(submissionId);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/admin/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ submission_id: submissionId, action, reject_reason: rejectReason }),
      });
      const json = await res.json();
      alert(json.message);
      fetchAll();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="pb-6 border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500 mb-1">
            <ShieldCheck size={12} /> Superadmin Panel
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white">
            Approval Pembayaran &amp; Lifecycle Kedai
          </h1>
        </div>
        <button
          type="button"
          onClick={fetchAll}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/[0.05]"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Pending & Historical Payments */}
      <div className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-200/70 dark:border-white/[0.06]">
          <h2 className="font-display font-bold text-sm text-zinc-900 dark:text-white">
            Bukti Transfer Masuk ({submissions.filter((s) => s.status === 'pending').length} Pending)
          </h2>
        </div>
        {submissions.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500">Belum ada bukti transfer masuk.</div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-white/[0.05]">
            {submissions.map((s) => (
              <div key={s.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-zinc-900 dark:text-white">{s.store_name}</span>
                    <span className="text-xs text-zinc-500">({s.subdomain}.kedaimenu.pro)</span>
                    {s.status === 'pending' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500">
                        <Clock size={11} /> Pending
                      </span>
                    )}
                    {s.status === 'approved' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500">
                        <CheckCircle2 size={11} /> Approved
                      </span>
                    )}
                    {s.status === 'rejected' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/15 text-red-500">
                        <XCircle size={11} /> Rejected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500">
                    Owner: {s.user_name} ({s.user_email}) · Paket: <strong>{s.billing_cycle}</strong> ·{' '}
                    <strong className="text-amber-500">{formatRp(s.amount)}</strong>
                  </p>
                  {s.notes && <p className="text-xs text-zinc-400 italic">"{s.notes}"</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`${import.meta.env.VITE_API_BASE_URL}${s.proof_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/[0.05]"
                  >
                    Bukti <ExternalLink size={12} />
                  </a>
                  {s.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => handleAction(s.id, 'reject')}
                        className="px-3 py-2 rounded-xl text-xs font-bold border border-red-500/30 text-red-500 hover:bg-red-500/10 disabled:opacity-50"
                      >
                        Tolak
                      </button>
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => handleAction(s.id, 'approve')}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50"
                      >
                        Approve (+{s.billing_cycle === 'yearly' ? '365H' : '30H'})
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stores Lifecycle Table */}
      <div className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-200/70 dark:border-white/[0.06]">
          <h2 className="font-display font-bold text-sm text-zinc-900 dark:text-white">
            Semua Kedai ({stores.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-white/[0.02] text-zinc-500 uppercase text-[10px]">
              <tr>
                <th className="px-5 py-3">Kedai</th>
                <th className="px-5 py-3">Mode</th>
                <th className="px-5 py-3">Paket</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Berakhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05]">
              {stores.map((st) => (
                <tr key={st.id}>
                  <td className="px-5 py-3 font-bold text-zinc-900 dark:text-white">
                    {st.name} <span className="font-normal text-zinc-500">({st.subdomain})</span>
                  </td>
                  <td className="px-5 py-3">{st.sync_mode}</td>
                  <td className="px-5 py-3 uppercase font-semibold">{st.plan || '-'}</td>
                  <td className="px-5 py-3 uppercase font-bold">{st.sub_status || st.store_status}</td>
                  <td className="px-5 py-3 tabular-nums">{st.end_date || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
