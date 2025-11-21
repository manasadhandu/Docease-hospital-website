import { useEffect, useState } from 'react';
import axios from 'axios';
import { format, parseISO, isBefore, isToday } from 'date-fns';
import {
  CalendarIcon,
  ClockIcon,
  UserIcon,
  CheckCircleIcon,
  XCircleIcon,
  EllipsisHorizontalIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  CreditCardIcon
} from '@heroicons/react/24/outline';
import PrescriptionForm from '../../components/PrescriptionForm.jsx';

export default function AppointmentsList() {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    let filtered = appointments;

    if (searchTerm) {
      filtered = filtered.filter(apt =>
        apt.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (apt.reason && apt.reason.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(apt => apt.status === statusFilter);
    }

    if (dateFilter !== 'all') {
      const today = new Date();
      filtered = filtered.filter(apt => {
        const aptDate = parseISO(apt.date);
        switch (dateFilter) {
          case 'today':
            return isToday(aptDate);
          case 'upcoming':
            return !isBefore(aptDate, today) || isToday(aptDate);
          case 'past':
            return isBefore(aptDate, today) && !isToday(aptDate);
          default:
            return true;
        }
      });
    }

    setFilteredAppointments(filtered);
  }, [appointments, searchTerm, statusFilter, dateFilter]);

  const fetchAppointments = async () => {
    try {
      const res = await axios.get('/api/appointments');
      const sortedAppointments = (res.data || []).sort((a, b) =>
        new Date(b.date) - new Date(a.date)
      );
      setAppointments(sortedAppointments);
      setFilteredAppointments(sortedAppointments);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId, newStatus) => {
    setUpdating(appointmentId);
    try {
      const response = await axios.put(`/api/appointments/${appointmentId}`, {
        status: newStatus
      });

      setAppointments(prev => prev.map(apt =>
        apt._id === appointmentId ? { ...apt, status: newStatus } : apt
      ));

      console.log(`Appointment ${newStatus} successfully`);

    } catch (err) {
      console.error('Failed to update appointment:', err);
      const errorMessage = err.response?.data?.message || 'Failed to update appointment status';
      alert(errorMessage);
      await fetchAppointments();
    } finally {
      setUpdating(null);
    }
  };

  const updatePaymentStatus = async (appointmentId, paymentStatus) => {
    setUpdating(appointmentId);
    try {
      const response = await axios.put(`/api/appointments/${appointmentId}/payment`, {
        paymentStatus,
        paymentId: paymentStatus === 'paid' ? 'pay_' + Math.random().toString(36).substr(2, 9) : null,
        paymentDate: paymentStatus === 'paid' ? new Date() : null
      });

      setAppointments(prev => prev.map(apt =>
        apt._id === appointmentId ? { ...response.data } : apt
      ));

      console.log(`Payment status updated to ${paymentStatus}`);
    } catch (err) {
      console.error('Failed to update payment status:', err);
      alert('Failed to update payment status');
    } finally {
      setUpdating(null);
    }
  };

  const completeAppointment = async (appointment) => {
    try {
      await updateAppointmentStatus(appointment._id, 'completed');
      setSelectedAppointment(appointment);
      setShowPrescriptionForm(true);
    } catch (error) {
      console.error('Error completing appointment:', error);
    }
  };

  const handlePrescriptionSuccess = () => {
    setShowPrescriptionForm(false);
    setSelectedAppointment(null);
    fetchAppointments();
  };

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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircleIcon className="w-4 h-4" />;
      case 'completed':
        return <CheckCircleIcon className="w-4 h-4" />;
      case 'cancelled':
        return <XCircleIcon className="w-4 h-4" />;
      default:
        return <EllipsisHorizontalIcon className="w-4 h-4" />;
    }
  };

  const canCompleteAppointment = (appointment) => {
    const appointmentDate = parseISO(appointment.date);
    return (isBefore(appointmentDate, new Date()) || isToday(appointmentDate)) && 
           appointment.status !== 'completed' && 
           appointment.status !== 'cancelled';
  };

  const stats = {
    total: appointments.length,
    pending: appointments.filter(apt => !apt.status || apt.status === 'pending').length,
    confirmed: appointments.filter(apt => apt.status === 'confirmed').length,
    completed: appointments.filter(apt => apt.status === 'completed').length,
    cancelled: appointments.filter(apt => apt.status === 'cancelled').length,
    paid: appointments.filter(apt => apt.paymentStatus === 'paid').length,
    paymentPending: appointments.filter(apt => !apt.paymentStatus || apt.paymentStatus === 'pending').length,
    failed: appointments.filter(apt => apt.paymentStatus === 'failed').length,
    revenue: appointments.filter(apt => apt.paymentStatus === 'paid').reduce((sum, apt) => sum + (apt.consultationFee || 500), 0),
  };

  if (loading) {
    return (
      <div className="p-8 flex-1 overflow-y-auto">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading appointments...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 flex-1 overflow-y-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">All Appointments</h1>
        <p className="text-gray-600">Manage and track all patient appointments</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-sm text-gray-600">Total</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            <p className="text-sm text-gray-600">Pending</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.confirmed}</p>
            <p className="text-sm text-gray-600">Confirmed</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
            <p className="text-sm text-gray-600">Completed</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{stats.paid}</p>
            <p className="text-sm text-gray-600">Paid</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">{stats.paymentPending}</p>
            <p className="text-sm text-gray-600">Payment Pending</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
            <p className="text-sm text-gray-600">Failed</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">₹{stats.revenue}</p>
            <p className="text-sm text-gray-600">Revenue</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search appointments by patient, doctor, or reason..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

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
      {filteredAppointments.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
          <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {appointments.length === 0 ? 'No appointments yet' : 'No appointments found'}
          </h3>
          <p className="text-gray-500">
            {appointments.length === 0
              ? 'Appointments will appear here once patients start booking.'
              : 'Try adjusting your search or filters.'
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((apt) => (
            <div key={apt._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                {/* Appointment Info */}
                <div className="flex-1">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <UserIcon className="w-6 h-6 text-blue-600" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {apt.patientName || 'Unknown Patient'}
                        </h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(apt.status)}`}>
                          {getStatusIcon(apt.status)}
                          <span className="ml-1 capitalize">{apt.status || 'pending'}</span>
                        </span>
                      </div>

                      {/* Payment Status */}
                      <div className="flex items-center space-x-4 mb-3">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(apt.paymentStatus)}`}>
                          <CreditCardIcon className="w-3 h-3 mr-1" />
                          Payment: {apt.paymentStatus || 'pending'}
                        </span>
                        {(apt.paymentStatus === 'paid' || apt.paymentStatus === 'refunded') && (
                          <span className="text-sm text-gray-600 font-medium">
                            Amount: ₹{apt.consultationFee || 500}
                          </span>
                        )}
                        {apt.paymentDate && (
                          <span className="text-xs text-gray-500">
                            Paid on: {format(new Date(apt.paymentDate), 'MMM dd, yyyy')}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div className="space-y-1">
                          <p className="flex items-center">
                            <UserIcon className="w-4 h-4 mr-2" />
                            Doctor: {apt.doctorName || 'Unknown Doctor'}
                          </p>
                          <p className="flex items-center">
                            <CalendarIcon className="w-4 h-4 mr-2" />
                            {format(parseISO(apt.date), 'EEEE, MMMM do, yyyy')}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="flex items-center">
                            <ClockIcon className="w-4 h-4 mr-2" />
                            Time: {apt.time}
                          </p>
                          {apt.patientEmail && (
                            <p>Email: {apt.patientEmail}</p>
                          )}
                        </div>
                      </div>

                      {apt.reason && (
                        <div className="mt-3">
                          <p className="text-sm font-medium text-gray-700">Reason for Visit</p>
                          <p className="text-sm text-gray-600 mt-1">{apt.reason}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row lg:flex-col gap-2 mt-4 lg:mt-0 lg:ml-6">
                  {/* Complete Button */}
                  {canCompleteAppointment(apt) && (
                    <button
                      onClick={() => completeAppointment(apt)}
                      disabled={updating === apt._id}
                      className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                    >
                      {updating === apt._id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <CheckCircleIcon className="w-4 h-4 mr-2" />
                          Complete & Prescribe
                        </>
                      )}
                    </button>
                  )}

                  {/* Payment Actions */}
                  {apt.paymentStatus !== 'paid' && apt.status !== 'cancelled' && (
                    <button
                      onClick={() => updatePaymentStatus(apt._id, 'paid')}
                      disabled={updating === apt._id}
                      className="flex items-center justify-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                    >
                      {updating === apt._id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <CreditCardIcon className="w-4 h-4 mr-2" />
                          Mark as Paid
                        </>
                      )}
                    </button>
                  )}

                  {apt.paymentStatus === 'paid' && (
                    <button
                      onClick={() => updatePaymentStatus(apt._id, 'refunded')}
                      disabled={updating === apt._id}
                      className="flex items-center justify-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                    >
                      {updating === apt._id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <CreditCardIcon className="w-4 h-4 mr-2" />
                          Mark Refunded
                        </>
                      )}
                    </button>
                  )}

                  {/* Cancel Button */}
                  {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                    <button
                      onClick={() => {
                        if (window.confirm('Are you sure you want to cancel this appointment?')) {
                          updateAppointmentStatus(apt._id, 'cancelled');
                        }
                      }}
                      disabled={updating === apt._id}
                      className="flex items-center justify-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                    >
                      {updating === apt._id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <XCircleIcon className="w-4 h-4 mr-2" />
                          Cancel
                        </>
                      )}
                    </button>
                  )}

                  {/* Confirm Button */}
                  {(!apt.status || apt.status === 'pending') && (
                    <button
                      onClick={() => updateAppointmentStatus(apt._id, 'confirmed')}
                      disabled={updating === apt._id}
                      className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                    >
                      {updating === apt._id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <CheckCircleIcon className="w-4 h-4 mr-2" />
                          Confirm
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Results Count */}
      {filteredAppointments.length > 0 && (
        <div className="mt-4 text-sm text-gray-600">
          Showing {filteredAppointments.length} of {appointments.length} appointments
        </div>
      )}

      {/* Prescription Form Modal */}
      {showPrescriptionForm && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <PrescriptionForm 
              appointment={selectedAppointment}
              onSuccess={handlePrescriptionSuccess}
              onClose={() => {
                setShowPrescriptionForm(false);
                setSelectedAppointment(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}