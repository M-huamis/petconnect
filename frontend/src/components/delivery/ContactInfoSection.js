import React from 'react';

const ContactInfoSection = ({
  formData,
  errors,
  handleChange
}) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Contact Information</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Contact Number *
        </label>
        <input
          type="tel"
          name="contactNumber"
          value={formData.contactNumber}
          onChange={handleChange}
          className={`w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 ${
            errors.contactNumber ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Enter your contact number"
        />
        {errors.contactNumber && (
          <p className="text-red-500 text-xs mt-1">{errors.contactNumber}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Additional Message
        </label>
        <textarea
          name="message"
          value={formData.message}
          onChange={handleChange}
          rows="3"
          className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
          placeholder="Any additional information or special requests..."
        />
      </div>
    </div>
  );
};

export default ContactInfoSection;


