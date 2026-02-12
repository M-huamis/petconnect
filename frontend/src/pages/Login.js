import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '', role: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRoleSelection, setShowRoleSelection] = useState(false);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [emailForRoleSelection, setEmailForRoleSelection] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('/api/auth/login', form);
      
      // Check if role selection is needed
      if (res.data.needsRoleSelection) {
        setAvailableRoles(res.data.availableRoles);
        setEmailForRoleSelection(res.data.email);
        setShowRoleSelection(true);
        setLoading(false);
        return;
      }

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      const role = res.data.user.role;
      if (role === 'vet') navigate('/vet-dashboard');
      else if (role === 'buyer') navigate('/buyer-dashboard');
      else if (role === 'seller') navigate('/seller-dashboard');
      else if (role === 'admin') navigate('/admin-dashboard');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      setShowRoleSelection(false);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSelect = async (selectedRole) => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('/api/auth/login', {
        ...form,
        role: selectedRole
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      const role = res.data.user.role;
      if (role === 'vet') navigate('/vet-dashboard');
      else if (role === 'buyer') navigate('/buyer-dashboard');
      else if (role === 'seller') navigate('/seller-dashboard');
      else if (role === 'admin') navigate('/admin-dashboard');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      setShowRoleSelection(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: `url('/loginpagebg.jpg')`,
        backgroundPosition: 'center',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Overlay with reduced opacity */}
      <div 
        className="absolute inset-0 bg-white"
        style={{ opacity: 0.15 }}
      ></div>

      {/* Login Form - Centered */}
      <div className="relative z-10 w-full max-w-md">
        <div className="w-full border-2 border-yellow-500 rounded-3xl p-8 bg-white shadow-2xl relative">
          {/* Back Icon - Top Right */}
          <Link 
            to="/landing" 
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center border-2 border-yellow-500 rounded-full hover:bg-yellow-50 transition-colors text-yellow-600"
            title="Back to home"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>

          {/* PetConnect Branding */}
          <div className="text-center mb-8">
            <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-2">
              PetConnect
            </h1>
            <p className="text-lg text-gray-700 font-medium">
              Your trusted pet care companion
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Role Selection (if multiple roles exist) */}
          {showRoleSelection && availableRoles.length > 0 && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 text-sm font-medium mb-3">
                Multiple accounts found for {emailForRoleSelection}. Please select a role:
              </p>
              <div className="space-y-2">
                {availableRoles.map((roleOption) => (
                  <button
                    key={roleOption.role}
                    onClick={() => handleRoleSelect(roleOption.role)}
                    disabled={loading}
                    className="w-full px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-left capitalize"
                  >
                    Continue as {roleOption.role} ({roleOption.name})
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  setShowRoleSelection(false);
                  setAvailableRoles([]);
                  setEmailForRoleSelection('');
                }}
                className="mt-3 text-sm text-yellow-700 hover:text-yellow-800 underline"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Login Form - Hide when role selection is shown */}
          {!showRoleSelection && (
            <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all bg-white text-gray-900 placeholder-gray-400"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label htmlFor="role" className="block text-sm font-semibold text-gray-700 mb-2">
                  Role
                </label>
                <select
                  id="role"
                  name="role"
                  required
                  value={form.role}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all bg-white text-gray-900"
                >
                  <option value="">Select your role</option>
                  <option value="buyer">Buyer</option>
                  <option value="seller">Seller</option>
                  <option value="vet">Veterinarian</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={form.password}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all bg-white text-gray-900 placeholder-gray-400"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </span>
              ) : (
                'Sign in'
              )}
            </button>
          </form>
          )}

          {/* Sign Up Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-yellow-600 hover:text-yellow-500">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
