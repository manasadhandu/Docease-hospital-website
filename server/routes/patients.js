import express from 'express';
import { protect } from '../middleware/auth.js';
import Patient from '../models/Patient.js';

const router = express.Router();

router.use(protect);

// Get all
router.get('/', async (req, res) => {
  const patients = await Patient.find({ doctor: req.user.id }).select('-__v');
  res.json(patients);
});

// Create
router.post('/', async (req, res) => {
  const patient = await Patient.create({ ...req.body, doctor: req.user.id });
  res.status(201).json(patient);
});

// Get one
router.get('/:id', async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (patient.doctor.toString() !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
  res.json(patient);
});

// Update
router.put('/:id', async (req, res) => {
  const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!patient || patient.doctor.toString() !== req.user.id) return res.status(404).json({ message: 'Not found' });
  res.json(patient);
});

// Delete
router.delete('/:id', async (req, res) => {
  const patient = await Patient.findByIdAndDelete(req.params.id);
  if (!patient || patient.doctor.toString() !== req.user.id) return res.status(404).json({ message: 'Not found' });
  res.json({ message: 'Deleted' });
});

export default router;