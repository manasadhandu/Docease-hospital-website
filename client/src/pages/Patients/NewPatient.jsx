// client/src/pages/Patients/PatientsList.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  PlusIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  HomeIcon,
  HeartIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

export default function PatientsList() {
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '', 
    age: '', 
    gender: 'Male', 
    phone: '', 
    email: '', 
    address: '', 
    bloodGroup: 'A+', 
    medicalHistory: '', 
    allergies: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const res = await axios.get('/api/patients');
      setPatients(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.age || formData.age < 0 || formData.age > 150) {
      newErrors.age = 'Please enter a valid age';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setFormLoading(true);
    try {
      await axios.post('/api/patients', formData);
      // Reset form and hide it
      setFormData({
        name: '', age: '', gender: 'Male', phone: '', email: '', address: '', 
        bloodGroup: 'A+', medicalHistory: '', allergies: ''
      });
      setShowForm(false);
      setErrors({});
      // Refresh patients list
      await fetchPatients();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding patient');
    } finally {
      setFormLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '', age: '', gender: 'Male', phone: '', email: '', address: '', 
      bloodGroup: 'A+', medicalHistory: '', allergies: ''
    });
    setErrors({});
    setShowForm(false);
  };

  if (loading) {
    return (
      <div className="p-8 flex-1 overflow-y-auto">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading patients...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 flex-1 overflow-y-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
          <p className="text-gray-600">Manage your patient records</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Add Patient
        </button>
      </div>

      {/* Add Patient Form - Inline */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Add New Patient</h2>
            <button
              onClick={resetForm}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input 
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  placeholder="Full name"
                  className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.name ? 'border-red-300' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Age *
                </label>
                <input 
                  name="age"
                  type="number"
                  value={formData.age}
                  onChange={handleFormChange}
                  placeholder="Age"
                  min="0"
                  max="150"
                  className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.age ? 'border-red-300' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.age && (
                  <p className="mt-1 text-sm text-red-600">{errors.age}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleFormChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Blood Group
                </label>
                <select
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleFormChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone *
                </label>
                <input 
                  name="phone"
                  value={formData.phone}
                  onChange={handleFormChange}
                  placeholder="Phone number"
                  className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.phone ? 'border-red-300' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input 
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleFormChange}
                  placeholder="Email address"
                  className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.email ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address
              </label>
              <textarea 
                name="address"
                value={formData.address}
                onChange={handleFormChange}
                placeholder="Full address"
                rows="2"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              />
            </div>

            {/* Medical Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Medical History
                </label>
                <textarea 
                  name="medicalHistory"
                  value={formData.medicalHistory}
                  onChange={handleFormChange}
                  placeholder="Previous conditions, surgeries, etc."
                  rows="3"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Allergies
                </label>
                <textarea 
                  name="allergies"
                  value={formData.allergies}
                  onChange={handleFormChange}
                  placeholder="Known allergies"
                  rows="3"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {formLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Adding...
                  </>
                ) : (
                  <>
                    <PlusIcon className="w-4 h-4 mr-2" />
                    Add Patient
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Patients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {patients.map((patient) => (
          <Link
            key={patient._id}
            to={`/patients/${patient._id}`}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all duration-200 block"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <UserIcon className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{patient.name}</h3>
                  <p className="text-sm text-gray-600">{patient.age} years • {patient.gender}</p>
                </div>
              </div>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                {patient.bloodGroup}
              </span>
            </div>
            
            <div className="space-y-2 text-sm text-gray-600">
              <p className="flex items-center">
                <PhoneIcon className="w-4 h-4 mr-2" />
                {patient.phone}
              </p>
              {patient.email && (
                <p className="flex items-center">
                  <EnvelopeIcon className="w-4 h-4 mr-2" />
                  {patient.email}
                </p>
              )}
            </div>

            {patient.medicalHistory && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500 line-clamp-2">
                  <DocumentTextIcon className="w-3 h-3 inline mr-1" />
                  {patient.medicalHistory}
                </p>
              </div>
            )}
          </Link>
        ))}
      </div>

      {/* Empty State */}
      {patients.length === 0 && !showForm && (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
          <UserIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No patients yet</h3>
          <p className="text-gray-500 mb-6">Get started by adding your first patient</p>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            Add Your First Patient
          </button>
        </div>
      )}
    </div>
  );
}

// import { useState } from 'react';
// import { useNavigate, Link } from 'react-router-dom';
// import axios from 'axios';
// import { 
//   ArrowLeftIcon,
//   UserIcon,
//   PhoneIcon,
//   EnvelopeIcon,
//   HomeIcon,
//   HeartIcon,
//   DocumentTextIcon,
//   ExclamationTriangleIcon
// } from '@heroicons/react/24/outline';

// export default function NewPatient() {
//   const [formData, setFormData] = useState({
//     name: '', 
//     age: '', 
//     gender: 'Male', 
//     phone: '', 
//     email: '', 
//     address: '', 
//     bloodGroup: 'A+', 
//     medicalHistory: '', 
//     allergies: ''
//   });
//   const [loading, setLoading] = useState(false);
//   const [errors, setErrors] = useState({});
//   const navigate = useNavigate();

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData({ ...formData, [name]: value });
//     // Clear error when user starts typing
//     if (errors[name]) {
//       setErrors({ ...errors, [name]: '' });
//     }
//   };

//   const validateForm = () => {
//     const newErrors = {};

//     if (!formData.name.trim()) {
//       newErrors.name = 'Name is required';
//     }

//     if (!formData.age || formData.age < 0 || formData.age > 150) {
//       newErrors.age = 'Please enter a valid age';
//     }

//     if (!formData.phone.trim()) {
//       newErrors.phone = 'Phone number is required';
//     } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
//       newErrors.phone = 'Please enter a valid 10-digit phone number';
//     }

//     if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
//       newErrors.email = 'Please enter a valid email address';
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
//     if (!validateForm()) {
//       return;
//     }

//     setLoading(true);
//     try {
//       await axios.post('/api/patients', formData);
//       navigate('/patients');
//     } catch (err) {
//       alert(err.response?.data?.message || 'Error adding patient');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="p-8 flex-1 overflow-y-auto">
//       {/* Header */}
//       <div className="flex items-center mb-8">
//         <Link 
//           to="/patients" 
//           className="flex items-center text-gray-600 hover:text-gray-900 mr-6"
//         >
//           <ArrowLeftIcon className="w-5 h-5 mr-2" />
//           Back to Patients
//         </Link>
//         <div>
//           <h1 className="text-3xl font-bold text-gray-900">Add New Patient</h1>
//           <p className="text-gray-600">Register a new patient in the system</p>
//         </div>
//       </div>

//       <div className="max-w-4xl mx-auto">
//         <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
//           {/* Personal Information Section */}
//           <div className="mb-8">
//             <div className="flex items-center mb-6">
//               <UserIcon className="w-6 h-6 text-blue-600 mr-3" />
//               <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
//             </div>
            
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Full Name *
//                 </label>
//                 <input 
//                   name="name"
//                   value={formData.name}
//                   onChange={handleChange}
//                   placeholder="Enter patient's full name"
//                   className={`w-full p-4 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
//                     errors.name ? 'border-red-300' : 'border-gray-300'
//                   }`}
//                   required
//                 />
//                 {errors.name && (
//                   <p className="mt-1 text-sm text-red-600 flex items-center">
//                     <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
//                     {errors.name}
//                   </p>
//                 )}
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Age *
//                 </label>
//                 <input 
//                   name="age"
//                   type="number"
//                   value={formData.age}
//                   onChange={handleChange}
//                   placeholder="Age"
//                   min="0"
//                   max="150"
//                   className={`w-full p-4 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
//                     errors.age ? 'border-red-300' : 'border-gray-300'
//                   }`}
//                   required
//                 />
//                 {errors.age && (
//                   <p className="mt-1 text-sm text-red-600 flex items-center">
//                     <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
//                     {errors.age}
//                   </p>
//                 )}
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Gender *
//                 </label>
//                 <select
//                   name="gender"
//                   value={formData.gender}
//                   onChange={handleChange}
//                   className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                 >
//                   <option value="Male">Male</option>
//                   <option value="Female">Female</option>
//                   <option value="Other">Other</option>
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Blood Group
//                 </label>
//                 <select
//                   name="bloodGroup"
//                   value={formData.bloodGroup}
//                   onChange={handleChange}
//                   className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                 >
//                   <option value="A+">A+</option>
//                   <option value="A-">A-</option>
//                   <option value="B+">B+</option>
//                   <option value="B-">B-</option>
//                   <option value="AB+">AB+</option>
//                   <option value="AB-">AB-</option>
//                   <option value="O+">O+</option>
//                   <option value="O-">O-</option>
//                 </select>
//               </div>
//             </div>
//           </div>

//           {/* Contact Information Section */}
//           <div className="mb-8">
//             <div className="flex items-center mb-6">
//               <PhoneIcon className="w-6 h-6 text-green-600 mr-3" />
//               <h2 className="text-xl font-semibold text-gray-900">Contact Information</h2>
//             </div>
            
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Phone Number *
//                 </label>
//                 <input 
//                   name="phone"
//                   value={formData.phone}
//                   onChange={handleChange}
//                   placeholder="Enter 10-digit phone number"
//                   className={`w-full p-4 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
//                     errors.phone ? 'border-red-300' : 'border-gray-300'
//                   }`}
//                   required
//                 />
//                 {errors.phone && (
//                   <p className="mt-1 text-sm text-red-600 flex items-center">
//                     <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
//                     {errors.phone}
//                   </p>
//                 )}
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Email Address
//                 </label>
//                 <input 
//                   name="email"
//                   type="email"
//                   value={formData.email}
//                   onChange={handleChange}
//                   placeholder="Enter email address"
//                   className={`w-full p-4 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
//                     errors.email ? 'border-red-300' : 'border-gray-300'
//                   }`}
//                 />
//                 {errors.email && (
//                   <p className="mt-1 text-sm text-red-600 flex items-center">
//                     <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
//                     {errors.email}
//                   </p>
//                 )}
//               </div>
//             </div>

//             <div className="mt-6">
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 <HomeIcon className="w-4 h-4 inline mr-2 text-gray-400" />
//                 Address
//               </label>
//               <textarea 
//                 name="address"
//                 value={formData.address}
//                 onChange={handleChange}
//                 placeholder="Enter complete address"
//                 rows="3"
//                 className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
//               />
//             </div>
//           </div>

//           {/* Medical Information Section */}
//           <div className="mb-8">
//             <div className="flex items-center mb-6">
//               <HeartIcon className="w-6 h-6 text-red-600 mr-3" />
//               <h2 className="text-xl font-semibold text-gray-900">Medical Information</h2>
//             </div>
            
//             <div className="grid grid-cols-1 gap-6">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   <DocumentTextIcon className="w-4 h-4 inline mr-2 text-gray-400" />
//                   Medical History
//                 </label>
//                 <textarea 
//                   name="medicalHistory"
//                   value={formData.medicalHistory}
//                   onChange={handleChange}
//                   placeholder="Previous medical conditions, surgeries, chronic illnesses, etc."
//                   rows="4"
//                   className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   <ExclamationTriangleIcon className="w-4 h-4 inline mr-2 text-gray-400" />
//                   Allergies
//                 </label>
//                 <textarea 
//                   name="allergies"
//                   value={formData.allergies}
//                   onChange={handleChange}
//                   placeholder="Known allergies to medications, food, environmental factors, etc."
//                   rows="3"
//                   className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Form Actions */}
//           <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
//             <Link
//               to="/patients"
//               className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
//             >
//               Cancel
//             </Link>
//             <button
//               type="submit"
//               disabled={loading}
//               className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
//             >
//               {loading ? (
//                 <>
//                   <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
//                   Adding Patient...
//                 </>
//               ) : (
//                 <>
//                   <UserIcon className="w-5 h-5 mr-2" />
//                   Add Patient
//                 </>
//               )}
//             </button>
//           </div>
//         </form>

//         {/* Required Fields Note */}
//         <div className="mt-4 text-sm text-gray-500 flex items-center">
//           <ExclamationTriangleIcon className="w-4 h-4 mr-2 text-gray-400" />
//           Fields marked with * are required
//         </div>
//       </div>
//     </div>
//   );
// }