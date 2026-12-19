import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    startTime: { type: String, required: true }, // Format: HH:mm (24-hr, e.g., "10:30")
    endTime: { type: String, required: true },   // Format: HH:mm (24-hr, e.g., "11:00")
    notes: { type: String, default: '' },
    status: { type: String, enum: ['Confirmed', 'Cancelled'], default: 'Confirmed' },
  },
  { timestamps: true }
);

bookingSchema.index({ service: 1, date: 1, status: 1 });

export default mongoose.model('Booking', bookingSchema);
