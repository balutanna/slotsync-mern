import { useEffect, useState } from 'react';
import API from '../api/axios';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = async () => {
    try {
      const { data } = await API.get('/bookings/my-bookings');
      setBookings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id) => {
    try {
      await API.patch(`/bookings/${id}/cancel`);
      loadBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">My Scheduled Bookings</h1>
      {loading ? (
        <p className="text-slate-500 text-sm">Loading your bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
          You have not booked any slots yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={b.status === 'Confirmed' ? 'bgd-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-0.5 rounded-full' : 'bg-rose-50 text-rose-700 text-xs font-semibold px-2.5 py-0.5 rounded-full'}>
                    {b.status}
                  </span>
                  <span className="text-xs text-slate-400">{b.service?.category}</span>
                </div>
                <h3 className="font-bold text-slate-800 text-lg mt-1">{b.service?.title}</h3>
                <p className="text-sm text-slate-600 mt-1">Date: <strong>{b.date}</strong> | Time: <strong>{b.startTime} - {b.endTime}</strong></p>
                {b.notes && <p className="text-xs text-slate-500 mt-1">Note: {b.notes}</p>}
              </div>
              {b.status === 'Confirmed' && (
                <button onClick={() => handleCancel(b._id)} className="px-4 py-2 rounded-lg border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 cursor-pointer">
                  Cancel & Free Slot
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
