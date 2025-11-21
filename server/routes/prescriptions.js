import express from 'express';
import Prescription from '../models/Prescription.js';
import Appointment from '../models/Appointment.js';

const router = express.Router();

// CREATE new 

// In your prescriptions.js route, add this at the top
router.use((req, res, next) => {
  console.log(`Prescription API: ${req.method} ${req.path}`, req.body);
  next();
});

router.post('/', async (req, res) => {
  try {
    const {
      appointmentId,
      patientId,
      patientName,
      patientEmail,
      doctorName,
      diagnosis,
      medications,
      notes,
      followUpDate,
      followUpInstructions
    } = req.body;

    console.log('Creating prescription for appointment:', appointmentId);

    // Validate required fields
    if (!appointmentId || !patientId || !diagnosis || !medications || medications.length === 0) {
      return res.status(400).json({ 
        message: 'Missing required fields: appointmentId, patientId, diagnosis, and medications are required' 
      });
    }

    // Create new prescription
    const prescription = new Prescription({
      appointmentId,
      patientId,
      patientName,
      patientEmail,
      doctorName,
      diagnosis,
      medications,
      notes: notes || '',
      followUpDate,
      followUpInstructions
    });

    await prescription.save();

    // Update appointment status to completed
    await Appointment.findByIdAndUpdate(
      appointmentId,
      { status: 'completed' },
      { new: true }
    );

    console.log('Prescription created successfully:', prescription._id);
    res.status(201).json(prescription);

  } catch (error) {
    console.error('Error creating prescription:', error);
    res.status(500).json({ 
      message: 'Failed to create prescription',
      error: error.message 
    });
  }
});

// GET prescriptions by patient ID
router.get('/patient/:patientId', async (req, res) => {
  try {
    console.log('Fetching prescriptions for patient:', req.params.patientId);
    
    const prescriptions = await Prescription.find({ 
      patientId: req.params.patientId 
    })
    .sort({ createdAt: -1 })
    .populate('appointmentId', 'date time reason');
    
    res.json(prescriptions);
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
    res.status(500).json({ 
      message: 'Error fetching prescriptions',
      error: error.message 
    });
  }
});

// GET single prescription by ID
router.get('/:id', async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('appointmentId', 'date time reason');
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    res.json(prescription);
  } catch (error) {
    console.error('Error fetching prescription:', error);
    res.status(500).json({ message: 'Error fetching prescription' });
  }
});

// UPDATE prescription
router.put('/:id', async (req, res) => {
  try {
    const prescription = await Prescription.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    res.json(prescription);
  } catch (error) {
    console.error('Error updating prescription:', error);
    res.status(500).json({ message: 'Error updating prescription' });
  }
});

// DELETE prescription
router.delete('/:id', async (req, res) => {
  try {
    const prescription = await Prescription.findByIdAndDelete(req.params.id);
    
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    
    res.json({ message: 'Prescription deleted successfully' });
  } catch (error) {
    console.error('Error deleting prescription:', error);
    res.status(500).json({ message: 'Error deleting prescription' });
  }
});

export default router;