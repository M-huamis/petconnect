import React from 'react';
import { MdPets, MdClear } from 'react-icons/md';

const LostFoundFilters = ({
  search,
  setSearch,
  filterSpecies,
  setFilterSpecies,
  uniqueSpecies
}) => {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <input 
        className="p-2 border rounded w-full md:w-96 min-w-[280px] flex-1" 
        placeholder="Search by name, breed, type, or location" 
        value={search} 
        onChange={(e) => setSearch(e.target.value)} 
      />
      
      <div className="relative flex items-center">
        <MdPets className="absolute left-3 text-gray-500 text-xl pointer-events-none z-10" />
        <select
          value={filterSpecies}
          onChange={(e) => setFilterSpecies(e.target.value)}
          className="p-2 pl-10 pr-8 border rounded min-w-[160px] bg-white appearance-none cursor-pointer hover:border-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
        >
          <option value="">All Types</option>
          {uniqueSpecies.map(species => (
            <option key={species} value={species}>{species}</option>
          ))}
        </select>
      </div>

      {(filterSpecies || search) && (
        <button
          onClick={() => {
            setFilterSpecies('');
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

export default LostFoundFilters;


