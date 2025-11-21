// client/src/pages/Patient/Records.jsx
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { format, parseISO, isToday, isFuture, isPast } from 'date-fns';
import { 
  ArrowLeftIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon as ClockSolidIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  CreditCardIcon,
  BanknotesIcon
} from '@heroicons/react/24/outline';

export default function PatientRecords() {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    axios.get('/api/appointments')
      .then(res => {
        const myAppts = res.data
          .filter(a => a.patientEmail === user.email)
          .sort((a, b) => new Date(b.date) - new Date(a.date));
        setAppointments(myAppts);
        setFilteredAppointments(myAppts);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user.email]);

  // Apply filters
  useEffect(() => {
    let filtered = appointments;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(apt => 
        apt.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.reason.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(apt => apt.status === statusFilter);
    }

    // Payment filter
    if (paymentFilter !== 'all') {
      filtered = filtered.filter(apt => apt.paymentStatus === paymentFilter);
    }

    // Date filter
    if (dateFilter !== 'all') {
      const today = new Date();
      filtered = filtered.filter(apt => {
        const aptDate = parseISO(apt.date);
        switch (dateFilter) {
          case 'today':
            return isToday(aptDate);
          case 'upcoming':
            return isFuture(aptDate) || isToday(aptDate);
          case 'past':
            return isPast(aptDate) && !isToday(aptDate);
          default:
            return true;
        }
      });
    }

    setFilteredAppointments(filtered);
  }, [appointments, searchTerm, statusFilter, paymentFilter, dateFilter]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'cancelled':
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      case 'confirmed':
        return <CheckCircleIcon className="w-5 h-5 text-blue-500" />;
      default:
        return <ClockSolidIcon className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getPaymentStatusColor = (paymentStatus) => {
    switch (paymentStatus) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'refunded':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getPaymentStatusIcon = (paymentStatus) => {
    switch (paymentStatus) {
      case 'paid':
        return <CheckCircleIcon className="w-4 h-4" />;
      case 'failed':
        return <XCircleIcon className="w-4 h-4" />;
      case 'refunded':
        return <BanknotesIcon className="w-4 h-4" />;
      default:
        return <ClockSolidIcon className="w-4 h-4" />;
    }
  };

  const getAppointmentType = (date) => {
    const aptDate = parseISO(date);
    if (isToday(aptDate)) return 'Today';
    if (isFuture(aptDate)) return 'Upcoming';
    return 'Past';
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
      const res = await axios.get('/api/appointments');
      const myAppts = res.data
        .filter(a => a.patientEmail === user.email)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      setAppointments(myAppts);

      alert('Payment successful!');
    } catch (error) {
      alert('Payment failed. Please try again.');
    }
  };

  const stats = {
    total: appointments.length,
    upcoming: appointments.filter(apt => isFuture(parseISO(apt.date)) || isToday(parseISO(apt.date))).length,
    completed: appointments.filter(apt => apt.status === 'completed').length,
    cancelled: appointments.filter(apt => apt.status === 'cancelled').length,
    paid: appointments.filter(apt => apt.paymentStatus === 'paid').length,
    pendingPayment: appointments.filter(apt => apt.paymentStatus === 'pending').length,
    totalSpent: appointments.filter(apt => apt.paymentStatus === 'paid')
      .reduce((sum, apt) => sum + (apt.consultationFee || 500), 0),
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your medical records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-4">
            <Link 
              to="/patient" 
              className="flex items-center text-gray-600 hover:text-gray-900 mr-6"
            >
              <ArrowLeftIcon className="w-5 h-5 mr-2" />
              Back to Dashboard
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Medical Records</h1>
              <p className="text-sm text-gray-500">Your complete appointment history & payments</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Visits</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <CalendarIcon className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Upcoming</p>
                <p className="text-3xl font-bold text-blue-600">{stats.upcoming}</p>
              </div>
              <ClockIcon className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <CheckCircleIcon className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Paid</p>
                <p className="text-3xl font-bold text-green-600">{stats.paid}</p>
              </div>
              <CreditCardIcon className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Payment</p>
                <p className="text-3xl font-bold text-orange-600">{stats.pendingPayment}</p>
              </div>
              <ClockSolidIcon className="w-8 h-8 text-orange-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-purple-600">₹{stats.totalSpent}</p>
              </div>
              <BanknotesIcon className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by doctor name or reason..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Payments</option>
                <option value="paid">Paid</option>
                <option value="pending">Payment Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>

              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="upcoming">Upcoming</option>
                <option value="past">Past</option>
              </select>
            </div>
          </div>
        </div>

        {/* Appointments List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {filteredAppointments.length === 0 ? (
            <div className="text-center py-16">
              <DocumentTextIcon className="w-24 h-24 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {appointments.length === 0 ? 'No appointments yet' : 'No matching records'}
              </h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                {appointments.length === 0 
                  ? 'Your appointment history will appear here once you book your first appointment.'
                  : 'Try adjusting your search or filters to find what you\'re looking for.'
                }
              </p>
              {appointments.length === 0 && (
                <Link 
                  to="/patient/book"
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <CalendarIcon className="w-5 h-5 mr-2" />
                  Book Your First Appointment
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredAppointments.map(apt => (
                <div key={apt._id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <UserIcon className="w-6 h-6 text-blue-600" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 truncate">
                            {apt.doctorName}
                          </h3>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(apt.status)}`}>
                            {getStatusIcon(apt.status)}
                            <span className="ml-1 capitalize">{apt.status || 'pending'}</span>
                          </span>
                        </div>
                        
                        {/* Payment Status */}
                        <div className="flex items-center space-x-3 mb-3">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(apt.paymentStatus)}`}>
                            {getPaymentStatusIcon(apt.paymentStatus)}
                            <span className="ml-1 capitalize">
                              {apt.paymentStatus === 'paid' ? `Paid ₹${apt.consultationFee || 500}` : 
                               apt.paymentStatus === 'pending' ? 'Payment Pending' :
                               apt.paymentStatus || 'Payment Pending'}
                            </span>
                          </span>
                          {apt.paymentDate && (
                            <span className="text-xs text-gray-500">
                              Paid on: {format(new Date(apt.paymentDate), 'MMM dd, yyyy')}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                          <span className="flex items-center">
                            <CalendarIcon className="w-4 h-4 mr-1" />
                            {format(parseISO(apt.date), 'EEEE, MMMM do, yyyy')}
                          </span>
                          <span className="flex items-center">
                            <ClockIcon className="w-4 h-4 mr-1" />
                            {apt.time}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            getAppointmentType(apt.date) === 'Today' 
                              ? 'bg-orange-100 text-orange-800'
                              : getAppointmentType(apt.date) === 'Upcoming'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {getAppointmentType(apt.date)}
                          </span>
                        </div>

                        {apt.reason && (
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-1">Reason for Visit</p>
                            <p className="text-gray-600 text-sm">{apt.reason}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Payment Action */}
                    <div className="flex flex-col items-end space-y-2 ml-4">
                      {apt.paymentStatus === 'pending' && apt.status !== 'cancelled' && (
                        <button
                          onClick={() => handlePayNow(apt._id)}
                          className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                        >
                          <CreditCardIcon className="w-4 h-4 mr-1" />
                          Pay Now
                        </button>
                      )}
                      {(apt.paymentStatus === 'paid' || apt.paymentStatus === 'refunded') && (
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">
                            ₹{apt.consultationFee || 500}
                          </p>
                          <p className="text-xs text-gray-500">
                            {apt.paymentStatus === 'paid' ? 'Paid' : 'Refunded'}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Results Count */}
        {filteredAppointments.length > 0 && (
          <div className="mt-4 text-sm text-gray-600">
            Showing {filteredAppointments.length} of {appointments.length} appointments
          </div>
        )}

        {/* Payment Summary */}
        {appointments.length > 0 && (
          <div className="mt-8 bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-6 text-white">
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <BanknotesIcon className="w-6 h-6 mr-2" />
              Payment Summary
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-sm opacity-90">Total Appointments</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <div>
                <p className="text-sm opacity-90">Paid Appointments</p>
                <p className="text-2xl font-bold">{stats.paid}</p>
              </div>
              <div>
                <p className="text-sm opacity-90">Pending Payments</p>
                <p className="text-2xl font-bold">{stats.pendingPayment}</p>
              </div>
              <div>
                <p className="text-sm opacity-90">Total Amount Paid</p>
                <p className="text-2xl font-bold">₹{stats.totalSpent}</p>
              </div>
            </div>
            {stats.pendingPayment > 0 && (
              <div className="mt-4 p-3 bg-yellow-500 bg-opacity-20 rounded-lg">
                <p className="text-sm">
                  You have {stats.pendingPayment} appointment(s) with pending payments. 
                  Complete payment to secure your appointments.
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}