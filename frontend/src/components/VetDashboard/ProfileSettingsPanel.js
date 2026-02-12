import React, { useState, useRef, useEffect } from 'react';
import { VETERINARY_SPECIALIZATIONS } from '../../utils/vetDashboard/vetDashboardConstants';
import { MdLocalHospital } from 'react-icons/md';
import { toast } from 'react-toastify';

const ProfileSettingsPanel = ({ vet, onUpdate }) => {
  const [formData, setFormData] = useState(() => ({
    fullName: vet?.fullName || vet?.name || vet?.user?.name || '',
    specialization: Array.isArray(vet?.specialization)
      ? vet.specialization
      : ((vet?.specialty && [vet.specialty]) || []),
    location: vet?.location || vet?.clinicAddress || '',
    phone: vet?.phone || vet?.contactNumber || vet?.clinicContact || '',
    bio: vet?.bio || vet?.description || '',
    consultationFee: vet?.consultationFee || '',
    clinicName: vet?.clinicName || '',
    clinicAddress: vet?.clinicAddress || vet?.location || '',
    clinicContact: vet?.clinicContact || vet?.contactNumber || '',
    workingHours: vet?.workingHours || vet?.timings || '',
  }));
  const [submitting, setSubmitting] = useState(false);
  const [profileImagePreview, setProfileImagePreview] = useState(vet?.profilePhoto || null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const fileInputRef = useRef(null);
  const dropdownRef = useRef(null);
  
  // Parse existing workingHours to extract opening/closing time and working days
  const parseWorkingHours = (workingHours) => {
    if (!workingHours) return { opening: '09:00', closing: '17:00', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] };
    
    // Try to extract time from formats like "09:00-17:00" or "9:00 AM - 5:00 PM"
    const timeMatch = workingHours.match(/(\d{1,2}:\d{2}(?:\s?[AP]M)?)\s*-\s*(\d{1,2}:\d{2}(?:\s?[AP]M)?)/i);
    if (timeMatch) {
      const convertTo24Hour = (timeStr) => {
        const isPM = timeStr.toUpperCase().includes('PM');
        const time = timeStr.replace(/[AP]M/gi, '').trim();
        const [hours, minutes = '00'] = time.split(':');
        let hour24 = parseInt(hours);
        if (isPM && hour24 !== 12) hour24 += 12;
        if (!isPM && hour24 === 12) hour24 = 0;
        return `${String(hour24).padStart(2, '0')}:${minutes.padStart(2, '0')}`;
      };
      
      const start = timeMatch[1].includes('AM') || timeMatch[1].includes('PM') 
        ? convertTo24Hour(timeMatch[1]) 
        : timeMatch[1].padStart(5, '0');
      const end = timeMatch[2].includes('AM') || timeMatch[2].includes('PM')
        ? convertTo24Hour(timeMatch[2])
        : timeMatch[2].padStart(5, '0');
      
      return { opening: start, closing: end, days: vet?.workingDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] };
    }
    return { opening: '09:00', closing: '17:00', days: vet?.workingDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] };
  };

  const initialTimes = parseWorkingHours(vet?.workingHours || vet?.timings);
  const [openingTime, setOpeningTime] = useState(initialTimes.opening);
  const [closingTime, setClosingTime] = useState(initialTimes.closing);
  const [workingDays, setWorkingDays] = useState(initialTimes.days);
  
  const dayOptions = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    if (vet) {
      setFormData({
        fullName: vet?.fullName || vet?.name || vet?.user?.name || '',
        specialization: Array.isArray(vet?.specialization)
          ? vet.specialization
          : ((vet?.specialty && [vet.specialty]) || []),
        location: vet?.location || vet?.clinicAddress || '',
        phone: vet?.phone || vet?.contactNumber || vet?.clinicContact || '',
        bio: vet?.bio || vet?.description || '',
        consultationFee: vet?.consultationFee || '',
        clinicName: vet?.clinicName || '',
        clinicAddress: vet?.clinicAddress || vet?.location || '',
        clinicContact: vet?.clinicContact || vet?.contactNumber || '',
      });
      setProfileImagePreview(vet?.profilePhoto || null);
      
      // Update opening/closing time and working days from existing workingHours
      const times = parseWorkingHours(vet?.workingHours || vet?.timings);
      setOpeningTime(times.opening);
      setClosingTime(times.closing);
      setWorkingDays(times.days);
    }
  }, [vet]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen]);

  const toggleWorkingDay = (day) => {
    setWorkingDays(prev => 
      prev.includes(day) 
        ? prev.filter(d => d !== day)
        : [...prev, day]
    );
  };

  const handleSpecializationToggle = (spec) => {
    setFormData(prev => ({
      ...prev,
      specialization: prev.specialization.includes(spec)
        ? prev.specialization.filter(s => s !== spec)
        : [...prev.specialization, spec]
    }));
  };

  const handleSpecializationSelect = (e) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
    setFormData(prev => ({
      ...prev,
      specialization: selectedOptions
    }));
  };

  const removeSpecialization = (specToRemove) => {
    setFormData(prev => ({
      ...prev,
      specialization: prev.specialization.filter(s => s !== specToRemove)
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };


  const handleFieldUpdate = async (fieldName, fieldValue, imageFile = null) => {
    setSavingField(fieldName);
    try {
      const dataToUpdate = {};
      
      if (fieldName === 'profilePhoto' && imageFile) {
        await onUpdate({}, imageFile);
        toast.success('Profile photo updated successfully');
      } else if (fieldName === 'fullName') {
        dataToUpdate.fullName = fieldValue;
        await onUpdate(dataToUpdate);
        toast.success('Full name updated successfully');
      } else if (fieldName === 'specialization') {
        dataToUpdate.specialization = fieldValue;
        await onUpdate(dataToUpdate);
        toast.success('Specializations updated successfully');
      } else if (fieldName === 'consultationFee') {
        dataToUpdate.consultationFee = Number(fieldValue);
        await onUpdate(dataToUpdate);
        toast.success('Consultation fee updated successfully');
      } else if (fieldName === 'clinicName') {
        dataToUpdate.clinicName = fieldValue;
        await onUpdate(dataToUpdate);
        toast.success('Clinic name updated successfully');
      } else if (fieldName === 'clinicAddress') {
        dataToUpdate.clinicAddress = fieldValue;
        await onUpdate(dataToUpdate);
        toast.success('Clinic address updated successfully');
      } else if (fieldName === 'clinicContact') {
        dataToUpdate.clinicContact = fieldValue;
        await onUpdate(dataToUpdate);
        toast.success('Clinic contact updated successfully');
      } else if (fieldName === 'location') {
        dataToUpdate.location = fieldValue;
        await onUpdate(dataToUpdate);
        toast.success('Location updated successfully');
      } else if (fieldName === 'phone') {
        dataToUpdate.contactNumber = fieldValue;
        await onUpdate(dataToUpdate);
        toast.success('Phone number updated successfully');
      } else if (fieldName === 'bio') {
        dataToUpdate.bio = fieldValue;
        await onUpdate(dataToUpdate);
        toast.success('Bio updated successfully');
      }
    } catch (error) {
      console.error('Failed to update field:', error);
      toast.error('Failed to update field');
    } finally {
      setSavingField(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Check if at least one field has a value
    const hasAnyValue = 
      formData.fullName || 
      (formData.specialization && formData.specialization.length > 0) ||
      formData.location ||
      formData.phone ||
      formData.bio ||
      formData.consultationFee ||
      formData.clinicName ||
      formData.clinicAddress ||
      formData.clinicContact ||
      (openingTime && closingTime) ||
      (workingDays && workingDays.length > 0) ||
      fileInputRef.current?.files?.[0];
    
    if (!hasAnyValue) {
      toast.info('Please update at least one field');
      return;
    }
    
    setSubmitting(true);
    try {
      const imageFile = fileInputRef.current?.files?.[0] || null;
      
      // Send all form data - backend will only update non-empty fields
      const dataToUpdate = {
        fullName: formData.fullName || undefined,
        specialization: formData.specialization && formData.specialization.length > 0 ? formData.specialization : undefined,
        location: formData.location || undefined,
        contactNumber: formData.phone || undefined,
        bio: formData.bio || undefined,
        consultationFee: formData.consultationFee ? Number(formData.consultationFee) : undefined,
        clinicName: formData.clinicName || undefined,
        clinicAddress: formData.clinicAddress || undefined,
        clinicContact: formData.clinicContact || undefined,
        workingHours: (openingTime && closingTime ? `${openingTime}-${closingTime}` : undefined),
        workingDays: workingDays && workingDays.length > 0 ? workingDays : undefined,
      };
      
      // Remove undefined values to avoid sending them
      Object.keys(dataToUpdate).forEach(key => {
        if (dataToUpdate[key] === undefined) {
          delete dataToUpdate[key];
        }
      });
      
      await onUpdate(dataToUpdate, imageFile);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-yellow-200 p-4 md:p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-xl md:text-2xl font-extrabold text-yellow-900 mb-1">Profile Settings</h2>
        <p className="text-sm text-gray-600">Update your professional details, specialization, and clinic information shown to clients.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Profile Photo - Full Width */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Profile Photo
          </label>
          <div className="flex items-center gap-3">
            <div className="h-16 w-16 rounded-full border-2 border-amber-200 bg-white flex items-center justify-center flex-shrink-0 overflow-hidden">
              {profileImagePreview ? (
                <img
                  src={profileImagePreview}
                  alt="Profile"
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <MdLocalHospital className="w-8 h-8 text-amber-700" />
              )}
            </div>
            <div className="flex-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
              />
            </div>
          </div>
        </div>

        {/* Grid Layout for Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Full Name *
            </label>
          <input
            type="text"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Consultation Fee (PKR) *
            </label>
            <input
              type="number"
              value={formData.consultationFee}
              onChange={(e) => setFormData({ ...formData, consultationFee: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
              placeholder="5000"
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Clinic Name *
            </label>
            <input
              type="text"
              value={formData.clinicName}
              onChange={(e) => setFormData({ ...formData, clinicName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
              placeholder="Your Clinic Name"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Clinic Contact Number *
            </label>
            <input
              type="tel"
              value={formData.clinicContact}
              onChange={(e) => setFormData({ ...formData, clinicContact: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
              placeholder="+92 300 1234567"
          />
        </div>

        <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
              placeholder="City, Country"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
              placeholder="+92 300 1234567"
            />
          </div>

          {/* Specializations */}
          <div className="relative" ref={dropdownRef}>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Specializations
            </label>
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 bg-white text-left flex items-center justify-between text-sm"
            >
              <span className={formData.specialization.length > 0 ? 'text-gray-900' : 'text-gray-500'}>
                {formData.specialization.length > 0 
                  ? `${formData.specialization.length} specialization${formData.specialization.length > 1 ? 's' : ''} selected`
                  : 'Select specializations'}
              </span>
              <svg
                className={`w-4 h-4 text-gray-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {dropdownOpen && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-y-auto">
            {VETERINARY_SPECIALIZATIONS.map(spec => (
                  <label
                    key={spec}
                    className="flex items-center gap-2 px-4 py-2 hover:bg-yellow-50 cursor-pointer"
                  >
                <input
                  type="checkbox"
                  checked={formData.specialization.includes(spec)}
                  onChange={() => handleSpecializationToggle(spec)}
                  className="w-4 h-4 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
                />
                <span className="text-sm text-gray-700">{spec}</span>
              </label>
            ))}
          </div>
            )}

            {formData.specialization.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {formData.specialization.map(spec => (
                  <span
                    key={spec}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs"
                  >
                    {spec}
                    <button
                      type="button"
                      onClick={() => removeSpecialization(spec)}
                      className="text-yellow-600 hover:text-yellow-800 font-bold ml-1"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
        </div>

          {/* Clinic Address */}
        <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Clinic Address *
            </label>
          <input
            type="text"
              value={formData.clinicAddress}
              onChange={(e) => setFormData({ ...formData, clinicAddress: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
              placeholder="Street Address, City, Country"
          />
        </div>
        </div>

        {/* Bio - Full Width */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Bio
          </label>
          <textarea
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
            rows="3"
            placeholder="Tell us about your veterinary expertise and experience..."
          />
        </div>

        {/* Working Hours */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Working Hours
          </label>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Opening Time</label>
                <input
                  type="time"
                  value={openingTime}
                  onChange={(e) => setOpeningTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Closing Time</label>
                <input
                  type="time"
                  value={closingTime}
                  onChange={(e) => setClosingTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-sm"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-xs text-gray-600 mb-2">Working Days</label>
              <div className="flex flex-wrap gap-2">
                {dayOptions.map(day => (
                  <label key={day} className="flex items-center gap-1.5 cursor-pointer px-3 py-2 border border-gray-300 rounded-lg hover:bg-yellow-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={workingDays.includes(day)}
                      onChange={() => toggleWorkingDay(day)}
                      className="w-4 h-4 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-700">{day}</span>
                  </label>
                ))}
              </div>
            </div>
            
            {openingTime && closingTime && workingDays.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-xs font-semibold text-yellow-800 mb-1">Working Hours Preview:</p>
                <p className="text-sm text-yellow-900">
                  {workingDays.join(', ')}: {openingTime} - {closingTime}
                </p>
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full px-4 py-2.5 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          {submitting ? 'Updating...' : 'Update Profile'}
        </button>
      </form>
    </div>
  );
};

export default ProfileSettingsPanel;


