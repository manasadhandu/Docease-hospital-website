// client/src/pages/Patient/BookAppointment.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { format, addMinutes, isBefore, startOfToday } from 'date-fns';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeftIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
  DocumentTextIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

export default function PatientBookAppointment() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1: Doctor, 2: Date, 3: Time, 4: Reason
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Get all doctors
  useEffect(() => {
    axios.get('/api/auth/doctors')
      .then(res => setDoctors(res.data))
      .catch(() => alert('Failed to load doctors'));
  }, []);

  // When date or doctor changes → fetch booked slots
  useEffect(() => {
    if (!selectedDate || !selectedDoctor) {
      setAvailableSlots([]);
      return;
    }

    setLoading(true);
    axios.get(`/api/appointments/date/${selectedDate}`)
      .then(res => {
        const booked = res.data
          .filter(a => a.doctorName === selectedDoctor)
          .map(a => a.time);

        // Generate 9 AM to 5 PM slots (30 min each)
        const slots = [];
        let current = new Date(selectedDate);
        current.setHours(9, 0, 0, 0); // Start at 9 AM

        while (current.getHours() < 17 || (current.getHours() === 17 && current.getMinutes() === 0)) {
          const timeStr = format(current, 'HH:mm');
          const slotTime = new Date(current);
          
          slots.push({
            time: timeStr,
            available: !booked.includes(timeStr),
            period: current.getHours() < 12 ? 'AM' : 'PM'
          });
          current = addMinutes(current, 30);
        }

        setAvailableSlots(slots);
        setLoading(false);
        if (step === 2) setStep(3); // Move to time selection
      })
      .catch(() => {
        setLoading(false);
        alert('Failed to load available slots');
      });
  }, [selectedDate, selectedDoctor, step]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSlot) return alert('Please select a time slot');

    setSubmitting(true);
    try {
      await axios.post('/api/appointments', {
        patientName: user.name,
        patientEmail: user.email,
        doctorName: selectedDoctor,
        date: selectedDate,
        time: selectedSlot,
        reason,
      });
      
      // Show success message
      setStep(5);
      
      // Redirect after 2 seconds
      setTimeout(() => {
        navigate('/patient');
      }, 2000);
      
    } catch (err) {
      alert(err.response?.data?.message || 'Slot already taken or error occurred');
      setSubmitting(false);
    }
  };

  const getDoctorSpecialty = (doctorName) => {
    // This would ideally come from the doctor's profile
    const specialties = {
      'Dr. Smith': 'Cardiologist',
      'Dr. Johnson': 'Pediatrician', 
      'Dr. Williams': 'Dermatologist',
      'Dr. Brown': 'Orthopedic'
    };
    return specialties[doctorName] || 'General Physician';
  };

  const ProgressBar = () => (
    <div className="flex items-center justify-center mb-8">
      <div className="flex items-center space-x-4">
        {[1, 2, 3, 4].map((stepNumber) => (
          <div key={stepNumber} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step > stepNumber 
                ? 'bg-green-500 text-white' 
                : step === stepNumber
                ? 'bg-blue-600 text-white'
                : 'bg-gray-300 text-gray-600'
            }`}>
              {step > stepNumber ? <CheckCircleIcon className="w-5 h-5" /> : stepNumber}
            </div>
            {stepNumber < 4 && (
              <div className={`w-12 h-1 mx-2 ${
                step > stepNumber ? 'bg-green-500' : 'bg-gray-300'
              }`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );

  if (step === 5) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <CheckCircleIcon className="w-20 h-20 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Appointment Booked!</h1>
          <p className="text-gray-600 mb-6">
            Your appointment with {selectedDoctor} on {format(new Date(selectedDate), 'MMMM do')} at {selectedSlot} has been confirmed.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            You will receive a confirmation email shortly.
          </p>
          <Link 
            to="/patient"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-4">
            <Link 
              to="/patient" 
              className="flex items-center text-gray-600 hover:text-gray-900 mr-6"
            >
              <ArrowLeftIcon className="w-5 h-5 mr-2" />
              Back
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Book Appointment</h1>
              <p className="text-sm text-gray-500">Schedule with our specialist doctors</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ProgressBar />
        
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit}>
            {/* Step 1: Doctor Selection */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <UserIcon className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Select a Doctor</h2>
                  <p className="text-gray-600">Choose from our team of specialist doctors</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {doctors.map(doctor => (
                    <div
                      key={doctor._id}
                      onClick={() => {
                        setSelectedDoctor(doctor.name);
                        setStep(2);
                      }}
                      className="border-2 border-gray-200 rounded-xl p-6 hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-all duration-200"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <UserIcon className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{doctor.name}</h3>
                          <p className="text-sm text-gray-600">{getDoctorSpecialty(doctor.name)}</p>
                        </div>
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" title="Available" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Date Selection */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <CalendarIcon className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Date</h2>
                  <p className="text-gray-600">Choose your preferred appointment date</p>
                </div>

                <div className="text-center mb-6 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    Selected Doctor: <strong>{selectedDoctor}</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Appointment Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={format(new Date(), 'yyyy-MM-dd')}
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
                    required
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    Select a date to see available time slots
                  </p>
                </div>

                <div className="flex justify-between pt-6">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => selectedDate && setStep(3)}
                    disabled={!selectedDate}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next: Choose Time
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Time Selection */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <ClockIcon className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Time</h2>
                  <p className="text-gray-600">Choose your preferred time slot</p>
                </div>

                <div className="text-center mb-6 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    {selectedDoctor} • {format(new Date(selectedDate), 'EEEE, MMMM do')}
                  </p>
                </div>

                {loading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading available slots...</p>
                  </div>
                ) : availableSlots.length > 0 ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-4">
                      Available Time Slots
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {availableSlots.map(slot => (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setSelectedSlot(slot.time)}
                          className={`p-4 rounded-xl border-2 font-medium transition-all duration-200 ${
                            selectedSlot === slot.time
                              ? 'border-blue-500 bg-blue-50 text-blue-700'
                              : slot.available
                              ? 'border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-25'
                              : 'border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          <div className="text-lg font-semibold">{slot.time}</div>
                          <div className="text-xs text-gray-500">{slot.period}</div>
                          {!slot.available && (
                            <div className="text-xs text-red-500 mt-1">Booked</div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <ClockIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p>No available slots for this date.</p>
                    <p className="text-sm mt-2">Please select a different date.</p>
                  </div>
                )}

                <div className="flex justify-between pt-6">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    disabled={!selectedSlot}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next: Add Details
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Reason & Confirmation */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <DocumentTextIcon className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Appointment Details</h2>
                  <p className="text-gray-600">Please provide details for your visit</p>
                </div>

                {/* Appointment Summary */}
                <div className="bg-gray-50 rounded-xl p-6 mb-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Appointment Summary</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Doctor:</span>
                      <span className="font-medium">{selectedDoctor}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Date:</span>
                      <span className="font-medium">{format(new Date(selectedDate), 'EEEE, MMMM do, yyyy')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Time:</span>
                      <span className="font-medium">{selectedSlot}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Patient:</span>
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Reason for Visit
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows="4"
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    placeholder="Please describe your symptoms, concerns, or reason for this appointment..."
                    required
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    This helps the doctor prepare for your visit
                  </p>
                </div>

                <div className="flex justify-between pt-6">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !reason.trim()}
                    className="px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Booking...
                      </>
                    ) : (
                      <>
                        <CheckCircleIcon className="w-5 h-5 mr-2" />
                        Confirm Booking
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}