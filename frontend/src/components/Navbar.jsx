import { Link, useNavigate } from 'react-router-dom';
import { CalendarClock, LogOut, LayoutDashboard, CalendarCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
          <CalendarClock className="w-7 h-7" />
          <span>SlotSync</span>
        </Link>
        <div className="flex items-center gap-5 text-sm font-medium">
          <Link to="/" className="text-slate-600 hover:text-indigo-600">Explore Slots</Link>
          {user ? (
            <div className="flex items-center gap-4">
              {user.role === 'host' ? (
                <Link to="/host" className="flex items-center gap-1.5 text-slate-700 hover:text-indigo-600">
                  <LayoutDashboard className="w-4 h-4" /> Host Dashboard
                </Link>
              ) : (
                <Link to="/my-bookings" className="flex items-center gap-1.5 text-slate-700 hover:text-indigo-600">
                  <CalendarCheck className="w-4 h-4" /> My Bookings
                </Link>
              )}
              <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-semibold uppercase">
                {user.name} ({user.role})
              </span>
              <button onClick={handleLogout} className="flex items-center gap-1 text-rose-600 hover:text-rose-700 cursor-pointer">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          ) : (
            <Link to="/auth" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
              Sign In / Demo
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
