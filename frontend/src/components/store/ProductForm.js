import React from 'react';
import { DEFAULT_CATEGORIES } from '../../utils/store/storeHelpers';

const ProductForm = ({
  editId,
  formData,
  setFormData,
  categories,
  saving,
  createError,
  onClose,
  onSubmit,
  onImageUpload
}) => {
  const allCategories = [...new Set([...DEFAULT_CATEGORIES, ...categories])];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
      <div className="relative bg-white rounded-2xl shadow-lg max-w-2xl w-full p-6 mx-4 overflow-y-auto max-h-[90vh]">
        <button
          className="absolute top-4 right-4 text-2xl font-bold text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          ×
        </button>
        
        <h2 className="text-2xl font-bold text-yellow-900 mb-4">
          {editId ? 'Edit Product' : 'Add New Product'}
        </h2>

        {createError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
            {createError}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Photos</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={onImageUpload}
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
            {formData.images && formData.images.length > 0 && (
              <div className="mt-2 grid grid-cols-3 gap-2">
                {formData.images.map((img, idx) => (
                  <div key={idx} className="relative">
                    <img
                      src={img}
                      alt={`Product ${idx + 1}`}
                      className="w-full h-20 object-cover rounded border"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          images: formData.images.filter((_, i) => i !== idx)
                        });
                      }}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
              <input
                type="text"
                placeholder="Enter product name"
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <select
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <option value="">Select Category</option>
                {allCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Species</label>
              <select
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.species || ''}
                onChange={(e) => setFormData({ ...formData, species: e.target.value })}
              >
                <option value="">Select Species</option>
                <option value="All">All</option>
                <option value="Dog">Dog</option>
                <option value="Cat">Cat</option>
                <option value="Bird">Bird</option>
                <option value="Rabbit">Rabbit</option>
                <option value="Hamster">Hamster</option>
                <option value="Guinea Pig">Guinea Pig</option>
                <option value="Fish">Fish</option>
                <option value="Turtle">Turtle</option>
                <option value="Reptile">Reptile</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (Rs) *</label>
              <input
                type="number"
                placeholder="Enter price"
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
              <input
                type="number"
                placeholder="Enter stock quantity"
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                required
              />
            </div>
            {formData.category?.toLowerCase() === 'food' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                <input
                  type="date"
                  className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  value={formData.expiry}
                  onChange={(e) => setFormData({ ...formData, expiry: e.target.value })}
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              placeholder="Enter product description"
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="w-full px-4 py-2 bg-yellow-700 text-white rounded-lg hover:bg-yellow-800 transition disabled:opacity-50"
            disabled={saving}
          >
            {saving ? 'Saving...' : (editId ? 'Update Product' : 'Create Product')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;


