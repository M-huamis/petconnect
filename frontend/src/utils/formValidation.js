/**
 * Form Validation Utilities
 * Provides reusable validation functions for all forms in the application
 */

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {object} - { isValid: boolean, message: string }
 */
export const validatePassword = (password) => {
  if (password.length < 6) {
    return { isValid: false, message: 'Password must be at least 6 characters' };
  }
  return { isValid: true, message: '' };
};

/**
 * Validate phone number
 * @param {string} phone - Phone number to validate
 * @returns {boolean} - True if valid
 */
export const isValidPhone = (phone) => {
  const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * Validate required field
 * @param {string} value - Value to check
 * @returns {boolean} - True if not empty
 */
export const isRequired = (value) => {
  return value && value.trim().length > 0;
};

/**
 * Validate number field
 * @param {string|number} value - Value to validate
 * @returns {boolean} - True if valid number
 */
export const isValidNumber = (value) => {
  return !isNaN(value) && value !== '' && value !== null;
};

/**
 * Validate pet form
 * @param {object} formData - Pet form data
 * @returns {object} - Errors object
 */
export const validatePetForm = (formData) => {
  const errors = {};

  if (!isRequired(formData.name)) {
    errors.name = 'Pet name is required';
  }

  if (!isRequired(formData.species)) {
    errors.species = 'Species is required';
  }

  if (!isRequired(formData.breed)) {
    errors.breed = 'Breed is required';
  }

  if (!isRequired(formData.age)) {
    errors.age = 'Age is required';
  }

  if (!formData.gender) {
    errors.gender = 'Gender is required';
  }

  if (!isRequired(formData.description)) {
    errors.description = 'Description is required';
  }

  if (formData.type === 'sale' && !isValidNumber(formData.price)) {
    errors.price = 'Valid price is required for sale listings';
  }

  return errors;
};

/**
 * Validate product form
 * @param {object} formData - Product form data
 * @returns {object} - Errors object
 */
export const validateProductForm = (formData) => {
  const errors = {};

  if (!isRequired(formData.name)) {
    errors.name = 'Product name is required';
  }

  if (!isRequired(formData.category)) {
    errors.category = 'Category is required';
  }

  if (!isValidNumber(formData.price)) {
    errors.price = 'Valid price is required';
  }

  if (formData.price < 0) {
    errors.price = 'Price cannot be negative';
  }

  if (!isValidNumber(formData.stock)) {
    errors.stock = 'Valid stock quantity is required';
  }

  if (formData.stock < 0) {
    errors.stock = 'Stock cannot be negative';
  }

  return errors;
};

/**
 * Validate login form
 * @param {object} formData - Login form data
 * @returns {object} - Errors object
 */
export const validateLoginForm = (formData) => {
  const errors = {};

  if (!isRequired(formData.email)) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(formData.email)) {
    errors.email = 'Invalid email format';
  }

  if (!isRequired(formData.password)) {
    errors.password = 'Password is required';
  }

  return errors;
};

/**
 * Validate registration form
 * @param {object} formData - Registration form data
 * @returns {object} - Errors object
 */
export const validateRegisterForm = (formData) => {
  const errors = {};

  if (!isRequired(formData.name)) {
    errors.name = 'Full name is required';
  }

  if (!isRequired(formData.email)) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(formData.email)) {
    errors.email = 'Invalid email format';
  }

  if (!isRequired(formData.password)) {
    errors.password = 'Password is required';
  } else {
    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      errors.password = passwordValidation.message;
    }
  }

  if (!formData.role) {
    errors.role = 'Role is required';
  }

  // Vet-specific validation removed - vets can add these details later in settings

  return errors;
};

/**
 * Validate appointment form
 * @param {object} formData - Appointment form data
 * @returns {object} - Errors object
 */
export const validateAppointmentForm = (formData) => {
  const errors = {};

  if (!isRequired(formData.petName)) {
    errors.petName = 'Pet name is required';
  }

  if (!isRequired(formData.date)) {
    errors.date = 'Date and time are required';
  }

  if (!isRequired(formData.contact)) {
    errors.contact = 'Contact information is required';
  } else if (!isValidPhone(formData.contact)) {
    errors.contact = 'Invalid phone number';
  }

  return errors;
};

/**
 * Validate lost & found form
 * @param {object} formData - Lost & found form data
 * @returns {object} - Errors object
 */
export const validateLostFoundForm = (formData) => {
  const errors = {};

  if (!isRequired(formData.petName)) {
    errors.petName = 'Pet name is required';
  }

  if (!isRequired(formData.petType)) {
    errors.petType = 'Pet type is required';
  }

  if (!isRequired(formData.breed)) {
    errors.breed = 'Breed is required';
  }

  if (!isRequired(formData.lastSeenLocation)) {
    errors.lastSeenLocation = 'Last seen location is required';
  }

  if (!isRequired(formData.lastSeenDate)) {
    errors.lastSeenDate = 'Last seen date is required';
  }

  if (!isRequired(formData.contact)) {
    errors.contact = 'Contact information is required';
  } else if (!isValidPhone(formData.contact)) {
    errors.contact = 'Invalid phone number';
  }

  return errors;
};

/**
 * Validate vet registration form
 * @param {object} formData - Vet registration form data
 * @returns {object} - Errors object
 */
export const validateVetRegistrationForm = (formData) => {
  const errors = {};

  // Basic info
  if (!isRequired(formData.fullName)) {
    errors.fullName = 'Full name is required';
  }

  if (!isRequired(formData.email)) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(formData.email)) {
    errors.email = 'Invalid email format';
  }

  if (!isRequired(formData.password)) {
    errors.password = 'Password is required';
  }

  if (!isRequired(formData.contactNumber)) {
    errors.contactNumber = 'Contact number is required';
  } else if (!isValidPhone(formData.contactNumber)) {
    errors.contactNumber = 'Invalid phone number';
  }

  // Education
  if (!isRequired(formData.degree)) {
    errors.degree = 'Degree is required';
  }

  if (!isRequired(formData.university)) {
    errors.university = 'University name is required';
  }

  if (!isRequired(formData.graduationYear)) {
    errors.graduationYear = 'Graduation year is required';
  }

  // Experience
  if (!isValidNumber(formData.experienceYears)) {
    errors.experienceYears = 'Years of experience is required';
  }

  // Clinic info
  if (!isRequired(formData.clinicName)) {
    errors.clinicName = 'Clinic name is required';
  }

  if (!isRequired(formData.clinicAddress)) {
    errors.clinicAddress = 'Clinic address is required';
  }

  if (!isRequired(formData.clinicContact)) {
    errors.clinicContact = 'Clinic contact is required';
  }

  if (!isRequired(formData.workingHours)) {
    errors.workingHours = 'Working hours are required';
  }

  if (!isValidNumber(formData.maxBookingsPerDay)) {
    errors.maxBookingsPerDay = 'Max bookings per day is required';
  }

  return errors;
};

/**
 * Get error message for a field
 * @param {object} errors - Errors object
 * @param {string} fieldName - Field name
 * @returns {string} - Error message or empty string
 */
export const getFieldError = (errors, fieldName) => {
  return errors[fieldName] || '';
};

/**
 * Check if field has error
 * @param {object} errors - Errors object
 * @param {string} fieldName - Field name
 * @returns {boolean} - True if field has error
 */
export const hasFieldError = (errors, fieldName) => {
  return !!errors[fieldName];
};

/**
 * Get CSS class for field with error
 * @param {object} errors - Errors object
 * @param {string} fieldName - Field name
 * @returns {string} - CSS class string
 */
export const getFieldErrorClass = (errors, fieldName) => {
  return hasFieldError(errors, fieldName) ? 'border-red-500 bg-red-50' : '';
};

export default {
  isValidEmail,
  validatePassword,
  isValidPhone,
  isRequired,
  isValidNumber,
  validatePetForm,
  validateProductForm,
  validateLoginForm,
  validateRegisterForm,
  validateAppointmentForm,
  validateLostFoundForm,
  validateVetRegistrationForm,
  getFieldError,
  hasFieldError,
  getFieldErrorClass,
};
