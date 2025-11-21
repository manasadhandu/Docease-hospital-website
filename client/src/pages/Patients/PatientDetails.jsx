import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeftIcon,
  CalendarIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  HomeIcon,
  HeartIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import BookAppointmentModal from '../../components/BookAppointmentModal.jsx';

export default function PatientDetails() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [patientRes, appointmentsRes] = await Promise.all([
          axios.get(`/api/patients/${id}`),
          axios.get('/api/appointments')
        ]);
        
        setPatient(patientRes.data);
        
        // Filter appointments for this patient
        const patientAppointments = appointmentsRes.data.filter(
          apt => apt.patientEmail === patientRes.data.email
        );
        setAppointments(patientAppointments);
        
        setLoading(false);
      } catch (err) {
        console.error('Failed to load patient data', err);
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex-1 overflow-y-auto">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading patient details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="p-8 flex-1 overflow-y-auto">
        <div className="text-center py-16">
          <UserIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Patient not found</h3>
          <Link 
            to="/patients"
            className="inline-flex items-center text-blue-600 hover:text-blue-700"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Back to Patients
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 flex-1 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Link 
            to="/patients" 
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Back to Patients
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{patient.name}</h1>
            <p className="text-gray-600">Patient ID: {patient._id?.slice(-8)}</p>
          </div>
        </div>
        
        <button 
          onClick={() => setModalOpen(true)}
          className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
        >
          <CalendarIcon className="w-5 h-5 mr-2" />
          Book Appointment
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', name: 'Overview', icon: UserIcon },
              { id: 'appointments', name: 'Appointments', icon: CalendarIcon },
              { id: 'medical', name: 'Medical', icon: DocumentTextIcon }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4 mr-2" />
                {tab.name}
                {tab.id === 'appointments' && appointments.length > 0 && (
                  <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                    {appointments.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <UserIcon className="w-5 h-5 text-blue-600 mr-2" />
                  Personal Information
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between py-3 border-b border-gray-100">
                    <span className="text-gray-600">Age</span>
                    <span className="font-medium">{patient.age} years</span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-gray-100">
                    <span className="text-gray-600">Gender</span>
                    <span className="font-medium">{patient.gender}</span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-gray-100">
                    <span className="text-gray-600">Blood Group</span>
                    <span className="font-medium text-red-600">{patient.bloodGroup}</span>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <PhoneIcon className="w-5 h-5 text-green-600 mr-2" />
                  Contact Information
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between py-3 border-b border-gray-100">
                    <span className="text-gray-600 flex items-center">
                      <PhoneIcon className="w-4 h-4 mr-2" />
                      Phone
                    </span>
                    <span className="font-medium">{patient.phone}</span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-gray-100">
                    <span className="text-gray-600 flex items-center">
                      <EnvelopeIcon className="w-4 h-4 mr-2" />
                      Email
                    </span>
                    <span className="font-medium">{patient.email || 'Not provided'}</span>
                  </div>
                  {patient.address && (
                    <div className="py-3 border-b border-gray-100">
                      <span className="text-gray-600 flex items-start mb-2">
                        <HomeIcon className="w-4 h-4 mr-2 mt-0.5" />
                        Address
                      </span>
                      <p className="font-medium text-sm">{patient.address}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Appointments Tab */}
          {activeTab === 'appointments' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Appointment History</h3>
              {appointments.length === 0 ? (
                <div className="text-center py-12">
                  <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">No appointments scheduled yet</p>
                  <button 
                    onClick={() => setModalOpen(true)}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <CalendarIcon className="w-4 h-4 mr-2" />
                    Schedule First Appointment
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {appointments.map(apt => (
                    <div key={apt._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-blue-300 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                          <CalendarIcon className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{apt.doctorName}</h4>
                          <p className="text-sm text-gray-600 flex items-center">
                            <ClockIcon className="w-4 h-4 mr-1" />
                            {new Date(apt.date).toLocaleDateString()} at {apt.time}
                          </p>
                          {apt.reason && (
                            <p className="text-xs text-gray-500 mt-1">Reason: {apt.reason}</p>
                          )}
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(apt.status)}`}>
                        {apt.status || 'pending'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Medical Tab */}
          {activeTab === 'medical' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Medical History */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <DocumentTextIcon className="w-5 h-5 text-purple-600 mr-2" />
                  Medical History
                </h3>
                <div className="bg-gray-50 rounded-xl p-4 min-h-[120px]">
                  {patient.medicalHistory ? (
                    <p className="text-gray-700 whitespace-pre-wrap">{patient.medicalHistory}</p>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No medical history recorded</p>
                  )}
                </div>
              </div>

              {/* Allergies */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <ExclamationTriangleIcon className="w-5 h-5 text-red-600 mr-2" />
                  Allergies
                </h3>
                <div className="bg-gray-50 rounded-xl p-4 min-h-[120px]">
                  {patient.allergies ? (
                    <p className="text-gray-700 whitespace-pre-wrap">{patient.allergies}</p>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No known allergies</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Appointments</p>
              <p className="text-2xl font-bold text-gray-900">{appointments.length}</p>
            </div>
            <CalendarIcon className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-green-600">
                {appointments.filter(apt => apt.status === 'completed').length}
              </p>
            </div>
            <HeartIcon className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Upcoming</p>
              <p className="text-2xl font-bold text-blue-600">
                {appointments.filter(apt => 
                  apt.status === 'confirmed' || apt.status === 'pending'
                ).length}
              </p>
            </div>
            <ClockIcon className="w-8 h-8 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Book Appointment Modal */}
      <BookAppointmentModal
        patient={patient}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onBooked={() => {
          setModalOpen(false);
          // Refresh appointments data
          window.location.reload(); // Simple refresh for demo
        }}
      />
    </div>
  );
}