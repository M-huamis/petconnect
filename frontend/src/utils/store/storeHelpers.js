// Helper functions for store section

export const getAnimalIcon = (category) => {
  switch(category?.toLowerCase()) {
    case 'dogs': return '🐶';
    case 'cats': return '🐱';
    case 'birds': return '🐦';
    case 'fish': return '🐟';
    case 'small pets': return '🐹';
    case 'reptiles': return '🦎';
    default: return '🐾';
  }
};

export const DEFAULT_CATEGORIES = ['Food', 'Toys', 'Grooming', 'Habitats', 'Health Supplies'];


