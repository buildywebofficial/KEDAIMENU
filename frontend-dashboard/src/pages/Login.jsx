import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.status === 'success') {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        navigate(data.data.user?.role === 'superadmin' ? '/admin/payments' : '/dashboard');
      } else {
        setError(data.message);
      }
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#09090B] text-zinc-100 flex items-center justify-center p-4 overflow-hidden">
      {/* Subtle Linear/Vercel radial ambient glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[540px] h-[360px] rounded-full bg-amber-500/10 blur-[120px]" />

      <div className="relative w-full max-w-[400px]">
        <div className="bg-[#111114]/90 backdrop-blur-xl rounded-2xl border border-white/[0.08] p-7 sm:p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-7">
            <img
              src="/kedaimenu-logo.png"
              alt="KedaiMenu"
              className="h-12 w-auto object-contain mb-4"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
              Masuk ke Kedai<span className="text-amber-400">Menu</span>
            </h1>
            <p className="text-xs text-zinc-400 mt-1.5">
              Kelola menu digital, QR meja, & pesanan kedai Anda
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Email Akun
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#09090B] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/15 transition-all"
                placeholder="owner@kedai.com"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#09090B] border border-white/10 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/15 transition-all"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                  aria-label="Toggle password"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
            >
              <span>{loading ? 'Memeriksa...' : 'Masuk Dashboard'}</span>
              {!loading && <ArrowRight size={15} />}
            </button>
          </form>
          <p className="text-center text-xs text-zinc-400 mt-5">
            Belum punya kedai?{' '}
            <Link to="/register" className="text-amber-400 font-semibold hover:underline">
              Daftar Trial 30 Hari Gratis
            </Link>
          </p>
        </div>

        <p className="text-center text-[11px] text-zinc-500 mt-5">
          KedaiMenu Digital Storefront · Powered by BuildyWeb
        </p>
      </div>
    </div>
  );
}
