import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { FaHome, FaUserFriends, FaChartBar, FaCog, FaSignOutAlt, FaSearch, FaBars, FaTimes } from 'react-icons/fa';
import { useAuthContext } from '../contexts/AuthContext';
import Logo from '../components/Logo';

const ResidentLayout: React.FC = () => {
  const location = useLocation();
  const { user, logout } = useAuthContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', path: '/resident', icon: FaHome },
    { name: 'My Guests', path: '/resident/guests', icon: FaUserFriends },
    { name: 'Reports', path: '/resident/reports', icon: FaChartBar },
  ];

  const bottomNavigation = [
    { name: 'Settings', path: '/resident/settings', icon: FaCog },
  ];

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Mobile Menu Button */}
      <button
        onClick={toggleMobileMenu}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-white shadow-lg"
      >
        {isMobileMenuOpen ? (
          <FaTimes className="h-6 w-6 text-gray-600" />
        ) : (
          <FaBars className="h-6 w-6 text-gray-600" />
        )}
      </button>

      {/* Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={toggleMobileMenu}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white transform transition-transform duration-300 ease-in-out
        lg:relative lg:translate-x-0 flex flex-col
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo Section */}
        <div className="p-4 flex items-center justify-between">
          <Link to="/resident" className="flex items-center">
            <Logo />
          </Link>
        </div>

        {/* Search Section */}
        <div className="p-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 px-2 overflow-y-auto">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center px-4 py-3 my-1 rounded-lg text-sm ${
                isActive(item.path)
                  ? 'bg-blue-500 text-white font-medium'
                  : 'text-gray-600 hover:bg-gray-50 font-medium'
              }`}
            >
              <item.icon className={`h-5 w-5 mr-3 ${isActive(item.path) ? 'text-white' : 'text-blue-500'}`} />
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Bottom Navigation - Fixed */}
        <div className="p-4 border-t border-gray-200 mt-auto">
          <div className="mb-4 px-4 py-2 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-600">Unit Number</p>
            <p className="text-lg font-semibold text-blue-600">{user?.unitNumber}</p>
          </div>
          {bottomNavigation.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center px-4 py-3 my-1 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              <item.icon className="h-5 w-5 mr-3 text-gray-600" />
              {item.name}
            </Link>
          ))}
          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              logout();
            }}
            className="flex items-center w-full px-4 py-3 my-1 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <FaSignOutAlt className="h-5 w-5 mr-3 text-red-600" />
            Sign out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default ResidentLayout; 