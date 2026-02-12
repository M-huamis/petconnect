// Helper functions for pet list

export const filterPets = (pets, filters, isSeller, userId, showPreviousPets = false, previousPets = []) => {
  const petsToFilter = showPreviousPets ? previousPets : pets;
  let filtered = petsToFilter;

  if (isSeller) {
    filtered = petsToFilter;
  } else {
    filtered = pets.filter(p => {
      const sellerId = p.listedBy?._id || p.listedBy || p.seller?._id || p.seller;
      const currentUserId = userId;
      return !(sellerId && currentUserId && sellerId === currentUserId);
    });
    
    filtered = filtered.filter(pet => pet.type === 'sale');
    filtered = filtered.filter(pet => !pet.isAppointmentPet);
    filtered = filtered.filter(pet => {
      return pet.status !== 'sold' && pet.status !== 'adopted';
    });
  }

  // Search filter
  if (filters.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter(pet => {
      return (
        (pet.name || '').toLowerCase().includes(q) || 
        (pet.breed || '').toLowerCase().includes(q) ||
        (pet.species || '').toLowerCase().includes(q)
      );
    });
  }

  // Species filter
  if (filters.species) {
    filtered = filtered.filter(pet => {
      const petSpecies = (pet.species || '').toLowerCase().trim();
      return petSpecies === filters.species.toLowerCase().trim();
    });
  }

  // Location filter
  if (filters.location) {
    filtered = filtered.filter(pet => {
      const petLocation = (pet.location || '').toLowerCase().trim();
      return petLocation.includes(filters.location.toLowerCase().trim());
    });
  }

  return filtered;
};

export const getUniqueLocations = (pets) => {
  const locations = pets
    .map(pet => pet.location)
    .filter(loc => loc && loc.trim() !== '')
    .map(loc => loc.trim());
  return [...new Set(locations)].sort();
};

export const getUniqueSpecies = (pets) => {
  const species = pets
    .map(pet => pet.species)
    .filter(sp => sp && sp.trim() !== '')
    .map(sp => sp.trim());
  return [...new Set(species)].sort();
};

export const SPECIES_OPTIONS = [
  'Dog',
  'Cat',
  'Bird',
  'Rabbit',
  'Hamster',
  'Guinea Pig',
  'Fish',
  'Turtle',
  'Reptile',
  'Other'
];

