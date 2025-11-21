// server/utils/sendEmail.js
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  // For development only - remove in production
  ...(process.env.NODE_ENV === 'development' && {
    tls: {
      rejectUnauthorized: false
    }
  })
});

export const sendAppointmentEmail = async (to, patientName, doctorName, date, time) => {
  const formattedDate = new Date(date).toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  await transporter.sendMail({
    from: `"DocEase Hospital" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Appointment Confirmed with ${doctorName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <h2 style="color: #007a7a;">Appointment Confirmed</h2>
        <p>Dear <strong>${patientName}</strong>,</p>
        <p>Your appointment has been successfully booked:</p>
        <div style="background: #f0fafa; padding: 15px; border-radius: 8px; margin: 15px 0;">
          <p><strong>Doctor:</strong> ${doctorName}</p>
          <p><strong>Date:</strong> ${formattedDate}</p>
          <p><strong>Time:</strong> ${time}</p>
        </div>
        <p>We look forward to seeing you!</p>
        <p style="color: #666; font-size: 12px;">This is an automated message from DocEase Hospital.</p>
      </div>
    `
  });
};