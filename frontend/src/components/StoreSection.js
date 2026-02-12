import React from 'react';
import { MdStore } from 'react-icons/md';
import ProductCardRefactor from './ProductCardRefactor';
import { useStoreSection } from '../hooks/store/useStoreSection';
import ProductFilters from './store/ProductFilters';
import ProductForm from './store/ProductForm';

const StoreSection = () => {
  const {
    descCard,
    setDescCard,
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    selectedSpecies,
    setSelectedSpecies,
    loading,
    error,
    showPreviousProducts,
    setShowPreviousProducts,
    loadingPrevious,
    showAddForm,
    editId,
    deleting,
    saving,
    categories,
    formData,
    setFormData,
    imageFile,
    setImageFile,
    createError,
    isSeller,
    uniqueCategories,
    uniqueSpecies,
    filteredProducts,
    handleDelete,
    handleImageUpload,
    handleSubmit,
    handleAddToCart,
    resetForm,
    openAddForm
  } = useStoreSection();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-yellow-500 border-t-transparent"></div>
          <p className="mt-4 text-lg text-yellow-800">Loading products...</p>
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
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>
          {isSeller ? 'Sell Products' : 'Pet Store'}
        </h1>
        {isSeller && (
          <div className="flex gap-3">
            <button
              onClick={() => setShowPreviousProducts(!showPreviousProducts)}
              className={`px-4 py-2 border rounded-lg transition ${
                showPreviousProducts 
                  ? 'bg-yellow-700 text-white border-yellow-700' 
                  : 'bg-white text-yellow-700 border-yellow-700 hover:bg-yellow-50'
              }`}
            >
              {showPreviousProducts ? 'Show Available Products' : 'Previous Products'}
            </button>
            {!showPreviousProducts && (
              <button
                onClick={openAddForm}
                className="px-4 py-2 bg-yellow-700 text-white rounded-lg hover:bg-yellow-800 transition"
              >
                Add New Product
              </button>
            )}
          </div>
        )}
      </div>

      <ProductFilters
        search={search}
        setSearch={setSearch}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedSpecies={selectedSpecies}
        setSelectedSpecies={setSelectedSpecies}
        uniqueCategories={uniqueCategories}
        uniqueSpecies={uniqueSpecies}
      />

      <div>
        <h2 className="text-2xl font-bold mb-4 text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>
          {isSeller 
            ? (showPreviousProducts ? 'Previous Products' : 'My Available Product Listings')
            : 'Available Products'}
        </h2>
        {loadingPrevious && showPreviousProducts ? (
          <div>Loading previous products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-sm text-yellow-700">
            {isSeller 
              ? (showPreviousProducts 
                  ? 'You don\'t have any previous products yet.' 
                  : 'You haven\'t listed any products yet. Click "Add New Product" to get started!')
              : 'No products found matching your criteria.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <div
                key={product._id}
                className={showPreviousProducts ? 'opacity-50' : ''}
              >
                <ProductCardRefactor
                  product={product}
                  onDelete={isSeller && !showPreviousProducts ? handleDelete : undefined}
                  onAction={!isSeller ? handleAddToCart : undefined}
                  showManageOptions={isSeller && !showPreviousProducts}
                  isPreviousProduct={showPreviousProducts}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {isSeller && showAddForm && (
        <ProductForm
          editId={editId}
          formData={formData}
          setFormData={setFormData}
          categories={categories}
          saving={saving}
          createError={createError}
          onClose={resetForm}
          onSubmit={handleSubmit}
          onImageUpload={handleImageUpload}
        />
      )}
    </div>
  );
};

export default StoreSection;
