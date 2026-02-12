import React from 'react';
import { MdAdd } from 'react-icons/md';
import PetCard from '../components/PetCard';
import { useLostFound } from '../hooks/lostFound/useLostFound';
import LostFoundFilters from '../components/lostFound/LostFoundFilters';
import LostFoundForm from '../components/lostFound/LostFoundForm';

function LostFound() {
  const {
    entries,
    loading,
    error,
    showAddForm,
    setShowAddForm,
    filterType,
    setFilterType,
    search,
    setSearch,
    filterSpecies,
    setFilterSpecies,
    formData,
    setFormData,
    uniqueSpecies,
    filteredEntries,
    isSeller,
    userId,
    isLoggedIn,
    handleImageUpload,
    handleDeleteEntry,
    handleSubmit,
    handleRequest,
    convertToPetCard
  } = useLostFound();

  if (loading && entries.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]" style={{ background: '#FAF9F6' }}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-yellow-500 border-t-transparent"></div>
          <p className="mt-4 text-lg text-yellow-800">Loading lost & found entries...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-10 px-4" style={{ background: '#FAF9F6', minHeight: '100vh' }}>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h1 className="text-4xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Lost & Found Pets</h1>
        <div className="flex gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => setFilterType('lost')}
              className={`px-4 py-2 rounded-full font-semibold transition-all border ${
                filterType === 'lost'
                  ? 'bg-yellow-600 text-white border-yellow-600 shadow-md'
                  : 'bg-white text-yellow-700 border-yellow-300 hover:bg-yellow-50'
              }`}
            >
              <span style={{ fontFamily: "'Baloo 2', cursive" }}>🐾 Lost Animal</span>
            </button>
            <button
              onClick={() => setFilterType('found')}
              className={`px-4 py-2 rounded-full font-semibold transition-all border ${
                filterType === 'found'
                  ? 'bg-yellow-600 text-white border-yellow-600 shadow-md'
                  : 'bg-white text-yellow-700 border-yellow-300 hover:bg-yellow-50'
              }`}
              style={{ fontFamily: "'Baloo 2', cursive" }}
            >
              🏠 Found Animal
            </button>
          </div>
          {isSeller && (
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 bg-yellow-700 text-white rounded-lg hover:bg-yellow-800 transition flex items-center gap-2 font-semibold shadow-md"
            >
              <MdAdd className="text-lg" />
              Add Pet
            </button>
          )}
          {isLoggedIn && !isSeller && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                alert('To avail this feature login as seller');
              }}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition flex items-center gap-2 font-semibold shadow-md cursor-pointer"
            >
              <MdAdd className="text-lg" />
              Add Pet
            </button>
          )}
        </div>
      </div>

      <LostFoundFilters
        search={search}
        setSearch={setSearch}
        filterSpecies={filterSpecies}
        setFilterSpecies={setFilterSpecies}
        uniqueSpecies={uniqueSpecies}
      />

      <LostFoundForm
        formData={formData}
        setFormData={setFormData}
        showAddForm={showAddForm}
        setShowAddForm={setShowAddForm}
        loading={loading}
        handleImageUpload={handleImageUpload}
        handleSubmit={handleSubmit}
      />

      {filteredEntries.length === 0 ? (
        <div className="text-center py-12">
          {entries.length === 0 ? (
            <>
              <div className="text-6xl mb-6">🐾</div>
              <h3 className="text-2xl font-semibold text-yellow-800 mb-3">
                No Pets to Show
              </h3>
              <p className="text-gray-600">
                There are no lost or found pets available at the moment.
              </p>
            </>
          ) : (
            <>
              <div className="text-6xl mb-6">{filterType === 'lost' ? '🐾' : '🏠'}</div>
              <h3 className="text-2xl font-semibold text-yellow-800 mb-3">
                No {filterType === 'lost' ? 'Lost' : 'Found'} Pets Available
              </h3>
              <p className="text-gray-600">
                {filterType === 'lost' 
                  ? 'Check back later for lost pets looking for their home'
                  : 'Check back later for found pets looking for their owner'}
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredEntries
            .filter(entry => entry && entry._id)
            .map((entry) => {
            const createdById = entry?.createdBy?._id || entry?.createdBy;
            const entryBelongsToUser = userId && createdById && (
              String(createdById) === String(userId)
            );

            const petCardData = convertToPetCard(entry);
            
            if (!petCardData) {
              return null;
            }
            
            const canContact = !entryBelongsToUser && !isSeller;
            
            return (
              <PetCard
                key={entry._id}
                pet={petCardData}
                onRequestAdoption={canContact ? () => handleRequest(entry) : undefined}
                showManage={entryBelongsToUser && isSeller}
                onDelete={entryBelongsToUser && isSeller ? handleDeleteEntry : undefined}
                isAdopted={entry.status === 'resolved'}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LostFound;
