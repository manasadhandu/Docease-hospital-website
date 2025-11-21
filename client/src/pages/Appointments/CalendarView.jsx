import { useEffect, useState } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import axios from 'axios';
import { 
  CalendarIcon,
  EyeIcon,
  EyeSlashIcon,
  FunnelIcon,
  UserGroupIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

// Import CSS
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales: { 'en-US': enUS },
});

export default function CalendarView() {
  const [events, setEvents] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('month');
  const [date, setDate] = useState(new Date());
  const [showFilters, setShowFilters] = useState(false);
  const [doctorFilter, setDoctorFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [doctors, setDoctors] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showDateModal, setShowDateModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appointmentsRes, doctorsRes] = await Promise.all([
          axios.get('/api/appointments'),
          axios.get('/api/auth/doctors')
        ]);
        
        setAppointments(appointmentsRes.data);
        setDoctors(doctorsRes.data);
        
        // Group appointments by date for the month view
        const appointmentsByDate = {};
        appointmentsRes.data.forEach(app => {
          const dateKey = app.date; // YYYY-MM-DD format
          if (!appointmentsByDate[dateKey]) {
            appointmentsByDate[dateKey] = [];
          }
          appointmentsByDate[dateKey].push(app);
        });

        // Create events for each date with appointment count
        const formattedEvents = Object.entries(appointmentsByDate).map(([dateKey, dateAppointments]) => ({
          id: dateKey,
          title: `${dateAppointments.length} appointment${dateAppointments.length > 1 ? 's' : ''}`,
          start: new Date(dateKey),
          end: new Date(dateKey),
          allDay: true,
          count: dateAppointments.length,
          appointments: dateAppointments,
          resource: { date: dateKey, appointments: dateAppointments }
        }));
        
        setEvents(formattedEvents);
        setLoading(false);
      } catch (err) {
        console.error('Failed to load appointments', err);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Apply filters to events
  const filteredEvents = events.map(event => {
    const filteredAppointments = event.appointments.filter(app => {
      if (doctorFilter !== 'all' && app.doctorName !== doctorFilter) {
        return false;
      }
      if (statusFilter !== 'all' && app.status !== statusFilter) {
        return false;
      }
      return true;
    });

    return {
      ...event,
      count: filteredAppointments.length,
      appointments: filteredAppointments,
      title: `${filteredAppointments.length} appointment${filteredAppointments.length !== 1 ? 's' : ''}`,
      resource: { ...event.resource, appointments: filteredAppointments }
    };
  }).filter(event => event.count > 0);

  const getEventStyle = (event) => {
    const baseStyle = {
      borderRadius: '8px',
      border: 'none',
      color: 'white',
      padding: '4px 8px',
      fontSize: '12px',
      fontWeight: '600',
      textAlign: 'center',
      cursor: 'pointer',
      width: '32px',
      height: '32px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '2px auto',
    };

    // Color based on number of appointments
    if (event.count >= 5) {
      return { ...baseStyle, backgroundColor: '#ef4444' }; // red-500
    } else if (event.count >= 3) {
      return { ...baseStyle, backgroundColor: '#f59e0b' }; // yellow-500
    } else {
      return { ...baseStyle, backgroundColor: '#10b981' }; // green-500
    }
  };

  const EventComponent = ({ event }) => (
    <div 
      className="flex items-center justify-center w-8 h-8 rounded-full text-white text-sm font-semibold cursor-pointer hover:opacity-80 transition-opacity"
      style={{
        backgroundColor: event.count >= 5 ? '#ef4444' : event.count >= 3 ? '#f59e0b' : '#10b981'
      }}
      title={`${event.count} appointment${event.count !== 1 ? 's' : ''} on ${format(event.start, 'MMM d')}`}
    >
      {event.count}
    </div>
  );

  const handleSelectEvent = (event) => {
    setSelectedDate({
      date: event.start,
      appointments: event.appointments
    });
    setShowDateModal(true);
  };

  const handleSelectSlot = ({ start }) => {
    // Find appointments for the selected date
    const dateKey = format(start, 'yyyy-MM-dd');
    const dateAppointments = appointments.filter(app => app.date === dateKey);
    
    if (dateAppointments.length > 0) {
      setSelectedDate({
        date: start,
        appointments: dateAppointments
      });
      setShowDateModal(true);
    }
  };

  const todayEvents = filteredEvents.filter(event => 
    event.start.toDateString() === new Date().toDateString()
  );

  const getAppointmentsForSelectedDate = () => {
    if (!selectedDate) return [];
    return selectedDate.appointments;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'completed':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex-1 overflow-y-auto">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading calendar...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 flex-1 overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Appointment Calendar</h1>
          <p className="text-gray-600">Click on dates to view appointment details</p>
        </div>
        
        <div className="flex items-center space-x-4 mt-4 lg:mt-0">
          {/* Today's Events Badge */}
          <div className="bg-blue-50 rounded-xl px-4 py-2 border border-blue-200">
            <div className="flex items-center space-x-2">
              <CalendarIcon className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">
                {todayEvents.length > 0 ? todayEvents[0].count : 0} today
              </span>
            </div>
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <FunnelIcon className="w-4 h-4 mr-2" />
            Filters
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Doctor
              </label>
              <select
                value={doctorFilter}
                onChange={(e) => setDoctorFilter(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Doctors</option>
                {doctors.map(doctor => (
                  <option key={doctor._id} value={doctor.name}>
                    {doctor.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setDoctorFilter('all');
                  setStatusFilter('all');
                }}
                className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Calendar Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Dates</p>
              <p className="text-2xl font-bold text-gray-900">{events.length}</p>
            </div>
            <CalendarIcon className="w-8 h-8 text-gray-400" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Appointments</p>
              <p className="text-2xl font-bold text-blue-600">
                {appointments.length}
              </p>
            </div>
            <UserGroupIcon className="w-8 h-8 text-blue-400" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Busiest Day</p>
              <p className="text-2xl font-bold text-orange-600">
                {events.length > 0 ? Math.max(...events.map(e => e.count)) : 0}
              </p>
            </div>
            <EyeIcon className="w-8 h-8 text-orange-400" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg per Day</p>
              <p className="text-2xl font-bold text-green-600">
                {events.length > 0 ? (appointments.length / events.length).toFixed(1) : 0}
              </p>
            </div>
            <EyeSlashIcon className="w-8 h-8 text-green-400" />
          </div>
        </div>
      </div>

      {/* Calendar Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="h-[600px] lg:h-[700px]">
          <Calendar
            localizer={localizer}
            events={filteredEvents}
            startAccessor="start"
            endAccessor="end"
            views={['month', 'week', 'day', 'agenda']}
            view={view}
            date={date}
            onView={setView}
            onNavigate={setDate}
            onSelectEvent={handleSelectEvent}
            onSelectSlot={handleSelectSlot}
            selectable
            popup
            eventPropGetter={getEventStyle}
            components={{
              event: EventComponent
            }}
            messages={{
              next: "Next",
              previous: "Prev",
              today: "Today",
              month: "Month",
              week: "Week",
              day: "Day",
              agenda: "Agenda",
              date: "Date",
              time: "Time",
              event: "Event",
              noEventsInRange: "No appointments in this range",
              showMore: total => `+${total} more`
            }}
            style={{ 
              height: '100%',
              fontFamily: 'inherit'
            }}
          />
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span>1-2 appointments</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          <span>3-4 appointments</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span>5+ appointments</span>
        </div>
      </div>

      {/* Date Details Modal */}
      {showDateModal && selectedDate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                Appointments on {format(selectedDate.date, 'EEEE, MMMM d, yyyy')}
              </h2>
              <button
                onClick={() => setShowDateModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {getAppointmentsForSelectedDate().length === 0 ? (
                <div className="text-center py-8">
                  <CalendarIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No appointments for this date</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {getAppointmentsForSelectedDate().map(appointment => (
                    <div key={appointment._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-gray-900">{appointment.patientName}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                            {appointment.status || 'pending'}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <p>With Dr. {appointment.doctorName}</p>
                          <p className="flex items-center">
                            <CalendarIcon className="w-4 h-4 mr-1" />
                            Time: {appointment.time}
                          </p>
                          {appointment.reason && (
                            <p>Reason: {appointment.reason}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end p-6 border-t border-gray-200">
              <button
                onClick={() => setShowDateModal(false)}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}