import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['Consultation', 'Meeting Room', 'Mentorship', 'Lab Equipment'],
      default: 'Consultation',
    },
    durationMinutes: { type: Number, required: true, default: 30, min: 15, max: 180 },
    startHour: { type: Number, required: true, default: 9, min: 0, max: 23 },
    endHour: { type: Number, required: true, default: 17, min: 1, max: 24 },
  },
  { timestamps: true }
);

export default mongoose.model('Service', serviceSchema);
