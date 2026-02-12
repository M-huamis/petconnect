import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MdPets, MdAdd } from 'react-icons/md';
import PetCard from '../components/PetCardRefactor';
import { usePetList } from '../hooks/pets/usePetList';
import PetFilters from '../components/pets/PetFilters';
import AddPetForm from '../components/pets/AddPetForm';
import { SPECIES_OPTIONS } from '../utils/pets/petHelpers';

const PetList = () => {
  const navigate = useNavigate();
  const {
    pets,
    loading,
    error,
    search,
    setSearch,
    showAddForm,
    setShowAddForm,
    filterSpecies,
    setFilterSpecies,
    filterLocation,
    setFilterLocation,
    showPreviousPets,
    setShowPreviousPets,
    previousPets,
    loadingPrevious,
    formData,
    setFormData,
    submitting,
    uniqueLocations,
    uniqueSpecies,
    filteredPets,
    isSeller,
    handleImageUpload,
    handleSubmit,
    handleClearFilters,
    handleDeletePet
  } = usePetList();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 border-4 border-yellow-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading pets...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-6 px-4" style={{ background: 'linear-gradient(to bottom right, #FAF9F6, #FAF9F6)' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>
              {isSeller ? 'My Pets' : 'Pets for Sale'}
            </h1>
            <p className="text-gray-600 mt-1" style={{ fontFamily: "'Baloo 2', cursive" }}>
              {isSeller ? 'Manage your pet listings' : 'Browse available pets'}
            </p>
          </div>
          
          {isSeller && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowPreviousPets(!showPreviousPets)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  showPreviousPets
                    ? 'bg-yellow-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {showPreviousPets ? 'Show Available' : 'Show Sold/Adopted'}
              </button>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <MdAdd className="text-lg" />
                Add Pet
              </button>
            </div>
          )}
        </div>

        {/* Add Pet Form */}
        {showAddForm && isSeller && (
          <AddPetForm
            formData={formData}
            setFormData={setFormData}
            speciesOptions={SPECIES_OPTIONS}
            onImageUpload={handleImageUpload}
            onSubmit={handleSubmit}
            onCancel={() => setShowAddForm(false)}
            submitting={submitting}
          />
        )}

        {/* Filters */}
        <PetFilters
          search={search}
          setSearch={setSearch}
          filterSpecies={filterSpecies}
          setFilterSpecies={setFilterSpecies}
          filterLocation={filterLocation}
          setFilterLocation={setFilterLocation}
          uniqueSpecies={uniqueSpecies}
          uniqueLocations={uniqueLocations}
          onClearFilters={handleClearFilters}
        />

        {/* Previous Pets Loading */}
        {loadingPrevious && (
          <div className="text-center py-8 text-gray-600">Loading previous pets...</div>
        )}

        {/* Pet List */}
        {filteredPets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-yellow-200 p-12 text-center shadow-sm">
            <MdPets className="text-5xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No pets found</h3>
            <p className="text-gray-600">
              {search || filterSpecies || filterLocation
                ? 'Try adjusting your filters'
                : isSeller
                ? showPreviousPets
                  ? 'No sold or adopted pets yet'
                  : 'Start by adding your first pet'
                : 'No pets available at the moment'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredPets.map(pet => (
              <PetCard 
                key={pet._id} 
                pet={pet} 
                onDelete={isSeller && !showPreviousPets ? handleDeletePet : undefined}
                showManageOptions={isSeller && !showPreviousPets}
                isPreviousPet={showPreviousPets}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PetList;
