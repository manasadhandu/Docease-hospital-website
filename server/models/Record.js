import mongoose from 'mongoose';

const recordSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: String,
  description: String,
  fileUrl: String,
  fileType: String // pdf, image, etc.
}, { timestamps: true });

export default mongoose.model('Record', recordSchema);