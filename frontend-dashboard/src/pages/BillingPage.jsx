import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Copy,
  Check,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  Sparkles,
} from 'lucide-react';

const formatRp = (val) => `Rp ${Math.round(Number(val) || 0).toLocaleString('id-ID')}`;

export default function BillingPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cycle, setCycle] = useState('monthly');
  const [proofFile, setProofFile] = useState(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(null);

  const fetchBilling = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/billing/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.status === 'success') setData(json.data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBilling();
  }, []);

  const handleCopy = (line, idx) => {
    const match = line.match(/\d{8,}/);
    navigator.clipboard?.writeText(match ? match[0] : line);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1600);
  };

  const handleSubmitProof = async (e) => {
    e.preventDefault();
    if (!proofFile) {
      alert('Pilih foto bukti transfer terlebih dahulu.');
      return;
    }
    setSubmitting(true);
    setNotice('');
    const token = localStorage.getItem('token');
    const fd = new FormData();
    fd.append('billing_cycle', cycle);
    fd.append('proof', proofFile);
    fd.append('notes', notes);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/billing/submit-proof`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const json = await res.json();
      if (json.status === 'success') {
        setNotice(json.message);
        setProofFile(null);
        setNotes('');
        fetchBilling();
      } else {
        alert(json.message || 'Gagal mengirim bukti transfer.');
      }
    } catch {
      alert('Gagal terhubung ke server.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-7 h-7 rounded-full border-2 border-zinc-300 dark:border-zinc-700 border-t-amber-500 animate-spin" />
      </div>
    );
  }

  const sub = data?.subscription;
  const bankLines = (data?.bank_transfer_details || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="pb-6 border-b border-zinc-200 dark:border-white/[0.08]">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Langganan &amp; Billing
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Pantau masa aktif trial/langganan dan lakukan perpanjangan via transfer manual.
        </p>
      </div>

      {/* Reminder / Grace / Suspended Banner */}
      {data?.reminder_banner && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs sm:text-sm flex items-start gap-3">
          <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
          <span className="font-medium">{data.reminder_banner}</span>
        </div>
      )}

      {notice && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm flex items-center gap-2 font-semibold">
          <CheckCircle2 size={17} />
          <span>{notice}</span>
        </div>
      )}

      {/* Current Subscription Summary */}
      <div className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">Status Paket</span>
            <span
              className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                sub?.status === 'active'
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : sub?.status === 'trial'
                  ? 'bg-blue-500/15 text-blue-500'
                  : sub?.status === 'grace'
                  ? 'bg-amber-500/15 text-amber-500'
                  : 'bg-red-500/15 text-red-500'
              }`}
            >
              {sub?.status || 'trial'} · {sub?.plan || 'trial'}
            </span>
          </div>
          <p className="font-display text-lg font-extrabold text-zinc-900 dark:text-white">
            {data?.store?.name}
          </p>
          <p className="text-xs text-zinc-500">
            Berakhir pada: <strong>{sub?.end_date ? new Date(sub.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}</strong>
            {sub?.days_left !== null && sub?.days_left !== undefined && sub?.plan !== 'vip' && (
              <span> ({sub.days_left > 0 ? `sisa ${sub.days_left} hari` : `lewat ${Math.abs(sub.days_left)} hari`})</span>
            )}
          </p>
        </div>
        <div className="text-xs text-zinc-500 bg-zinc-50 dark:bg-[#09090B] border border-zinc-200/70 dark:border-white/[0.06] rounded-xl px-4 py-3">
          <p className="font-semibold text-zinc-700 dark:text-zinc-300">Kebijakan Masa Aktif:</p>
          <p className="mt-0.5">Trial 30 hari → Masa tenggang 7 hari → Suspend H+7 → Hapus data H+30.</p>
        </div>
      </div>

      {/* Transfer Accounts + Upload Proof Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Bank Accounts */}
        <div className="lg:col-span-5 bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-4">
          <h2 className="font-display font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
            <CreditCard size={16} className="text-amber-500" /> Rekening Transfer Resmi
          </h2>
          <div className="space-y-2.5">
            {bankLines.map((line, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2"
              >
                <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 leading-snug">{line}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(line, idx)}
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-amber-500 hover:bg-zinc-200/60 dark:hover:bg-white/[0.06] shrink-0"
                  title="Salin nomor rekening"
                >
                  {copiedIdx === idx ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                </button>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-zinc-500">
            Setelah transfer sesuai nominal paket, upload bukti transfer pada form perpanjangan. Admin akan memverifikasi &amp; mengaktifkan paket Anda.
          </p>
        </div>

        {/* Upload Proof Form */}
        <form
          onSubmit={handleSubmitProof}
          className="lg:col-span-7 bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-4"
        >
          <h2 className="font-display font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
            <Sparkles size={16} className="text-amber-500" /> Perpanjang / Aktifkan Paket
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(data?.plans || []).map((p) => {
              const active = cycle === p.cycle;
              return (
                <button
                  key={p.cycle}
                  type="button"
                  onClick={() => setCycle(p.cycle)}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    active
                      ? 'border-amber-500 bg-amber-500/10 ring-2 ring-amber-500/20'
                      : 'border-zinc-200 dark:border-white/[0.08] hover:border-zinc-400'
                  }`}
                >
                  <p className="text-xs font-bold text-zinc-900 dark:text-white">{p.name}</p>
                  <p className="font-display text-lg font-extrabold text-amber-500 mt-1 tabular-nums">
                    {formatRp(p.amount)}
                  </p>
                  <p className="text-[11px] text-zinc-500">Aktif {p.duration_days} hari</p>
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Upload Bukti Transfer (JPG/PNG/WEBP, max 3MB) *
            </label>
            <label className="cursor-pointer flex items-center justify-center gap-2 p-4 rounded-xl border border-dashed border-zinc-300 dark:border-white/20 bg-zinc-50 dark:bg-[#09090B] text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:border-amber-500">
              <Upload size={15} className="text-amber-500" />
              <span>{proofFile ? proofFile.name : 'Pilih foto / screenshot bukti transfer'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setProofFile(e.target.files[0])}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Misal: Transfer dari BCA a/n Budi"
              className="w-full bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-sm disabled:opacity-50"
          >
            {submitting ? 'Mengirim Bukti...' : 'Kirim Bukti Transfer untuk Verifikasi'}
          </button>
        </form>
      </div>

      {/* Submission History */}
      <div className="bg-white dark:bg-[#111114] rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-200/70 dark:border-white/[0.06]">
          <h3 className="font-display font-bold text-sm text-zinc-900 dark:text-white">
            Riwayat Konfirmasi Pembayaran
          </h3>
        </div>
        {!data?.submissions?.length ? (
          <div className="p-6 text-center text-xs text-zinc-500">Belum ada riwayat pembayaran.</div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-white/[0.05]">
            {data.submissions.map((s) => (
              <div key={s.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-zinc-900 dark:text-white">
                    Pro {s.billing_cycle === 'yearly' ? 'Tahunan' : 'Bulanan'} · {formatRp(s.amount)}
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">{s.created_at}</p>
                  {s.reject_reason && <p className="text-[11px] text-red-500 mt-0.5">Alasan: {s.reject_reason}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={`${import.meta.env.VITE_API_BASE_URL}${s.proof_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-500 font-semibold hover:underline"
                  >
                    Lihat Bukti
                  </a>
                  {s.status === 'pending' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500 font-bold">
                      <Clock size={12} /> Menunggu
                    </span>
                  )}
                  {s.status === 'approved' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-bold">
                      <CheckCircle2 size={12} /> Disetujui
                    </span>
                  )}
                  {s.status === 'rejected' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-500 font-bold">
                      <XCircle size={12} /> Ditolak
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
