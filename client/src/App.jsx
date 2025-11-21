// client/src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Sidebar from './components/Sidebar.jsx';
import Login from './pages/Auth/Login.jsx';
import Register from './pages/Auth/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import PatientsList from './pages/Patients/PatientsList.jsx';
import NewPatient from './pages/Patients/NewPatient.jsx';
import PatientDetails from './pages/Patients/PatientDetails.jsx';
import AppointmentsList from './pages/Appointments/AppointmentsList.jsx';
import CalendarView from './pages/Appointments/CalendarView.jsx';
import MedicalRecords from './pages/Records/MedicalRecords.jsx';
import RecordDetails from './pages/Records/RecordDetails.jsx';
import PatientDashboard from './pages/Patient/Dashboard.jsx';
import PatientBookAppointment from './pages/Patient/BookAppointment.jsx';
import PatientRecords from './pages/Patient/Records.jsx';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center"><div className="text-2xl">Loading...</div></div>;
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center"><div className="text-2xl">Loading...</div></div>;
  return user ? <Navigate to="/" replace /> : children;
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) return <div className="h-screen flex items-center justify-center text-2xl">Loading...</div>;

  // PUBLIC PAGES (Login & Register)
  if (!user) {
    return (
      <Routes>
        
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // DOCTOR DASHBOARD — with Sidebar
  if (user.role === 'doctor') {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patients" element={<PatientsList />} />
            <Route path="/patients/new" element={<NewPatient />} />
            <Route path="/patients/:id" element={<PatientDetails />} />
            <Route path="/appointments" element={<AppointmentsList />} />
            <Route path="/calendar" element={<CalendarView />} />
            <Route path="/records" element={<MedicalRecords />} />
            <Route path="/records/:patientId" element={<RecordDetails />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    );
  }

  // PATIENT PORTAL — NO SIDEBAR, FULL SCREEN, BEAUTIFUL
  return (
    <Routes>
      <Route path="/patient" element={<PatientDashboard />} />
      <Route path="/patient/book" element={<PatientBookAppointment />} />
      <Route path="/patient/records" element={<PatientRecords />} />
      <Route path="*" element={<Navigate to="/patient" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}