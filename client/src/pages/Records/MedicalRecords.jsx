import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  UserIcon,
  PhoneIcon,
  CalendarIcon,
  DocumentTextIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ClockIcon,
  HeartIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline';

export default function MedicalRecords() {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [patientStats, setPatientStats] = useState({
    total: 0,
    male: 0,
    female: 0,
    recent: 0
  });

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const res = await axios.get('/api/patients');
        setPatients(res.data);
        setFilteredPatients(res.data);
        
        // Calculate stats
        const maleCount = res.data.filter(p => p.gender === 'Male').length;
        const femaleCount = res.data.filter(p => p.gender === 'Female').length;
        const otherCount = res.data.filter(p => p.gender === 'Other').length;
        
        setPatientStats({
          total: res.data.length,
          male: maleCount,
          female: femaleCount,
          other: otherCount,
          recent: res.data.length // For demo, all are considered recent
        });
        
        setLoading(false);
      } catch (err) {
        console.error('Failed to load patients', err);
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  // Apply filters
  useEffect(() => {
    let filtered = patients;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(patient => 
        patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.phone.includes(searchTerm) ||
        (patient.email && patient.email.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Gender filter
    if (genderFilter !== 'all') {
      filtered = filtered.filter(patient => patient.gender === genderFilter);
    }

    setFilteredPatients(filtered);
  }, [patients, searchTerm, genderFilter]);

  const getLastVisit = (patient) => {
    // This would ideally come from appointment data
    // For now, using a placeholder
    return '2 days ago';
  };

  if (loading) {
    return (
      <div className="p-8 flex-1 overflow-y-auto">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading medical records...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 flex-1 overflow-y-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Medical Records</h1>
        <p className="text-gray-600">Access and manage patient medical information</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Patients</p>
              <p className="text-3xl font-bold text-gray-900">{patientStats.total}</p>
            </div>
            <UserIcon className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Male</p>
              <p className="text-3xl font-bold text-blue-600">{patientStats.male}</p>
            </div>
            <UserIcon className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Female</p>
              <p className="text-3xl font-bold text-pink-600">{patientStats.female}</p>
            </div>
            <UserIcon className="w-8 h-8 text-pink-600" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Recent</p>
              <p className="text-3xl font-bold text-green-600">{patientStats.recent}</p>
            </div>
            <ClockIcon className="w-8 h-8 text-green-600" />
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search patients by name, phone, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Gender Filter */}
          <div className="flex gap-4">
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Patients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPatients.map(patient => (
          <Link
            key={patient._id}
            to={`/records/${patient._id}`}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all duration-200 block group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <UserIcon className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {patient.name}
                  </h3>
                  <p className="text-sm text-gray-600">{patient.age} years • {patient.gender}</p>
                </div>
              </div>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                patient.bloodGroup ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {patient.bloodGroup || 'No BG'}
              </span>
            </div>
            
            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <p className="flex items-center">
                <PhoneIcon className="w-4 h-4 mr-2" />
                {patient.phone}
              </p>
              {patient.email && (
                <p className="flex items-center">
                  <EnvelopeIcon className="w-4 h-4 mr-2" />
                  <span className="truncate">{patient.email}</span>
                </p>
              )}
            </div>

            {/* Medical Information Preview */}
            <div className="space-y-3 pt-4 border-t border-gray-100">
              {patient.medicalHistory && (
                <div className="flex items-start space-x-2">
                  <DocumentTextIcon className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-gray-700">Medical History</p>
                    <p className="text-xs text-gray-500 line-clamp-2">
                      {patient.medicalHistory}
                    </p>
                  </div>
                </div>
              )}

              {patient.allergies && (
                <div className="flex items-start space-x-2">
                  <HeartIcon className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-gray-700">Allergies</p>
                    <p className="text-xs text-gray-500 line-clamp-2">
                      {patient.allergies}
                    </p>
                  </div>
                </div>
              )}

              {/* Last Visit */}
              <div className="flex items-center space-x-2 text-xs text-gray-500">
                <CalendarIcon className="w-4 h-4" />
                <span>Last visit: {getLastVisit(patient)}</span>
              </div>
            </div>

            {/* View Record CTA */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">View full record</span>
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <DocumentTextIcon className="w-3 h-3 text-blue-600" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Empty State */}
      {filteredPatients.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
          <DocumentTextIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {patients.length === 0 ? 'No medical records yet' : 'No patients found'}
          </h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            {patients.length === 0 
              ? 'Patient medical records will appear here once you start adding patients to the system.'
              : 'Try adjusting your search or filters to find what you\'re looking for.'
            }
          </p>
          {patients.length === 0 && (
            <Link 
              to="/patients"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <UserIcon className="w-5 h-5 mr-2" />
              Go to Patients
            </Link>
          )}
        </div>
      )}

      {/* Results Count */}
      {filteredPatients.length > 0 && (
        <div className="mt-4 text-sm text-gray-600">
          Showing {filteredPatients.length} of {patients.length} medical records
        </div>
      )}
    </div>
  );
}