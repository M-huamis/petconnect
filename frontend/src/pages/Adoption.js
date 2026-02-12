import React from 'react';
import { useNavigate } from 'react-router-dom';
import PetCard from '../components/PetCard';
import { useAdoption } from '../hooks/adoption/useAdoption';
import AdoptionFilters from '../components/adoption/AdoptionFilters';
import AdoptionForm from '../components/adoption/AdoptionForm';

const Adoption = () => {
  const navigate = useNavigate();
  
  const {
    pets,
    loading,
    error,
    search,
    setSearch,
    filterSpecies,
    setFilterSpecies,
    filterLocation,
    setFilterLocation,
    showAddForm,
    setShowAddForm,
    formData,
    setFormData,
    saving,
    deleting,
    isSeller,
    uniqueLocations,
    uniqueSpecies,
    availablePets,
    handleImageUpload,
    handleSubmit,
    handleDeletePet,
    resetForm,
    openAddForm
  } = useAdoption();

  if (loading && pets.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]" style={{ background: '#FAF9F6' }}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-yellow-500 border-t-transparent"></div>
          <p className="mt-4 text-lg text-yellow-800">Loading adoption pets...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]" style={{ background: '#FAF9F6' }}>
        <div className="text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <p className="text-lg text-red-800 mb-4">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-10 px-4" style={{ background: '#FAF9F6', minHeight: '100vh' }}>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Pet Adoption</h1>
        {isSeller && (
          <button
            onClick={openAddForm}
            className="px-4 py-2 bg-yellow-700 text-white rounded-lg hover:bg-yellow-800 transition"
          >
            Add Pet for Adoption
          </button>
        )}
      </div>

      <AdoptionFilters
        search={search}
        setSearch={setSearch}
        filterSpecies={filterSpecies}
        setFilterSpecies={setFilterSpecies}
        filterLocation={filterLocation}
        setFilterLocation={setFilterLocation}
        uniqueSpecies={uniqueSpecies}
        uniqueLocations={uniqueLocations}
      />

      <AdoptionForm
        formData={formData}
        setFormData={setFormData}
        showAddForm={showAddForm}
        setShowAddForm={setShowAddForm}
        saving={saving}
        handleImageUpload={handleImageUpload}
        handleSubmit={handleSubmit}
        onClose={resetForm}
      />

      {availablePets.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-6">🐾</div>
          <h3 className="text-2xl font-semibold text-yellow-800 mb-3">
            {isSeller ? 'No Pets Listed for Adoption' : 'No Pets Available for Adoption'}
          </h3>
          <p className="text-gray-600">
            {isSeller 
              ? 'Click "Add Pet for Adoption" to list a pet for adoption.'
              : 'Check back later for pets available for adoption.'}
          </p>
        </div>
      ) : (
        <>
          {isSeller ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {availablePets.map((pet) => (
                    <PetCard
                      key={pet._id}
                      pet={pet}
                  onDelete={handleDeletePet}
                  showManage={true}
                      onRequestAdoption={undefined}
                  isAdopted={pet.status === 'adopted'}
                    />
                  ))}
                </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {availablePets.map((pet) => (
                <PetCard
                  key={pet._id}
                  pet={pet}
                  onRequestAdoption={(petId) => navigate(`/pets/${petId}`)}
                  showManage={false}
                  onDelete={undefined}
                  isAdopted={false}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Adoption;
