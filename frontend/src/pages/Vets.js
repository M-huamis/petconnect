import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import VetCard from '../components/VetCardRefactor';
import VetProfileSheet from '../components/VetProfileSheet';
import { useSocket } from '../contexts/SocketContext';
import { toast } from 'react-toastify';
import { VETERINARY_SPECIALIZATIONS } from '../utils/vetDashboard/vetDashboardConstants';
import { MdSearch, MdLocationOn, MdClear, MdFilterList } from 'react-icons/md';

const Vets = () => {
  const [vets, setVets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedVet, setSelectedVet] = useState(null);
  const [form, setForm] = useState({ petName: '', date: '', contact: '', notes: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  // Filter states
  const [search, setSearch] = useState('');
  const [filterSpecialization, setFilterSpecialization] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [minFee, setMinFee] = useState('');
  const [maxFee, setMaxFee] = useState('');
  const [minRating, setMinRating] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [showFilters, setShowFilters] = useState(false);

  const user = JSON.parse(localStorage.getItem('user'));
  const { socket } = useSocket();

  // Get unique locations from vets
  const uniqueLocations = useMemo(() => {
    const locations = (Array.isArray(vets) ? vets : [])
      .map(vet => vet.clinicAddress || vet.location)
      .filter(loc => loc && loc.trim() !== '')
      .map(loc => loc.trim());
    return [...new Set(locations)].sort();
  }, [vets]);

  // Filter and sort vets
  const filteredVets = useMemo(() => {
    let filtered = Array.isArray(vets) ? vets : [];

    // Search filter
    if (search) {
      const term = search.toLowerCase();
      filtered = filtered.filter(vet => {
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
      filtered = filtered.filter(vet => {
        const specs = Array.isArray(vet.specialization)
          ? vet.specialization
          : (vet.specialty ? [vet.specialty] : []);
        return specs.some(spec => spec === filterSpecialization);
      });
    }

    // Location filter
    if (filterLocation) {
      filtered = filtered.filter(vet => {
        const address = (vet.clinicAddress || vet.location || '').toLowerCase();
        return address.includes(filterLocation.toLowerCase());
      });
    }

    // Fee range filter
    if (minFee) {
      const min = parseFloat(minFee);
      if (!isNaN(min)) {
        filtered = filtered.filter(vet => {
          const fee = vet.consultationFee || 0;
          return fee >= min;
        });
      }
    }
    if (maxFee) {
      const max = parseFloat(maxFee);
      if (!isNaN(max)) {
        filtered = filtered.filter(vet => {
          const fee = vet.consultationFee || 0;
          return fee <= max;
        });
      }
    }

    // Rating filter
    if (minRating) {
      const min = parseFloat(minRating);
      if (!isNaN(min)) {
        filtered = filtered.filter(vet => {
          const rating = vet.stats?.averageRating || 0;
          return rating >= min;
        });
      }
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
      if (sortBy === 'rating') {
        const ratingA = a.stats?.averageRating || 0;
        const ratingB = b.stats?.averageRating || 0;
        return ratingB - ratingA;
      } else if (sortBy === 'fee') {
        const feeA = a.consultationFee || 0;
        const feeB = b.consultationFee || 0;
        return feeA - feeB;
      } else if (sortBy === 'name') {
        const nameA = (a.fullName || a.user?.name || '').toLowerCase();
        const nameB = (b.fullName || b.user?.name || '').toLowerCase();
        return nameA.localeCompare(nameB);
      }
      return 0;
    });

    return filtered;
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

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get('/api/vets');
        setVets(res.data);
      } catch (err) {
        setError('Failed to load vets.');
      }
    })();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleUpdate = async () => {
      try {
        const res = await axios.get('/api/vets');
        setVets(res.data);
      } catch (err) {
        // ignore
      }
    };
    socket.on('vets-updated', handleUpdate);
    return () => {
      socket.off('vets-updated', handleUpdate);
    };
  }, [socket]);

  const openModal = (vet) => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    setSelectedVet(vet);
    setShowModal(true);
    setForm({ petName: '', date: '', contact: user?.contact || '', notes: '' });
    setSuccess('');
    setError('');
  };

  const openDetails = (vet) => {
    setSelectedVet(vet);
    setShowDetails(true);
  };

  // Convert 24-hour format to 12-hour format with AM/PM
  const convertTo12Hour = (time24) => {
    if (!time24) return '';
    const [hours, minutes = '00'] = time24.split(':');
    const hour24 = parseInt(hours);
    const hour12 = hour24 === 0 ? 12 : (hour24 > 12 ? hour24 - 12 : hour24);
    const ampm = hour24 >= 12 ? 'PM' : 'AM';
    return `${hour12}:${minutes} ${ampm}`;
  };

  // Parse working hours to get start and end time
  const parseWorkingHours = (workingHours) => {
    if (!workingHours) return null;
    
    // Handle formats like "09:00-17:00" or "9:00 AM - 5:00 PM"
    const parts = workingHours.split('-').map(p => p.trim());
    if (parts.length !== 2) return null;
    
    try {
      // Try to parse as 24-hour format (HH:mm)
      const startTime = parts[0];
      const endTime = parts[1];
      
      // Check if it's 12-hour format (contains AM/PM)
      if (startTime.includes('AM') || startTime.includes('PM') || endTime.includes('AM') || endTime.includes('PM')) {
        // Convert 12-hour to 24-hour
        const convertTo24Hour = (timeStr) => {
          const isPM = timeStr.toUpperCase().includes('PM');
          const time = timeStr.replace(/[AP]M/gi, '').trim();
          const [hours, minutes = '00'] = time.split(':');
          let hour24 = parseInt(hours);
          if (isPM && hour24 !== 12) hour24 += 12;
          if (!isPM && hour24 === 12) hour24 = 0;
          return `${String(hour24).padStart(2, '0')}:${minutes.padStart(2, '0')}`;
        };
        
        return {
          start: convertTo24Hour(startTime),
          end: convertTo24Hour(endTime),
          start12: startTime,
          end12: endTime
        };
      } else {
        // Already in 24-hour format
        const start24 = startTime.padStart(5, '0');
        const end24 = endTime.padStart(5, '0');
        return {
          start: start24,
          end: end24,
          start12: convertTo12Hour(start24),
          end12: convertTo12Hour(end24)
        };
      }
    } catch (err) {
      return null;
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Update form first
    setForm({ ...form, [name]: value });
    
    // Validate time if it's the date field and working hours exist
    if (name === 'date' && value && selectedVet?.workingHours) {
      const workingHours = parseWorkingHours(selectedVet.workingHours);
      if (workingHours) {
        const selectedDateTime = new Date(value);
        const selectedHour = selectedDateTime.getHours();
        const selectedMinute = selectedDateTime.getMinutes();
        const selectedTimeMinutes = selectedHour * 60 + selectedMinute;
        
        // Convert working hours to minutes for comparison
        const [startHour, startMin] = workingHours.start.split(':').map(Number);
        const [endHour, endMin] = workingHours.end.split(':').map(Number);
        const startTimeMinutes = startHour * 60 + startMin;
        const endTimeMinutes = endHour * 60 + endMin;
        
        // Check if working hours cross midnight (end < start)
        let isWithinHours = false;
        if (endTimeMinutes < startTimeMinutes) {
          // Working hours cross midnight (e.g., 3:48 PM to 5:50 AM next day)
          isWithinHours = selectedTimeMinutes >= startTimeMinutes || selectedTimeMinutes <= endTimeMinutes;
        } else {
          // Normal working hours (e.g., 9:00 AM to 5:00 PM)
          isWithinHours = selectedTimeMinutes >= startTimeMinutes && selectedTimeMinutes <= endTimeMinutes;
        }
        
        if (!isWithinHours) {
          setError(`Please select a time between ${workingHours.start12} and ${workingHours.end12}`);
        } else {
          setError('');
        }
      }
    } else if (name === 'date') {
      // Clear error if no working hours or no date selected
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    
    // Validate time is within working hours
    if (form.date && selectedVet?.workingHours) {
      const workingHours = parseWorkingHours(selectedVet.workingHours);
      if (workingHours) {
        const selectedDateTime = new Date(form.date);
        const selectedHour = selectedDateTime.getHours();
        const selectedMinute = selectedDateTime.getMinutes();
        const selectedTimeMinutes = selectedHour * 60 + selectedMinute;
        
        // Convert working hours to minutes for comparison
        const [startHour, startMin] = workingHours.start.split(':').map(Number);
        const [endHour, endMin] = workingHours.end.split(':').map(Number);
        const startTimeMinutes = startHour * 60 + startMin;
        const endTimeMinutes = endHour * 60 + endMin;
        
        // Check if working hours cross midnight (end < start)
        let isWithinHours = false;
        if (endTimeMinutes < startTimeMinutes) {
          // Working hours cross midnight (e.g., 3:48 PM to 5:50 AM next day)
          isWithinHours = selectedTimeMinutes >= startTimeMinutes || selectedTimeMinutes <= endTimeMinutes;
        } else {
          // Normal working hours (e.g., 9:00 AM to 5:00 PM)
          isWithinHours = selectedTimeMinutes >= startTimeMinutes && selectedTimeMinutes <= endTimeMinutes;
        }
        
        if (!isWithinHours) {
          setError(`Please select a time between ${workingHours.start12} and ${workingHours.end12}`);
          return;
        }
      }
    }
    
    try {
      const token = localStorage.getItem('token');
      if (!token || !user) {
        window.location.href = '/login';
        return;
      }
      await axios.post('/api/appointments', {
        vetId: selectedVet._id,
        userId: user?.id || user?._id,
        ...form,
      });
      toast.success('Appointment booked successfully!', {
        position: 'top-center',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
      setSuccess('Appointment booked successfully!');
      setShowModal(false);
      setForm({ petName: '', date: '', contact: '', notes: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment.');
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-2 text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Find a Vet Doctor</h1>
      <p className="mb-6 text-lg text-yellow-800/90" style={{ fontFamily: "'Baloo 2', cursive" }}>Browse and book appointments with our registered veterinary professionals.</p>
      {success && <div className="mb-4 text-green-700 font-semibold bg-green-50 border border-green-200 px-3 py-2 rounded">{success}</div>}
      {error && <div className="mb-4 text-red-700 font-semibold bg-red-50 border border-red-200 px-3 py-2 rounded">{error}</div>}
      
      {/* Search and Filter Section */}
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
              <option value="rating" style={{ fontFamily: "'Baloo 2', cursive" }}>Sort by Rating</option>
              <option value="fee" style={{ fontFamily: "'Baloo 2', cursive" }}>Sort by Fee (Low to High)</option>
              <option value="name" style={{ fontFamily: "'Baloo 2', cursive" }}>Sort by Name</option>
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
            <span style={{ fontFamily: "'Baloo 2', cursive" }}>Filters</span>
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
              <label className="block text-sm font-semibold text-gray-700 mb-1.5" style={{ fontFamily: "'Baloo 2', cursive" }}>Specialization</label>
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
              <label className="block text-sm font-semibold text-gray-700 mb-1.5" style={{ fontFamily: "'Baloo 2', cursive" }}>Location</label>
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
              <label className="block text-sm font-semibold text-gray-700 mb-1.5" style={{ fontFamily: "'Baloo 2', cursive" }}>Fee Range (PKR)</label>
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
              <label className="block text-sm font-semibold text-gray-700 mb-1.5" style={{ fontFamily: "'Baloo 2', cursive" }}>Min Rating</label>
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
      <div className="text-sm text-gray-600 mb-4">
        <span style={{ fontFamily: "'Baloo 2', cursive" }}>Found {filteredVets.length} vet{filteredVets.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Vets Grid */}
      {filteredVets.length === 0 ? (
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredVets.map(vet => (
            <VetCard key={vet._id} vet={vet} onBook={openModal} onOpenDetails={openDetails} />
          ))}
        </div>
      )}
      <VetProfileSheet
        open={showDetails}
        onClose={() => setShowDetails(false)}
        vet={selectedVet}
        onBook={openModal}
      />
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 p-4">
          <div className="bg-gradient-to-br from-yellow-50 via-white to-yellow-50 p-5 rounded-2xl shadow-2xl w-full max-w-sm relative animate-fade-in border-2 border-yellow-200">
            <button 
              className="absolute top-2 right-2 text-yellow-600 hover:text-yellow-800 text-2xl font-bold hover:bg-yellow-100 rounded-full w-7 h-7 flex items-center justify-center transition-colors" 
              onClick={() => {
                setShowModal(false);
                setError('');
                setForm({ petName: '', date: '', contact: '', notes: '' });
              }}
            >
              ×
            </button>
            <div className="mb-4">
              <h2 className="text-2xl font-extrabold mb-1 text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Book Appointment</h2>
              <p className="text-sm text-yellow-700 font-medium" style={{ fontFamily: "'Baloo 2', cursive" }}>with {selectedVet.user?.name}</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-yellow-800 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Pet's Name</label>
                <input 
                  className="w-full p-2.5 border-2 border-yellow-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 bg-white text-sm text-gray-800 placeholder-gray-400 transition-all" 
                  name="petName" 
                  placeholder="Enter your pet's name" 
                  value={form.petName} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-yellow-800 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Select Date & Time</label>
                {(() => {
                  const workingHours = parseWorkingHours(selectedVet?.workingHours);
                  const today = new Date();
                  
                  // Don't set min/max on the input to avoid browser validation conflicts
                  // We'll handle validation ourselves
                  
                  return (
                    <>
                      <input 
                        className={`w-full p-2.5 border-2 rounded-lg focus:outline-none focus:ring-2 transition-all bg-white text-sm text-gray-800 ${
                          error ? 'border-red-300 focus:border-red-400 focus:ring-red-300' : 'border-yellow-200 focus:border-yellow-400 focus:ring-yellow-400'
                        }`}
                        name="date" 
                        type="datetime-local" 
                        value={form.date} 
                        onChange={handleChange}
                        step="1800"
                        required 
                      />
                      {selectedVet?.workingHours && (
                        <p className="text-xs text-yellow-700 mt-1.5 font-medium bg-yellow-100 px-2 py-1.5 rounded border border-yellow-200">
                          <span className="font-bold">Hours:</span> {selectedVet.workingHours}
                          {workingHours && (
                            <span className="block mt-0.5 text-xs">
                              Available: <span className="font-bold">{workingHours.start12} - {workingHours.end12}</span>
                            </span>
                          )}
                        </p>
                      )}
                      {error && (
                        <div className="mt-1.5 bg-red-50 border-2 border-red-200 rounded-lg px-2 py-1.5 flex items-start gap-1.5">
                          <span className="text-red-500 text-sm">⚠</span>
                          <p className="text-xs text-red-700 font-semibold flex-1">{error}</p>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-yellow-800 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Contact Number</label>
                <input 
                  className="w-full p-2.5 border-2 border-yellow-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 bg-white text-sm text-gray-800 placeholder-gray-400 transition-all" 
                  name="contact" 
                  placeholder="Your contact number" 
                  value={form.contact} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-yellow-800 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Notes (Optional)</label>
                <textarea 
                  className="w-full p-2.5 border-2 border-yellow-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 bg-white text-sm text-gray-800 placeholder-gray-400 transition-all resize-none" 
                  name="notes" 
                  placeholder="Any additional notes..." 
                  value={form.notes} 
                  onChange={handleChange}
                  rows="2"
                />
              </div>
              
              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white py-3 rounded-lg font-bold text-base hover:from-yellow-600 hover:to-yellow-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.01] active:scale-[0.99]"
              >
                Book Appointment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vets; 