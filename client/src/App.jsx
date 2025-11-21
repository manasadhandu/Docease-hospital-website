// client/src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import LandingPage from './pages/LandingPage';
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        {/* Public routes */}
        <Route 
          path="/" 
          element={!user ? <LandingPage /> : <Navigate to="/patient" />} 
        />
        <Route 
          path="/login" 
          element={!user ? <Login /> : <Navigate to="/patient" />} 
        />
        <Route 
          path="/register" 
          element={!user ? <Register /> : <Navigate to="/patient" />} 
        />
        
        {/* Protected routes */}
        <Route 
          path="/patient/*" 
          element={user ? <PatientLayout /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/doctor/*" 
          element={user ? <DoctorLayout /> : <Navigate to="/login" />} 
        />
        
        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
