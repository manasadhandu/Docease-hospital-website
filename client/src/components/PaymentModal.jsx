// client/src/components/PaymentModal.jsx
import { useState } from 'react';
import axios from 'axios';

export default function PaymentModal({ appointment, onClose, onSuccess }) {
  const [processing, setProcessing] = useState(false);

  const handlePayment = async () => {
    setProcessing(true);
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update appointment payment status
      await axios.put(`/api/appointments/${appointment._id}/payment`, {
        paymentStatus: 'paid',
        paymentId: 'pay_' + Math.random().toString(36).substr(2, 9)
      });

      // Create notification
      await axios.post('/api/notifications', {
        user: appointment.patientId,
        type: 'payment',
        title: 'Payment Successful',
        message: `Payment of ₹${appointment.consultationFee} for your appointment has been completed.`,
        relatedId: appointment._id
      });

      onSuccess();
    } catch (err) {
      alert('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full">
        <h2 className="text-2xl font-bold mb-4">Complete Payment</h2>
        <div className="space-y-4">
          <div className="flex justify-between">
            <span>Consultation Fee:</span>
            <span className="font-bold">₹{appointment.consultationFee}</span>
          </div>
          <div className="flex justify-between border-t pt-2">
            <span>Total:</span>
            <span className="font-bold text-lg">₹{appointment.consultationFee}</span>
          </div>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              For demo purposes, this will simulate a successful payment.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 py-3 border border-gray-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={handlePayment}
              disabled={processing}
              className="flex-1 py-3 bg-green-600 text-white rounded-lg disabled:opacity-50"
            >
              {processing ? 'Processing...' : 'Pay Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}