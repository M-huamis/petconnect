import React, { useState } from 'react';
import { usePetHealth } from '../hooks/usePetHealth';

const PetHealthDashboard = ({ pet }) => {
  const { petHealth, loading, error, addVaccination, addMedicalRecord, addWeightRecord } = usePetHealth(pet._id);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddForm, setShowAddForm] = useState(null);
  const [formData, setFormData] = useState({});

  if (loading) return <div className="p-6 text-center">Loading pet health data...</div>;
  if (error) return <div className="p-6 text-center text-red-600">Error: {error}</div>;
  if (!petHealth) return <div className="p-6 text-center">No health data available</div>;

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      switch (showAddForm) {
        case 'vaccination':
          await addVaccination(formData);
          break;
        case 'medical':
          await addMedicalRecord(formData);
          break;
        case 'weight':
          await addWeightRecord(formData);
          break;
        default:
          break;
      }
      
      // Reset form
      setFormData({});
      setShowAddForm(null);
    } catch (err) {
      console.error('Error submitting form:', err);
    }
  };

  // Render add form based on type
  const renderAddForm = () => {
    switch (showAddForm) {
      case 'vaccination':
        return (
          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h3 className="text-lg font-bold text-yellow-900 mb-4">Add Vaccination Record</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-1">Vaccine Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-1">Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-1">Next Due Date</label>
                <input
                  type="date"
                  name="nextDueDate"
                  value={formData.nextDueDate || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-yellow-800 mb-1">Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                  rows="3"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-4">
              <button
                type="button"
                onClick={() => setShowAddForm(null)}
                className="px-4 py-2 border border-yellow-300 text-yellow-900 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
              >
                Add Record
              </button>
            </div>
          </form>
        );
      case 'medical':
        return (
          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h3 className="text-lg font-bold text-yellow-900 mb-4">Add Medical Record</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-1">Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-1">Diagnosis</label>
                <input
                  type="text"
                  name="diagnosis"
                  value={formData.diagnosis || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-yellow-800 mb-1">Treatment</label>
                <textarea
                  name="treatment"
                  value={formData.treatment || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                  rows="3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-1">Medication</label>
                <input
                  type="text"
                  name="medication"
                  value={formData.medication || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-1">Cost</label>
                <input
                  type="number"
                  name="cost"
                  value={formData.cost || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                  step="0.01"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-yellow-800 mb-1">Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                  rows="3"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-4">
              <button
                type="button"
                onClick={() => setShowAddForm(null)}
                className="px-4 py-2 border border-yellow-300 text-yellow-900 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
              >
                Add Record
              </button>
            </div>
          </form>
        );
      case 'weight':
        return (
          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h3 className="text-lg font-bold text-yellow-900 mb-4">Add Weight Record</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-1">Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-1">Weight (kg)</label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                  step="0.1"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-yellow-800 mb-1">Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes || ''}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-yellow-200 rounded-lg"
                  rows="3"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-4">
              <button
                type="button"
                onClick={() => setShowAddForm(null)}
                className="px-4 py-2 border border-yellow-300 text-yellow-900 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
              >
                Add Record
              </button>
            </div>
          </form>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex border-b border-yellow-200">
        <button
          className={`px-4 py-2 font-medium ${activeTab === 'overview' ? 'text-yellow-900 border-b-2 border-yellow-500' : 'text-yellow-600'}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`px-4 py-2 font-medium ${activeTab === 'vaccinations' ? 'text-yellow-900 border-b-2 border-yellow-500' : 'text-yellow-600'}`}
          onClick={() => setActiveTab('vaccinations')}
        >
          Vaccinations
        </button>
        <button
          className={`px-4 py-2 font-medium ${activeTab === 'medical' ? 'text-yellow-900 border-b-2 border-yellow-500' : 'text-yellow-600'}`}
          onClick={() => setActiveTab('medical')}
        >
          Medical Records
        </button>
        <button
          className={`px-4 py-2 font-medium ${activeTab === 'weight' ? 'text-yellow-900 border-b-2 border-yellow-500' : 'text-yellow-600'}`}
          onClick={() => setActiveTab('weight')}
        >
          Weight Tracking
        </button>
      </div>

      {/* Add forms */}
      {showAddForm && renderAddForm()}

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6 border border-yellow-100">
              <h3 className="text-lg font-bold text-yellow-900 mb-2">Latest Weight</h3>
              {petHealth.weightRecords && petHealth.weightRecords.length > 0 ? (
                <div>
                  <div className="text-2xl font-bold text-yellow-700">
                    {petHealth.weightRecords[petHealth.weightRecords.length - 1].weight} kg
                  </div>
                  <div className="text-sm text-yellow-600">
                    Recorded on {formatDate(petHealth.weightRecords[petHealth.weightRecords.length - 1].date)}
                  </div>
                </div>
              ) : (
                <div className="text-yellow-600">No weight records</div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-yellow-100">
              <h3 className="text-lg font-bold text-yellow-900 mb-2">Last Vaccination</h3>
              {petHealth.vaccinations && petHealth.vaccinations.length > 0 ? (
                <div>
                  <div className="text-lg font-bold text-yellow-700">
                    {petHealth.vaccinations[petHealth.vaccinations.length - 1].name}
                  </div>
                  <div className="text-sm text-yellow-600">
                    Given on {formatDate(petHealth.vaccinations[petHealth.vaccinations.length - 1].date)}
                  </div>
                </div>
              ) : (
                <div className="text-yellow-600">No vaccination records</div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-yellow-100">
              <h3 className="text-lg font-bold text-yellow-900 mb-2">Chronic Conditions</h3>
              {petHealth.chronicConditions && petHealth.chronicConditions.length > 0 ? (
                <div className="space-y-2">
                  {petHealth.chronicConditions.filter(c => c.status === 'active').map((condition, index) => (
                    <div key={index} className="text-yellow-700">
                      {condition.condition}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-yellow-600">No chronic conditions</div>
              )}
            </div>
          </div>

          {/* Upcoming Vaccinations */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-yellow-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-yellow-900">Upcoming Vaccinations</h3>
              <button
                onClick={() => setShowAddForm('vaccination')}
                className="px-3 py-1 bg-yellow-500 text-white text-sm rounded-lg hover:bg-yellow-600"
              >
                Add Vaccination
              </button>
            </div>
            {petHealth.vaccinations && petHealth.vaccinations.filter(v => v.nextDueDate).length > 0 ? (
              <div className="space-y-3">
                {petHealth.vaccinations
                  .filter(vaccination => vaccination.nextDueDate)
                  .sort((a, b) => new Date(a.nextDueDate) - new Date(b.nextDueDate))
                  .slice(0, 5)
                  .map((vaccination, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                      <div>
                        <div className="font-medium text-yellow-900">{vaccination.name}</div>
                        <div className="text-sm text-yellow-700">Due: {formatDate(vaccination.nextDueDate)}</div>
                      </div>
                      <div className="text-sm text-yellow-600">
                        {Math.ceil((new Date(vaccination.nextDueDate) - new Date()) / (1000 * 60 * 60 * 24))} days
                      </div>
                    </div>
                  ))
                }
              </div>
            ) : (
              <div className="text-yellow-600">No upcoming vaccinations</div>
            )}
          </div>
        </div>
      )}

      {/* Vaccinations Tab */}
      {activeTab === 'vaccinations' && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-yellow-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-yellow-900">Vaccination Records</h3>
            <button
              onClick={() => setShowAddForm('vaccination')}
              className="px-3 py-1 bg-yellow-500 text-white text-sm rounded-lg hover:bg-yellow-600"
            >
              Add Vaccination
            </button>
          </div>
          {petHealth.vaccinations && petHealth.vaccinations.length > 0 ? (
            <div className="space-y-4">
              {petHealth.vaccinations
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((vaccination, index) => (
                  <div key={index} className="p-4 border border-yellow-200 rounded-lg">
                    <div className="flex justify-between">
                      <div className="font-bold text-yellow-900">{vaccination.name}</div>
                      <div className="text-yellow-700">{formatDate(vaccination.date)}</div>
                    </div>
                    {vaccination.nextDueDate && (
                      <div className="text-sm text-yellow-600 mt-1">
                        Next due: {formatDate(vaccination.nextDueDate)}
                      </div>
                    )}
                    {vaccination.notes && (
                      <div className="text-sm text-yellow-700 mt-2">
                        {vaccination.notes}
                      </div>
                    )}
                  </div>
                ))
              }
            </div>
          ) : (
            <div className="text-yellow-600">No vaccination records</div>
          )}
        </div>
      )}

      {/* Medical Records Tab */}
      {activeTab === 'medical' && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-yellow-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-yellow-900">Medical Records</h3>
            <button
              onClick={() => setShowAddForm('medical')}
              className="px-3 py-1 bg-yellow-500 text-white text-sm rounded-lg hover:bg-yellow-600"
            >
              Add Medical Record
            </button>
          </div>
          {petHealth.medicalRecords && petHealth.medicalRecords.length > 0 ? (
            <div className="space-y-4">
              {petHealth.medicalRecords
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((record, index) => (
                  <div key={index} className="p-4 border border-yellow-200 rounded-lg">
                    <div className="flex justify-between">
                      <div className="font-bold text-yellow-900">
                        {record.diagnosis || 'Medical Visit'}
                      </div>
                      <div className="text-yellow-700">{formatDate(record.date)}</div>
                    </div>
                    {record.treatment && (
                      <div className="text-sm text-yellow-700 mt-2">
                        <span className="font-medium">Treatment:</span> {record.treatment}
                      </div>
                    )}
                    {record.medication && (
                      <div className="text-sm text-yellow-700 mt-1">
                        <span className="font-medium">Medication:</span> {record.medication}
                      </div>
                    )}
                    {record.cost && (
                      <div className="text-sm text-yellow-700 mt-1">
                        <span className="font-medium">Cost:</span> ${record.cost}
                      </div>
                    )}
                    {record.notes && (
                      <div className="text-sm text-yellow-700 mt-2">
                        {record.notes}
                      </div>
                    )}
                  </div>
                ))
              }
            </div>
          ) : (
            <div className="text-yellow-600">No medical records</div>
          )}
        </div>
      )}

      {/* Weight Tracking Tab */}
      {activeTab === 'weight' && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-yellow-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-yellow-900">Weight Tracking</h3>
            <button
              onClick={() => setShowAddForm('weight')}
              className="px-3 py-1 bg-yellow-500 text-white text-sm rounded-lg hover:bg-yellow-600"
            >
              Add Weight Record
            </button>
          </div>
          {petHealth.weightRecords && petHealth.weightRecords.length > 0 ? (
            <div className="space-y-4">
              {petHealth.weightRecords
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((record, index) => (
                  <div key={index} className="p-4 border border-yellow-200 rounded-lg">
                    <div className="flex justify-between">
                      <div className="font-bold text-yellow-900">{record.weight} kg</div>
                      <div className="text-yellow-700">{formatDate(record.date)}</div>
                    </div>
                    {record.notes && (
                      <div className="text-sm text-yellow-700 mt-2">
                        {record.notes}
                      </div>
                    )}
                  </div>
                ))
              }
            </div>
          ) : (
            <div className="text-yellow-600">No weight records</div>
          )}
        </div>
      )}
    </div>
  );
};

export default PetHealthDashboard;