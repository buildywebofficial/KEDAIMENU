import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, AlertCircle, Store } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    store_name: '',
    subdomain: '',
  });
  const [loading, setLoading] = useState(false);
  const [subdomainTouched, setSubdomainTouched] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'subdomain') {
      setForm((p) => ({ ...p, subdomain: value.toLowerCase().replace(/[^a-z0-9-]/g, '') }));
    } else {
      setForm((p) => ({ ...p, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.status === 'success') {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        navigate('/dashboard');
      } else {
        setError(data.message || 'Gagal mendaftar.');
      }
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#09090B] text-zinc-100 flex items-center justify-center p-4 overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[540px] h-[360px] rounded-full bg-amber-500/10 blur-[120px]" />

      <div className="relative w-full max-w-[440px]">
        <div className="bg-[#111114]/90 backdrop-blur-xl rounded-2xl border border-white/[0.08] p-7 sm:p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <img src="/kedaimenu-logo.png" alt="KedaiMenu" className="h-10 w-auto object-contain mb-3" />
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2">
              <Sparkles size={12} /> Trial Gratis 30 Hari Penuh
            </span>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
              Buat Kedai Digital Anda
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Langsung aktif 30 hari dengan 10 template estetik &amp; QR Meja.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Nama Owner *</label>
              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Nama Anda"
                className="w-full bg-[#09090B] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400/70"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Nama Kedai *</label>
                <input
                  type="text"
                  name="store_name"
                  required
                  value={form.store_name}
                  onChange={handleChange}
                  placeholder="Kopi Senja"
                  className="w-full bg-[#09090B] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400/70"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Subdomain *</label>
                <div className="relative">
                  <input
                    type="text"
                    name="subdomain"
                    required
                    minLength={3}
                    value={form.subdomain}
                    onChange={handleChange}
                    placeholder="kopisenja"
                    className="w-full bg-[#09090B] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400/70"
                  />
                </div>
              </div>
            </div>
            {form.subdomain && (
              <p className="text-[11px] text-amber-400 flex items-center gap-1 -mt-1">
                <Store size={12} /> https://{form.subdomain}.kedaimenu.pro
              </p>
            )}

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Email *</label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="owner@kedai.com"
                className="w-full bg-[#09090B] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400/70"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Password (min. 6 karakter) *</label>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full bg-[#09090B] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400/70"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-sm py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Menyiapkan Kedai...' : 'Mulai Trial 30 Hari Gratis'}</span>
              {!loading && <ArrowRight size={15} />}
            </button>
          </form>

          <p className="text-center text-xs text-zinc-400 mt-5">
            Sudah punya akun?{' '}
            <Link to="/" className="text-amber-400 font-semibold hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
