import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaPaw } from 'react-icons/fa';
import { MdMenu, MdClose, MdArrowUpward, MdEmail, MdPhone, MdLocationOn } from 'react-icons/md';

const Contact = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const navigate = useNavigate();

  // Navigation handler that checks authentication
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

  // Scroll to top functionality
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Dummy form submission
    alert('Thank you for contacting us! We will get back to you soon.');
    setFormData({
      name: '',
      email: '',
      subject: '',
      message: ''
    });
  };

  const contactInfo = [
    {
      icon: <MdEmail className="w-6 h-6" />,
      title: "Email Us",
      content: "support@petconnect.com",
      subContent: "info@petconnect.com"
    },
    {
      icon: <MdPhone className="w-6 h-6" />,
      title: "Call Us",
      content: "+1 (555) 123-4567",
      subContent: "Mon-Fri: 9AM - 6PM"
    },
    {
      icon: <MdLocationOn className="w-6 h-6" />,
      title: "Visit Us",
      content: "123 Pet Care Street",
      subContent: "Lahore, Pakistan 54000"
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="landing-navbar sticky top-0 z-50 border-b border-gray-200 shadow-sm" style={{ position: 'sticky', top: 0, zIndex: 999, backgroundColor: '#ffffff' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left: Logo */}
            <div className="flex-shrink-0">
              <Link to="/" className="flex items-center">
                <FaPaw className="text-black text-3xl" style={{ transform: 'rotate(-15deg)' }} />
                <span className="ml-1 text-xl font-extrabold text-black">PetConnect</span>
              </Link>
            </div>

            {/* Center: Menu Links - Desktop */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/landing" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors">Home</Link>
              <a href="#features" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors cursor-pointer">Features</a>
              <a href="#about" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors cursor-pointer">About</a>
              <Link to="/faq" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors">FAQs</Link>
              <Link to="/contact" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors">Contact</Link>
            </div>

            {/* Right: Auth Links & Menu */}
            <div className="flex items-center space-x-4">
              {/* Login & Register - Desktop */}
              <div className="hidden md:flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-yellow-600 font-medium transition-colors px-4 py-2 rounded-lg hover:bg-yellow-50"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold px-6 py-2 rounded-lg transition-colors shadow-md hover:shadow-lg"
                >
                  Sign Up
                </Link>
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-gray-600"
              >
                {mobileMenuOpen ? <MdClose className="w-6 h-6" /> : <MdMenu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-4 space-y-3">
              <Link to="/landing" className="block text-gray-700 hover:text-yellow-600 font-medium">Home</Link>
              <a href="#features" className="block text-gray-700 hover:text-yellow-600 font-medium cursor-pointer">Features</a>
              <a href="#about" className="block text-gray-700 hover:text-yellow-600 font-medium cursor-pointer">About</a>
              <Link to="/faq" className="block text-gray-700 hover:text-yellow-600 font-medium">FAQs</Link>
              <Link to="/contact" className="block text-gray-700 hover:text-yellow-600 font-medium">Contact</Link>
              <div className="pt-4 border-t border-gray-200 space-y-3">
                <Link
                  to="/login"
                  className="block text-gray-700 hover:text-yellow-600 font-medium text-center py-2 px-4 rounded-lg hover:bg-yellow-50"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block bg-yellow-500 hover:bg-yellow-600 text-white font-semibold text-center py-2 px-4 rounded-lg transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Contact Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Main Heading */}
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-12 text-black" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>
          Contact Us
        </h1>

        {/* Contact Info Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {contactInfo.map((info, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-6 text-center hover:shadow-lg transition-shadow">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center text-white">
                  {info.icon}
                </div>
              </div>
              <h3 className="text-xl font-bold text-black mb-2" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>
                {info.title}
              </h3>
              <p className="text-gray-700 font-medium">{info.content}</p>
              <p className="text-gray-600 text-sm mt-1">{info.subContent}</p>
            </div>
          ))}
        </div>

        {/* Contact Form */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-gray-50 rounded-lg p-8 shadow-md">
            <h2 className="text-2xl font-bold text-black mb-6 text-center" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>
              Send us a Message
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-gray-700 font-medium mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-gray-700 font-medium mb-2">
                  Your Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-gray-700 font-medium mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                  placeholder="How can we help you?"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-gray-700 font-medium mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows="6"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 resize-none"
                  placeholder="Tell us about your inquiry..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-md hover:shadow-lg"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 w-12 h-12 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center shadow-lg transition-colors z-50"
          aria-label="Scroll to top"
        >
          <MdArrowUpward className="w-6 h-6 text-black" />
        </button>
      )}

      {/* Footer */}
      <footer className="py-12 border-t border-gray-300" style={{ backgroundColor: '#D4A824', borderTopLeftRadius: '100px', borderTopRightRadius: '100px' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            {/* Column 1: Pet Services */}
            <div>
              <h3 className="text-white font-bold mb-4 text-lg">Pet Services</h3>
              <ul className="space-y-2">
                <li><span onClick={() => handleNavigation('/store')} className="text-white/90 hover:text-white transition-colors cursor-pointer">Shop Pet Products</span></li>
                <li><span onClick={() => handleNavigation('/vets')} className="text-white/90 hover:text-white transition-colors cursor-pointer">Find Veterinarians</span></li>
                <li><span onClick={() => handleNavigation('/adoption')} className="text-white/90 hover:text-white transition-colors cursor-pointer">Pet Adoption</span></li>
                <li><span onClick={() => handleNavigation('/lostfound')} className="text-white/90 hover:text-white transition-colors cursor-pointer">Lost & Found</span></li>
                <li><span onClick={() => handleNavigation('/services')} className="text-white/90 hover:text-white transition-colors cursor-pointer">Pet Care Services</span></li>
              </ul>
            </div>

            {/* Column 2: For Pet Owners */}
            <div>
              <h3 className="text-white font-bold mb-4 text-lg">For Pet Owners</h3>
              <ul className="space-y-2">
                <li><span onClick={() => handleNavigation('/store')} className="text-white/90 hover:text-white transition-colors cursor-pointer">Browse Products</span></li>
                <li><span onClick={() => handleNavigation('/my-appointments', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer">Book Appointment</span></li>
                <li><span onClick={() => handleNavigation('/buyer-dashboard', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer">My Orders</span></li>
                <li><span onClick={() => handleNavigation('/vet/pet-health', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer">Pet Health Records</span></li>
                <li><Link to="/register?role=buyer" className="text-white/90 hover:text-white transition-colors">Sign Up as Owner</Link></li>
              </ul>
            </div>

            {/* Column 3: For Sellers & Vets */}
            <div>
              <h3 className="text-white font-bold mb-4 text-lg">For Sellers & Vets</h3>
              <ul className="space-y-2">
                <li><Link to="/register?role=seller" className="text-white/90 hover:text-white transition-colors">Become a Seller</Link></li>
                <li><Link to="/vet/register" className="text-white/90 hover:text-white transition-colors">Join as Veterinarian</Link></li>
                <li><span onClick={() => handleNavigation('/seller-dashboard', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer">Seller Dashboard</span></li>
                <li><span onClick={() => handleNavigation('/vet-dashboard', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer">Vet Dashboard</span></li>
                <li><span onClick={() => handleNavigation('/login', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer">Help & Support</span></li>
              </ul>
            </div>

            {/* Column 4: Company Info */}
            <div>
              <h3 className="text-white font-bold mb-4 text-lg">Company</h3>
              <ul className="space-y-2">
                <li><span onClick={() => handleNavigation('/login', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer">About PetConnect</span></li>
                <li><Link to="/contact" className="text-white/90 hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link to="/faq" className="text-white/90 hover:text-white transition-colors">FAQs</Link></li>
                <li><span onClick={() => handleNavigation('/login', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer">Privacy Policy</span></li>
                <li><span onClick={() => handleNavigation('/login', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer">Terms of Service</span></li>
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-white/30 pt-8 text-center text-sm text-white/80">
            <p>&copy; {new Date().getFullYear()} PetConnect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Contact;

