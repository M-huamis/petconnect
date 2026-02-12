import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import { useSocket } from './SocketContext';

const CartContext = createContext();

export const useCart = () => {
  const c = useContext(CartContext);
  if (!c) throw new Error('useCart must be used within CartProvider');
  return c;
};

export const CartProvider = ({ children }) => {
  const { socket } = useSocket();
  const [cart, setCart] = useState(() => {
    try {
      const raw = localStorage.getItem('cart');
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(cart));
    } catch (e) {}
  }, [cart]);

  // Listen for inquiry status updates and remove completed items from cart
  useEffect(() => {
    if (!socket) return;

    const handleInquiryStatusUpdate = (data) => {
      if (data?.status === 'completed' && data?.itemId) {
        const itemId = data.itemId.toString();
        const orderType = data.orderType || 'product';

        setCart(prev => {
          const updatedCart = prev.filter(item => {
            // Remove product if it matches
            if (orderType === 'product' && item.productId && item.productId.toString() === itemId) {
              toast.info(`${item.name} removed from cart (order completed)`);
              return false;
            }
            // Remove pet if it matches
            if ((orderType === 'pet' || orderType === 'adoption') && 
                ((item.petId && item.petId.toString() === itemId) || 
                 (item.productId && item.productId.toString() === itemId))) {
              toast.info(`${item.name} removed from cart (order completed)`);
              return false;
            }
            return true;
          });
          return updatedCart;
        });
      }
    };

    socket.on('inquiry-status-updated', handleInquiryStatusUpdate);

    return () => {
      socket.off('inquiry-status-updated', handleInquiryStatusUpdate);
    };
  }, [socket]);

  const addToCart = useCallback(async (product) => {
    // For products, check stock availability
    if (product.type === 'product' || (!product.type && product.stock !== undefined)) {
      const availableStock = product.stock || 0;
      
      // Check if item already in cart
      setCart(prev => {
        const itemId = product._id;
        const idx = prev.findIndex(i => i.productId === itemId);
        
        if (idx >= 0) {
          // Item already in cart, check if we can add more
          const currentQuantity = prev[idx].quantity;
          if (currentQuantity >= availableStock) {
            toast.error(`Only ${availableStock} items available in stock!`);
            return prev;
          }
          const copy = [...prev];
          copy[idx] = { 
            ...copy[idx], 
            quantity: copy[idx].quantity + 1,
            stock: availableStock // Update stock info
          };
          toast.success(`${product.name} quantity updated in cart!`);
          return copy;
        } else {
          // New item, check stock
          if (availableStock <= 0) {
            toast.error(`${product.name} is out of stock!`);
            return prev;
          }
          
          const newItem = {
            productId: product._id,
            name: product.name,
            price: product.price || 0,
            quantity: 1,
            type: 'product',
            stock: availableStock
          };
          toast.success(`${product.name} added to cart!`);
          return [...prev, newItem];
        }
      });
    } else {
      // For pets, no stock check needed
      setCart(prev => {
        const itemId = product._id;
        const idField = product.type === 'pet' ? 'petId' : 'productId';
        const idx = prev.findIndex(i => (i.productId === itemId || i.petId === itemId));
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
          toast.success(`${product.name} quantity updated in cart!`);
          return copy;
        }
        const newItem = {
          [idField]: product._id,
          name: product.name,
          price: product.price || 0,
          quantity: 1,
          type: product.type || 'product'
        };
        if (product.type === 'pet' && product.pet) {
          newItem.pet = product.pet;
        }
        toast.success(`${product.name} added to cart!`);
        return [...prev, newItem];
      });
    }
  }, []);

  const removeFromCart = useCallback((itemId) => setCart(prev => prev.filter(i => i.productId !== itemId && i.petId !== itemId)), []);
  
  const changeQuantity = useCallback((itemId, delta) => {
    setCart(prev => prev.map(i => {
      if (i.productId === itemId || i.petId === itemId) {
        const newQuantity = i.quantity + delta;
        
        // For products, check stock limit
        if (i.type === 'product' && i.stock !== undefined) {
          if (delta > 0 && newQuantity > i.stock) {
            toast.error(`Only ${i.stock} items available in stock!`);
            return i;
          }
          if (newQuantity < 1) {
            return i;
          }
        } else {
          // For pets or items without stock, just ensure minimum of 1
          if (newQuantity < 1) {
            return i;
          }
        }
        
        return { ...i, quantity: newQuantity };
      }
      return i;
    }));
  }, []);
  
  const clearCart = useCallback(() => setCart([]), []);

  const checkout = useCallback(async () => {
    if (cart.length === 0) throw new Error('Cart is empty');
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    
    // Separate products and pets
    const products = cart.filter(c => c.productId && c.type !== 'pet');
    const pets = cart.filter(c => c.petId || c.type === 'pet');
    
    // Checkout products if any
    if (products.length > 0) {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items: products.map(c => ({ productId: c.productId, quantity: c.quantity })) })
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Checkout failed');
      }
    }
    
    // Handle pets separately - create inquiries for each pet
    if (pets.length > 0) {
      const petPromises = pets.map(async (petItem) => {
        // Try multiple ways to get the pet ID
        const petId = petItem.petId || petItem.productId || petItem._id || (petItem.pet && petItem.pet._id);
        if (!petId) {
          console.error('Pet item missing ID:', petItem);
          throw new Error(`Pet "${petItem.name}" is missing a valid ID`);
        }
        console.log('Creating inquiry for pet:', petItem.name, 'with ID:', petId);
        try {
          const res = await fetch('/api/pet-inquiries', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              petId: petId,
              contactNumber: '',
              preferredTime: '',
              message: `I'm interested in purchasing ${petItem.name}. Quantity: ${petItem.quantity}`
            })
          });
          if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            throw new Error(errorData.message || 'Failed to create pet inquiry');
          }
          return await res.json();
        } catch (err) {
          console.error('Error creating pet inquiry:', err);
          throw err;
        }
      });
      
      try {
        await Promise.all(petPromises);
      } catch (err) {
        throw new Error('Some pet inquiries failed to create: ' + err.message);
      }
    }
    
    clearCart();
    setOpen(false);
    return { message: 'Order placed successfully' };
  }, [cart, clearCart]);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, changeQuantity, clearCart, checkout, open, setOpen }}>
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;
