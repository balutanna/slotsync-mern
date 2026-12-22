import Service from '../models/Service.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import { sendBookingEmail } from '../utils/sendEmail.js';

const toMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

const toTimeStr = (mins) => {
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}`;
};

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

export const createBooking = async (req, res) => {
  try {
    const { serviceId, date, startTime, endTime, notes } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: 'Service not found' });

    const reqStart = toMinutes(startTime);
    const reqEnd = toMinutes(endTime);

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

    const hostUser = await User.findById(service.host).select('name email');
    if (req.user?.email) {
      sendBookingEmail({
        to: req.user.email,
        subject: `Booking Confirmed: ${service.title} on ${date}`,
        html: `<h3>Your appointment is confirmed!</h3>
               <p><strong>Service:</strong> ${service.title}</p>
               <p><strong>Date:</strong> ${date}</p>
               <p><strong>Time:</strong> ${startTime} - ${endTime}</p>`,
      });
    }
    if (hostUser?.email) {
      sendBookingEmail({
        to: hostUser.email,
        subject: `New Booking: ${service.title} on ${date}`,
        html: `<h3>You have a new booking</h3>
               <p><strong>Client:</strong> ${req.user.name || req.user.email}</p>
               <p><strong>Service:</strong> ${service.title}</p>
               <p><strong>Date & Time:</strong> ${date} (${startTime} - ${endTime})</p>`,
      });
    }

    res.status(201).json(booking);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Slot conflict: Another user just secured this slot milliseconds ago.',
      });
    }
    res.status(500).json({ message: error.message });
  }
};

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

export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('service', 'title')
      .populate('client', 'email name')
      .populate('host', 'email name');

    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (
      booking.client._id.toString() !== req.user._id.toString() &&
      booking.host._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    booking.status = 'Cancelled';
    await booking.save();

    const recipients = [booking.client?.email, booking.host?.email].filter(Boolean);
    if (recipients.length) {
      sendBookingEmail({
        to: recipients.join(','),
        subject: `Booking Cancelled: ${booking.service?.title || 'Appointment'} on ${booking.date}`,
        html: `<p>The booking for <strong>${booking.service?.title}</strong> on <strong>${booking.date}</strong> (${booking.startTime} - ${booking.endTime}) has been cancelled.</p>`,
      });
    }

    res.status(200).json({ message: 'Booking cancelled and slot freed', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getHostDashboard = async (req, res) => {
  try {
    const bookings = await Booking.find({ host: req.user._id })
      .populate('service', 'title category')
      .populate('client', 'name email')
      .sort({ date: 1, startTime: 1 });

    const stats = await Booking.aggregate([
      { $match: { host: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const dailyTrends = await Booking.aggregate([
      { $match: { host: req.user._id, status: 'Confirmed' } },
      { $group: { _id: '$date', bookings: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 14 },
    ]);

    const peakHours = await Booking.aggregate([
      { $match: { host: req.user._id, status: 'Confirmed' } },
      { $group: { _id: '$startTime', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const total = bookings.length;
    const cancelled = bookings.filter((b) => b.status === 'Cancelled').length;
    const cancellationRate = total > 0 ? Math.round((cancelled / total) * 100) : 0;

    res.status(200).json({
      bookings,
      stats,
      analytics: {
        totalBookings: total,
        cancellationRate,
        dailyTrends: dailyTrends.map((d) => ({ date: d._id, bookings: d.bookings })),
        peakHours: peakHours.map((h) => ({ time: h._id, count: h.count })),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

