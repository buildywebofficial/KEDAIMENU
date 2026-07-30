import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Package, Layers, Bell, History, Settings, LogOut } from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  // Daftar menu navigasi
  const navItems = [
    { name: 'Manajemen Menu', path: '/dashboard', icon: Package },
    { name: 'Ekstra & Varian', path: '/dashboard/addons', icon: Layers },
    { name: 'Live Orders', path: '/orders', icon: Bell },
    { name: 'Riwayat Pesanan', path: '/history', icon: History },
    { name: 'Pengaturan Toko', path: '/settings', icon: Settings } 
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/'); 
  };

  return (
    <aside className="w-64 bg-[#0a0a0c] border-r border-gray-800 h-screen fixed top-0 left-0 flex flex-col z-50">
      {/* Header / Brand */}
      <div className="p-6 border-b border-gray-800">
        <h2 className="text-2xl font-black text-white tracking-wide">
          Kedai<span className="text-pastel-primary">Menu</span>
        </h2>
        <p className="text-xs text-gray-500 mt-1 font-medium">Cashier Dashboard</p>
      </div>

      {/* Tautan Navigasi */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
                isActive
                  ? 'bg-pastel-primary/10 text-pastel-primary border border-pastel-primary/20'
                  : 'text-gray-400 hover:bg-[#151518] hover:text-white border border-transparent'
              }`}
            >
              <IconComponent size={20} strokeWidth={2} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Tombol Logout */}
      <div className="p-4 border-t border-gray-800">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-bold py-3 rounded-xl transition-colors border border-red-900/30"
        >
          <LogOut size={18} strokeWidth={2} />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}