import React from 'react';
import { FaCog, FaUser, FaBell, FaLock, FaPalette } from 'react-icons/fa';

const Settings: React.FC = () => {
  const settingsSections = [
    {
      title: 'Profile Settings',
      icon: FaUser,
      description: 'Update your personal information and preferences',
      items: [
        { name: 'Name', value: 'John Doe' },
        { name: 'Email', value: 'john.doe@example.com' },
        { name: 'Phone', value: '+1 234 567 8900' },
      ]
    },
    {
      title: 'Notifications',
      icon: FaBell,
      description: 'Configure how you receive alerts and updates',
      items: [
        { name: 'Email Notifications', value: 'Enabled' },
        { name: 'Push Notifications', value: 'Disabled' },
        { name: 'SMS Alerts', value: 'Enabled' },
      ]
    },
    {
      title: 'Security',
      icon: FaLock,
      description: 'Manage your account security settings',
      items: [
        { name: 'Two-Factor Authentication', value: 'Enabled' },
        { name: 'Password Last Changed', value: '2 months ago' },
        { name: 'Active Sessions', value: '2 devices' },
      ]
    },
    {
      title: 'Appearance',
      icon: FaPalette,
      description: 'Customize your interface preferences',
      items: [
        { name: 'Theme', value: 'Light' },
        { name: 'Language', value: 'English' },
        { name: 'Time Zone', value: 'UTC-5' },
      ]
    },
  ];

  return (
    <div className="space-y-6 p-6 bg-gray-50">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center space-x-4">
          <div className="bg-blue-50 p-3 rounded-xl">
            <FaCog className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Account Settings</h1>
            <p className="text-gray-500">Manage your account preferences and settings</p>
          </div>
        </div>
      </div>

      {/* Settings Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {settingsSections.map((section, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-blue-50 p-2 rounded-lg">
                <section.icon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{section.title}</h2>
                <p className="text-sm text-gray-500">{section.description}</p>
              </div>
            </div>
            <div className="space-y-4">
              {section.items.map((item, itemIndex) => (
                <div key={itemIndex} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">{item.name}</span>
                  <span className="text-sm font-medium text-gray-900">{item.value}</span>
                </div>
              ))}
            </div>
            <button className="mt-4 w-full px-4 py-2 bg-gray-50 text-sm text-gray-600 rounded-lg hover:bg-gray-100">
              Edit {section.title}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Settings; 
 