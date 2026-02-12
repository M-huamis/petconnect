import { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { toast } from 'react-toastify';

export const useRealtimeProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { socket } = useSocket();

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const user = JSON.parse(localStorage.getItem('user')) || null;
      const token = localStorage.getItem('token');
      
      // If seller, fetch their products; otherwise fetch all products
      const url = user?.role === 'seller' ? '/api/products/mine' : '/api/products';
      const headers = user?.role === 'seller' 
        ? { Authorization: `Bearer ${token}` }
        : {};
      
      const response = await fetch(url, { headers });
      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }
      const data = await response.json();
      console.log('Fetched products:', data); // Debug log
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError(error.message);
      toast.error('Failed to load products. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();

    if (socket) {
      // Listen for real-time updates
      socket.on('product-created', (newProduct) => {
        setProducts(prev => [newProduct, ...prev]);
        console.log('New product added:', newProduct);
      });

      socket.on('product-updated', (updatedProduct) => {
        setProducts(prev => 
          prev.map(product => 
            product._id === updatedProduct._id ? updatedProduct : product
          )
        );
        console.log('Product updated:', updatedProduct);
      });

      socket.on('product-deleted', ({ id }) => {
        setProducts(prev => prev.filter(product => product._id !== id));
        console.log('Product deleted:', id);
      });

      socket.on('products-updated', () => {
        // Refresh the entire list when general update is triggered
        fetchProducts();
      });
    }

    return () => {
      if (socket) {
        socket.off('product-created');
        socket.off('product-updated');
        socket.off('product-deleted');
        socket.off('products-updated');
      }
    };
  }, [socket]);

  return { products, loading, refetch: fetchProducts };
};
