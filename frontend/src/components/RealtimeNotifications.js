import React, { useState, useRef, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { Box, Typography, Badge, IconButton, Popover, List, ListItem, ListItemText, ListItemIcon, Divider } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import EventIcon from '@mui/icons-material/Event';
import PetsIcon from '@mui/icons-material/Pets';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { styled } from '@mui/material/styles';

const NotificationBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    backgroundColor: '#f59e0b',
    color: 'white',
  },
}));

const NotificationItem = styled(ListItem)(({ theme }) => ({
  '&:hover': {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
}));

const RealtimeNotifications = () => {
  const { notifications, unreadCount, markAsRead } = useSocket();
  const [anchorEl, setAnchorEl] = useState(null);
  const notificationsEndRef = useRef(null);


  const handleClick = (event) => {
    event.stopPropagation(); // Prevent event bubbling
    setAnchorEl(event.currentTarget);
    // Don't auto-mark as read - let user manually mark them
  };

  const handleClose = (event) => {
    if (event) {
      event.stopPropagation(); // Prevent event bubbling
    }
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popover' : undefined;

  // Sort notifications by timestamp (newest first) and limit to last 6
  const sortedNotifications = [...notifications]
    .sort((a, b) => {
      const timeA = new Date(a.timestamp || a.createdAt || 0).getTime();
      const timeB = new Date(b.timestamp || b.createdAt || 0).getTime();
      return timeB - timeA; // Newest first
    })
    .slice(0, 6); // Only show last 6 notifications

  // Auto-scroll to top when notifications panel opens (to show newest)
  useEffect(() => {
    if (open && notifications.length > 0) {
      // Scroll to top of the list (first notification)
      const listElement = document.querySelector('[role="list"]');
      if (listElement) {
        listElement.scrollTop = 0;
      }
    }
  }, [open, notifications.length]);

  const getIconByType = (type) => {
    switch (type) {
      case 'appointment':
        return <EventIcon />;
      case 'pet':
        return <PetsIcon />;
      case 'vet':
        return <LocalHospitalIcon />;
      default:
        return <NotificationsIcon />;
    }
  };

  const getIconColor = (type) => {
    switch (type) {
      case 'appointment':
        return 'primary';
      case 'pet':
        return 'secondary';
      case 'vet':
        return 'info';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      <IconButton
        aria-describedby={id}
        onClick={handleClick}
        sx={{ color: 'inherit' }}
        onMouseDown={(e) => e.stopPropagation()} // Prevent any mouse events from bubbling
      >
        <NotificationBadge badgeContent={unreadCount} max={99}>
          <NotificationsIcon sx={{ color: 'inherit' }} />
        </NotificationBadge>
      </IconButton>
      
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        onClick={(e) => e.stopPropagation()} // Prevent clicks inside popover from bubbling
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          style: { 
            width: 400, 
            maxHeight: 500,
            borderRadius: '16px',
            overflow: 'hidden'
          },
          onClick: (e) => e.stopPropagation(), // Prevent clicks on paper from bubbling
        }}
      >
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6">Notifications</Typography>
        </Box>
        
        {notifications.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <NotificationsIcon sx={{ fontSize: 48, color: 'grey.400', mb: 1 }} />
            <Typography color="textSecondary">No notifications</Typography>
          </Box>
        ) : (
          <List sx={{ 
            maxHeight: 400, 
            overflow: 'auto',
            '&::-webkit-scrollbar': {
              display: 'none'
            },
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}>
            {sortedNotifications.map((notification) => (
              <React.Fragment key={notification.id}>
                <NotificationItem 
                  alignItems="flex-start"
                  onClick={(e) => e.stopPropagation()} // Prevent clicks from bubbling
                  sx={{ cursor: 'default' }} // Don't show pointer cursor
                >
                  <ListItemIcon sx={{ minWidth: 40, color: `${getIconColor(notification.type)}.main` }}>
                    {getIconByType(notification.type)}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography variant="subtitle2" component="span">
                        {notification.title}
                      </Typography>
                    }
                    secondary={
                      <>
                        <Typography
                          component="span"
                          variant="body2"
                          color="textPrimary"
                        >
                          {notification.message}
                        </Typography>
                        <br />
                        {/* If notification includes buyer details (e.g., for sellers), show them */}
                        {notification.data?.buyer && (
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="caption" color="textSecondary">
                              Buyer: {notification.data.buyer.name}{notification.data.buyer.email ? ` • ${notification.data.buyer.email}` : ''}
                            </Typography>
                            {notification.data.buyer.profile?.phone && (
                              <Typography variant="caption" color="textSecondary" display="block">Phone: {notification.data.buyer.profile.phone}</Typography>
                            )}
                            {notification.data.contactNumber && (
                              <Typography variant="caption" color="textSecondary" display="block">Contact: {notification.data.contactNumber}</Typography>
                            )}
                          </Box>
                        )}
                        {/* Show delivery details if available */}
                        {notification.data?.deliveryAddress && (
                          <Box sx={{ mt: 1, p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                            <Typography variant="caption" fontWeight="bold" color="textPrimary" display="block">
                              Delivery Address:
                            </Typography>
                            <Typography variant="caption" color="textSecondary" display="block">
                              {notification.data.deliveryAddress}
                            </Typography>
                            {(notification.data.city || notification.data.postalCode) && (
                              <Typography variant="caption" color="textSecondary" display="block">
                                {notification.data.city}{notification.data.postalCode ? `, ${notification.data.postalCode}` : ''}
                                {notification.data.country && `, ${notification.data.country}`}
                              </Typography>
                            )}
                            {notification.data.deliveryInstructions && (
                              <Typography variant="caption" color="textSecondary" display="block" sx={{ mt: 0.5, fontStyle: 'italic' }}>
                                Instructions: {notification.data.deliveryInstructions}
                              </Typography>
                            )}
                          </Box>
                        )}
                        <Typography variant="caption" color="textSecondary">
                          {new Date(notification.timestamp).toLocaleTimeString()}
                        </Typography>
                      </>
                    }
                  />
                  {!notification.read && (
                    <CheckCircleIcon sx={{ color: 'success.main', fontSize: 16 }} />
                  )}
                </NotificationItem>
                <Divider component="li" />
              </React.Fragment>
            ))}
            <div ref={notificationsEndRef} />
          </List>
        )}
        
        {sortedNotifications.length > 0 && (
          <Box sx={{ p: 1, textAlign: 'center', borderTop: 1, borderColor: 'divider' }}>
            <Typography 
              variant="body2" 
              color="primary" 
              sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
              onClick={(e) => {
                e.stopPropagation(); // Prevent event bubbling
                e.preventDefault(); // Prevent default behavior
                markAsRead();
              }}
            >
              Mark all as read ({unreadCount} unread)
            </Typography>
          </Box>
        )}
      </Popover>
    </Box>
  );
};

export default RealtimeNotifications;