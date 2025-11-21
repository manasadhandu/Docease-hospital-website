// server/routes/appointments.js
import express from 'express';
import Appointment from '../models/Appointment.js';
import { sendAppointmentEmail } from '../utils/sendEmail.js';

const router = express.Router();

// GET all appointments
router.get('/', async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ date: 1, time: 1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET appointments by date
router.get('/date/:date', async (req, res) => {
  try {
    const appointments = await Appointment.find({ date: req.params.date });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET single appointment by ID
router.get('/:id', async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// CREATE new appointment
router.post('/', async (req, res) => {
  try {
    const { patientName, patientEmail, doctorName, date, time, reason, consultationFee } = req.body;

    const appointment = new Appointment({ 
      patientName, 
      patientEmail, 
      doctorName, 
      date, 
      time, 
      reason,
      consultationFee: consultationFee || 500,
      paymentStatus: 'pending'
    });
    
    await appointment.save();

    // Try to send email
    if (patientEmail) {
      try {
        await sendAppointmentEmail(patientEmail, patientName, doctorName, date, time);
      } catch (emailError) {
        console.log('Email error:', emailError);
      }
    }

    res.status(201).json(appointment);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'This time slot is already booked. Please choose another time.' });
    }
    console.log(err);
    res.status(500).json({ message: 'Failed to book appointment' });
  }
});

// UPDATE appointment status
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    
    // Validate status
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json(appointment);
  } catch (err) {
    console.error('Update appointment error:', err);
    res.status(500).json({ message: 'Failed to update appointment' });
  }
});

// UPDATE appointment payment status - ADD THIS ROUTE
router.put('/:id/payment', async (req, res) => {
  try {
    const { paymentStatus, paymentId, paymentDate } = req.body;
    
    // Validate payment status
    const validPaymentStatuses = ['pending', 'paid', 'failed', 'refunded'];
    if (paymentStatus && !validPaymentStatuses.includes(paymentStatus)) {
      return res.status(400).json({ message: 'Invalid payment status' });
    }

    const updateData = {
      paymentStatus,
      ...(paymentId && { paymentId }),
      ...(paymentDate && { paymentDate }),
      // Auto-confirm appointment when payment is completed
      ...(paymentStatus === 'paid' && { status: 'confirmed' })
    };

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    console.log('Payment updated for appointment:', appointment._id, 'Status:', paymentStatus);
    res.json(appointment);
  } catch (err) {
    console.error('Update payment error:', err);
    res.status(500).json({ message: 'Failed to update payment status', error: err.message });
  }
});

// DELETE appointment
router.delete('/:id', async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.json({ message: 'Appointment deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update appointment with diagnosis and recommendations
router.put('/:id/complete', async (req, res) => {
  try {
    const { diagnosis, recommendations, followUpRequired, followUpDate, urgency } = req.body;
    
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { 
        status: 'completed',
        diagnosis,
        recommendations,
        followUpRequired,
        followUpDate,
        urgency
      },
      { new: true }
    );

    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: 'Failed to complete appointment' });
  }
});

export default router;