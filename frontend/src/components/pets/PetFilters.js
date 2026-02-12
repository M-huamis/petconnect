import React from 'react';
import { MdPets, MdLocationOn, MdClear, MdSearch } from 'react-icons/md';

const PetFilters = ({
  search,
  setSearch,
  filterSpecies,
  setFilterSpecies,
  filterLocation,
  setFilterLocation,
  uniqueSpecies,
  uniqueLocations,
  onClearFilters
}) => {
  const hasFilters = search || filterSpecies || filterLocation;

  return (
    <div className="bg-white rounded-2xl border border-yellow-200 p-4 shadow-sm mb-6">
      <div className="flex flex-wrap items-center gap-4">
        {/* Search */}
        <div className="flex-1 min-w-[200px] relative">
          <MdSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, breed, or species..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
          />
        </div>

        {/* Species Filter */}
        <div className="min-w-[150px]">
          <select
            value={filterSpecies}
            onChange={(e) => setFilterSpecies(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
          >
            <option value="">All Species</option>
            {uniqueSpecies.map(species => (
              <option key={species} value={species}>{species}</option>
            ))}
          </select>
        </div>

        {/* Location Filter */}
        <div className="min-w-[150px]">
          <select
            value={filterLocation}
            onChange={(e) => setFilterLocation(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
          >
            <option value="">All Locations</option>
            {uniqueLocations.map(location => (
              <option key={location} value={location}>{location}</option>
            ))}
          </select>
        </div>

        {/* Clear Filters */}
        {hasFilters && (
          <button
            onClick={onClearFilters}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center gap-2"
          >
            <MdClear className="text-sm" />
            Clear
          </button>
        )}
      </div>
    </div>
  );
};

export default PetFilters;

