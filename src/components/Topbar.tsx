import React, { useState } from 'react';
import { FaBell, FaBuilding, FaCalendarAlt, FaUserCircle } from 'react-icons/fa';
import { useNavigate, useLocation } from 'react-router-dom';

const modules = [
  { name: 'Attendance Module', path: '/attendance', icon: <FaCalendarAlt /> },
  { name: 'Events Module', path: '/events', icon: <FaCalendarAlt /> },
  { name: 'Estate Module', path: '/dashboard', icon: <FaBuilding /> },
];

const Topbar: React.FC = () => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleModuleSwitch = (path: string) => {
    navigate(path);
  };

  return (
    <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-gray-200 sticky top-0 z-10">
      {/* Search */}
      <div className="flex-1 max-w-xs">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search..."
          className="w-full px-4 py-2 rounded-lg border border-gray-200 bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans"
        />
      </div>
      {/* Module Switcher */}
      <div className="flex items-center space-x-2 mx-8">
        {modules.map((mod) => (
          <button
            key={mod.name}
            onClick={() => handleModuleSwitch(mod.path)}
            className={`flex items-center px-4 py-2 rounded-lg border text-sm font-medium font-sans transition-colors duration-150 ${
              location.pathname.startsWith(mod.path) || (mod.path === '/dashboard' && location.pathname.startsWith('/dashboard'))
                ? 'bg-blue-50 border-blue-600 text-blue-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span className="mr-2">{mod.icon}</span>
            {mod.name}
          </button>
        ))}
      </div>
      {/* Notifications & Profile */}
      <div className="flex items-center space-x-6">
        {/* Notifications */}
        <div className="relative">
          <button onClick={() => setShowNotifications(v => !v)} className="relative focus:outline-none">
            <FaBell className="h-5 w-5 text-gray-500" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1">1</span>
          </button>
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
              <div className="p-4 text-sm text-gray-700">No new notifications.</div>
            </div>
          )}
        </div>
        {/* Profile */}
        <div className="relative">
          <button onClick={() => setShowProfile(v => !v)} className="flex items-center space-x-2 focus:outline-none">
            <span className="font-sans text-gray-700 font-medium">Aceall</span>
            <span className="text-xs text-gray-400">Super Admin</span>
            <FaUserCircle className="h-7 w-7 text-gray-400 ml-2" />
          </button>
          {showProfile && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-20">
              <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Profile</button>
              <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Account Settings</button>
              <button className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar; 
 