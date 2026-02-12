import React from 'react';
import { MdPets, MdSearch, MdRefresh } from 'react-icons/md';
import { useVetPetHealthMonitor } from '../hooks/vet/useVetPetHealthMonitor';
import PetHealthCard from '../components/vet/PetHealthCard';
import HealthRecordForm from '../components/vet/HealthRecordForm';
import HealthRecordDisplay from '../components/vet/HealthRecordDisplay';
import { formatDate } from '../utils/vet/vetHelpers';

export default function VetPetHealthMonitor() {
  const {
    loading,
    selectedRecord,
    setSelectedRecord,
    expandedPetId,
    searchQuery,
    setSearchQuery,
    filterStatus,
    setFilterStatus,
    showAddForm,
    setShowAddForm,
    submitting,
    lastSubmitted,
    formData,
    setFormData,
    filteredPets,
    allPets,
    loadHealthRecords,
    loadAppointments,
    handleDeletePet,
    handleSubmitForm,
    handleExpandPet,
    handleCollapsePet
  } = useVetPetHealthMonitor();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 border-4 border-yellow-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading pet health records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-3 px-3" style={{ background: 'linear-gradient(to bottom right, #FAF9F6, #FAF9F6)' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Pet Health Monitor</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                loadHealthRecords();
                loadAppointments();
              }}
              className="inline-flex items-center justify-center w-6 h-6 bg-yellow-600 hover:bg-yellow-700 text-white rounded-full shadow-sm transition-colors"
              title="Refresh"
            >
              <MdRefresh className="text-xs" />
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-[1.5rem] border-2 border-gray-200 shadow-sm p-3 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <MdPets className="text-yellow-600 text-lg" />
              <h2 className="text-base font-bold text-gray-900">All Pets ({allPets.length})</h2>
            </div>
            
            <div className="relative flex-1 min-w-[180px]">
              <MdSearch className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                placeholder="Search by pet or owner name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-[1.5rem] focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
              />
            </div>

            <div className="flex gap-1.5">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-3 py-1.5 rounded-[1rem] text-xs font-medium transition-colors border ${
                  filterStatus === 'all'
                    ? 'bg-yellow-600 text-white border-yellow-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-yellow-300'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStatus('active')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                  filterStatus === 'active'
                    ? 'bg-yellow-600 text-white border-yellow-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-yellow-300'
                }`}
              >
                Active
              </button>
              <button
                onClick={() => setFilterStatus('past')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                  filterStatus === 'past'
                    ? 'bg-yellow-600 text-white border-yellow-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-yellow-300'
                }`}
              >
                Past
              </button>
            </div>
          </div>
        </div>

        {/* Pet Cards Grid */}
        {filteredPets.length === 0 ? (
          <div className="bg-white rounded-[1.5rem] border-2 border-gray-200 shadow-sm p-8 text-center">
            <MdPets className="text-4xl mx-auto mb-2 text-gray-300" />
            <h3 className="text-base font-semibold text-gray-800 mb-1">No pets found</h3>
            <p className="text-xs text-gray-500">
              {searchQuery || filterStatus !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'No pets have been registered yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-2 mb-4">
            {filteredPets.map((item, index) => {
              const pet = item.pet;
              const record = item.healthRecord;
              const petId = pet?._id || pet?.name || index;
              const isExpanded = expandedPetId === petId;
              
              const isRecentlyUpdated = lastSubmitted && 
                lastSubmitted.timestamp > Date.now() - 5000 && (
                  lastSubmitted.petId === petId ||
                  lastSubmitted.actualPetId === pet?._id ||
                  lastSubmitted.actualPetId?.toString() === pet?._id?.toString() ||
                  lastSubmitted.petName?.toLowerCase() === pet?.name?.toLowerCase()
                );
              
              let currentRecord;
              if (isExpanded && selectedRecord && (
                (selectedRecord.pet?._id || selectedRecord.pet) === petId ||
                (selectedRecord.pet?.name || '').toLowerCase() === (pet?.name || '').toLowerCase()
              )) {
                currentRecord = selectedRecord;
              } else {
                currentRecord = record || {
                  pet,
                  owner: item.owner,
                  appointments: item.appointments,
                  lastVisit: item.lastVisit
                };
              }
              
              return (
                <PetHealthCard
                  key={index}
                  item={item}
                  petId={petId}
                  isExpanded={isExpanded}
                  isRecentlyUpdated={isRecentlyUpdated}
                  currentRecord={currentRecord}
                  onExpand={() => handleExpandPet(petId, currentRecord)}
                  onCollapse={handleCollapsePet}
                  onDelete={handleDeletePet}
                  showAddForm={showAddForm && isExpanded}
                  onToggleAddForm={() => setShowAddForm(!showAddForm)}
                >
                  {showAddForm && isExpanded && (
                    <HealthRecordForm
                      formData={formData}
                      setFormData={setFormData}
                      onSubmit={handleSubmitForm}
                      submitting={submitting}
                      petId={petId}
                    />
                  )}
                  
                  {currentRecord && (
                    <HealthRecordDisplay
                      record={currentRecord}
                      lastSubmitted={lastSubmitted}
                      petId={petId}
                    />
                  )}
                </PetHealthCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
