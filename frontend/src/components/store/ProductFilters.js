import React from 'react';
import { MdClear } from 'react-icons/md';

const ProductFilters = ({
  search,
  setSearch,
  selectedCategory,
  setSelectedCategory,
  selectedSpecies,
  setSelectedSpecies,
  uniqueCategories,
  uniqueSpecies
}) => {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <input
        className="p-2 border rounded w-full md:w-96 min-w-[280px] flex-1"
        placeholder="Search products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      
      {uniqueCategories.length > 0 && (
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="p-2 border rounded min-w-[140px] bg-white appearance-none cursor-pointer hover:border-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
        >
          <option value="">All Categories</option>
          {uniqueCategories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      )}

      {uniqueSpecies.length > 0 && (
        <select
          value={selectedSpecies}
          onChange={(e) => setSelectedSpecies(e.target.value)}
          className="p-2 border rounded min-w-[140px] bg-white appearance-none cursor-pointer hover:border-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
        >
          <option value="">All Species</option>
          {uniqueSpecies.map(sp => (
            <option key={sp} value={sp}>{sp}</option>
          ))}
        </select>
      )}

      {(selectedCategory || selectedSpecies || search) && (
        <button
          onClick={() => {
            setSelectedCategory('');
            setSelectedSpecies('');
            setSearch('');
          }}
          className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 transition text-gray-700"
          title="Clear all filters"
        >
          <MdClear className="text-lg" />
          <span>Clear</span>
        </button>
      )}
    </div>
  );
};

export default ProductFilters;


