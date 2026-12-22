import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import API from '../api/axios';

export default function HostDashboard() {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Consultation',
    durationMinutes: 30,
    startHour: 9,
    endHour: 17,
  });
  const [myServices, setMyServices] = useState([]);
  const [dashboard, setDashboard] = useState({
    bookings: [],
    stats: [],
    analytics: {
      totalBookings: 0,
      cancellationRate: 0,
      dailyTrends: [],
      peakHours: [],
    },
  });

  const loadHostData = async () => {
    try {
      const [srvRes, dashRes] = await Promise.all([
        API.get('/services/host/my-services'),
        API.get('/bookings/host/dashboard'),
      ]);
      setMyServices(srvRes.data);
      setDashboard(dashRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadHostData();
  }, []);

  const handleCreateService = async (e) => {
    e.preventDefault();
    try {
      await API.post('/services', form);
      setForm({ title: '', description: '', category: 'Consultation', durationMinutes: 30, startHour: 9, endHour: 17 });
      loadHostData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating service');
    }
  };

  const confirmedCount = dashboard.stats?.find((s) => s._id === 'Confirmed')?.count || 0;
  const cancelledCount = dashboard.stats?.find((s) => s._id === 'Cancelled')?.count || 0;
  const { cancellationRate = 0, dailyTrends = [], peakHours = [] } = dashboard.analytics || {};

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Host & Resource Management Dashboard</h1>
        <p className="text-sm text-slate-600">Create bookable schedules and track incoming appointments.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Active Services</p>
          <p className="text-3xl font-bold text-indigo-600 mt-1">{myServices.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Confirmed Bookings</p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">{confirmedCount}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Cancelled Slots</p>
          <p className="text-3xl font-bold text-rose-600 mt-1">{cancelledCount}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Cancellation Rate</p>
          <p className="text-3xl font-bold text-amber-600 mt-1">{cancellationRate}%</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="font-bold text-base text-slate-800 mb-4">Daily Confirmed Bookings</h2>
          {dailyTrends.length === 0 ? (
            <p className="text-sm text-slate-500 py-12 text-center">No booking trend data yet.</p>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="bookings" stroke="#4f46e5" fill="#e0e7ff" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="font-bold text-base text-slate-800 mb-4">Peak Booking Hours</h2>
          {peakHours.length === 0 ? (
            <p className="text-sm text-slate-500 py-12 text-center">No peak hour data yet.</p>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={peakHours}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="font-bold text-lg text-slate-800 mb-4">Add Bookable Service / Room</h2>
          <form onSubmit={handleCreateService} className="space-y-3">
            <input type="text" required placeholder="Title (e.g., Conference Room A)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            <textarea required rows={2} placeholder="Short description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
                  <option>Consultation</option>
                  <option>Meeting Room</option>
                  <option>Mentorship</option>
                  <option>Lab Equipment</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Slot Duration</label>
                <select value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
                  <option value={15}>15 Mins</option>
                  <option value={30}>30 Mins</option>
                  <option value={45}>45 Mins</option>
                  <option value={60}>60 Mins</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Start Hour (0-23)</label>
                <input type="number" min={0} max={22} value={form.startHour} onChange={(e) => setForm({ ...form, startHour: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">End Hour (1-24)</label>
                <input type="number" min={1} max={24} value={form.endHour} onChange={(e) => setForm({ ...form, endHour: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
            </div>
            <button type="submit" className="w-full bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 cursor-pointer">Publish Schedule</button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="font-bold text-lg text-slate-800 mb-4">Incoming Bookings</h2>
          {dashboard.bookings.length === 0 ? (
            <p className="text-sm text-slate-500">No client bookings received yet.</p>
          ) : (
            <div className="space-y-3">
              {dashboard.bookings.map((b) => (
                <div key={b._id} className="p-4 rounded-lg border border-slate-200 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{b.service?.title}</p>
                    <p className="text-xs text-slate-600">Client: <strong>{b.client?.name}</strong> ({b.client?.email})</p>
                    <p className="text-xs text-slate-500 mt-0.5">{b.date} | {b.startTime} - {b.endTime}</p>
                  </div>
                  <span className={b.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full' : 'bg-rose-50 text-rose-700 text-xs font-semibold px-2.5 py-1 rounded-full'}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

