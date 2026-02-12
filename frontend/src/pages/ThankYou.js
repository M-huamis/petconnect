import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MdCheckCircle, MdShoppingBag, MdHome } from 'react-icons/md';

const ThankYou = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { orderType, itemName } = location.state || {};
  
  // Get user role to determine correct dashboard
  const user = JSON.parse(localStorage.getItem('user')) || null;
  const userRole = user?.role?.toLowerCase();

  // Navigate to correct dashboard based on user role
  const handleGoToDashboard = () => {
    if (userRole === 'seller') {
      navigate('/seller-dashboard');
    } else if (userRole === 'vet') {
      navigate('/vet-dashboard');
    } else if (userRole === 'buyer') {
      navigate('/buyer-dashboard');
    } else {
      // Default to buyer dashboard if role is not set
      navigate('/buyer-dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10" style={{ background: '#FAF9F6' }}>
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 text-center">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="h-24 w-24 rounded-full bg-green-100 flex items-center justify-center">
              <MdCheckCircle className="text-6xl text-green-600" />
            </div>
          </div>

          {/* Success Message */}
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Thank You!
          </h1>
          <p className="text-lg text-gray-600 mb-2">
            Your {orderType === 'product' ? 'order' : orderType === 'service' ? 'booking' : 'request'} has been placed successfully.
          </p>
          {itemName && (
            <p className="text-gray-500 mb-8">
              {itemName}
            </p>
          )}
          <p className="text-gray-600 mb-8">
            The seller will contact you soon to confirm the details.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/store')}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-semibold transition-colors"
            >
              <MdShoppingBag className="text-xl" />
              Continue Shopping
            </button>
            <button
              onClick={handleGoToDashboard}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-semibold transition-colors"
            >
              <MdHome className="text-xl" />
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThankYou;



