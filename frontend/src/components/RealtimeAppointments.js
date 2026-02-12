import React, { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { Box, Typography, Card, CardContent, List, ListItem, ListItemText, ListItemSecondaryAction, Button, Chip } from '@mui/material';
import EventIcon from '@mui/icons-material/Event';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { styled } from '@mui/material/styles';

const StatusChip = styled(Chip)(({ theme, status }) => ({
  backgroundColor: 
    status === 'confirmed' ? '#10B981' :
    status === 'pending' ? '#F59E0B' :
    status === 'cancelled' ? '#EF4444' :
    '#6B7280',
  color: 'white',
  fontWeight: 'bold',
}));

const RealtimeAppointments = ({ userId, isVet = false }) => {
  const { socket } = useSocket();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!socket) return;

    // Join the appropriate room
    const room = isVet ? `vet-${userId}` : `user-${userId}`;
    socket.emit('join-room', room);

    // Load initial appointments
    const loadAppointments = async () => {
      try {
        const response = await fetch(`/api/appointments/${isVet ? 'vet' : 'user'}/${userId}`);
        if (response.ok) {
          const data = await response.json();
          setAppointments(data);
        }
      } catch (error) {
        console.error('Error loading appointments:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAppointments();

    // Listen for real-time updates
    socket.on('new-appointment', (appointment) => {
      if (isVet && appointment.vet._id === userId) {
        setAppointments(prev => [...prev, appointment]);
      }
    });

    socket.on('appointment-confirmed', (appointment) => {
      if (!isVet && appointment.user._id === userId) {
        setAppointments(prev => [...prev, appointment]);
      }
    });

    socket.on('appointment-status-updated', (data) => {
      setAppointments(prev => 
        prev.map(app => 
          app._id === data.appointmentId 
            ? { ...app, status: data.status } 
            : app
        )
      );
    });

    socket.on('appointment-cancelled', (data) => {
      setAppointments(prev => 
        prev.map(app => 
          app._id === data.appointmentId 
            ? { ...app, status: 'cancelled' } 
            : app
        )
      );
    });

    // Cleanup
    return () => {
      socket.emit('leave-room', room);
      socket.off('new-appointment');
      socket.off('appointment-confirmed');
      socket.off('appointment-status-updated');
      socket.off('appointment-cancelled');
    };
  }, [socket, userId, isVet]);

  const updateAppointmentStatus = async (appointmentId, status) => {
    try {
      const response = await fetch('/api/appointments/status', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ appointmentId, status }),
      });

      if (response.ok) {
        // The real-time update will be handled by the socket listener
        console.log(`Appointment ${appointmentId} status updated to ${status}`);
      }
    } catch (error) {
      console.error('Error updating appointment status:', error);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    try {
      const response = await fetch('/api/appointments/cancel', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ appointmentId }),
      });

      if (response.ok) {
        // The real-time update will be handled by the socket listener
        console.log(`Appointment ${appointmentId} cancelled`);
      }
    } catch (error) {
      console.error('Error cancelling appointment:', error);
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography>Loading appointments...</Typography>
      </Box>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <EventIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6">
            {isVet ? 'Incoming Appointments' : 'My Appointments'}
          </Typography>
        </Box>

        {appointments.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <Typography color="textSecondary">
              {isVet 
                ? 'No appointment requests yet' 
                : 'You have no appointments scheduled'}
            </Typography>
          </Box>
        ) : (
          <List>
            {appointments.map((appointment) => (
              <ListItem 
                key={appointment._id} 
                sx={{ 
                  border: 1, 
                  borderColor: 'divider', 
                  borderRadius: 1, 
                  mb: 1,
                  '&:last-child': { mb: 0 }
                }}
              >
                <ListItemText
                  primary={
                    <Typography variant="subtitle1" fontWeight="medium">
                      {isVet ? appointment.user.name : appointment.vet.fullName}
                    </Typography>
                  }
                  secondary={
                    <>
                      <Typography component="span" variant="body2" color="textPrimary">
                        {appointment.petName}
                      </Typography>
                      <br />
                      <Typography component="span" variant="body2" color="textSecondary">
                        {new Date(appointment.date).toLocaleString()}
                      </Typography>
                    </>
                  }
                />
                <ListItemSecondaryAction>
                  <Box sx={{ textAlign: 'right' }}>
                    <StatusChip 
                      label={appointment.status} 
                      status={appointment.status}
                      size="small"
                      sx={{ mb: 1 }}
                    />
                    {isVet && appointment.status === 'pending' && (
                      <Box>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<CheckIcon />}
                          onClick={() => updateAppointmentStatus(appointment._id, 'confirmed')}
                          sx={{ mr: 1, minWidth: 0, p: 1 }}
                        />
                        <Button
                          size="small"
                          variant="contained"
                          color="error"
                          startIcon={<CloseIcon />}
                          onClick={() => cancelAppointment(appointment._id)}
                          sx={{ minWidth: 0, p: 1 }}
                        />
                      </Box>
                    )}
                  </Box>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  );
};

export default RealtimeAppointments;