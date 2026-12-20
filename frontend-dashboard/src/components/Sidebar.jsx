import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  Layers,
  Bell,
  History,
  Settings,
  LogOut,
  Sun,
  Moon,
  X,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose, theme, onToggleTheme }) {
  const location = useLocation();
  const navigate = useNavigate();

  let userName = 'Owner';
  let userEmail = '';
  let userRole = 'owner';
  try {
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    if (u?.name) userName = u.name;
    if (u?.email) userEmail = u.email;
    if (u?.role) userRole = u.role;
  } catch {
    // ignore
  }

  const navItems = [
    { name: 'Menu & QR', path: '/dashboard', icon: UtensilsCrossed },
    { name: 'Ekstra & Varian', path: '/dashboard/addons', icon: Layers },
    { name: 'Live Orders', path: '/orders', icon: Bell },
    { name: 'Riwayat Pesanan', path: '/history', icon: History },
    { name: 'Pengaturan Toko', path: '/settings', icon: Settings },
    { name: 'Langganan & Billing', path: '/billing', icon: CreditCard },
    ...(userRole === 'superadmin' ? [{ name: 'Approval Pembayaran', path: '/admin/payments', icon: ShieldCheck }] : []),
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 flex flex-col bg-white dark:bg-[#09090B] border-r border-zinc-200 dark:border-white/[0.08] transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-zinc-200/80 dark:border-white/[0.07]">
          <Link to="/dashboard" onClick={onClose} className="flex items-center gap-2.5 min-w-0">
            <img
              src="/kedaimenu-logo.png"
              alt="KedaiMenu"
              className="h-8 w-auto object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="min-w-0">
              <span className="font-display font-extrabold text-[15px] tracking-tight text-zinc-900 dark:text-white block leading-none">
                Kedai<span className="text-amber-500">Menu</span>
              </span>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
                Workspace
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/5"
            aria-label="Tutup menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Menu Utama
          </div>
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-white/[0.09] dark:text-white shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.04] hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <IconComponent
                  size={17}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  className={isActive ? 'text-amber-400' : 'text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200'}
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer: Theme toggle + Account + Logout */}
        <div className="p-3 border-t border-zinc-200/80 dark:border-white/[0.07] space-y-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-300 bg-zinc-100/80 dark:bg-white/[0.04] hover:bg-zinc-200/70 dark:hover:bg-white/[0.08] transition-colors"
          >
            <span className="flex items-center gap-2">
              {theme === 'dark' ? <Moon size={14} className="text-amber-400" /> : <Sun size={14} className="text-amber-500" />}
              {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-zinc-400">Ganti</span>
          </button>

          <div className="px-3 py-2 rounded-xl bg-zinc-50 dark:bg-white/[0.02] border border-zinc-200/70 dark:border-white/[0.06]">
            <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">{userName}</p>
            {userEmail && <p className="text-[11px] text-zinc-500 truncate">{userEmail}</p>}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 border border-transparent hover:border-red-200 dark:hover:border-red-500/20 transition-colors"
          >
            <LogOut size={15} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}
