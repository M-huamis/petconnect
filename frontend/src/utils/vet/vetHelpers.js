// Helper functions for vet health monitor

export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString('en-PK');
};

export const combinePetsFromRecordsAndAppointments = (healthRecords, appointments) => {
  const petMap = new Map();
  
  // Add pets from health records first (they have more complete data)
  healthRecords.forEach(record => {
    if (record.pet) {
      const petId = record.pet._id || record.pet;
      const petName = (record.pet?.name || '').toLowerCase();
      if (petId && !petMap.has(petId.toString())) {
        petMap.set(petId.toString(), {
          pet: record.pet,
          owner: record.owner,
          healthRecord: record,
          lastVisit: record.lastVisit,
          appointments: []
        });
      }
      if (petName && !petMap.has(`name:${petName}`)) {
        petMap.set(`name:${petName}`, {
          pet: record.pet,
          owner: record.owner,
          healthRecord: record,
          lastVisit: record.lastVisit,
          appointments: []
        });
      }
    }
  });

  // Add pets from appointments and merge with health records
  appointments.forEach(appointment => {
    if (appointment.petName) {
      const petName = appointment.petName.toLowerCase();
      const existingFromHealth = Array.from(petMap.values()).find(item => {
        const itemPetName = (item.pet?.name || '').toLowerCase();
        return itemPetName === petName;
      });
      
      if (existingFromHealth) {
        if (!existingFromHealth.appointments) {
          existingFromHealth.appointments = [];
        }
        existingFromHealth.appointments.push(appointment);
        if (new Date(appointment.date) > new Date(existingFromHealth.lastVisit || 0)) {
          existingFromHealth.lastVisit = appointment.date;
        }
      } else {
        const nameKey = `name:${petName}`;
        if (!petMap.has(nameKey)) {
          petMap.set(nameKey, {
            pet: { name: appointment.petName, _id: appointment._id },
            owner: appointment.user,
            healthRecord: null,
            lastVisit: appointment.date,
            appointments: [appointment]
          });
        } else {
          const existing = petMap.get(nameKey);
          existing.appointments.push(appointment);
          if (new Date(appointment.date) > new Date(existing.lastVisit || 0)) {
            existing.lastVisit = appointment.date;
          }
        }
      }
    }
  });

  // Remove duplicate entries
  const uniquePets = new Map();
  Array.from(petMap.values()).forEach(item => {
    const petId = item.pet?._id?.toString() || item.pet?.name || '';
    if (!uniquePets.has(petId)) {
      uniquePets.set(petId, item);
    } else {
      const existing = uniquePets.get(petId);
      if (!existing.healthRecord && item.healthRecord) {
        existing.healthRecord = item.healthRecord;
      }
      if (item.appointments) {
        existing.appointments = [...(existing.appointments || []), ...item.appointments];
      }
    }
  });

  return Array.from(uniquePets.values());
};

export const filterPets = (allPets, searchQuery, filterStatus) => {
  let filtered = allPets;

  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter(item => {
      const petName = item.pet?.name?.toLowerCase() || '';
      const ownerName = item.owner?.name?.toLowerCase() || '';
      return petName.includes(query) || ownerName.includes(query);
    });
  }

  if (filterStatus === 'active') {
    filtered = filtered.filter(item => {
      const lastVisit = item.lastVisit ? new Date(item.lastVisit) : null;
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return lastVisit && lastVisit >= thirtyDaysAgo;
    });
  } else if (filterStatus === 'past') {
    filtered = filtered.filter(item => {
      const lastVisit = item.lastVisit ? new Date(item.lastVisit) : null;
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return !lastVisit || lastVisit < thirtyDaysAgo;
    });
  }

  return filtered.sort((a, b) => {
    const getEarliestAppointment = (pet) => {
      if (pet.appointments && pet.appointments.length > 0) {
        const dates = pet.appointments.map(apt => new Date(apt.date)).filter(d => !isNaN(d.getTime()));
        if (dates.length > 0) {
          return new Date(Math.min(...dates));
        }
      }
      return pet.lastVisit ? new Date(pet.lastVisit) : new Date(0);
    };
    
    const dateA = getEarliestAppointment(a);
    const dateB = getEarliestAppointment(b);
    return dateB - dateA;
  });
};

