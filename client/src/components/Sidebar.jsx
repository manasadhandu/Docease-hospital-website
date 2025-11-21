import { useAuth } from '../context/AuthContext.jsx';
import { Link, useLocation } from 'react-router-dom';
import { 
  HomeIcon, 
  UserGroupIcon, 
  CalendarIcon, 
  DocumentTextIcon, 
  ArrowRightOnRectangleIcon,
  UserCircleIcon
} from '@heroicons/react/24/outline';

const navItems = [
  { path: '/', icon: HomeIcon, label: 'Dashboard' },
  { path: '/patients', icon: UserGroupIcon, label: 'Patients' },
  { path: '/appointments', icon: CalendarIcon, label: 'Appointments' },
  { path: '/calendar', icon: CalendarIcon, label: 'Calendar' },
  { path: '/records', icon: DocumentTextIcon, label: 'Medical Records' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <div className="w-64 bg-white shadow-xl border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-lg">DE</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">DocEase</h1>
            <p className="text-sm text-gray-500">Hospital Management</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-gray-100 bg-blue-50">
        <div className="flex items-center space-x-3">
          <UserCircleIcon className="w-10 h-10 text-blue-600" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.name || 'Doctor'}
            </p>
            <p className="text-xs text-gray-600 capitalize">
              {user?.role || 'Staff'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">
            Navigation
          </h3>
          <ul className="space-y-1">
            {navItems.map(({ path, icon: Icon, label }) => {
              const isActive = location.pathname === path;
              return (
                <li key={path}>
                  <Link
                    to={path}
                    className={`flex items-center p-3 rounded-xl transition-all duration-200 group ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                        : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700 hover:shadow-md'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mr-3 transition-colors ${
                      isActive ? 'text-white' : 'text-gray-400 group-hover:text-blue-600'
                    }`} />
                    <span className="font-medium">{label}</span>
                    {isActive && (
                      <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-100">
        <button 
          onClick={logout}
          className="flex items-center w-full p-3 text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-xl transition-all duration-200 group"
        >
          <ArrowRightOnRectangleIcon className="w-5 h-5 mr-3 text-gray-400 group-hover:text-red-600 transition-colors" />
          <span className="font-medium">Logout</span>
        </button>
        
        {/* Version Info */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-400 text-center">
            DocEase v1.0.0
          </p>
        </div>
      </div>
    </div>
  );
}