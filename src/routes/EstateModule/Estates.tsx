import React, { useState } from 'react';
import { FaBuilding, FaEdit, FaTrash, FaMapMarkerAlt, FaSearch, FaFilter, FaPlus, FaFileExport } from 'react-icons/fa';
import { useEstates, useEstateOperations } from '../../hooks/useEstate';
import { Estate } from '../../types/estate';

type EstateFormData = {
  name: string;
  address: string;
  units: number;
};

const Estates: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedEstate, setSelectedEstate] = useState<Estate | null>(null);
  const [formData, setFormData] = useState<EstateFormData>({
    name: "",
    address: "",
    units: 0,
  });

  const {
    estates = [],
    loading,
    error,
    refetch,
  } = useEstates();

  const { createEstate, updateEstate, deleteEstate, loading: operationLoading } = useEstateOperations();

  // Filter estates based on search term
  const filteredEstates = estates.filter(estate =>
    estate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    estate.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'units' ? parseInt(value) || 0 : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (selectedEstate) {
        await updateEstate(selectedEstate._id, formData);
      } else {
        await createEstate(formData);
      }
      setShowCreateDialog(false);
      resetForm();
      refetch();
    } catch (error) {
      console.error('Error saving estate:', error);
    }
  };

  const handleDelete = async (estate: Estate) => {
    if (window.confirm('Are you sure you want to delete this estate?')) {
      try {
        await deleteEstate(estate._id);
        refetch();
      } catch (error) {
        console.error('Error deleting estate:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      address: "",
      units: 0,
    });
    setSelectedEstate(null);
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
            <h3 className="text-sm font-medium text-red-800">Error loading estates</h3>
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
              <FaBuilding className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Estates</h1>
              <p className="text-gray-500">Manage your estates and properties</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowCreateDialog(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <FaPlus className="h-5 w-5" />
              <span>Add Estate</span>
            </button>
          </div>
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
                placeholder="Search estates..."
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

      {/* Estates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEstates.map(estate => (
          <div key={estate._id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-blue-50 p-2 rounded-lg">
                  <FaBuilding className="h-5 w-5 text-blue-600" />
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  estate.status === 'active'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {estate.status}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{estate.name}</h3>
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center">
                  <FaMapMarkerAlt className="h-4 w-4 mr-2" />
                  {estate.address}
                </div>
                <div className="flex items-center">
                  <FaBuilding className="h-4 w-4 mr-2" />
                  {estate.units} Units
                </div>
                <div className="flex items-center justify-between">
                  <span>Residents: {estate.residents}</span>
                  <span>Guests: {estate.guests}</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end space-x-2">
                <button
                  onClick={() => {
                    setSelectedEstate(estate);
                    setFormData({
                      name: estate.name,
                      address: estate.address,
                      units: estate.units,
                    });
                    setShowCreateDialog(true);
                  }}
                  className="text-blue-600 hover:text-blue-800 p-2"
                >
                  <FaEdit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(estate)}
                  className="text-red-600 hover:text-red-800 p-2"
                  disabled={operationLoading}
                >
                  <FaTrash className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredEstates.length === 0 && !loading && (
        <div className="text-center py-12">
          <FaBuilding className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No estates found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm ? 'Try adjusting your search terms.' : 'Get started by creating a new estate.'}
          </p>
          {!searchTerm && (
            <div className="mt-6">
              <button
                onClick={() => setShowCreateDialog(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 mx-auto"
              >
                <FaPlus className="h-5 w-5" />
                <span>Add Estate</span>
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
              {selectedEstate ? 'Edit Estate' : 'Create New Estate'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estate Name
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
                  Address
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Units
                </label>
                <input
                  type="number"
                  name="units"
                  value={formData.units}
                  onChange={handleInputChange}
                  min="1"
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
                  {operationLoading ? 'Saving...' : selectedEstate ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Estates; 