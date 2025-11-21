// server/routes/test.js
import express from 'express';
import { sendAppointmentEmail } from '../utils/sendEmail.js';

const router = express.Router();

// TEST EMAIL ENDPOINT
router.get('/test-email', async (req, res) => {
  try {
    const success = await sendAppointmentEmail(
      'test@example.com', 
      'Test Patient', 
      'Dr. Smith', 
      '2024-01-15', 
      '10:00'
    );
    
    if (success) {
      res.json({ message: 'Test email sent successfully!' });
    } else {
      res.status(500).json({ message: 'Failed to send test email' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Email error: ' + error.message });
  }
});

export default router;