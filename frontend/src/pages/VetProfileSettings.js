import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import ProfileSettingsPanel from '../components/VetDashboard/ProfileSettingsPanel';

export default function VetProfileSettings() {
  const navigate = useNavigate();
  const [vetProfile, setVetProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null;
    } catch {
      return null;
    }
  }, []);

  const token = useMemo(() => localStorage.getItem('token'), []);

  useEffect(() => {
    if (!user || !token) {
      toast.error('Please log in again to manage your profile.');
      navigate('/login');
    }
  }, [user, token, navigate]);

  const fetchWithAuth = useCallback(async (url, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || 'Request failed');
    }
    return res.json();
  }, [token]);

  const loadProfile = useCallback(async () => {
    if (!user?.vetProfileId) {
      setLoading(false);
      toast.info('No vet profile found. Please complete your vet registration.');
      return;
    }
    setLoading(true);
    try {
      const data = await fetchWithAuth(`/api/vet-portal/overview/${user.vetProfileId}`);
      if (!data?.vet) {
        toast.info('No existing vet profile found. Complete your vet profile details below and save.');
        setVetProfile({
          id: user.vetProfileId,
          fullName: '',
          specialization: '',
          experienceYears: '',
          consultationFee: '',
          clinicName: '',
          clinicAddress: '',
          workingHours: '',
        });
      } else {
        setVetProfile(data.vet);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [user, fetchWithAuth]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleUpdate = async (updates, avatarFile) => {
    if (!user?.vetProfileId) return;
    try {
      if (avatarFile) {
        const formData = new FormData();
        formData.append('profilePhoto', avatarFile);
        Object.entries(updates).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach(item => formData.append(`${key}[]`, item));
          } else if (value !== undefined && value !== null) {
            formData.append(key, value);
          }
        });
        await fetch(`/api/vets/${user.vetProfileId}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });
      } else {
        await fetchWithAuth(`/api/vets/${user.vetProfileId}`, {
          method: 'PUT',
          body: JSON.stringify(updates),
        });
      }
      toast.success('Profile updated successfully');
      await loadProfile();
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-yellow-700 uppercase tracking-wide">Vet Portal</div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-yellow-900">Profile Settings</h1>
          <p className="text-yellow-700/80 mt-1">
            Update your professional details, specialization, and clinic information shown to clients.
          </p>
        </div>
        <button
          onClick={() => navigate('/vet-dashboard')}
          className="self-start px-4 py-2 border border-yellow-300 rounded-lg text-sm text-yellow-800 hover:bg-yellow-50 transition"
        >
          Back to Dashboard
        </button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-yellow-700 text-sm">Loading profile...</div>
      ) : (
        <ProfileSettingsPanel vet={vetProfile || {}} onUpdate={handleUpdate} />
      )}
    </div>
  );
}

