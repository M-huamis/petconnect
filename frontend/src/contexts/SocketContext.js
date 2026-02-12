import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Function to add a notification (newest first) - with deduplication, keep only last 6
  const addNotification = useCallback((notification) => {
    setNotifications(prev => {
      // Check if notification already exists (by ID or by matching title/message/timestamp)
      const exists = prev.some(n => {
        // Match by backend ID if available
        if (n.id === notification.id || (notification.id && n.id === notification.id.toString())) {
          return true;
        }
        // Match by title, message, and timestamp (within 5 seconds) to catch duplicates
        if (n.title === notification.title && 
            n.message === notification.message && 
            Math.abs(new Date(n.timestamp || n.createdAt).getTime() - new Date(notification.timestamp || notification.createdAt).getTime()) < 5000) {
          return true;
        }
        return false;
      });
      
      if (exists) {
        return prev; // Don't add duplicate
      }
      
      // Add new notification and keep only last 6
      const updated = [notification, ...prev].slice(0, 6);
      
      // Don't increment count here - refresh from server to get accurate total count
      // This ensures count is correct even if there are more than 6 unread notifications
      
      return updated;
    });
  }, []);

  // Function to remove a notification
  const removeNotification = useCallback((notificationId) => {
    setNotifications(prev => {
      const filtered = prev.filter(n => n.id !== notificationId && n.id !== notificationId.toString());
      setUnreadCount(filtered.filter(n => !n.read).length);
      return filtered;
    });
  }, []);

  // Function to refresh notifications and unread count from server
  const refreshNotifications = useCallback(async () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!user || !token) return;
    
    try {
      const res = await axios.get('/api/notifications', { headers: { Authorization: `Bearer ${token}` } });
      
      // Handle both old format (array) and new format (object with notifications and totalUnreadCount)
      let notificationsData = [];
      let totalUnread = 0;
      
      if (Array.isArray(res.data)) {
        notificationsData = res.data;
        totalUnread = notificationsData.filter(n => !n.read).length;
      } else if (res.data && res.data.notifications) {
        notificationsData = res.data.notifications;
        totalUnread = res.data.totalUnreadCount || notificationsData.filter(n => !n.read).length;
      }
      
      if (notificationsData.length > 0) {
        const sortedNotifications = notificationsData
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 6)
          .map(n => ({ 
            id: n._id || n.id,
            type: n.type || 'general', 
            title: n.title, 
            message: n.message, 
            timestamp: n.createdAt, 
            data: n.data, 
            read: n.read 
          }));
        setNotifications(sortedNotifications);
        setUnreadCount(totalUnread);
      } else {
        setNotifications([]);
        setUnreadCount(0);
      }
    } catch (e) {
      console.error('Failed to refresh notifications:', e);
    }
  }, []);

  // Function to mark notifications as read
  const markAsRead = useCallback(async (id = null) => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    try {
      if (id) {
        await axios.put(`/api/notifications/${id}/read`, {}, { headers: { Authorization: `Bearer ${token}` } });
        // Update local state immediately for responsive UI
        setNotifications(prev => {
          const updated = prev.map(notif => notif.id === id ? { ...notif, read: true } : notif);
          return updated;
        });
        // Decrement unread count
        setUnreadCount(prevCount => Math.max(0, prevCount - 1));
        // Refresh from server to get accurate count
        setTimeout(() => refreshNotifications(), 500);
      } else {
        await axios.put('/api/notifications/mark-all-read', {}, { headers: { Authorization: `Bearer ${token}` } });
        // Update local state immediately
        setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
        setUnreadCount(0);
        // Refresh from server to ensure sync
        setTimeout(() => refreshNotifications(), 500);
      }
    } catch (err) {
      console.error('Failed to mark notifications as read', err.message);
      // Fallback: update local state so UI responds even if API fails
      if (id) {
        setNotifications(prev => {
          const updated = prev.map(notif => notif.id === id ? { ...notif, read: true } : notif);
          return updated;
        });
        setUnreadCount(prevCount => Math.max(0, prevCount - 1));
      } else {
        setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
        setUnreadCount(0);
      }
    }
  }, [refreshNotifications]);

  useEffect(() => {
    // Set backend URL with fallback options
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001';

    const pingBackend = async (timeout = 3000) => {
      try {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), timeout);
        
        // Try root URL first, then /api
        try {
          const res = await fetch(backendUrl, { 
            method: 'GET', 
            signal: controller.signal,
            headers: { 'Accept': 'application/json' }
          });
          clearTimeout(id);
          if (res.ok) return true;
        } catch (e) {
          // Silently try /api endpoint
        }

        // Try /api endpoint
        const apiRes = await fetch(`${backendUrl}/api`, { 
          method: 'GET',
          signal: controller.signal,
          headers: { 'Accept': 'application/json' }
        });
        clearTimeout(id);
        return apiRes.ok;
      } catch (err) {
        return false;
      }
    };

    let retryTimer = null;
    let isMounted = true;
    let currentSocketInstance = null;

    const initSocket = async () => {
      if (!isMounted) return;
      
      // Prevent multiple initialization attempts
      if (currentSocketInstance && (currentSocketInstance.connected || currentSocketInstance.connecting)) {
        return;
      }
      
      const ok = await pingBackend();
      
      if (!ok) {
        if (isMounted) {
          setIsConnected(false);
          retryTimer = setTimeout(() => {
            if (isMounted) {
              initSocket();
            }
          }, 8000);
        }
        return;
      }
      
      if (!isMounted) return;
      
      // Prevent creating multiple socket instances
      if (socket && socket.connected) {
        if (import.meta.env.DEV) {
          console.log('Socket already connected, skipping init');
        }
        currentSocketInstance = socket;
        return;
      }

      currentSocketInstance = io(backendUrl, { 
        transports: ['websocket'], // Use websocket only for better performance
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 3000,
        timeout: 10000,
        // Reduce overhead
        upgrade: true,
        rememberUpgrade: true,
        // Reduce polling overhead
        forceNew: false
      });
      setSocket(currentSocketInstance);

      currentSocketInstance.on('connect', () => {
        if (!isMounted) return;
        setIsConnected(true);
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
          currentSocketInstance.emit('user-join', user.id);
          currentSocketInstance.emit('join-room', `user-${user.id}`);
          // Also join role-specific rooms
          if (user.role === 'seller') {
            currentSocketInstance.emit('join-room', `seller-${user.id}`);
          } else if (user.role === 'buyer') {
            currentSocketInstance.emit('join-room', `buyer-${user.id}`);
          } else if (user.role === 'vet') {
            currentSocketInstance.emit('join-room', `vet-${user.id}`);
          }
        }
        (async () => {
          try {
            if (user && isMounted) {
              const token = localStorage.getItem('token');
              const res = await axios.get('/api/notifications', { headers: { Authorization: `Bearer ${token}` } });
              
              if (!isMounted) return;
              
              // Handle both old format (array) and new format (object with notifications and totalUnreadCount)
              let notificationsData = [];
              let totalUnread = 0;
              
              if (Array.isArray(res.data)) {
                // Old format - array of notifications
                notificationsData = res.data;
                totalUnread = notificationsData.filter(n => !n.read).length;
              } else if (res.data && res.data.notifications) {
                // New format - object with notifications and totalUnreadCount
                notificationsData = res.data.notifications;
                totalUnread = res.data.totalUnreadCount || notificationsData.filter(n => !n.read).length;
              }
              
              if (notificationsData.length > 0 && isMounted) {
                // Sort by createdAt descending (newest first) and map to notification format
                const sortedNotifications = notificationsData
                  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                  .slice(0, 6) // Ensure only 6
                  .map(n => ({ 
                    id: n._id || n.id, // Use _id from backend or id if available
                    type: n.type || 'general', 
                    title: n.title, 
                    message: n.message, 
                    timestamp: n.createdAt, 
                    data: n.data, 
                    read: n.read 
                  }));
                setNotifications(sortedNotifications);
                setUnreadCount(totalUnread); // Use total unread count from backend
              } else if (isMounted) {
                setNotifications([]);
                setUnreadCount(0);
              }
            }
          } catch (e) { 
            if (import.meta.env.DEV) {
              console.error('Failed to load notifications:', e);
            }
          }
        })();
      });

      currentSocketInstance.on('disconnect', () => {
        if (isMounted) setIsConnected(false);
      });
      currentSocketInstance.on('connect_error', () => {
        if (isMounted) setIsConnected(false);
      });

      // wire notifications and events (minimal handlers)
      // Use the notification ID from backend if available, otherwise generate one
      currentSocketInstance.on('new-notification', (notification) => {
        if (!isMounted) return;
        addNotification({ 
          id: notification.id || notification._id || Date.now(), // Prefer backend ID
          ...notification, 
          read: notification.read || false 
        });
        // Refresh notifications from server immediately to get accurate unread count
        // This ensures count is correct even if there are more than 6 unread notifications
        refreshNotifications();
      });
      currentSocketInstance.on('new-appointment', (appointment) => {
        if (!isMounted) return;
        addNotification({ id: Date.now(), type: 'appointment', title: 'New Appointment Request', message: `New appointment request from ${appointment.user?.name || 'a user'}`, timestamp: new Date(), data: appointment, read: false });
        refreshNotifications();
      });
      currentSocketInstance.on('appointment-confirmed', (appointment) => {
        if (!isMounted) return;
        addNotification({ id: Date.now(), type: 'appointment', title: 'Appointment Confirmed', message: `Your appointment with ${appointment.vet?.fullName || 'the vet'} has been confirmed`, timestamp: new Date(), data: appointment, read: false });
        refreshNotifications();
      });
      currentSocketInstance.on('pet-created', (pet) => {
        if (!isMounted) return;
        addNotification({ id: Date.now(), type: 'pet', title: 'New Pet Listing', message: `New ${pet.species} listed: ${pet.name}`, timestamp: new Date(), data: pet, read: false });
        refreshNotifications();
      });

      // Handle account deletion - force logout
      currentSocketInstance.on('account-deleted', (data) => {
        console.log('Account deleted event received:', data);
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        const currentUserId = currentUser?.id || currentUser?._id;
        
        // Only logout if this event is for the current user
        if (!data.userId || data.userId.toString() === currentUserId?.toString()) {
          // Clear local storage
          localStorage.clear();
          // Show message if available
          if (data.message) {
            alert(data.message);
          }
          // Redirect to login page
          setTimeout(() => {
            window.location.href = '/login';
          }, 100);
        }
      });
    };

    initSocket();

    return () => {
      isMounted = false;
      if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }
      try {
        // Disconnect the socket instance we created
        if (currentSocketInstance && currentSocketInstance.connected) {
          currentSocketInstance.disconnect();
          currentSocketInstance = null;
        }
        // Also disconnect if socket state exists
        if (socket && socket.connected) {
          socket.disconnect();
        }
      } catch (e) {
        if (import.meta.env.DEV) {
          console.warn('Error during socket cleanup', e?.message || e);
        }
      }
    };
  }, [addNotification, refreshNotifications]);

  // Function to join a room
  const joinRoom = useCallback((room) => {
    if (socket) {
      socket.emit('join-room', room);
    }
  }, [socket]);

  // Function to leave a room
  const leaveRoom = useCallback((room) => {
    if (socket) {
      socket.emit('leave-room', room);
    }
  }, [socket]);

  // Function to send a message
  const sendMessage = useCallback((data) => {
    if (socket) {
      socket.emit('send-message', data);
    }
  }, [socket]);

  // Function to send typing indicator
  const sendTyping = useCallback((data) => {
    if (socket) {
      socket.emit('typing', data);
    }
  }, [socket]);

  const value = {
    socket,
    isConnected,
    notifications,
    unreadCount,
    markAsRead,
    removeNotification,
    joinRoom,
    leaveRoom,
    sendMessage,
    sendTyping
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};