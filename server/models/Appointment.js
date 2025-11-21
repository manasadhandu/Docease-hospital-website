import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  patientName: String,
  patientEmail: String,
  doctorName: String,
  date: Date,
  time: String,
  reason: String,
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  },
  // Payment fields
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  consultationFee: { 
    type: Number, 
    default: 500
  },
  paymentId: String,
  paymentDate: Date,
  // Additional medical fields
  diagnosis: String,
  recommendations: String,
  followUpRequired: Boolean,
  followUpDate: Date,
  urgency: String
}, {
  timestamps: true
});

export default mongoose.model('Appointment', appointmentSchema);