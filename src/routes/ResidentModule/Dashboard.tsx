import React from 'react';
import { FaUserFriends, FaCalendarAlt, FaHistory } from 'react-icons/fa';
import { useGuests } from '../../hooks/useEstate';

const ResidentDashboard: React.FC = () => {
  const { guests = [], loading } = useGuests();

  // Filter guests for the current resident
  const activeGuests = guests.filter(guest => guest.status === 'checked-in');
  const upcomingGuests = guests.filter(guest => {
    const checkIn = new Date(guest.checkIn);
    const now = new Date();
    return checkIn > now && guest.status === 'checked-out';
  });

  const stats = [
    {
      title: 'Active Guests',
      value: activeGuests.length,
      icon: FaUserFriends,
      color: 'blue'
    },
    {
      title: 'Upcoming Visits',
      value: upcomingGuests.length,
      icon: FaCalendarAlt,
      color: 'green'
    },
    {
      title: 'Total Visits',
      value: guests.length,
      icon: FaHistory,
      color: 'purple'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gray-50">
      {/* Welcome Section */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back!</h1>
        <p className="text-gray-500 mt-1">Manage your guests and access controls</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className={`bg-${stat.color}-50 p-3 rounded-xl`}>
                <stat.icon className={`h-6 w-6 text-${stat.color}-600`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button className="flex items-center justify-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
            <FaUserFriends className="h-5 w-5 text-blue-600 mr-2" />
            <span className="text-blue-600 font-medium">Invite Guest</span>
          </button>
          <button className="flex items-center justify-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
            <FaHistory className="h-5 w-5 text-green-600 mr-2" />
            <span className="text-green-600 font-medium">View Access History</span>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Guest Activity</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {guests.slice(0, 5).map((guest) => (
            <div key={guest._id} className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">{guest.name}</p>
                <p className="text-sm text-gray-500">
                  {guest.status === 'checked-in' ? 'Checked in at ' : 'Scheduled for '}
                  {new Date(guest.checkIn).toLocaleString()}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                guest.status === 'checked-in'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {guest.status === 'checked-in' ? 'Active' : 'Scheduled'}
              </span>
            </div>
          ))}
          {guests.length === 0 && (
            <div className="p-6 text-center text-gray-500">
              No recent guest activity
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResidentDashboard; 