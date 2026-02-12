import React, { useEffect } from 'react';
import { FaBuilding, FaUsers, FaUserFriends, FaChartLine, FaClock, FaMapMarkerAlt } from "react-icons/fa";
import { useEstates, useDashboardStats } from '../../hooks/useEstate';

const Dashboard: React.FC = () => {
  const { estates, loading: estatesLoading, error: estatesError } = useEstates();
  const { stats, loading: statsLoading, error: statsError } = useDashboardStats();

  // Debug logging
  useEffect(() => {
    console.log('Dashboard State:', {
      estates,
      estatesLoading,
      estatesError,
      stats,
      statsLoading,
      statsError
    });
  }, [estates, estatesLoading, estatesError, stats, statsLoading, statsError]);

  if (estatesLoading || statsLoading) {
    return (
      <div className="min-h-[500px] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-200 border-t-green-500"></div>
          <p className="mt-4 text-green-700">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (estatesError || statsError) {
    console.error('Dashboard Error:', { estatesError, statsError });
    return (
      <div className="min-h-[200px] bg-red-50 border border-red-200 rounded-md p-6">
        <div className="flex flex-col items-center text-center">
          <h3 className="text-lg font-medium text-red-800 mb-2">Error loading dashboard</h3>
          <div className="text-sm text-red-700">
            <p>{estatesError || statsError}</p>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!estates?.length) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
        <div className="flex">
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">No estates found</h3>
            <div className="mt-2 text-sm text-yellow-700">
              <p>Please add an estate to get started.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const activeEstate = estates[0];

  const dashboardStats = [
    {
      title: 'Total Estates',
      value: stats?.totalEstates || 0,
      icon: <FaBuilding className="h-6 w-6 text-blue-600" />,
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Total Residents',
      value: stats?.totalResidents || 0,
      icon: <FaUsers className="h-6 w-6 text-green-600" />,
      bgColor: 'bg-green-50',
    },
    {
      title: 'Active Guests',
      value: stats?.activeGuests || 0,
      icon: <FaUserFriends className="h-6 w-6 text-purple-600" />,
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Occupancy Rate',
      value: `${stats?.occupancyRate?.toFixed(1) || 0}%`,
      icon: <FaChartLine className="h-6 w-6 text-orange-600" />,
      bgColor: 'bg-orange-50',
    },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'resident_added':
        return <FaUsers className="h-4 w-4 text-blue-600" />;
      case 'guest_checkin':
        return <FaUserFriends className="h-4 w-4 text-green-600" />;
      case 'guest_checkout':
        return <FaUserFriends className="h-4 w-4 text-red-600" />;
      case 'estate_created':
        return <FaBuilding className="h-4 w-4 text-blue-600" />;
      default:
        return <FaClock className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)} hours ago`;
    } else {
      return `${Math.floor(diffInMinutes / 1440)} days ago`;
    }
  };

  return (
    <div className="space-y-6 p-6 bg-gray-50">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Estate Dashboard</h1>
          <p className="text-gray-500 mt-1">Monitor and manage your estates</p>
        </div>
        <div className="flex items-center gap-3">
          <select className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>Last 3 months</option>
            <option>Last year</option>
          </select>
        </div>
      </div>

      {/* Estate Overview */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center space-x-4">
          <div className="bg-blue-50 p-3 rounded-xl">
            <FaBuilding className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-medium text-gray-900">{activeEstate.name}</h1>
            <div className="flex items-center text-gray-500">
              <FaMapMarkerAlt className="h-4 w-4 mr-1" />
              <p>{activeEstate.address}</p>
            </div>
            <div className="flex items-center mt-2 space-x-4 text-sm text-gray-600">
              <span>Units: {activeEstate.units}</span>
              <span>Residents: {activeEstate.residents}</span>
              <span>Guests: {activeEstate.guests}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                activeEstate.status === 'active' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {activeEstate.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardStats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className={`p-3 ${stat.bgColor} rounded-full mr-4`}>
                {stat.icon}
              </div>
              <div>
                <div className="text-sm text-gray-500">{stat.title}</div>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Guest Activity Summary */}
      {stats?.guestActivity && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Guest Activity</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.guestActivity.checkedIn}</div>
              <div className="text-sm text-gray-500">Currently Checked In</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.guestActivity.scheduled}</div>
              <div className="text-sm text-gray-500">Scheduled Visits</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">{stats.guestActivity.checkedOut}</div>
              <div className="text-sm text-gray-500">Checked Out</div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h2>
        <div className="space-y-4">
          {stats?.recentActivity?.length ? (
            stats.recentActivity.map((activity, index) => (
              <div key={activity.id || index} className="flex items-center">
                <div className="bg-gray-50 p-2 rounded-lg mr-4">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-normal text-gray-900">{activity.description}</div>
                  <div className="text-xs text-gray-500">{formatTimeAgo(activity.timestamp)}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500 py-4">
              <p>No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;