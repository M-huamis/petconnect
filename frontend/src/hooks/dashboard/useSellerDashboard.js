import { useEffect, useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../../contexts/SocketContext';
import { toast } from 'react-toastify';
import {
  getLast6Months,
  calculateMonthlySales,
  calculateMonthlyRevenue,
  calculateCurrentMonthData,
  calculateTotals,
  calculateSalesByType,
  calculateProfitByType
} from '../../utils/dashboard/dashboardHelpers';

export const useSellerDashboard = () => {
  const navigate = useNavigate();
  const { socket } = useSocket();
  
  // State
  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [pets, setPets] = useState([]);
  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', category: '', price: '', stock: '', description: '', images: '' });
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  
  const defaultCategories = ['Food', 'Toys', 'Grooming', 'Habitats', 'Health Supplies'];

  // Load data
  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        try {
          const catRes = await fetch('/api/products/categories');
          if (catRes.ok) {
            const catData = await catRes.json();
            setCategories(Array.isArray(catData?.categories) ? catData.categories : []);
          }
        } catch (_) {}

        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');
        if (!user || (user.role || '').toLowerCase() !== 'seller') {
          setLoading(false);
          return;
        }
        setSeller({ id: user.id, name: user.name, email: user.email });
        const headers = { Authorization: `Bearer ${token}` };
        const [prodRes, petsRes, servicesRes, ordRes, inqRes, bookingsRes] = await Promise.all([
          fetch('/api/products/mine', { headers }),
          fetch('/api/pets/seller/my-pets', { headers }),
          fetch('/api/services/mine', { headers }).catch(() => ({ ok: false })),
          fetch('/api/orders/seller/mine', { headers }),
          fetch('/api/pet-inquiries/seller-inquiries', { headers }).catch(() => ({ ok: false })),
          fetch('/api/services/bookings/provider', { headers }).catch(() => ({ ok: false }))
        ]);
        if (!prodRes.ok) throw new Error('Failed to load products');
        if (!petsRes.ok) throw new Error('Failed to load pets');
        if (!ordRes.ok) throw new Error('Failed to load orders');
        const prodData = await prodRes.json();
        const petsData = await petsRes.json();
        const ordData = await ordRes.json();
        let servicesData = [];
        if (servicesRes.ok) {
          servicesData = await servicesRes.json();
        }
        let inqData = [];
        if (inqRes.ok) {
          inqData = await inqRes.json();
        }
        let bookingsData = [];
        if (bookingsRes.ok) {
          bookingsData = await bookingsRes.json();
        }
        setProducts(Array.isArray(prodData) ? prodData : []);
        setPets(Array.isArray(petsData) ? petsData : []);
        setServices(Array.isArray(servicesData) ? servicesData : []);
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

  // Socket handlers
  useEffect(() => {
    if (!socket) return;

    const handleOrderUpdate = () => {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user || (user.role || '').toLowerCase() !== 'seller') return;

      fetch('/api/orders/seller/mine', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (Array.isArray(data)) {
            setOrders(data);
          }
        })
        .catch(() => {});
    };

    const handleInquiryUpdate = () => {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user || (user.role || '').toLowerCase() !== 'seller') return;

      fetch('/api/pet-inquiries/seller-inquiries', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          if (Array.isArray(data)) {
            setInquiries(data);
          }
        })
        .catch(() => {});
    };

    socket.on('seller-orders-updated', handleOrderUpdate);
    socket.on('order-updated', handleOrderUpdate);
    socket.on('new-notification', (notification) => {
      if (notification.type === 'order_placed' || notification.type === 'inquiry_update' || notification.type === 'pet_inquiry') {
        handleOrderUpdate();
        handleInquiryUpdate();
      }
    });
    socket.on('inquiry-status-updated', () => {
      handleInquiryUpdate();
      handleOrderUpdate();
    });
    socket.on('seller-inquiries-updated', () => {
      handleInquiryUpdate();
      handleOrderUpdate();
    });

    return () => {
      socket.off('seller-orders-updated', handleOrderUpdate);
      socket.off('order-updated', handleOrderUpdate);
      socket.off('new-notification');
      socket.off('inquiry-status-updated');
      socket.off('seller-inquiries-updated');
    };
  }, [socket]);

  // Computed values
  const last6Months = useMemo(() => getLast6Months(), []);
  
  const userId = useMemo(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    return user?.id || user?._id;
  }, []);

  const monthlySales = useMemo(() => {
    if (!userId) return [];
    return calculateMonthlySales(orders, inquiries, last6Months, userId);
  }, [orders, inquiries, last6Months, userId]);

  const monthlyRevenue = useMemo(() => {
    if (!userId) return [];
    return calculateMonthlyRevenue(orders, inquiries, last6Months, userId);
  }, [orders, inquiries, last6Months, userId]);

  const currentMonthData = useMemo(() => {
    if (!userId) return { sales: 0, revenue: 0, monthName: '' };
    return calculateCurrentMonthData(orders, inquiries, userId);
  }, [orders, inquiries, userId]);

  const totals = useMemo(() => {
    if (!userId) return { sales: 0, servicesCount: 0, productsCount: 0, petsCount: 0, pendingOrders: 0 };
    return calculateTotals(orders, products, pets, services, inquiries, userId);
  }, [orders, products, pets, services, inquiries, userId]);

  const salesByType = useMemo(() => {
    if (!userId) return [];
    return calculateSalesByType(orders, inquiries, bookings, userId);
  }, [orders, inquiries, bookings, userId]);

  const profitByType = useMemo(() => {
    if (!userId) return [];
    return calculateProfitByType(orders, inquiries, bookings, userId);
  }, [orders, inquiries, bookings, userId]);

  // Handlers
  const handleCreateProduct = useCallback(async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      let imageUrls = form.images ? form.images.split(',').map(s => s.trim()) : [];
      if (imageFile) {
        const data = new FormData();
        data.append('image', imageFile);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: data,
        });
        if (!uploadRes.ok) throw new Error('Image upload failed');
        const uploadData = await uploadRes.json();
        let newUrls = [];
        if (Array.isArray(uploadData?.urls)) {
          newUrls = uploadData.urls;
        } else if (uploadData?.imageUrl) {
          newUrls = [uploadData.imageUrl];
        } else {
          throw new Error('Image upload returned unexpected response');
        }
        imageUrls = [...newUrls, ...imageUrls];
      }
      const payload = {
        name: form.name,
        category: form.category,
        price: parseFloat(form.price),
        stock: parseInt(form.stock || '0', 10),
        description: form.description,
        images: imageUrls,
      };
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to create product');
      const created = await res.json();
      setProducts([created, ...products]);
      setForm({ name: '', category: '', price: '', stock: '', description: '', images: '' });
      setImageFile(null);
      toast.success('Product created successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to create product');
    } finally {
      setSaving(false);
    }
  }, [form, imageFile, products]);

  const handleDeleteProduct = useCallback(async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Delete failed');
      setProducts(products.filter(p => p._id !== id));
      toast.success('Product deleted successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to delete product');
    }
  }, [products]);

  return {
    // State
    seller,
    products,
    pets,
    services,
    orders,
    inquiries,
    loading,
    error,
    form,
    setForm,
    imageFile,
    setImageFile,
    saving,
    categories,
    defaultCategories,
    navigate,
    // Computed
    last6Months,
    monthlySales,
    monthlyRevenue,
    currentMonthData,
    totals,
    salesByType,
    profitByType,
    // Handlers
    handleCreateProduct,
    handleDeleteProduct
  };
};

