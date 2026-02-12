import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useSocket } from '../contexts/SocketContext';
import { formatDateTime } from '../utils/vet/vetHelpers';

const SummaryCard = ({ label, value, icon, accent = 'yellow' }) => {
  const palette = {
    yellow: 'border-yellow-200 bg-white text-yellow-900',
    blue: 'border-blue-100 bg-blue-50 text-blue-900',
    green: 'border-green-100 bg-green-50 text-green-900',
    purple: 'border-purple-100 bg-purple-50 text-purple-900',
  };
  const classes = palette[accent] || palette.yellow;
  return (
    <div className={`rounded-2xl border ${classes} p-5 shadow-sm`}>
      <div className="flex items-center gap-3">
        {icon && (
          <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-white text-xl">
            {icon}
          </div>
        )}
        <div>
          <div className="text-sm font-semibold text-gray-600">{label}</div>
          <div className="text-2xl font-extrabold leading-tight">{value}</div>
        </div>
      </div>
    </div>
  );
};

export default function VetClientsList() {
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [appointments, setAppointments] = useState([]);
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
      toast.error('Please log in again to view clients.');
      navigate('/login');
    }
  }, [user, token, navigate]);

  const fetchAppointments = useCallback(async () => {
    if (!user?.vetProfileId || !token) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/appointments/vet/${user.vetProfileId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to load appointments');
      const data = await res.json();
      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.message || 'Could not load clients.');
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  useEffect(() => {
    if (!socket || !user?.vetProfileId) return;
    const refresh = () => fetchAppointments();
    socket.emit('join-room', `vet-${user.vetProfileId}`);
    socket.on('appointments-updated', refresh);
    socket.on('appointment-status-changed', refresh);
    socket.on('appointment-rescheduled', refresh);
    return () => {
      socket.emit('leave-room', `vet-${user.vetProfileId}`);
      socket.off('appointments-updated', refresh);
      socket.off('appointment-status-changed', refresh);
      socket.off('appointment-rescheduled', refresh);
    };
  }, [socket, user, fetchAppointments]);

  const clientSummaries = useMemo(() => {
    const summaryMap = new Map();
    const now = new Date();
    for (const appt of appointments) {
      const clientId = appt.user?._id || appt.user?.id || appt.user;
      if (!clientId) continue;
      const existing = summaryMap.get(clientId) || {
        id: clientId,
        name: appt.user?.name || 'Client',
        email: appt.user?.email || '',
        phone: appt.contact || appt.contactNumber || appt.user?.phone || appt.user?.contactNumber || appt.user?.profile?.phone || '',
        totalAppointments: 0,
        upcomingAppointments: 0,
        completedAppointments: 0,
        lastVisit: null,
        firstVisit: null,
        petsSeen: new Set(),
        appointments: [],
      };
      existing.totalAppointments += 1;
      existing.appointments.push(appt);
      const status = (appt.status || '').toLowerCase();
      const apptDate = new Date(appt.date);
      if (!Number.isNaN(apptDate.getTime())) {
        if (!existing.lastVisit || apptDate > existing.lastVisit) {
          existing.lastVisit = apptDate;
        }
        if (!existing.firstVisit || apptDate < existing.firstVisit) {
          existing.firstVisit = apptDate;
        }
        if (apptDate >= now && ['pending', 'contacted', 'confirmed', 'approved', 'rescheduled'].includes(status)) {
          existing.upcomingAppointments += 1;
        }
        if (status === 'completed') {
          existing.completedAppointments += 1;
        }
      }
      if (appt.petName) {
        existing.petsSeen.add(appt.petName);
      }
      // Update phone if found in appointment (check contact field first, then contactNumber)
      if (!existing.phone) {
        if (appt.contact) {
          existing.phone = appt.contact;
        } else if (appt.contactNumber) {
          existing.phone = appt.contactNumber;
        } else if (appt.user?.phone) {
          existing.phone = appt.user.phone;
        } else if (appt.user?.contactNumber) {
          existing.phone = appt.user.contactNumber;
        } else if (appt.user?.profile?.phone) {
          existing.phone = appt.user.profile.phone;
        }
      }
      summaryMap.set(clientId, existing);
    }
    return Array.from(summaryMap.values()).map((client) => ({
      ...client,
      petsSeen: Array.from(client.petsSeen),
    })).sort((a, b) => (b.lastVisit?.getTime() || 0) - (a.lastVisit?.getTime() || 0));
  }, [appointments]);

  const totals = useMemo(() => {
    const uniqueClients = clientSummaries.length;
    const totalAppointments = appointments.length;
    const upcoming = clientSummaries.reduce((sum, client) => sum + client.upcomingAppointments, 0);
    return { uniqueClients, totalAppointments, upcoming };
  }, [clientSummaries, appointments]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-yellow-700 uppercase tracking-wide">Vet Portal</div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-yellow-900">Clients List</h1>
          <p className="text-yellow-700/80 mt-1">
            View every client you have consulted, along with their appointment history and follow-ups.
          </p>
        </div>
        <button
          onClick={() => navigate('/vet-dashboard')}
          className="self-start px-4 py-2 border border-yellow-300 rounded-lg text-sm text-yellow-800 hover:bg-yellow-50 transition"
        >
          Back to Dashboard
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SummaryCard label="Clients Served" value={totals.uniqueClients} icon="🙋" accent="blue" />
        <SummaryCard label="Appointments Logged" value={totals.totalAppointments} icon="📋" accent="yellow" />
        <SummaryCard label="Upcoming Visits" value={totals.upcoming} icon="⏳" accent="purple" />
      </div>

      <div className="rounded-2xl border border-yellow-200 bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-yellow-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-yellow-900">Client Directory</h2>
            <p className="text-sm text-yellow-700/70">
              {loading ? 'Loading client data...' : `${clientSummaries.length} clients found`}
            </p>
          </div>
        </div>
        {loading ? (
          <div className="p-6 text-center text-yellow-700 text-sm">Loading clients...</div>
        ) : clientSummaries.length === 0 ? (
          <div className="p-10 text-center text-gray-500 text-sm">
            No client history yet. Complete consultations to populate this list.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-yellow-100">
              <thead className="bg-yellow-50">
                <tr className="text-xs uppercase tracking-wide text-yellow-700">
                  <th className="px-6 py-3 text-left font-semibold">Client Information</th>
                  <th className="px-4 py-3 text-left font-semibold">Contact</th>
                  <th className="px-4 py-3 text-left font-semibold">Appointments</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-4 py-3 text-left font-semibold">Last Visit</th>
                  <th className="px-4 py-3 text-left font-semibold">Pets Seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-yellow-50 text-sm text-gray-700">
                {clientSummaries.map((client) => (
                  <tr key={client.id} className="hover:bg-yellow-50/70 transition">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{client.name}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{client.email || 'No email'}</div>
                    </td>
                    <td className="px-4 py-4">
                      {client.phone ? (
                        <div className="flex items-center gap-1">
                          <span className="text-xs">📞</span>
                          <span className="text-xs font-medium">{client.phone}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="font-semibold text-gray-900">{client.totalAppointments}</div>
                        <div className="text-xs text-gray-500">
                          {client.completedAppointments} completed
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {client.upcomingAppointments > 0 ? (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700">
                          {client.upcomingAppointments} upcoming
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-gray-50 text-gray-600">
                          No upcoming
                      </span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {client.lastVisit ? (
                        <div className="flex flex-col">
                          <span className="text-xs font-medium">{formatDateTime(client.lastVisit)}</span>
                          {client.firstVisit && client.firstVisit !== client.lastVisit && (
                            <span className="text-xs text-gray-400 mt-0.5">
                              First: {formatDateTime(client.firstVisit)}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {client.petsSeen.length ? (
                        <div className="flex flex-wrap gap-1">
                          {client.petsSeen.map((pet, index) => (
                            <span
                              key={`${client.id}-${pet}-${index}`}
                              className="px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-800 text-xs font-medium"
                            >
                              {pet}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Not specified</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

