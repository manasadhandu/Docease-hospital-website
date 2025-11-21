import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { format, isToday, isFuture, parseISO } from 'date-fns';
import { 
  CalendarIcon, 
  UserCircleIcon, 
  PhoneIcon, 
  EnvelopeIcon,
  BellIcon,
  ArrowRightOnRectangleIcon,
  ClockIcon,
  UserGroupIcon,
  DocumentTextIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  CreditCardIcon,
  BanknotesIcon
} from '@heroicons/react/24/outline';

export default function PatientDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [patient, setPatient] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setPatient(user);

 const fetchData = async (user) => {
  try {
    const requests = [
      axios.get('/api/appointments'),
      // These will now work with the mock APIs
      axios.get(`/api/prescriptions/patient/${user._id || 'mock-user-id'}`),
      axios.get(`/api/notifications/${user._id || 'mock-user-id'}`)
    ];

    const [appointmentsRes, prescriptionsRes, notificationsRes] = await Promise.all(requests);

    const myAppts = appointmentsRes.data.filter(a => a.patientEmail === user.email);
    setAppointments(myAppts);
    setPrescriptions(prescriptionsRes.data || []);
    setNotifications(notificationsRes.data || []);
    setLoading(false);
  } catch (error) {
    console.error('Error fetching data:', error);
    // Fallback: try to at least get appointments
    try {
      const appointmentsRes = await axios.get('/api/appointments');
      const myAppts = appointmentsRes.data.filter(a => a.patientEmail === user.email);
      setAppointments(myAppts);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
    }
    setPrescriptions([]);
    setNotifications([]);
    setLoading(false);
  }
};


    fetchData();
  }, []);

  const markAsRead = async (notificationId) => {
    try {
      await axios.put(`/api/notifications/${notificationId}/read`);
      setNotifications(prev => prev.map(n => 
        n._id === notificationId ? { ...n, isRead: true } : n
      ));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await Promise.all(
        notifications.filter(n => !n.isRead).map(n => 
          axios.put(`/api/notifications/${n._id}/read`)
        )
      );
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const upcomingAppointments = appointments.filter(apt => {
    const aptDate = parseISO(apt.date);
    return (isFuture(aptDate) || isToday(aptDate)) && apt.status !== 'cancelled';
  }).slice(0, 3);

  const pendingPayments = appointments.filter(apt => 
    apt.paymentStatus === 'pending' && apt.status !== 'cancelled'
  ).slice(0, 3);

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const currentMeds = prescriptions
    .filter(p => p.isActive)
    .flatMap(p => p.medications || [])
    .slice(0, 3);

  // Payment stats
  const paymentStats = {
    totalPaid: appointments.filter(apt => apt.paymentStatus === 'paid').length,
    pendingPayment: appointments.filter(apt => apt.paymentStatus === 'pending').length,
    totalSpent: appointments.filter(apt => apt.paymentStatus === 'paid')
      .reduce((sum, apt) => sum + (apt.consultationFee || 500), 0),
    upcomingPayments: upcomingAppointments.filter(apt => apt.paymentStatus === 'pending').length
  };

  const handlePayNow = async (appointmentId) => {
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await axios.put(`/api/appointments/${appointmentId}/payment`, {
        paymentStatus: 'paid',
        paymentId: 'pay_' + Math.random().toString(36).substr(2, 9),
        paymentDate: new Date()
      });

      // Refresh appointments
      const appointmentsRes = await axios.get('/api/appointments');
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const myAppts = appointmentsRes.data.filter(a => a.patientEmail === user.email);
      setAppointments(myAppts);

      alert('Payment successful!');
    } catch (error) {
      alert('Payment failed. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">DE</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">DocEase</h1>
                <p className="text-sm text-gray-500">Patient Portal</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors"
                >
                  <BellIcon className="w-6 h-6" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                      <h3 className="font-semibold text-gray-900">Notifications</h3>
                      {unreadCount > 0 && (
                        <button 
                          onClick={markAllAsRead}
                          className="text-sm text-blue-600 hover:text-blue-700"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                          <BellIcon className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                          <p>No notifications yet</p>
                        </div>
                      ) : (
                        notifications.map(notification => (
                          <div
                            key={notification._id}
                            className={`p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${
                              !notification.isRead ? 'bg-blue-50' : ''
                            }`}
                            onClick={() => markAsRead(notification._id)}
                          >
                            <p className="font-medium text-gray-900 text-sm">{notification.title}</p>
                            <p className="text-sm text-gray-600">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-1 flex items-center">
                              <ClockIcon className="w-3 h-3 mr-1" />
                              {format(new Date(notification.createdAt), 'HH:mm')}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile */}
              <div className="flex items-center space-x-3">
                <UserCircleIcon className="w-8 h-8 text-gray-400" />
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{patient?.name}</p>
                  <p className="text-xs text-gray-500">Patient</p>
                </div>
              </div>

              {/* Logout */}
              <button
                onClick={() => {
                  localStorage.clear();
                  window.location.href = '/login';
                }}
                className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                title="Logout"
              >
                <ArrowRightOnRectangleIcon className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Current Medications Sidebar */}
      {currentMeds.length > 0 && (
        <div className="fixed top-20 left-6 bg-white rounded-2xl shadow-lg p-6 max-w-sm z-40">
          <h3 className="font-bold text-lg mb-4 flex items-center">
            <HeartIcon className="w-5 h-5 mr-2 text-green-600" />
            Today's Medications
          </h3>
          <div className="space-y-3">
            {currentMeds.map((med, index) => (
              <div key={index} className="border-l-4 border-green-500 pl-4 py-2">
                <p className="font-semibold text-gray-900">{med.medicineName}</p>
                <p className="text-sm text-gray-600">{med.dosage} • {med.frequency}</p>
                <p className="text-xs text-gray-500 flex items-center mt-1">
                  <ClockIcon className="w-3 h-3 mr-1" />
                  Timing: {med.timing}
                </p>
                {med.instructions && (
                  <p className="text-xs text-gray-500 mt-1">Note: {med.instructions}</p>
                )}
              </div>
            ))}
          </div>
          <Link 
            to="/patient/records" 
            className="block text-center mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            View All Prescriptions →
          </Link>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {patient?.name || 'Patient'}! 👋
          </h1>
          <p className="text-lg text-gray-600">
            We're here to support your health journey. How can we help you today?
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-4">
                <CalendarIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{upcomingAppointments.length}</p>
                <p className="text-sm text-gray-600">Upcoming Appointments</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mr-4">
                <BanknotesIcon className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{paymentStats.totalPaid}</p>
                <p className="text-sm text-gray-600">Paid Appointments</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mr-4">
                <CreditCardIcon className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{paymentStats.pendingPayment}</p>
                <p className="text-sm text-gray-600">Pending Payments</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mr-4">
                <DocumentTextIcon className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{prescriptions.length}</p>
                <p className="text-sm text-gray-600">Prescriptions</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link 
            to="/patient/book" 
            className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 hover:border-blue-200 group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                <CalendarIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Book Appointment</h3>
            <p className="text-sm text-gray-600">Schedule with our specialist doctors</p>
          </Link>

          <Link 
            to="/patient/records" 
            className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 hover:border-green-200 group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-green-200 transition-colors">
                <DocumentTextIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Medical Records</h3>
            <p className="text-sm text-gray-600">View prescriptions & health history</p>
          </Link>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <PhoneIcon className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Emergency</h3>
            <p className="text-2xl font-bold text-red-600 mb-2">Call 108</p>
            <p className="text-xs text-gray-500">24/7 Emergency Helpline</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <UserGroupIcon className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Contact Support</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p className="flex items-center">
                <PhoneIcon className="w-4 h-4 mr-2" />
                +91 9030075874
              </p>
              <p className="flex items-center">
                <EnvelopeIcon className="w-4 h-4 mr-2" />
                care@docease.com
              </p>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Upcoming Appointments */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Upcoming Appointments</h2>
                <Link 
                  to="/patient/book" 
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  View all
                </Link>
              </div>

              {upcomingAppointments.length === 0 ? (
                <div className="text-center py-12">
                  <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming appointments</h3>
                  <p className="text-gray-500 mb-4">Schedule your first appointment with our doctors</p>
                  <Link 
                    to="/patient/book" 
                    className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <CalendarIcon className="w-5 h-5 mr-2" />
                    Book Appointment
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingAppointments.map(apt => (
                    <div key={apt._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-blue-300 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <CalendarIcon className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{apt.doctorName}</h4>
                          <p className="text-sm text-gray-600">
                            {format(parseISO(apt.date), 'MMM dd, yyyy')} at {apt.time}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">Reason: {apt.reason}</p>
                          {/* Payment Status */}
                          <div className="flex items-center space-x-2 mt-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              apt.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                              apt.paymentStatus === 'failed' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {apt.paymentStatus === 'paid' ? `Paid ₹${apt.consultationFee || 500}` : 'Payment Pending'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          apt.status === 'confirmed' 
                            ? 'bg-green-100 text-green-800' 
                            : apt.status === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {apt.status || 'pending'}
                        </span>
                        {apt.paymentStatus === 'pending' && (
                          <button
                            onClick={() => handlePayNow(apt._id)}
                            className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-xs font-medium flex items-center"
                          >
                            <CreditCardIcon className="w-3 h-3 mr-1" />
                            Pay Now
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pending Payments */}
            {pendingPayments.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-yellow-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                    <CreditCardIcon className="w-6 h-6 mr-2 text-yellow-600" />
                    Pending Payments
                  </h2>
                  <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
                    {pendingPayments.length} pending
                  </span>
                </div>

                <div className="space-y-4">
                  {pendingPayments.map(apt => (
                    <div key={apt._id} className="flex items-center justify-between p-4 border border-yellow-200 rounded-xl bg-yellow-50">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                          <CreditCardIcon className="w-6 h-6 text-yellow-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{apt.doctorName}</h4>
                          <p className="text-sm text-gray-600">
                            {format(parseISO(apt.date), 'MMM dd, yyyy')} at {apt.time}
                          </p>
                          <p className="text-sm font-medium text-yellow-700 mt-1">
                            Amount: ₹{apt.consultationFee || 500}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handlePayNow(apt._id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium flex items-center"
                      >
                        <CreditCardIcon className="w-4 h-4 mr-2" />
                        Pay Now
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Health Summary */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Your Health Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Appointments</span>
                  <span className="font-semibold text-gray-900">{appointments.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Upcoming</span>
                  <span className="font-semibold text-blue-600">{upcomingAppointments.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Completed</span>
                  <span className="font-semibold text-green-600">
                    {appointments.filter(apt => apt.status === 'completed').length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Active Medications</span>
                  <span className="font-semibold text-purple-600">{currentMeds.length}</span>
                </div>
                <div className="flex justify-between items-center border-t pt-3">
                  <span className="text-sm text-gray-600 font-medium">Total Spent</span>
                  <span className="font-bold text-green-600">
                    ₹{paymentStats.totalSpent}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-6 text-white">
              <h3 className="font-semibold mb-2 flex items-center">
                <BanknotesIcon className="w-5 h-5 mr-2" />
                Payment Summary
              </h3>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span>Paid Appointments:</span>
                  <span className="font-medium">{paymentStats.totalPaid}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Pending Payments:</span>
                  <span className="font-medium">{paymentStats.pendingPayment}</span>
                </div>
                <div className="flex justify-between text-sm font-medium border-t border-green-500 pt-2">
                  <span>Total Amount Paid:</span>
                  <span>₹{paymentStats.totalSpent}</span>
                </div>
              </div>
              {pendingPayments.length > 0 && (
                <Link 
                  to="/patient/records"
                  className="w-full bg-white text-green-600 py-2 rounded-lg font-medium hover:bg-green-50 transition-colors text-center block text-sm"
                >
                  View Pending Payments
                </Link>
              )}
            </div>

            {prescriptions.length > 0 && (
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
                <h3 className="font-semibold mb-2">Latest Prescription</h3>
                <p className="text-sm opacity-90 mb-4">
                  You have {prescriptions.length} active prescription(s)
                </p>
                <Link 
                  to="/patient/records"
                  className="w-full bg-white text-blue-600 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors text-center block"
                >
                  View Prescriptions
                </Link>
              </div>
            )}

            <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl p-6 text-white">
              <h3 className="font-semibold mb-2">Need Help?</h3>
              <p className="text-sm opacity-90 mb-4">Our support team is here to assist you 24/7</p>
              <button className="w-full bg-white text-purple-600 py-2 rounded-lg font-medium hover:bg-purple-50 transition-colors">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}