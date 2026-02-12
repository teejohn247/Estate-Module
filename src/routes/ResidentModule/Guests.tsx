import React, { useState } from 'react';
import { FaUserFriends, FaSearch, FaUserPlus, FaKey } from 'react-icons/fa';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { useGuests } from '../../hooks/useEstate';
import { useAuthContext } from '../../contexts/AuthContext';

interface NewGuest {
  name: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  purpose: string;
}

const ResidentGuests: React.FC = () => {
  const { estate: _estate } = useAuthContext();
  const [searchTerm, setSearchTerm] = useState("");
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showAccessCode, setShowAccessCode] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<any>(null);
  const [formData, setFormData] = useState<NewGuest>({
    name: "",
    email: "",
    phone: "",
    checkIn: "",
    checkOut: "",
    purpose: "",
  });

  const { guests = [], loading, error, refetch } = useGuests();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleInviteGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // TODO: Implement guest invitation logic
      console.log('Inviting guest:', formData);
      setShowInviteDialog(false);
      resetForm();
      refetch();
    } catch (error) {
      console.error('Failed to invite guest:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      checkIn: "",
      checkOut: "",
      purpose: "",
    });
  };

  // Filter guests for the current resident
  const filteredGuests = guests.filter(guest =>
    guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    guest.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    guest.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
              <h1 className="text-2xl font-bold text-gray-900">My Guests</h1>
              <p className="text-gray-500">Manage your guest invitations</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 inline-flex items-center">
                  <FaUserPlus className="h-5 w-5 mr-2" />
                  <span>Invite Guest</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite New Guest</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleInviteGuest}>
                  <div className="p-6 space-y-6">
                    <div>
                      <label className="block text-sm mb-1">Guest Name</label>
                      <Input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Email</label>
                      <Input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Phone</label>
                      <Input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm mb-1">Check In</label>
                        <Input
                          type="datetime-local"
                          name="checkIn"
                          value={formData.checkIn}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1">Check Out</label>
                        <Input
                          type="datetime-local"
                          name="checkOut"
                          value={formData.checkOut}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Purpose of Visit</label>
                      <textarea
                        name="purpose"
                        value={formData.purpose}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={3}
                        required
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowInviteDialog(false);
                        resetForm();
                      }}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                      Send Invitation
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Search */}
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
        </div>
      </div>

      {/* Guests Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guest</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visit Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Access Code</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredGuests.map((guest) => (
                <tr key={guest?._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{guest.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{guest.email}</div>
                    <div className="text-sm text-gray-500">{guest.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(guest.checkIn).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500">
                      to {new Date(guest.checkOut).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      guest.status === 'checked-in'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {guest.status === 'checked-in' ? 'Checked In' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedGuest(guest);
                        setShowAccessCode(true);
                      }}
                      className="text-blue-600 hover:bg-blue-50 py-1 px-2 text-sm inline-flex items-center"
                    >
                      <FaKey className="h-4 w-4 mr-2" />
                      <span>View Code</span>
                    </Button>
                  </td>
                </tr>
              ))}
              {filteredGuests.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                    No guests found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Access Code Dialog */}
      <Dialog open={showAccessCode} onOpenChange={setShowAccessCode}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Guest Access Code</DialogTitle>
          </DialogHeader>
          <div className="p-6 text-center">
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-2">Access code for</p>
              <p className="text-lg font-semibold text-gray-900">{selectedGuest?.name}</p>
            </div>
            <div className="bg-gray-50 p-6 rounded-xl mb-4">
              <p className="text-3xl font-mono font-bold tracking-wider text-blue-600">
                {selectedGuest?.accessCode}
              </p>
            </div>
            <p className="text-sm text-gray-500">
              Share this code with your guest for access
            </p>
            <div className="mt-6">
              <Button
                onClick={() => setShowAccessCode(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ResidentGuests; 