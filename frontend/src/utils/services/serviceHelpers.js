// Helper functions for services

export const convertSlotsToFormFormat = (slots) => {
  if (!Array.isArray(slots)) return [];
  return slots
    .map(slot => {
      const slotDate = new Date(slot);
      if (isNaN(slotDate.getTime())) return null;
      const year = slotDate.getFullYear();
      const month = String(slotDate.getMonth() + 1).padStart(2, '0');
      const day = String(slotDate.getDate()).padStart(2, '0');
      const hours = String(slotDate.getHours()).padStart(2, '0');
      const minutes = String(slotDate.getMinutes()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    })
    .filter(slot => slot !== null);
};

export const convertSlotsToBackendFormat = (slots) => {
  if (!Array.isArray(slots) || slots.length === 0) return [];
  return slots
    .map(slot => {
      if (typeof slot === 'string' && slot.includes('T') && slot.includes(':')) {
        if (slot.length === 16) {
          return new Date(slot).toISOString();
        }
        return slot;
      }
      if (slot instanceof Date) {
        return slot.toISOString();
      }
      return slot;
    })
    .filter(slot => slot !== null && slot !== undefined);
};

export const formatSlotDate = (slot) => {
  try {
    const slotDate = new Date(slot);
    if (isNaN(slotDate.getTime())) {
      return slot;
    }
    return slotDate.toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  } catch (e) {
    return slot;
  }
};

export const validateSlot = (slotInput, existingSlots = []) => {
  if (!slotInput || !slotInput.trim()) {
    return { valid: false, error: 'Please select a date and time for the slot' };
  }

  const slotDate = new Date(slotInput);
  if (isNaN(slotDate.getTime())) {
    return { valid: false, error: 'Invalid date selected. Please choose a valid date and time.' };
  }

  const now = new Date();
  const oneMinuteAgo = new Date(now.getTime() - 60000);
  if (slotDate < oneMinuteAgo) {
    return { valid: false, error: 'Cannot add a slot in the past. Please select a future date and time.' };
  }

  const normalizedSlot = slotInput.length === 16 ? slotInput : slotInput.slice(0, 16);
  const isDuplicate = existingSlots.some(existingSlot => {
    if (!existingSlot) return false;
    try {
      const existingDate = new Date(existingSlot);
      const inputDate = new Date(normalizedSlot);
      if (isNaN(existingDate.getTime()) || isNaN(inputDate.getTime())) return false;
      return Math.abs(existingDate.getTime() - inputDate.getTime()) < 60000;
    } catch (e) {
      return String(existingSlot).trim() === normalizedSlot;
    }
  });

  if (isDuplicate) {
    return { valid: false, error: 'This slot is already added. Please select a different date and time.' };
  }

  return { valid: true, normalizedSlot };
};

