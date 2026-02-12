import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram } from 'react-icons/fa';

const LandingFooter = () => {
  const navigate = useNavigate();

  const handleNavigation = (path, requiresAuth = false) => {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const token = localStorage.getItem('token');
    
    if (requiresAuth && (!user || !token)) {
      navigate('/login');
      return;
    }
    
    navigate(path);
  };

  return (
    <footer className="py-12 border-t border-gray-300" style={{ backgroundColor: '#D4A824', borderTopLeftRadius: '100px', borderTopRightRadius: '100px' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-white font-bold mb-4 text-lg" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>Pet Services</h3>
            <ul className="space-y-2">
              <li><span onClick={() => handleNavigation('/store')} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Shop Pet Products</span></li>
              <li><span onClick={() => handleNavigation('/vets')} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Find Veterinarians</span></li>
              <li><span onClick={() => handleNavigation('/adoption')} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Pet Adoption</span></li>
              <li><span onClick={() => handleNavigation('/lostfound')} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Lost & Found</span></li>
              <li><span onClick={() => handleNavigation('/services')} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Pet Care Services</span></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold mb-4 text-lg" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>For Pet Owners</h3>
            <ul className="space-y-2">
              <li><span onClick={() => handleNavigation('/store')} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Browse Products</span></li>
              <li><span onClick={() => handleNavigation('/my-appointments', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Book Appointment</span></li>
              <li><span onClick={() => handleNavigation('/buyer-dashboard', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>My Orders</span></li>
              <li><span onClick={() => handleNavigation('/vet/pet-health', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Pet Health Records</span></li>
              <li><Link to="/register?role=buyer" className="text-white/90 hover:text-white transition-colors" style={{ fontFamily: "'Baloo 2', cursive" }}>Sign Up as Owner</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold mb-4 text-lg" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>For Sellers & Vets</h3>
            <ul className="space-y-2">
              <li><Link to="/register?role=seller" className="text-white/90 hover:text-white transition-colors" style={{ fontFamily: "'Baloo 2', cursive" }}>Become a Seller</Link></li>
              <li><Link to="/vet/register" className="text-white/90 hover:text-white transition-colors" style={{ fontFamily: "'Baloo 2', cursive" }}>Join as Veterinarian</Link></li>
              <li><span onClick={() => handleNavigation('/seller-dashboard', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Seller Dashboard</span></li>
              <li><span onClick={() => handleNavigation('/vet-dashboard', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Vet Dashboard</span></li>
              <li><span onClick={() => handleNavigation('/login', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Help & Support</span></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold mb-4 text-lg" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>Company</h3>
            <ul className="space-y-2">
              <li><span onClick={() => handleNavigation('/login', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>About PetConnect</span></li>
              <li><Link to="/contact" className="text-white/90 hover:text-white transition-colors" style={{ fontFamily: "'Baloo 2', cursive" }}>Contact Us</Link></li>
              <li><Link to="/faq" className="text-white/90 hover:text-white transition-colors" style={{ fontFamily: "'Baloo 2', cursive" }}>FAQs</Link></li>
            </ul>
            <div className="mt-6 flex items-center space-x-4">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-white/90 hover:text-white transition-colors">
                <FaFacebook className="w-6 h-6" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-white/90 hover:text-white transition-colors">
                <FaTwitter className="w-6 h-6" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-white/90 hover:text-white transition-colors">
                <FaInstagram className="w-6 h-6" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/30 pt-8 text-center text-sm text-white/80">
          <p style={{ fontFamily: "'Baloo 2', cursive" }}>&copy; {new Date().getFullYear()} PetConnect. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;


