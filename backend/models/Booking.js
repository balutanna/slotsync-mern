import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    notes: { type: String, default: '' },
    status: { type: String, enum: ['Confirmed', 'Cancelled'], default: 'Confirmed' },
  },
  { timestamps: true }
);

bookingSchema.index({ service: 1, date: 1, status: 1 });

bookingSchema.index(
  { service: 1, date: 1, startTime: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'Confirmed' },
  }
);

export default mongoose.model('Booking', bookingSchema);

