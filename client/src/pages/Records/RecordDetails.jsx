import { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeftIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  HomeIcon,
  HeartIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  CalendarIcon,
  ClockIcon,
  CakeIcon
} from '@heroicons/react/24/outline';

export default function RecordDetails() {
  const { patientId } = useParams();
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState('personal');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [patientRes, appointmentsRes] = await Promise.all([
          axios.get(`/api/patients/${patientId}`),
          axios.get('/api/appointments')
        ]);
        
        setPatient(patientRes.data);
        
        // Filter appointments for this patient
        const patientAppointments = appointmentsRes.data.filter(
          apt => apt.patientEmail === patientRes.data.email
        ).sort((a, b) => new Date(b.date) - new Date(a.date));
        
        setAppointments(patientAppointments);
        setLoading(false);
      } catch (err) {
        console.error('Failed to load patient data', err);
        setLoading(false);
      }
    };

    fetchData();
  }, [patientId]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getAppointmentStats = () => {
    const total = appointments.length;
    const completed = appointments.filter(apt => apt.status === 'completed').length;
    const upcoming = appointments.filter(apt => 
      apt.status === 'confirmed' || apt.status === 'pending'
    ).length;
    
    return { total, completed, upcoming };
  };

  if (loading) {
    return (
      <div className="p-8 flex-1 overflow-y-auto">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading medical record...</p>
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
          <h3 className="text-lg font-medium text-gray-900 mb-2">Patient record not found</h3>
          <Link 
            to="/records"
            className="inline-flex items-center text-blue-600 hover:text-blue-700"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Back to Medical Records
          </Link>
        </div>
      </div>
    );
  }

  const stats = getAppointmentStats();

  return (
    <div className="p-8 flex-1 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Link 
            to="/records" 
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Back to Records
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Medical Record</h1>
            <p className="text-gray-600">Complete patient medical information</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3 bg-blue-50 rounded-xl px-4 py-2">
          <UserIcon className="w-5 h-5 text-blue-600" />
          <span className="text-sm font-medium text-blue-800">Patient ID: {patient._id?.slice(-8)}</span>
        </div>
      </div>

      {/* Patient Header Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center">
              <UserIcon className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{patient.name}</h2>
              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                <span className="flex items-center">
                  <CakeIcon className="w-4 h-4 mr-1" />
                  {patient.age} years
                </span>
                <span>{patient.gender}</span>
                {patient.bloodGroup && (
                  <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                    Blood Group: {patient.bloodGroup}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-sm text-gray-500">Last Updated</div>
            <div className="text-sm font-medium text-gray-900">
              {new Date(patient.updatedAt || patient.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6">
            {/* Tabs */}
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6">
                {[
                  { id: 'personal', name: 'Personal Info', icon: UserIcon },
                  { id: 'medical', name: 'Medical History', icon: DocumentTextIcon },
                  { id: 'appointments', name: 'Appointments', icon: CalendarIcon },
                  { id: 'allergies', name: 'Allergies', icon: ExclamationTriangleIcon }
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
              {/* Personal Information Tab */}
              {activeTab === 'personal' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <UserIcon className="w-5 h-5 text-blue-600 mr-2" />
                      Personal Details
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
                        <span className="font-medium text-red-600">{patient.bloodGroup || 'Not specified'}</span>
                      </div>
                    </div>
                  </div>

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

              {/* Medical History Tab */}
              {activeTab === 'medical' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Medical History</h3>
                  <div className="bg-gray-50 rounded-xl p-6 min-h-[200px]">
                    {patient.medicalHistory ? (
                      <div className="prose prose-sm max-w-none">
                        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                          {patient.medicalHistory}
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <DocumentTextIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No medical history recorded for this patient.</p>
                        <p className="text-sm text-gray-400 mt-2">
                          Medical history can be updated in the patient's record.
                        </p>
                      </div>
                    )}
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
                      <p className="text-gray-500 mb-4">No appointments scheduled for this patient.</p>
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
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(apt.status)}`}>
                            {apt.status || 'pending'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Allergies Tab */}
              {activeTab === 'allergies' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Allergies & Sensitivities</h3>
                  <div className="bg-gray-50 rounded-xl p-6 min-h-[200px]">
                    {patient.allergies ? (
                      <div className="prose prose-sm max-w-none">
                        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                          {patient.allergies}
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <HeartIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No known allergies recorded for this patient.</p>
                        <p className="text-sm text-gray-400 mt-2">
                          This patient has no documented allergies or sensitivities.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Appointment Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Appointments</span>
                <span className="font-semibold">{stats.total}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Completed</span>
                <span className="font-semibold text-green-600">{stats.completed}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Upcoming</span>
                <span className="font-semibold text-blue-600">{stats.upcoming}</span>
              </div>
            </div>
          </div>

          {/* Emergency Info */}
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
            <h3 className="font-semibold text-red-900 mb-3 flex items-center">
              <ExclamationTriangleIcon className="w-5 h-5 mr-2" />
              Emergency Information
            </h3>
            <div className="space-y-2 text-sm text-red-800">
              <p><strong>Blood Group:</strong> {patient.bloodGroup || 'Not specified'}</p>
              {patient.allergies && (
                <div>
                  <p><strong>Allergies:</strong></p>
                  <p className="text-xs mt-1">{patient.allergies}</p>
                </div>
              )}
            </div>
          </div>

          {/* Record Actions */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
            <h3 className="font-semibold text-blue-900 mb-3">Record Actions</h3>
            <div className="space-y-2">
              <button className="w-full text-left text-sm text-blue-700 hover:text-blue-800 py-2 px-3 rounded-lg hover:bg-blue-100 transition-colors">
                Print Medical Record
              </button>
              <button className="w-full text-left text-sm text-blue-700 hover:text-blue-800 py-2 px-3 rounded-lg hover:bg-blue-100 transition-colors">
                Export as PDF
              </button>
              <button className="w-full text-left text-sm text-blue-700 hover:text-blue-800 py-2 px-3 rounded-lg hover:bg-blue-100 transition-colors">
                Update Information
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}