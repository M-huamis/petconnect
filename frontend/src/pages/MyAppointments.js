import React, { useState, useEffect, useMemo } from 'react';
import { useSocket } from '../contexts/SocketContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import VetRatingModal from '../components/VetRatingModal';

const MyAppointments = () => {
  const { socket } = useSocket();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ratingModalAppointment, setRatingModalAppointment] = useState(null);
  const [ratedAppointments, setRatedAppointments] = useState(new Set());
  
  // Memoize user and token to prevent unnecessary re-renders
  const user = useMemo(() => {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  }, []);
  
  const token = useMemo(() => localStorage.getItem('token'), []);
  const userId = user?.id;
  
  useEffect(() => {
    if (!userId || !token) {
      setLoading(false);
      return;
    }
    
    let isMounted = true;
    
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`/api/appointments/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (isMounted) {
          const appointmentsData = Array.isArray(res.data) ? res.data : [];
          // Sort by createdAt (newest first) to ensure new appointments appear at top
          const sorted = appointmentsData.sort((a, b) => {
            const dateA = new Date(a.createdAt || a.updatedAt || 0);
            const dateB = new Date(b.createdAt || b.updatedAt || 0);
            return dateB - dateA; // Descending order (newest first)
          });
          setAppointments(sorted);
        }
      } catch (err) {
        if (isMounted) {
        toast.error('Failed to load appointments');
        }
      } finally {
        if (isMounted) {
        setLoading(false);
        }
      }
    };
    
    fetchAppointments();
    
    // Check for completed appointments that need rating
    const checkCompletedAppointments = async () => {
      try {
        const res = await axios.get(`/api/appointments/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const allAppointments = Array.isArray(res.data) ? res.data : [];
        const completedAppointments = allAppointments.filter(
          app => app.status === 'completed'
        );
        
        // Check if reviews already exist for these appointments
        const ratedIds = new Set();
        for (const app of completedAppointments) {
          try {
            const vetId = app.vet?._id || app.vet;
            if (vetId) {
              const reviewsRes = await axios.get(`/api/vets/${vetId}/reviews`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              const reviews = Array.isArray(reviewsRes.data) ? reviewsRes.data : [];
              const hasReview = reviews.some(r => r.appointment?._id === app._id || r.appointment === app._id);
              if (hasReview) {
                ratedIds.add(app._id);
              } else if (isMounted && !ratingModalAppointment) {
                // Show rating modal for first unrated completed appointment
                setTimeout(() => {
                  if (isMounted) {
                    setRatingModalAppointment(app);
                  }
                }, 500);
                break; // Only show one modal at a time
              }
            }
          } catch (err) {
            // If review check fails, still show modal if no other modal is open
            if (isMounted && !ratingModalAppointment) {
              setTimeout(() => {
                if (isMounted) {
                  setRatingModalAppointment(app);
                }
              }, 500);
              break;
            }
          }
        }
        if (ratedIds.size > 0) {
          setRatedAppointments(prev => new Set([...prev, ...ratedIds]));
        }
      } catch (err) {
        console.error('Error checking completed appointments:', err);
      }
    };
    
    // Check on mount after appointments are loaded
    setTimeout(() => {
      if (isMounted) {
        checkCompletedAppointments();
      }
    }, 1000);
    
    // Listen for real-time updates
    if (socket) {
      socket.emit('join-room', `user-${userId}`);
      
      const handleUpdate = () => {
        if (isMounted) {
          fetchAppointments();
        }
      };
      
      const handleAppointmentConfirmed = (appointment) => {
        if (isMounted) {
        setAppointments(prev => 
          prev.map(app => 
            app._id === appointment._id ? { ...app, status: 'confirmed' } : app
          )
        );
        toast.success('Appointment confirmed by vet!');
        }
      };

      const handleAppointmentCompleted = (data) => {
        if (isMounted) {
          const appointmentId = data.appointmentId || data.appointment?._id;
          const appointment = data.appointment;
          
          // Update appointment status
          setAppointments(prev => {
            const updated = prev.map(app => 
              app._id === appointmentId ? { ...app, status: 'completed', ...appointment } : app
            );
            
            // Check if already rated and show modal
            setRatedAppointments(prevRated => {
              if (!prevRated.has(appointmentId) && !ratingModalAppointment) {
                const completedApp = appointment || updated.find(a => a._id === appointmentId);
                if (completedApp && completedApp.status === 'completed') {
                  // Show rating modal after a short delay
                  setTimeout(() => {
                    if (isMounted) {
                      setRatingModalAppointment(completedApp);
                    }
                  }, 1000);
                }
              }
              return prevRated;
            });
            
            return updated;
          });
        }
      };
      
      socket.on('appointments-updated', handleUpdate);
      socket.on('appointment-status-updated', (data) => {
        handleUpdate();
        // Check if status is completed
        if (data.status === 'completed' || data.appointment?.status === 'completed') {
          handleAppointmentCompleted(data);
        }
      });
      socket.on('appointment-confirmed', handleAppointmentConfirmed);
      
      return () => {
        isMounted = false;
        socket.emit('leave-room', `user-${userId}`);
        socket.off('appointments-updated', handleUpdate);
        socket.off('appointment-status-updated', handleUpdate);
        socket.off('appointment-confirmed', handleAppointmentConfirmed);
      };
    }
    
    return () => {
      isMounted = false;
    };
  }, [userId, token, socket]);
  
  if (!user) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-xl border border-yellow-200 p-8 text-center">
          <h2 className="text-xl font-bold text-yellow-900 mb-2">Please log in</h2>
          <p className="text-yellow-800">You need to be logged in to view your appointments.</p>
        </div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800 border-green-300';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-300';
      case 'completed': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'confirmed': return 'Confirmed';
      case 'pending': return 'Waiting for Vet Confirmation';
      case 'cancelled': return 'Cancelled';
      case 'completed': return 'Completed';
      default: return status || 'Pending';
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-yellow-900 mb-2">My Appointments</h1>
        <p className="text-yellow-700">Track and manage your appointment requests with veterinarians.</p>
      </div>
      
      {loading ? (
        <div className="bg-white rounded-xl border border-yellow-200 p-8 text-center">
          <p className="text-yellow-700">Loading appointments...</p>
        </div>
      ) : appointments.length === 0 ? (
        <div className="bg-white rounded-xl border border-yellow-200 p-8 text-center">
          <div className="text-4xl mb-3">📅</div>
          <h3 className="text-xl font-bold text-yellow-900 mb-2">No Appointments Yet</h3>
          <p className="text-yellow-700">You haven't booked any appointments. Book one now!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map(appointment => {
            const vetName = appointment.vet?.fullName || appointment.vet?.user?.name || 'Veterinarian';
            const appointmentDate = new Date(appointment.date);
            const isPast = appointmentDate < new Date();
            
            return (
              <div
                key={appointment._id}
                className="bg-white rounded-xl border-2 border-yellow-200 p-5 hover:shadow-lg transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-yellow-900">{vetName}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(appointment.status || 'pending')}`}>
                        {getStatusText(appointment.status || 'pending')}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm text-gray-700">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">Pet:</span>
                        <span>{appointment.petName || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">Date & Time:</span>
                        <span>{appointmentDate.toLocaleString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true
                        })}</span>
                      </div>
                      {appointment.vet?.clinicName && (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">Clinic:</span>
                          <span>{appointment.vet.clinicName}</span>
                        </div>
                      )}
                      {appointment.fee > 0 && (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">Fee:</span>
                          <span className="text-green-700 font-bold">PKR {Number(appointment.fee).toLocaleString()}</span>
                        </div>
                      )}
                      {appointment.notes && (
                        <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <span className="font-semibold text-xs">Notes: </span>
                          <span className="text-xs">{appointment.notes}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {appointment.status === 'pending' && (
                      <div className="text-xs text-yellow-700 bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-200">
                        ⏳ Waiting for vet confirmation
                      </div>
                    )}
                    {appointment.status === 'confirmed' && (
                      <div className="text-xs text-green-700 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                        ✅ Confirmed by vet
                      </div>
                    )}
                    {appointment.status === 'completed' && !ratedAppointments.has(appointment._id) && (
                      <button
                        onClick={() => setRatingModalAppointment(appointment)}
                        className="text-xs text-yellow-700 bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-200 hover:bg-yellow-100 transition"
                      >
                        ⭐ Rate This Appointment
                      </button>
                    )}
                    {appointment.status === 'completed' && ratedAppointments.has(appointment._id) && (
                      <div className="text-xs text-green-700 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                        ⭐ Rated
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Rating Modal */}
      {ratingModalAppointment && (
        <VetRatingModal
          appointment={ratingModalAppointment}
          onClose={() => {
            setRatingModalAppointment(null);
            setRatedAppointments(prev => new Set([...prev, ratingModalAppointment._id]));
          }}
          onRatingSubmitted={async () => {
            setRatedAppointments(prev => new Set([...prev, ratingModalAppointment._id]));
            // Refresh appointments
            try {
              const res = await axios.get(`/api/appointments/user/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              setAppointments(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
              console.error('Failed to refresh appointments:', err);
            }
          }}
        />
      )}
    </div>
  );
};

export default MyAppointments;