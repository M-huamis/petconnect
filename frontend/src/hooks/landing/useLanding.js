import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const useLanding = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const token = localStorage.getItem('token');
    
    if (user && token) {
      const role = user.role?.toLowerCase();
      if (role === 'buyer') {
        navigate('/buyer-dashboard', { replace: true });
      } else if (role === 'seller') {
        navigate('/seller-dashboard', { replace: true });
      } else if (role === 'vet') {
        navigate('/vet-dashboard', { replace: true });
      } else if (role === 'admin') {
        navigate('/admin-dashboard', { replace: true });
      }
    }
  }, [navigate]);
};


