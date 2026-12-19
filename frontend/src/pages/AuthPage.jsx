import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'client' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const { data } = await API.post(endpoint, form);
      login(data);
      navigate(data.role === 'host' ? '/host' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setError('');
    setLoading(true);
    const demo = role === 'host'
      ? { name: 'Demo Host', email: 'demohost@slotsync.com', password: 'password123', role: 'host' }
      : { name: 'Demo Client', email: 'democlient@slotsync.com', password: 'password123', role: 'client' };
    try {
      const { data } = await API.post('/auth/login', { email: demo.email, password: demo.password });
      login(data);
      navigate(data.role === 'host' ? '/host' : '/');
    } catch {
      try {
        const { data } = await API.post('/auth/register', demo);
        login(data);
        navigate(data.role === 'host' ? '/host' : '/');
      } catch (err) {
        setError(err.response?.data?.message || 'Demo login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 w-full max-w-md">
        <h2 className="text-2xl font-bold text-slate-800 mb-1">{isRegister ? 'Create Account' : 'Welcome to SlotSync'}</h2>
        <p className="text-sm text-slate-500 mb-5">Sign in or use a 1-click demo account</p>
        {error && <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-700 text-xs">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-3">
          {isRegister && (
            <>
              <input type="text" required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
                <option value="client">Client (Book Slots)</option>
                <option value="host">Host (Manage Schedules)</option>
              </select>
            </>
          )}
          <input type="email" required placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <input type="password" required minLength={6} placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 cursor-pointer">
            {loading ? 'Please wait...' : isRegister ? 'Register' : 'Sign In'}
          </button>
        </form>
        <div className="mt-5 pt-4 border-t border-slate-200 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => handleDemoLogin('host')} className="py-2 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 cursor-pointer">Demo Host</button>
          <button type="button" onClick={() => handleDemoLogin('client')} className="py-2 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 cursor-pointer">Demo Client</button>
        </div>
        <p className="text-center text-xs text-slate-600 mt-4">
          {isRegister ? 'Already have an account?' : 'No account yet?'}{' '}
          <button type="button" onClick={() => setIsRegister(!isRegister)} className="text-indigo-600 font-semibold hover:underline cursor-pointer">
            {isRegister ? 'Sign In' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  );
}
