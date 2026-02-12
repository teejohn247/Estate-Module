import React, { useState } from 'react';
import { FaUserFriends, FaSearch, FaFilter, FaUserPlus, FaFileExport, FaSignInAlt, FaSignOutAlt, FaTrash } from 'react-icons/fa';
import { useGuests, useGuestOperations, useResidents } from '../../hooks/useEstate';
import { Guest } from '../../types/estate';
import { useAuthContext } from '../../contexts/AuthContext';

interface GuestFormData {
  name: string;
  email: string;
  phone: string;
  residentId: string;
  checkIn: string;
  checkOut: string;
  purpose: string;
}

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (code: string) => void;
  action: 'check-in' | 'check-out';
  guest: Guest | null;
}

const VerificationModal: React.FC<VerificationModalProps> = ({ isOpen, onClose, onVerify, action, guest }) => {
  const [code, setCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onVerify(code);
    setCode('');
  };

  if (!isOpen || !guest) return null;

  const isCheckIn = action === 'check-in';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center space-x-4 mb-6">
            <div className={`p-3 rounded-full ${isCheckIn ? 'bg-green-100' : 'bg-red-100'}`}>
              {isCheckIn ? (
                <FaSignInAlt className={`h-6 w-6 ${isCheckIn ? 'text-green-600' : 'text-red-600'}`} />
              ) : (
                <FaSignOutAlt className={`h-6 w-6 ${isCheckIn ? 'text-green-600' : 'text-red-600'}`} />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold mb-1">
                {isCheckIn ? 'Check In Guest' : 'Check Out Guest'}
              </h2>
              <p className="text-sm text-gray-500">
                Please verify the access code to {isCheckIn ? 'check in' : 'check out'} {guest.name}
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Guest Name</p>
                <p className="text-sm text-gray-900">{guest.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Contact</p>
                <p className="text-sm text-gray-900">{guest.phone}</p>
              </div>
              {!isCheckIn && guest.checkIn && (
                <>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Check In Time</p>
                    <p className="text-sm text-gray-900">{guest.checkIn}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Duration</p>
                    <p className="text-sm text-gray-900">
                      {`Started ${new Date(guest.checkIn).toLocaleDateString()} at ${new Date(guest.checkIn).toLocaleTimeString()}`}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Access Code
              </label>
              <div>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  className={`block w-full px-4 py-3 text-lg text-center tracking-widest font-mono border rounded-lg
                    ${isCheckIn 
                      ? 'focus:ring-2 focus:ring-green-500 focus:border-green-500' 
                      : 'focus:ring-2 focus:ring-red-500 focus:border-red-500'}`}
                  required
                />
              </div>
            </div>
          </form>
        </div>

        <div className="flex justify-end space-x-3 p-4 bg-gray-50 border-t border-gray-100">
          <button
            type="button"
            onClick={() => {
              setCode('');
              onClose();
            }}
            className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={(e) => handleSubmit(e)}
            className={`px-4 py-2 text-white rounded-lg flex items-center space-x-2 ${
              isCheckIn 
                ? 'bg-green-600 hover:bg-green-700' 
                : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {isCheckIn ? <FaSignInAlt className="h-4 w-4" /> : <FaSignOutAlt className="h-4 w-4" />}
            <span>{isCheckIn ? 'Complete Check In' : 'Complete Check Out'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const EstateGuests: React.FC = () => {
  const { estate: _estate } = useAuthContext();
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [verificationModal, setVerificationModal] = useState<{
    isOpen: boolean;
    action: 'check-in' | 'check-out';
    guest: Guest | null;
  }>({
    isOpen: false,
    action: 'check-in',
    guest: null,
  });

  const [formData, setFormData] = useState<GuestFormData>({
    name: "",
    email: "",
    phone: "",
    residentId: "",
    checkIn: "",
    checkOut: "",
    purpose: "",
  });

  const {
    guests = [],
    loading,
    error,
    refetch,
  } = useGuests();

  const { residents = [] } = useResidents();
  const { createGuest, updateGuest, deleteGuest, checkInGuest, checkOutGuest, loading: operationLoading } = useGuestOperations();

  const handleVerificationCode = async (code: string) => {
    try {
      const guest = verificationModal.guest;
      if (!guest) return;

      if (verificationModal.action === 'check-in') {
        await checkInGuest(guest._id, code);
      } else {
        await checkOutGuest(guest._id, code);
      }
      
      setVerificationModal(prev => ({ ...prev, isOpen: false }));
      refetch();
    } catch (error) {
      alert('Invalid verification code');
    }
  };

  // Filter guests based on search term
  const filteredGuests = guests.filter(guest =>
    guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    guest.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    guest.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (selectedGuest) {
        await updateGuest(selectedGuest._id, formData);
      } else {
        await createGuest(formData);
      }
      setShowCreateDialog(false);
      resetForm();
      refetch();
    } catch (error) {
      console.error('Error saving guest:', error);
    }
  };

  const handleDelete = async (guest: Guest) => {
    if (window.confirm('Are you sure you want to delete this guest?')) {
      try {
        await deleteGuest(guest._id);
        refetch();
      } catch (error) {
        console.error('Error deleting guest:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      residentId: "",
      checkIn: "",
      checkOut: "",
      purpose: "",
    });
    setSelectedGuest(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex">
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading guests</h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{error}</p>
            </div>
            <div className="mt-4">
              <button
                onClick={() => refetch()}
                className="bg-red-100 px-3 py-2 rounded-md text-sm font-medium text-red-800 hover:bg-red-200"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gray-50">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-50 p-3 rounded-xl">
              <FaUserFriends className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Guests</h1>
              <p className="text-gray-500">Manage estate guests and visitors</p>
            </div>
          </div>
          <button
            onClick={() => setShowCreateDialog(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <FaUserPlus className="h-5 w-5" />
            <span>Add Guest</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search guests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2">
              <FaFilter className="h-4 w-4" />
              <span>Filter</span>
            </button>
            <button className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2">
              <FaFileExport className="h-4 w-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Guests Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th> */}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resident</th>
                {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purpose</th> */}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time In</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time Out</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredGuests.map(guest => (
                <tr key={guest._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{guest.name}</td>
                  {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{guest.email}</td> */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{guest.phone}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {typeof guest.residentId === 'object' && guest.residentId?.name 
                      ? guest.residentId.name 
                      : residents.find(r => r._id === guest.residentId)?.name || 'Unknown Resident'}
                  </td>
                  {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{guest.purpose}</td> */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      guest.status === 'checked-in'
                        ? 'bg-green-100 text-green-800'
                        : guest.status === 'checked-out'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {guest.status === 'checked-in' ? 'Checked In' : guest.status === 'checked-out' ? 'Checked Out' : 'Scheduled'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {guest.actualCheckIn 
                      ? new Date(guest.actualCheckIn).toLocaleString() 
                      : guest.checkIn ? new Date(guest.checkIn).toLocaleString() : '—'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {guest.actualCheckOut 
                      ? new Date(guest.actualCheckOut).toLocaleString() 
                      : guest.checkOut ? new Date(guest.checkOut).toLocaleString() : '—'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      {guest.status === 'scheduled' && (
                        <button
                          onClick={() => setVerificationModal({
                            isOpen: true,
                            action: 'check-in',
                            guest,
                          })}
                          className="text-green-600 hover:text-green-800 p-2"
                          disabled={operationLoading}
                          title="Check In"
                        >
                          <FaSignInAlt className="h-4 w-4" />
                        </button>
                      )}
                      {guest.status === 'checked-in' && (
                        <button
                          onClick={() => setVerificationModal({
                            isOpen: true,
                            action: 'check-out',
                            guest,
                          })}
                          className="text-red-600 hover:text-red-800 p-2"
                          disabled={operationLoading}
                          title="Check Out"
                        >
                          <FaSignOutAlt className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(guest)}
                        className="text-red-600 hover:text-red-800 p-2"
                        disabled={operationLoading}
                        title="Delete"
                      >
                        <FaTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Empty State */}
      {filteredGuests.length === 0 && !loading && (
        <div className="text-center py-12">
          <FaUserFriends className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No guests found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm ? 'Try adjusting your search terms.' : 'Get started by adding a new guest.'}
          </p>
          {!searchTerm && (
            <div className="mt-6">
              <button
                onClick={() => setShowCreateDialog(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 mx-auto"
              >
                <FaUserPlus className="h-5 w-5" />
                <span>Add Guest</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create/Edit Dialog */}
      {showCreateDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-lg font-semibold mb-4">
              {selectedGuest ? 'Edit Guest' : 'Add New Guest'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Purpose of Visit
                </label>
                <input
                  type="text"
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Resident
                </label>
                <select
                  name="residentId"
                  value={formData.residentId}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select a resident</option>
                  {residents.map(resident => (
                    <option key={resident._id} value={resident._id}>
                      {resident.name} - Unit {resident.unit}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Check In Time
                </label>
                <input
                  type="datetime-local"
                  name="checkIn"
                  value={formData.checkIn}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Check Out
                </label>
                <input
                  type="datetime-local"
                  name="checkOut"
                  value={formData.checkOut}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateDialog(false);
                    resetForm();
                  }}
                  className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={operationLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {operationLoading ? 'Saving...' : selectedGuest ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Verification Modal */}
      <VerificationModal
        isOpen={verificationModal.isOpen}
        onClose={() => setVerificationModal(prev => ({ ...prev, isOpen: false }))}
        onVerify={handleVerificationCode}
        action={verificationModal.action}
        guest={verificationModal.guest}
      />
    </div>
  );
};

export default EstateGuests; 