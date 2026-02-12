import React, { useState, useMemo } from 'react';
import { useRealtimeVets } from '../hooks/useRealtimeVets';
import { VETERINARY_SPECIALIZATIONS } from '../utils/vetDashboard/vetDashboardConstants';
import { MdSearch, MdLocationOn, MdClear, MdFilterList } from 'react-icons/md';

export default function VetDirectory() {
  const [search, setSearch] = useState('');
  const [filterSpecialization, setFilterSpecialization] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [minFee, setMinFee] = useState('');
  const [maxFee, setMaxFee] = useState('');
  const [minRating, setMinRating] = useState('');
  const [sortBy, setSortBy] = useState('rating'); // 'rating', 'fee', 'name'
  const [showFilters, setShowFilters] = useState(false);
  const { vets, loading } = useRealtimeVets();

  // Get unique locations from vets
  const uniqueLocations = useMemo(() => {
    const locations = (Array.isArray(vets) ? vets : [])
      .map(vet => vet.clinicAddress || vet.location)
      .filter(loc => loc && loc.trim() !== '')
      .map(loc => loc.trim());
    return [...new Set(locations)].sort();
  }, [vets]);

  // Filter and sort vets
  const filtered = useMemo(() => {
    let filteredVets = Array.isArray(vets) ? vets : [];

    // Search filter
    if (search) {
      const term = search.toLowerCase();
      filteredVets = filteredVets.filter(vet => {
        const name = (vet.fullName || (vet.user && vet.user.name) || '').toLowerCase();
        const specs = Array.isArray(vet.specialization)
          ? vet.specialization.join(',').toLowerCase()
          : (vet.specialty || '').toLowerCase();
        const address = (vet.clinicAddress || vet.location || '').toLowerCase();
        const clinicName = (vet.clinicName || '').toLowerCase();
        return name.includes(term) || specs.includes(term) || address.includes(term) || clinicName.includes(term);
      });
    }

    // Specialization filter
    if (filterSpecialization) {
      filteredVets = filteredVets.filter(vet => {
        const specs = Array.isArray(vet.specialization)
          ? vet.specialization
          : (vet.specialty ? [vet.specialty] : []);
        return specs.some(spec => spec === filterSpecialization);
      });
    }

    // Location filter
    if (filterLocation) {
      filteredVets = filteredVets.filter(vet => {
        const address = (vet.clinicAddress || vet.location || '').toLowerCase();
        return address.includes(filterLocation.toLowerCase());
      });
    }

    // Fee range filter
    if (minFee) {
      const min = parseFloat(minFee);
      if (!isNaN(min)) {
        filteredVets = filteredVets.filter(vet => {
          const fee = vet.consultationFee || 0;
          return fee >= min;
        });
      }
    }
    if (maxFee) {
      const max = parseFloat(maxFee);
      if (!isNaN(max)) {
        filteredVets = filteredVets.filter(vet => {
          const fee = vet.consultationFee || 0;
          return fee <= max;
        });
      }
    }

    // Rating filter
    if (minRating) {
      const min = parseFloat(minRating);
      if (!isNaN(min)) {
        filteredVets = filteredVets.filter(vet => {
          const rating = vet.stats?.averageRating || 0;
          return rating >= min;
        });
      }
    }

    // Sort
    filteredVets = [...filteredVets].sort((a, b) => {
      if (sortBy === 'rating') {
        const ratingA = a.stats?.averageRating || 0;
        const ratingB = b.stats?.averageRating || 0;
        return ratingB - ratingA; // Descending
      } else if (sortBy === 'fee') {
        const feeA = a.consultationFee || 0;
        const feeB = b.consultationFee || 0;
        return feeA - feeB; // Ascending
      } else if (sortBy === 'name') {
        const nameA = (a.fullName || a.user?.name || '').toLowerCase();
        const nameB = (b.fullName || b.user?.name || '').toLowerCase();
        return nameA.localeCompare(nameB);
      }
      return 0;
    });

    return filteredVets;
  }, [vets, search, filterSpecialization, filterLocation, minFee, maxFee, minRating, sortBy]);

  const hasFilters = search || filterSpecialization || filterLocation || minFee || maxFee || minRating;

  const clearFilters = () => {
    setSearch('');
    setFilterSpecialization('');
    setFilterLocation('');
    setMinFee('');
    setMaxFee('');
    setMinRating('');
  };

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-extrabold text-yellow-800 mb-6 text-center">Find a Vet</h1>
      
      {/* Search and Filter Toggle */}
      <div className="bg-white rounded-2xl border border-yellow-200 p-4 shadow-sm mb-6">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          {/* Search */}
          <div className="flex-1 min-w-[200px] relative">
            <MdSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, specialization, clinic, or address..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
            />
          </div>

          {/* Sort By */}
          <div className="min-w-[140px]">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
            >
              <option value="rating">Sort by Rating</option>
              <option value="fee">Sort by Fee (Low to High)</option>
              <option value="name">Sort by Name</option>
            </select>
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
              showFilters || hasFilters
                ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <MdFilterList className="text-lg" />
            <span>Filters</span>
            {hasFilters && !showFilters && (
              <span className="bg-white text-yellow-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                !
              </span>
            )}
          </button>

          {/* Clear Filters */}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center gap-2"
            >
              <MdClear className="text-sm" />
              Clear
            </button>
          )}
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="border-t border-gray-200 pt-4 mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Specialization Filter */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Specialization</label>
              <select
                value={filterSpecialization}
                onChange={e => setFilterSpecialization(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
              >
                <option value="">All Specializations</option>
                {VETERINARY_SPECIALIZATIONS.map(spec => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
            </div>

            {/* Location Filter */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Location</label>
              <div className="relative">
                <MdLocationOn className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <select
                  value={filterLocation}
                  onChange={e => setFilterLocation(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
                >
                  <option value="">All Locations</option>
                  {uniqueLocations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Fee Range */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Fee Range (PKR)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minFee}
                  onChange={e => setMinFee(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
                  min="0"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxFee}
                  onChange={e => setMaxFee(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
                  min="0"
                />
              </div>
            </div>

            {/* Rating Filter */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Min Rating</label>
              <select
                value={minRating}
                onChange={e => setMinRating(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
              >
                <option value="">Any Rating</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4.0">4.0+ Stars</option>
                <option value="3.5">3.5+ Stars</option>
                <option value="3.0">3.0+ Stars</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Results Count */}
      {!loading && (
        <div className="text-sm text-gray-600 mb-4">
          Found {filtered.length} vet{filtered.length !== 1 ? 's' : ''}
        </div>
      )}

      {/* Vets Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="h-8 w-8 border-4 border-yellow-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading vets...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-yellow-200">
          <p className="text-gray-600 text-lg">No vets found matching your criteria.</p>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="mt-4 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map(vet => (
            <div key={vet._id} className="bg-white rounded-2xl shadow-lg p-6 flex flex-col gap-2 border-l-4 border-yellow-200">
              <div className="flex items-center gap-4 mb-2">
                <img src={vet.profilePhoto || '/vet-placeholder.png'} alt={(vet.fullName || (vet.user && vet.user.name) || 'Vet')} className="w-16 h-16 rounded-full border object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-lg text-yellow-900 truncate">{vet.fullName || (vet.user && vet.user.name) || 'Unknown'}</div>
                  <div className="text-sm text-gray-600 truncate">{Array.isArray(vet.specialization) ? vet.specialization.join(', ') : (vet.specialty || '')}</div>
                </div>
              </div>
              {vet.clinicName && <div><span className="font-semibold">Clinic:</span> {vet.clinicName}</div>}
              <div><span className="font-semibold">Address:</span> {vet.clinicAddress || vet.location || 'N/A'}</div>
              <div><span className="font-semibold">Fee:</span> {vet.consultationFee ? `Rs ${vet.consultationFee.toLocaleString()}` : 'N/A'}</div>
              <div>
                <span className="font-semibold">Rating:</span>{' '}
                {vet.stats?.averageRating ? (
                  <>
                    {'★'.repeat(Math.round(vet.stats.averageRating))}
                    {'☆'.repeat(Math.max(0, 5 - Math.round(vet.stats.averageRating)))}
                    {' '}
                    {Number(vet.stats.averageRating).toFixed(1)}
                    {vet.stats.reviewCount > 0 && ` (${vet.stats.reviewCount} review${vet.stats.reviewCount !== 1 ? 's' : ''})`}
                  </>
                ) : (
                  'Not rated yet'
                )}
              </div>
              <div className="flex gap-2 mt-2 flex-wrap">
                <a href={`/vet/${vet._id}`} className="animal-btn px-4 py-1 text-sm">View Profile</a>
                {vet.clinicContact && <a href={`tel:${vet.clinicContact}`} className="animal-btn px-4 py-1 bg-green-200 text-green-900 text-sm">Contact</a>}
                {vet.clinicMapLink && <a href={vet.clinicMapLink} target="_blank" rel="noopener noreferrer" className="animal-btn px-4 py-1 bg-blue-200 text-blue-900 text-sm">Map</a>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
