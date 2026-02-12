import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaPaw } from 'react-icons/fa';
import { MdMenu, MdClose, MdArrowUpward } from 'react-icons/md';

const FAQ = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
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

  const faqs = [
    {
      question: "How do I register as a Pet Owner?",
      answer: "Click on 'Sign Up' in the navigation bar, select 'I'm a Pet Owner' option, fill in your details, and verify your email to complete registration."
    },
    {
      question: "How can I book an appointment with a veterinarian?",
      answer: "Navigate to the 'Vets' section, browse available veterinarians, select a vet, choose your preferred date and time, and confirm your appointment booking."
    },
    {
      question: "Can I track my pet's health records?",
      answer: "Yes! Once you book appointments with veterinarians, all health records, prescriptions, and medical history are automatically saved and accessible in your dashboard under 'Pet Health Records'."
    },
    {
      question: "How do I list my products as a Seller?",
      answer: "After registering as a seller, go to your Seller Dashboard, click 'Add Product', fill in product details including images, price, and description, then publish your listing."
    },
    {
      question: "What commission does PetConnect charge sellers?",
      answer: "PetConnect charges a small transaction fee on each sale. The exact percentage is displayed in your seller dashboard and varies based on your seller tier and subscription plan."
    },
    {
      question: "How do I manage orders and inquiries as a Seller?",
      answer: "All orders and customer inquiries appear in your Seller Dashboard. You can update order status, respond to inquiries, manage inventory, and track your sales analytics from one place."
    },
    {
      question: "How do I register as a Veterinarian?",
      answer: "Click on 'Join as Veterinarian' or navigate to the vet registration page, provide your professional credentials, license information, and clinic details to complete your profile verification."
    },
    {
      question: "How can I manage my appointments and clients?",
      answer: "Access your Vet Dashboard to view all scheduled appointments, manage your calendar, view client pet health records, prescribe medications, and communicate with pet owners."
    },
    {
      question: "Can I set my own consultation fees?",
      answer: "Yes! As a veterinarian, you have full control over your consultation fees. Set different rates for different types of consultations (regular checkups, emergency visits, etc.) in your profile settings."
    },
    {
      question: "What are the admin's responsibilities on PetConnect?",
      answer: "Admins manage user accounts (vets, sellers, buyers), review verification requests, handle shadow ban requests, monitor platform activity, and ensure platform security and compliance."
    },
    {
      question: "How do I verify new sellers and veterinarians?",
      answer: "Navigate to the Admin Dashboard, go to 'Verification Requests', review submitted documents and credentials, and approve or reject verification requests with appropriate feedback."
    },
    {
      question: "How do I handle user queries and shadow ban requests?",
      answer: "Access the 'Queries' section in your Admin Dashboard to review user resolution requests, check their status, approve or reject requests, and communicate with users about their account status."
    }
  ];

  // Split FAQs into two columns
  const leftColumn = faqs.slice(0, 6);
  const rightColumn = faqs.slice(6);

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

      {/* FAQ Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Main Heading */}
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-12 text-black" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>
          Frequently Asked Questions
        </h1>

        {/* FAQ Grid - Two Columns */}
        <div className="grid md:grid-cols-2 gap-8 md:gap-12">
          {/* Left Column */}
          <div className="space-y-8">
            {leftColumn.map((faq, index) => (
              <div key={index} className="space-y-3">
                <h2 className="text-xl md:text-2xl font-bold text-black" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>
                  {faq.question}
                </h2>
                {Array.isArray(faq.answer) ? (
                  <ul className="space-y-2 text-gray-700">
                    {faq.answer.map((item, idx) => (
                      <li key={idx} className="flex items-start">
                        <span className="mr-2">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-700 leading-relaxed">
                    {faq.answer}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {rightColumn.map((faq, index) => (
              <div key={index} className="space-y-3">
                <h2 className="text-xl md:text-2xl font-bold text-black" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>
                  {faq.question}
                </h2>
                {Array.isArray(faq.answer) ? (
                  <ul className="space-y-2 text-gray-700">
                    {faq.answer.map((item, idx) => (
                      <li key={idx} className="flex items-start">
                        <span className="mr-2">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-700 leading-relaxed">
                    {faq.answer}
                  </p>
                )}
              </div>
            ))}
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
                <li><span onClick={() => handleNavigation('/login', true)} className="text-white/90 hover:text-white transition-colors cursor-pointer">Contact Us</span></li>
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

export default FAQ;

