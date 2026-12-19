import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Search, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ExploreAndBook() {
  const [services, setServices] = useState([]);
  const [category, setCategory] = useState('All');
  const [keyword, setKeyword] = useState('');
  const [selectedService, setSelectedService] = useState(null);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [notes, setNotes] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/services', { params: { category, keyword } })
      .then((res) => setServices(res.data))
      .catch((err) => console.error(err));
  }, [category, keyword]);

  const fetchSlots = async (service, chosenDate) => {
    setSelectedService(service);
    setSelectedSlot(null);
    setFeedback(null);
    setLoadingSlots(true);
    try {
      const res = await API.get('/bookings/slots', {
        params: { serviceId: service._id, date: chosenDate },
      });
      setSlots(res.data.slots || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!user) return navigate('/auth');
    if (!selectedSlot) return;
    try {
      await API.post('/bookings', {
        serviceId: selectedService._id,
        date,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        notes,
      });
      setFeedback({ type: 'success', text: 'Slot booked successfully!' });
      setNotes('');
      fetchSlots(selectedService, date);
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Booking failed' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900">Book Conflict-Free Time Slots</h1>
      <p className="text-slate-600 mt-1 mb-6">Select a resource, pick your date, and lock in an open slot.</p>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search rooms or services..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['All', 'Consultation', 'Meeting Room', 'Mentorship', 'Lab Equipment'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={category === cat ? 'px-3 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white' : 'px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700'}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          {services.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
              No services listed yet. Click <strong>Sign In / Demo</strong> and choose <strong>Demo Host</strong> to create one!
            </div>
          ) : (
            services.map((srv) => (
              <div
                key={srv._id}
                onClick={() => fetchSlots(srv, date)}
                className={selectedService?._id === srv._id ? 'p-5 rounded-xl border cursor-pointer bg-white border-indigo-600 ring-2 ring-indigo-100' : 'p-5 rounded-xl border cursor-pointer bg-white border-slate-200'}
              >
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">{srv.category}</span>
                <h3 className="text-lg font-bold text-slate-800 mt-2">{srv.title}</h3>
                <p className="text-sm text-slate-600 mt-1">{srv.description}</p>
                <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" /> {srv.durationMinutes} mins ({srv.startHour}:00 - {srv.endHour}:00)
                </p>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            {!selectedService ? (
              <div className="text-center py-10 text-slate-500 text-sm">
                <Calendar className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                Click any service on the left to view available time slots.
              </div>
            ) : (
              <div>
                <h3 className="font-bold text-lg text-slate-800">{selectedService.title}</h3>
                <input
                  type="date"
                  value={date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => { setDate(e.target.value); fetchSlots(selectedService, e.target.value); }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm my-3"
                />

                {feedback && (
                  <div className={feedback.type === 'success' ? 'mb-3 p-3 rounded-lg text-xs flex items-center gap-2 bg-emerald-50 text-emerald-800' : 'mb-3 p-3 rounded-lg text-xs flex items-center gap-2 bg-rose-50 text-rose-800'}>
                    {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    <span>{feedback.text}</span>
                  </div>
                )}

                {loadingSlots ? (
                  <p className="text-sm text-slate-500 py-4 text-center">Loading slots...</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                    {slots.map((slot) => (
                      <button
                        key={slot.startTime}
                        disabled={!slot.isAvailable}
                        onClick={() => setSelectedSlot(slot)}
                        className={!slot.isAvailable ? 'py-2 px-3 rounded-lg text-xs font-semibold border bg-slate-100 text-slate-400 line-through' : selectedSlot?.startTime === slot.startTime ? 'py-2 px-3 rounded-lg text-xs font-semibold border bg-indigo-600 text-white' : 'py-2 px-3 rounded-lg text-xs font-semibold border bg-white text-slate-700'}
                      >
                        {slot.startTime} - {slot.endTime}
                      </button>
                    ))}
                  </div>
                )}

                {selectedSlot && (
                  <div className="mt-4 pt-4 border-t border-slate-200 space-y-3">
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Optional note"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                    />
                    <button
                      onClick={handleConfirmBooking}
                      className="w-full bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700"
                    >
                      {user ? `Confirm (${selectedSlot.startTime} - ${selectedSlot.endTime})` : 'Sign In to Confirm'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
