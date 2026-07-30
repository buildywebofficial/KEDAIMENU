import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-[#0a0a0c]">
      {/* Sidebar statis di kiri */}
      <Sidebar />
      
      {/* Area konten dinamis di kanan (diberi margin-left 64 agar tidak tertutup sidebar) */}
      <main className="flex-1 ml-64 bg-[#0a0a0c]">
        <Outlet />
      </main>
    </div>
  );
}