import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Lazy load all pages for better performance and code splitting
const VetDashboard = lazy(() => import('../pages/VetDashboard'));
const PetList = lazy(() => import('../pages/PetList'));
const PetDetail = lazy(() => import('../pages/PetDetail'));
const ProductDetail = lazy(() => import('../pages/ProductDetail'));
const Adoption = lazy(() => import('../pages/Adoption'));
const Store = lazy(() => import('../pages/Store'));
const Cart = lazy(() => import('../pages/Cart'));
const Services = lazy(() => import('../pages/Services'));
const Vets = lazy(() => import('../pages/Vets'));
const Chatbot = lazy(() => import('../pages/Chatbot'));
const LostFound = lazy(() => import('../pages/LostFound'));
const MyAppointments = lazy(() => import('../pages/MyAppointments'));
const VetRegistrationForm = lazy(() => import('../pages/VetRegistrationForm'));
const VetDirectory = lazy(() => import('../pages/VetDirectory'));
const VetProfile = lazy(() => import('../pages/VetProfile'));
const VetAppointmentsManagement = lazy(() => import('../pages/VetAppointmentsManagement'));
const VetClientsList = lazy(() => import('../pages/VetClientsList'));
const VetProfileSettings = lazy(() => import('../pages/VetProfileSettings'));
const VetPetHealthMonitor = lazy(() => import('../pages/VetPetHealthMonitor'));
const DeliveryDetailsForm = lazy(() => import('../pages/DeliveryDetailsForm'));
const ThankYou = lazy(() => import('../pages/ThankYou'));
const EcommerceLanding = lazy(() => import('../pages/EcommerceLanding'));
const FAQ = lazy(() => import('../pages/FAQ'));
const Contact = lazy(() => import('../pages/Contact'));
const AdminDashboard = lazy(() => import('../pages/AdminDashboard'));
const AdminVets = lazy(() => import('../pages/AdminVets'));
const AdminSellers = lazy(() => import('../pages/AdminSellers'));
const AdminBuyers = lazy(() => import('../pages/AdminBuyers'));
const AdminQueries = lazy(() => import('../pages/AdminQueries'));
const Login = lazy(() => import('../pages/Login'));
const Register = lazy(() => import('../pages/Register'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const BuyerDashboard = lazy(() => import('../pages/BuyerDashboard'));
const BuyerInquiries = lazy(() => import('../pages/BuyerInquiries'));
const SellerDashboard = lazy(() => import('../pages/SellerDashboard'));
const SellerProductAdmin = lazy(() => import('../pages/SellerProductAdmin'));
const SellerPetAdmin = lazy(() => import('../pages/SellerPetAdmin'));
const SellerInquiries = lazy(() => import('../pages/SellerInquiries'));

// Loading component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-yellow-50 to-white">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-yellow-500 border-t-transparent mb-4"></div>
      <p className="text-lg text-yellow-800">Loading...</p>
    </div>
  </div>
);
// ... other imports ...
import MainLayout from '../components/MainLayout';

function ProtectedRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');
  const location = useLocation();
  if (!user || !token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}

function VetRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');
  if (!user || !token) return <Navigate to="/login" replace />;
  if ((user.role || '').toLowerCase() !== 'vet') return <Navigate to="/dashboard" replace />;
  return children;
}

function BuyerRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');
  if (!user || !token) return <Navigate to="/login" replace />;
  if ((user.role || '').toLowerCase() !== 'buyer') return <Navigate to="/dashboard" replace />;
  return children;
}

function SellerRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');
  if (!user || !token) return <Navigate to="/login" replace />;
  if ((user.role || '').toLowerCase() !== 'seller') return <Navigate to="/dashboard" replace />;
  return children;
}

function AdminRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');
  if (!user || !token) return <Navigate to="/login" replace />;
  if ((user.role || '').toLowerCase() !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

function DashboardRedirect() {
  const user = JSON.parse(localStorage.getItem('user'));
  const role = user?.role?.toLowerCase();
  
  if (role === 'buyer') {
    return <Navigate to="/buyer-dashboard" replace />;
  } else if (role === 'vet') {
    return <Navigate to="/vet-dashboard" replace />;
  } else if (role === 'seller') {
    return <Navigate to="/seller-dashboard" replace />;
  } else if (role === 'admin') {
    return <Navigate to="/admin-dashboard" replace />;
  }
  
  // For guests or unknown roles, show the generic dashboard
  return <Dashboard />;
}

const AppRoutes = () => (
  <Suspense fallback={<PageLoader />}>
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Navigate to="/landing" replace />} />
      <Route path="/landing" element={<EcommerceLanding />} />
      {/* Redirect old landingpage route to landing */}
      <Route path="/landingpage" element={<Navigate to="/landing" replace />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

    {/* Protected routes (with MainLayout) */}
    <Route
      path="/*"
      element={
        <MainLayout>
          <Routes>
            <Route path="dashboard" element={<DashboardRedirect />} />
            <Route path="vet-dashboard" element={<VetRoute><VetDashboard /></VetRoute>} />
            <Route path="vet/appointments" element={<VetRoute><VetAppointmentsManagement /></VetRoute>} />
            <Route path="vet/clients" element={<VetRoute><VetClientsList /></VetRoute>} />
            <Route path="vet/pet-health" element={<VetRoute><VetPetHealthMonitor /></VetRoute>} />
            <Route path="vet/profile-settings" element={<VetRoute><VetProfileSettings /></VetRoute>} />
            <Route path="buyer-dashboard" element={<BuyerRoute><BuyerDashboard /></BuyerRoute>} />
            <Route path="buyer/inquiries" element={<BuyerRoute><BuyerInquiries /></BuyerRoute>} />
            <Route path="seller-dashboard" element={<SellerRoute><SellerDashboard /></SellerRoute>} />
            <Route path="admin-dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="admin/vets" element={<AdminRoute><AdminVets /></AdminRoute>} />
            <Route path="admin/sellers" element={<AdminRoute><AdminSellers /></AdminRoute>} />
            <Route path="admin/buyers" element={<AdminRoute><AdminBuyers /></AdminRoute>} />
            <Route path="admin/queries" element={<AdminRoute><AdminQueries /></AdminRoute>} />
            <Route path="seller/products" element={<SellerRoute><SellerProductAdmin /></SellerRoute>} />
            <Route path="seller/pets" element={<SellerRoute><SellerPetAdmin /></SellerRoute>} />
            <Route path="seller/inquiries" element={<SellerRoute><SellerInquiries /></SellerRoute>} />
            <Route path="pets" element={<PetList />} />
            <Route path="pets/:id" element={<PetDetail />} />
            <Route path="products/:id" element={<ProductDetail />} />
            <Route path="delivery-details" element={<ProtectedRoute><DeliveryDetailsForm /></ProtectedRoute>} />
            <Route path="thank-you" element={<ProtectedRoute><ThankYou /></ProtectedRoute>} />
            <Route path="adoption" element={<Adoption />} />
            <Route path="store" element={<Store />} />
            <Route path="cart" element={<Cart />} />
            <Route path="services" element={<Services />} />
            <Route path="vets" element={<Vets />} />
            <Route path="vet/register" element={<VetRegistrationForm />} />
            <Route path="vets-directory" element={<VetDirectory />} />
            <Route path="vet/:id" element={<VetProfile />} />
            <Route path="chatbot" element={<Chatbot />} />
            <Route path="lostfound" element={<LostFound />} />
            <Route path="my-appointments" element={<ProtectedRoute><MyAppointments /></ProtectedRoute>} />
          </Routes>
        </MainLayout>
      }
    />
    </Routes>
  </Suspense>
);

export default AppRoutes;