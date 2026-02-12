import React from 'react';
import ServiceCardRefactor from '../components/ServiceCardRefactor';
import { useServices } from '../hooks/services/useServices';
import ServiceFilters from '../components/services/ServiceFilters';
import ServiceForm from '../components/services/ServiceForm';

const Services = () => {
  const {
    services,
    loading,
    error,
    search,
    setSearch,
    filterLocation,
    setFilterLocation,
    showPreviousServices,
    setShowPreviousServices,
    showAddForm,
    editId,
    deleting,
    saving,
    formData,
    setFormData,
    slotInput,
    setSlotInput,
    slotInputRef,
    isSeller,
    uniqueLocations,
    filteredServices,
    handleEdit,
    handleDelete,
    handleSubmit,
    handleImageUpload,
    addSlot,
    removeSlot,
    handleBook,
    resetForm,
    openAddForm
  } = useServices();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-yellow-500 border-t-transparent"></div>
          <p className="mt-4 text-lg text-yellow-800">Loading services...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <p className="text-lg text-red-800 mb-4">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 max-w-7xl mx-auto" style={{ background: 'linear-gradient(to bottom right, #FAF9F6, #FAF9F6)' }}>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>
          {isSeller ? 'Sell Services' : 'Pet Care Services'}
        </h1>
        {isSeller && (
          <div className="flex gap-3">
            <button
              onClick={() => setShowPreviousServices(!showPreviousServices)}
              className={`px-4 py-2 border rounded-lg transition ${
                showPreviousServices 
                  ? 'bg-yellow-700 text-white border-yellow-700' 
                  : 'bg-white text-yellow-700 border-yellow-700 hover:bg-yellow-50'
              }`}
            >
              {showPreviousServices ? 'Show Available Services' : 'Previous Services'}
            </button>
            {!showPreviousServices && (
              <button 
                onClick={openAddForm}
                className="px-4 py-2 bg-yellow-700 text-white rounded-lg hover:bg-yellow-800 transition"
              >
                Add New Service
              </button>
            )}
          </div>
        )}
      </div>

      <ServiceFilters
        search={search}
        setSearch={setSearch}
        filterLocation={filterLocation}
        setFilterLocation={setFilterLocation}
        uniqueLocations={uniqueLocations}
      />

      <div>
        <h2 className="text-2xl font-bold mb-4 text-yellow-900">
          {isSeller 
            ? (showPreviousServices ? 'Previous Services' : 'My Available Service Listings')
            : 'Available Services'}
        </h2>
        {filteredServices.length === 0 ? (
          <div className="text-sm text-yellow-700">
            {isSeller 
              ? (showPreviousServices 
                  ? 'You don\'t have any previous services yet.' 
                  : 'You haven\'t listed any services yet. Click "Add New Service" to get started!')
              : 'No services found matching your criteria.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {filteredServices.map((s) => (
              <div 
                key={s._id}
                className={showPreviousServices ? 'opacity-50' : ''}
              >
                <ServiceCardRefactor 
                  service={s} 
                  onDelete={isSeller && !showPreviousServices ? handleDelete : undefined} 
                  onAction={!isSeller ? handleBook : undefined}
                  showManageOptions={isSeller && !showPreviousServices}
                  isPreviousService={showPreviousServices}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {isSeller && showAddForm && (
        <ServiceForm
          editId={editId}
          formData={formData}
          setFormData={setFormData}
          slotInput={slotInput}
          setSlotInput={setSlotInput}
          slotInputRef={slotInputRef}
          saving={saving}
          onClose={resetForm}
          onSubmit={handleSubmit}
          onAddSlot={addSlot}
          onRemoveSlot={removeSlot}
          onImageUpload={handleImageUpload}
        />
      )}
    </div>
  );
};

export default Services;
