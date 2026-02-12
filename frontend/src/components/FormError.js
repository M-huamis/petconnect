import React from 'react';

/**
 * FormError Component
 * Displays validation errors for form fields
 */
const FormError = ({ message, className = '' }) => {
  if (!message) return null;

  return (
    <div className={`text-sm text-red-600 font-semibold mt-1 ${className}`}>
      ⚠️ {message}
    </div>
  );
};

/**
 * FormFieldWrapper Component
 * Wraps form fields with label and error display
 */
export const FormFieldWrapper = ({
  label,
  error,
  required = false,
  children,
  className = ''
}) => {
  return (
    <div className={`flex flex-col ${className}`}>
      {label && (
        <label className="block text-sm font-semibold text-yellow-900 mb-1">
          {label}
          {required && <span className="text-red-600 ml-1">*</span>}
        </label>
      )}
      {children}
      {error && <FormError message={error} />}
    </div>
  );
};

/**
 * FormInput Component
 * Reusable input field with validation
 */
export const FormInput = ({
  label,
  error,
  required = false,
  className = '',
  errorClassName = '',
  ...props
}) => {
  const baseClass = 'w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-300';
  const errorClass = error ? 'border-red-500 bg-red-50' : 'border-yellow-200';

  return (
    <FormFieldWrapper label={label} error={error} required={required}>
      <input
        className={`${baseClass} ${errorClass} ${className}`}
        {...props}
      />
    </FormFieldWrapper>
  );
};

/**
 * FormSelect Component
 * Reusable select field with validation
 */
export const FormSelect = ({
  label,
  error,
  required = false,
  options = [],
  className = '',
  ...props
}) => {
  const baseClass = 'w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-300';
  const errorClass = error ? 'border-red-500 bg-red-50' : 'border-yellow-200';

  return (
    <FormFieldWrapper label={label} error={error} required={required}>
      <select
        className={`${baseClass} ${errorClass} ${className}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormFieldWrapper>
  );
};

/**
 * FormTextarea Component
 * Reusable textarea field with validation
 */
export const FormTextarea = ({
  label,
  error,
  required = false,
  className = '',
  ...props
}) => {
  const baseClass = 'w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-300';
  const errorClass = error ? 'border-red-500 bg-red-50' : 'border-yellow-200';

  return (
    <FormFieldWrapper label={label} error={error} required={required}>
      <textarea
        className={`${baseClass} ${errorClass} ${className}`}
        {...props}
      />
    </FormFieldWrapper>
  );
};

/**
 * FormSubmitButton Component
 * Reusable submit button
 */
export const FormSubmitButton = ({
  children = 'Submit',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) => {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className={`px-4 py-2 bg-yellow-700 text-white rounded hover:bg-yellow-800 transition disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {loading ? 'Loading...' : children}
    </button>
  );
};

/**
 * FormAlert Component
 * Displays form-level alerts
 */
export const FormAlert = ({ type = 'error', message, className = '' }) => {
  if (!message) return null;

  const bgColor = type === 'error' ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200';
  const textColor = type === 'error' ? 'text-red-700' : 'text-green-700';

  return (
    <div className={`mb-4 ${textColor} font-semibold ${bgColor} border px-3 py-2 rounded ${className}`}>
      {type === 'error' ? '❌' : '✅'} {message}
    </div>
  );
};

export default FormError;
