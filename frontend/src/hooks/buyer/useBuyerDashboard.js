import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../../contexts/SocketContext';
import {
  getLast6Months,
  calculateMonthlySpending,
  calculateMonthlyOrders,
  calculateCurrentMonthData,
  calculateTotals,
  calculatePurchaseByType,
  normalizeAmount
} from '../../utils/buyer/buyerHelpers';

export const useBuyerDashboard = () => {
  const navigate = useNavigate();
  const { socket } = useSocket();
  
  // State
  const [buyer, setBuyer] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load data
  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');
        if (!user || user.role !== 'buyer') {
          setLoading(false);
          return;
        }
        setBuyer({ id: user.id, name: user.name, email: user.email });
        const headers = { Authorization: `Bearer ${token}` };
        
        const [apRes, ordRes, inqRes, bookingsRes] = await Promise.all([
          fetch(`/api/appointments/user/${user.id}`, { headers }),
          fetch(`/api/orders/mine`, { headers }),
          fetch(`/api/pet-inquiries/my-inquiries`, { headers }).catch(() => ({ ok: false })),
          fetch(`/api/services/bookings/mine`, { headers }).catch(() => ({ ok: false }))
        ]);
        
        if (!apRes.ok) throw new Error('Failed to load appointments');
        if (!ordRes.ok) {
          if (ordRes.status === 401) throw new Error('Not authenticated. Please log in again.');
          if (ordRes.status === 403) throw new Error('Access denied. This endpoint requires a buyer account.');
          throw new Error('Failed to load orders');
        }
        
        const apData = await apRes.json();
        const ordData = await ordRes.json();
        let inqData = [];
        if (inqRes.ok) {
          inqData = await inqRes.json();
        }
        let bookingsData = [];
        if (bookingsRes.ok) {
          bookingsData = await bookingsRes.json();
        }
        
        setAppointments(Array.isArray(apData) ? apData : []);
        setOrders(Array.isArray(ordData) ? ordData : []);
        setInquiries(Array.isArray(inqData) ? inqData : []);
        setBookings(Array.isArray(bookingsData) ? bookingsData : []);
      } catch (err) {
        setError(err.message || 'Could not load your dashboard.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Socket updates
  useEffect(() => {
    if (!socket) return;

    const handleUpdate = () => {
      const user = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('token');
      if (!user || user.role !== 'buyer') return;

      const headers = { Authorization: `Bearer ${token}` };
      
      Promise.all([
        fetch(`/api/appointments/user/${user.id}`, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
        fetch(`/api/orders/mine`, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
        fetch(`/api/pet-inquiries/my-inquiries`, { headers }).then(r => r.ok ? r.json() : []).catch(() => [])
      ]).then(([apData, ordData, inqData]) => {
        setAppointments(Array.isArray(apData) ? apData : []);
        setOrders(Array.isArray(ordData) ? ordData : []);
        setInquiries(Array.isArray(inqData) ? inqData : []);
      }).catch(() => {});
    };

    socket.on('appointment-updated', handleUpdate);
    socket.on('order-updated', handleUpdate);
    socket.on('inquiry-status-updated', handleUpdate);
    socket.on('new-notification', (notification) => {
      if (notification.type === 'appointment_update' || notification.type === 'order_update' || notification.type === 'inquiry_update') {
        handleUpdate();
      }
    });

    return () => {
      socket.off('appointment-updated', handleUpdate);
      socket.off('order-updated', handleUpdate);
      socket.off('inquiry-status-updated', handleUpdate);
      socket.off('new-notification');
    };
  }, [socket]);

  // Computed values
  const last6Months = useMemo(() => getLast6Months(), []);

  const monthlySpending = useMemo(() => {
    return calculateMonthlySpending(orders, inquiries, appointments, last6Months);
  }, [orders, inquiries, appointments, last6Months]);

  const monthlyOrders = useMemo(() => {
    return calculateMonthlyOrders(orders, inquiries, appointments, last6Months);
  }, [orders, inquiries, appointments, last6Months]);

  const currentMonthData = useMemo(() => {
    const data = calculateCurrentMonthData(orders, inquiries, appointments);
    return {
      spending: data.spending,
      ordersCount: data.ordersCount,
      monthName: data.monthName
    };
  }, [orders, inquiries, appointments]);

  const totals = useMemo(() => {
    return calculateTotals(orders, inquiries, appointments);
  }, [orders, inquiries, appointments]);

  const spendingByCategory = useMemo(() => {
    const breakdown = {
      product: 0,
      pet: 0,
      service: 0,
      appointment: 0
    };
    
    for (const o of orders) {
      breakdown.product += normalizeAmount(o.total);
    }
    
    const completedInquiries = inquiries.filter(i => {
      const status = i.status?.toLowerCase();
      return status === 'completed';
    });
    
    for (const inquiry of completedInquiries) {
      const price = normalizeAmount(inquiry.pet?.price ?? inquiry.price ?? 0);
      const quantity = inquiry.orderType === 'product' ? normalizeAmount(inquiry.quantity || 1) : 1;
      const amount = price * quantity;
      
      const orderType = inquiry.orderType || 'pet';
      if (orderType === 'product') {
        breakdown.product += amount;
      } else if (orderType === 'pet' || orderType === 'adoption') {
        breakdown.pet += amount;
      } else if (orderType === 'service') {
        breakdown.service += amount;
      }
    }
    
    // Include completed bookings in service spending
    const completedBookings = bookings.filter(b => {
      const status = b.status?.toLowerCase();
      return status === 'completed' || status === 'confirmed';
    });
    
    for (const booking of completedBookings) {
      const price = normalizeAmount(booking.service?.price ?? 0);
      breakdown.service += price;
    }
    
    for (const appointment of appointments) {
      const fee = normalizeAmount(appointment.fee ?? 0);
      breakdown.appointment += fee;
    }
    
    return [
      { type: 'product', label: 'Products', value: Math.round(breakdown.product) },
      { type: 'pet', label: 'Pets', value: Math.round(breakdown.pet) },
      { type: 'service', label: 'Services', value: Math.round(breakdown.service) },
      { type: 'appointment', label: 'Appointments', value: Math.round(breakdown.appointment) }
    ]
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [orders, inquiries, appointments, bookings]);

  const purchasesByCategory = useMemo(() => {
    return calculatePurchaseByType(orders, inquiries, bookings);
  }, [orders, inquiries, bookings]);

  return {
    // State
    buyer,
    appointments,
    orders,
    inquiries,
    bookings,
    loading,
    error,
    navigate,
    // Computed
    last6Months,
    monthlySpending,
    monthlyOrders,
    currentMonthData,
    totals,
    spendingByCategory,
    purchasesByCategory
  };
};

