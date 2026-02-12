import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { HealthRecordsPanel } from './VetDashboard';
import { useSocket } from '../contexts/SocketContext';

export default function VetPetHealthRecords() {
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [records, setRecords] = useState([]);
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
      toast.error('Please log in as a vet to view health records.');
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

  const loadRecords = useCallback(async () => {
    if (!user?.vetProfileId) return;
    setLoading(true);
    try {
      const data = await fetchWithAuth(`/api/vet-portal/health-records/${user.vetProfileId}`);
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load health records');
    } finally {
      setLoading(false);
    }
  }, [user, fetchWithAuth]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  useEffect(() => {
    if (!socket || !user?.vetProfileId) return;
    const refresh = () => loadRecords();
    socket.emit('join-room', `vet-${user.vetProfileId}`);
    socket.on('health-records-updated', refresh);
    socket.on('appointments-updated', refresh);
    return () => {
      socket.emit('leave-room', `vet-${user.vetProfileId}`);
      socket.off('health-records-updated', refresh);
      socket.off('appointments-updated', refresh);
    };
  }, [socket, user, loadRecords]);

  const handleAddNote = async (record, note) => {
    try {
      await fetchWithAuth('/api/vet-portal/health-records/note', {
        method: 'POST',
        body: JSON.stringify({
          petId: record.pet?._id || record.pet,
          vetId: user?.vetProfileId,
          note,
        }),
      });
      toast.success('Note added to health record');
      loadRecords();
    } catch (err) {
      toast.error(err.message || 'Failed to add note');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-yellow-700 uppercase tracking-wide">Vet Portal</div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-yellow-900">Pet Health Records</h1>
          <p className="text-yellow-700/80 mt-1">
            Review vaccination history, medical notes, and chronic conditions for every patient you manage.
          </p>
        </div>
        <button
          onClick={() => navigate('/vet-dashboard')}
          className="self-start px-4 py-2 border border-yellow-300 rounded-lg text-sm text-yellow-800 hover:bg-yellow-50 transition"
        >
          Back to Dashboard
        </button>
      </div>

      <HealthRecordsPanel records={records} loading={loading} onAddNote={handleAddNote} />
    </div>
  );
}

