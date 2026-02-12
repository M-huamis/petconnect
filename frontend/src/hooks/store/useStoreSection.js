import { useState, useCallback, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../../contexts/CartContext';
import { useSocket } from '../../contexts/SocketContext';
import { toast } from 'react-toastify';

export const useStoreSection = () => {
  const [descCard, setDescCard] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPreviousProducts, setShowPreviousProducts] = useState(false);
  const [previousProducts, setPreviousProducts] = useState([]);
  const [loadingPrevious, setLoadingPrevious] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    species: '',
    price: '',
    stock: '',
    description: '',
    images: [],
    expiry: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [createError, setCreateError] = useState('');

  const { addToCart } = useCart();
  const navigate = useNavigate();
  const user = useMemo(() => JSON.parse(localStorage.getItem('user')) || null, []);
  const token = localStorage.getItem('token');
  const isSeller = user?.role === 'seller';

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const catRes = await axios.get('/api/products/categories');
        if (catRes.data?.categories) {
          setCategories(Array.isArray(catRes.data.categories) ? catRes.data.categories : []);
        }
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    loadCategories();
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      if (isSeller) {
        const res = await axios.get('/api/products/mine', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProducts(res.data);
      } else {
        const res = await axios.get('/api/products');
        setProducts(res.data);
      }
    } catch (err) {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [isSeller, token]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const fetchPreviousProducts = async () => {
      if (!isSeller || !showPreviousProducts) return;
      
      setLoadingPrevious(true);
      try {
        const res = await axios.get('/api/products/seller/sold-products', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPreviousProducts(res.data);
      } catch (err) {
        console.error('Failed to load previous products:', err);
      } finally {
        setLoadingPrevious(false);
      }
    };
    fetchPreviousProducts();
  }, [showPreviousProducts, isSeller, token]);

  const { socket } = useSocket();
  useEffect(() => {
    if (!socket) return;

    const handleProductCreated = (product) => {
      if (isSeller) {
        const sellerId = product.seller?._id || product.seller;
        if (sellerId === user?.id) {
          setProducts(prev => {
            const exists = prev.find(p => p._id === product._id);
            if (exists) return prev;
            return [product, ...prev];
          });
        }
      } else {
        if ((product.status === 'active' || !product.status) && 
            product.status !== 'archived' && 
            (product.stock === undefined || product.stock > 0)) {
          setProducts(prev => {
            const exists = prev.find(p => p._id === product._id);
            if (exists) return prev;
            return [product, ...prev];
          });
        }
      }
    };

    const handleProductUpdated = (product) => {
      if (isSeller) {
        const sellerId = product.seller?._id || product.seller;
        if (sellerId === user?.id) {
          setProducts(prev => prev.map(p => p._id === product._id ? product : p));
        }
      } else {
        if ((product.status === 'active' || !product.status) && 
            product.status !== 'archived' && 
            (product.stock === undefined || product.stock > 0)) {
          setProducts(prev => prev.map(p => p._id === product._id ? product : p));
        } else {
          setProducts(prev => prev.filter(p => p._id !== product._id));
        }
      }
    };

    const handleProductDeleted = (productId) => {
      setProducts(prev => prev.filter(p => p._id !== productId));
    };

    socket.on('product-created', handleProductCreated);
    socket.on('product-updated', handleProductUpdated);
    socket.on('product-deleted', handleProductDeleted);

    return () => {
      socket.off('product-created', handleProductCreated);
      socket.off('product-updated', handleProductUpdated);
      socket.off('product-deleted', handleProductDeleted);
    };
  }, [socket, isSeller, user?.id]);

  const uniqueCategories = useMemo(() => {
    const productsToUse = showPreviousProducts ? previousProducts : products;
    const cats = productsToUse
      .map(p => p.category)
      .filter(cat => cat && cat.trim() !== '')
      .map(cat => cat.trim());
    return [...new Set(cats)].sort();
  }, [products, previousProducts, showPreviousProducts]);

  const uniqueSpecies = useMemo(() => {
    const productsToUse = showPreviousProducts ? previousProducts : products;
    const species = productsToUse
      .map(p => p.species)
      .filter(sp => sp && sp.trim() !== '')
      .map(sp => sp.trim());
    return [...new Set(species)].sort();
  }, [products, previousProducts, showPreviousProducts]);

  const filteredProducts = useMemo(() => {
    const productsToFilter = showPreviousProducts ? previousProducts : products;
    let filtered = productsToFilter;

    if (!isSeller) {
      filtered = filtered.filter(p => {
        const sellerId = p.seller?._id || p.seller;
        return !(sellerId && user?.id && sellerId === user?.id);
      });
    }

    if (selectedCategory) {
      filtered = filtered.filter(p => {
        const productCategory = (p.category || '').toLowerCase().trim();
        return productCategory.includes(selectedCategory.toLowerCase().trim());
      });
    }

    if (selectedSpecies) {
      filtered = filtered.filter(p => {
        const productSpecies = (p.species || '').toLowerCase().trim();
        return productSpecies.includes(selectedSpecies.toLowerCase().trim());
      });
    }

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(p => {
        return (
          (p.name || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q)
        );
      });
    }

    if (!isSeller) {
      filtered = filtered.filter(p => {
        return (p.status === 'active' || !p.status) && 
               p.status !== 'archived' && 
               (p.stock === undefined || p.stock > 0);
      });
    }

    return filtered;
  }, [products, previousProducts, showPreviousProducts, selectedCategory, selectedSpecies, search, isSeller, user?.id]);

  const handleEdit = useCallback(async (product) => {
    setEditId(product._id);
    try {
      const res = await axios.get(`/api/products/${product._id}/edit`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const rawProduct = res.data;
      setFormData({
        name: rawProduct.name || '',
        category: rawProduct.category || '',
        species: rawProduct.species || '',
        price: rawProduct.price || '',
        stock: rawProduct.stock || '',
        description: rawProduct.description || '',
        images: Array.isArray(rawProduct.images) ? rawProduct.images : (rawProduct.images ? [rawProduct.images] : []),
        expiry: rawProduct.expiry || ''
      });
      setShowAddForm(true);
    } catch (err) {
      console.error('Error loading product for edit:', err);
      toast.error('Failed to load product data for editing');
      setFormData({
        name: product.name || '',
        category: product.category || '',
        species: product.species || '',
        price: product.price || '',
        stock: product.stock || '',
        description: product.description || '',
        images: Array.isArray(product.images) ? product.images : (product.images ? [product.images] : []),
        expiry: product.expiry || ''
      });
      setShowAddForm(true);
    }
  }, [token]);

  useEffect(() => {
    if (isSeller) {
      window.productEditHandler = handleEdit;
    }
    return () => {
      delete window.productEditHandler;
    };
  }, [isSeller, handleEdit]);

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setDeleting(productId);
    try {
      await axios.delete(`/api/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(products.filter(p => p._id !== productId));
      toast.success('Product deleted successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product');
    } finally {
      setDeleting(null);
    }
  };

  const handleImageUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    try {
      const formDataObj = new FormData();
      files.forEach(file => {
        formDataObj.append('images', file);
      });

      const res = await axios.post('/api/upload', formDataObj, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });

      const data = res.data;
      let newUrls = [];
      if (data.imageUrls && Array.isArray(data.imageUrls)) {
        newUrls = data.imageUrls;
      } else if (data.imageUrl) {
        newUrls = [data.imageUrl];
      } else {
        throw new Error('Unexpected upload response');
      }

      setFormData(prev => ({
        ...prev,
        images: [...(prev.images || []), ...newUrls]
      }));
      toast.success(`Successfully uploaded ${newUrls.length} image(s)!`);
      setImageFile(null);
    } catch (err) {
      console.error('Image upload failed:', err?.response?.data || err.message);
      toast.error(`Failed to upload images: ${err?.response?.data?.error || err.message}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setCreateError('');

    try {
      const payload = {
        name: formData.name,
        category: formData.category,
        species: formData.species,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock, 10),
        description: formData.description,
        images: Array.isArray(formData.images) ? formData.images : (formData.images ? [formData.images] : []),
        expiry: formData.expiry || undefined
      };

      if (editId) {
        await axios.put(`/api/products/${editId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        await fetchProducts();
        toast.success('Product updated successfully');
      } else {
        await axios.post('/api/products', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        await fetchProducts();
        toast.success('Product created successfully');
      }

      setFormData({
        name: '',
        category: '',
        species: '',
        price: '',
        stock: '',
        description: '',
        images: [],
        expiry: ''
      });
      setImageFile(null);
      setShowAddForm(false);
      setEditId(null);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to save product';
      setCreateError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleAddToCart = (product) => {
    if (!token) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }
    addToCart(product);
    toast.success(`${product.name} added to cart!`);
  };

  const resetForm = useCallback(() => {
    setFormData({
      name: '',
      category: '',
      species: '',
      price: '',
      stock: '',
      description: '',
      images: [],
      expiry: ''
    });
    setImageFile(null);
    setEditId(null);
    setShowAddForm(false);
  }, []);

  const openAddForm = useCallback(() => {
    resetForm();
    setShowAddForm(true);
  }, [resetForm]);

  return {
    // State
    descCard,
    setDescCard,
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    selectedSpecies,
    setSelectedSpecies,
    products,
    loading,
    error,
    showPreviousProducts,
    setShowPreviousProducts,
    previousProducts,
    loadingPrevious,
    showAddForm,
    setShowAddForm,
    editId,
    deleting,
    saving,
    categories,
    formData,
    setFormData,
    imageFile,
    setImageFile,
    createError,
    isSeller,
    uniqueCategories,
    uniqueSpecies,
    filteredProducts,
    // Handlers
    fetchProducts,
    handleEdit,
    handleDelete,
    handleImageUpload,
    handleSubmit,
    handleAddToCart,
    resetForm,
    openAddForm
  };
};


