import express from 'express';
import { protect } from '../middleware/auth.js';
import Record from '../models/Record.js';
import Patient from '../models/Patient.js';

const router = express.Router();

router.use(protect);

// Create record (text-based for now; add multer for files)
router.post('/', async (req, res) => {
  const { patient: patientId, title, description } = req.body;
  const patient = await Patient.findById(patientId);
  if (!patient || patient.doctor.toString() !== req.user.id) return res.status(404).json({ message: 'Patient not found' });

  const record = await Record.create({ patient: patientId, doctor: req.user.id, title, description });
  res.status(201).json(record);
});

// Get all for patient
router.get('/patient/:patientId', async (req, res) => {
  const records = await Record.find({ patient: req.params.patientId, doctor: req.user.id });
  res.json(records);
});

export default router;