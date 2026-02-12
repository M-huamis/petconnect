import React from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCart } from '../contexts/CartContext';

const Cart = () => {
  const navigate = useNavigate();
  const { cart, removeFromCart, changeQuantity, checkout } = useCart();

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-yellow-800 mb-8">Your Cart</h1>
      
      {cart.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">Your cart is empty.</div>
          <a href="/store" className="inline-block px-6 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700">
            Continue Shopping
          </a>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <ul className="divide-y divide-gray-200">
              {cart.map((item, idx) => (
                <li key={idx} className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-md border bg-yellow-50 flex items-center justify-center text-2xl">
                    {item.type === 'pet' ? '🐾' : '🛒'}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">
                      {item.name}
                      {item.type === 'pet' && <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">Pet</span>}
                    </div>
                    <div className="text-sm text-gray-500">
                      Rs {item.price} {item.type === 'pet' ? '' : 'each'}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {item.type === 'product' && item.stock !== undefined && (
                      <span className="text-xs text-gray-500">
                        Stock: {item.stock}
                      </span>
                    )}
                    <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                      <button
                        className="w-8 h-8 flex items-center justify-center rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={() => changeQuantity(item.productId || item.petId, -1)}
                        disabled={item.quantity <= 1}
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        className="w-8 h-8 flex items-center justify-center rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={() => changeQuantity(item.productId || item.petId, 1)}
                        disabled={item.type === 'product' && item.stock !== undefined && item.quantity >= item.stock}
                      >
                        +
                      </button>
                    </div>
                    <div className="font-semibold text-gray-900 w-24 text-right">
                      Rs {(item.price * item.quantity).toFixed(2)}
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId || item.petId)}
                      className="text-red-600 hover:text-red-800 p-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="mt-8 bg-gray-50 rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-lg font-semibold text-gray-900">
                Rs {cart.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)}
              </span>
            </div>
            <button
              onClick={async () => {
                try {
                  // Check if cart has products - navigate to delivery details for first product
                  const products = cart.filter(c => c.productId && c.type === 'product');
                  if (products.length > 0) {
                    // Navigate to delivery details for the first product
                    // We need to fetch the full product details first
                    const token = localStorage.getItem('token');
                    try {
                      const productRes = await fetch(`/api/products/${products[0].productId}`, {
                        headers: token ? { Authorization: `Bearer ${token}` } : {}
                      });
                      if (productRes.ok) {
                        const productData = await productRes.json();
                        navigate('/delivery-details', { 
                          state: { 
                            product: productData,
                            cartItem: products[0] // Pass cart item with quantity
                          } 
                        });
                        return;
                      }
                    } catch (err) {
                      console.error('Failed to fetch product:', err);
                    }
                  }
                  
                  // For pets, use existing checkout flow
                  await checkout();
                  toast.success('Order placed successfully!');
                  // Redirect to thank you page
                  navigate('/thank-you', { 
                    state: { 
                      orderType: 'pet',
                      itemName: 'Your items'
                    } 
                  });
                } catch (err) {
                  toast.error(err.message || 'Failed to complete checkout');
                }
              }}
              className="w-full py-3 px-4 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 font-medium"
            >
              Proceed to Checkout
            </button>
            <a
              href="/store"
              className="mt-4 block text-center text-yellow-600 hover:text-yellow-700"
            >
              Continue Shopping
            </a>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;