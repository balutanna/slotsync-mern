import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import AuthPage from './pages/AuthPage';
import ExploreAndBook from './pages/ExploreAndBook';
import MyBookings from './pages/MyBookings';
import HostDashboard from './pages/HostDashboard';

function AppRoutes() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <Routes>
        <Route path="/" element={<ExploreAndBook />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/my-bookings" element={user ? <MyBookings /> : <Navigate to="/auth" />} />
        <Route path="/host" element={user?.role === 'host' ? <HostDashboard /> : <Navigate to="/auth" />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
