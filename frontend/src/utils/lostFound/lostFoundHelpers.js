export const convertToPetCard = (entry) => {
  if (!entry || !entry._id) {
    return null;
  }
  return {
    _id: entry._id,
    name: entry.petName || 'Unknown',
    species: entry.petType || 'Unknown',
    breed: entry.breed || 'Unknown',
    age: entry.lastSeenDate ? `Last seen: ${new Date(entry.lastSeenDate).toLocaleDateString()}` : 'Unknown',
    gender: entry.type === 'lost' ? 'Lost' : 'Found',
    images: entry.images || [],
    description: entry.note || `Last seen at: ${entry.lastSeenLocation || 'Unknown'}`,
    status: entry.status === 'resolved' ? 'Resolved' : 'Open',
    type: 'lostfound',
    location: entry.lastSeenLocation || '',
    contact: entry.contact || '',
    lastSeenDate: entry.lastSeenDate,
    adoptableOrForSale: entry.adoptableOrForSale,
    createdBy: entry.createdBy,
    seller: entry.createdBy ? {
      name: entry.createdBy.name || 'Unknown',
      _id: entry.createdBy._id || entry.createdBy
    } : null,
    listedBy: entry.createdBy ? {
      name: entry.createdBy.name || 'Unknown',
      _id: entry.createdBy._id || entry.createdBy
    } : null
  };
};

export const initializeHideScrollbarStyle = () => {
  if (typeof document !== 'undefined' && !document.getElementById('hide-scrollbar-style')) {
    const style = document.createElement('style');
    style.id = 'hide-scrollbar-style';
    style.textContent = `
      .hide-scrollbar::-webkit-scrollbar {
        display: none;
      }
    `;
    document.head.appendChild(style);
  }
};

