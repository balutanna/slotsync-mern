import Service from '../models/Service.js';
import Booking from '../models/Booking.js';

const toMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

const toTimeStr = (mins) => {
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}`;
};

// @desc    Dynamically generate time slots & flag booked ones
// @route   GET /api/bookings/slots?serviceId=...&date=YYYY-MM-DD
export const getAvailableSlots = async (req, res) => {
  try {
    const { serviceId, date } = req.query;
    if (!serviceId || !date) {
      return res.status(400).json({ message: 'serviceId and date are required' });
    }

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: 'Service not found' });

    const existingBookings = await Booking.find({
      service: serviceId,
      date,
      status: 'Confirmed',
    });

    const slots = [];
    const startMins = service.startHour * 60;
    const endMins = service.endHour * 60;
    const step = service.durationMinutes;

    for (let current = startMins; current + step <= endMins; current += step) {
      const slotStart = toTimeStr(current);
      const slotEnd = toTimeStr(current + step);

      // Interval overlap check
      const isBooked = existingBookings.some((b) => {
        const bStart = toMinutes(b.startTime);
        const bEnd = toMinutes(b.endTime);
        return bStart < current + step && bEnd > current;
      });

      slots.push({
        startTime: slotStart,
        endTime: slotEnd,
        isAvailable: !isBooked,
      });
    }

    res.status(200).json({ service, date, slots });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Book a time slot with double-booking conflict prevention
// @route   POST /api/bookings
export const createBooking = async (req, res) => {
  try {
    const { serviceId, date, startTime, endTime, notes } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: 'Service not found' });

    const reqStart = toMinutes(startTime);
    const reqEnd = toMinutes(endTime);

    // Check for any overlapping confirmed booking on the same service & date
    const existingBookings = await Booking.find({
      service: serviceId,
      date,
      status: 'Confirmed',
    });

    const hasConflict = existingBookings.some((b) => {
      const bStart = toMinutes(b.startTime);
      const bEnd = toMinutes(b.endTime);
      return bStart < reqEnd && bEnd > reqStart;
    });

    if (hasConflict) {
      return res.status(409).json({
        message: 'Slot conflict: This time window was just booked by someone else.',
      });
    }

    const booking = await Booking.create({
      service: service._id,
      client: req.user._id,
      host: service.host,
      date,
      startTime,
      endTime,
      notes: notes || '',
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get client's bookings
// @route   GET /api/bookings/my-bookings
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ client: req.user._id })
      .populate('service', 'title category durationMinutes')
      .populate('host', 'name email')
      .sort({ date: 1, startTime: 1 });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel a booking (frees up the slot immediately)
// @route   PATCH /api/bookings/:id/cancel
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (
      booking.client.toString() !== req.user._id.toString() &&
      booking.host.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    booking.status = 'Cancelled';
    await booking.save();
    res.status(200).json({ message: 'Booking cancelled and slot freed', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Host Analytics & Incoming Schedule
// @route   GET /api/bookings/host/dashboard
export const getHostDashboard = async (req, res) => {
  try {
    const bookings = await Booking.find({ host: req.user._id })
      .populate('service', 'title category')
      .populate('client', 'name email')
      .sort({ date: 1, startTime: 1 });

    const stats = await Booking.aggregate([
      { $match: { host: req.user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({ bookings, stats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
