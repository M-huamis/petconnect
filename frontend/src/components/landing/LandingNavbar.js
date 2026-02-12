import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPaw } from 'react-icons/fa';
import { MdMenu, MdClose } from 'react-icons/md';

const LandingNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="landing-navbar fixed top-0 left-0 right-0 z-50 border-b border-gray-200 shadow-sm" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 999, backgroundColor: '#ffffff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link to="/" className="flex items-center">
              <FaPaw className="text-black text-3xl" style={{ transform: 'rotate(-15deg)' }} />
              <span className="ml-1 text-xl font-extrabold text-black" style={{ fontFamily: "'Baloo 2', cursive" }}>PetConnect</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <Link to="/landing" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors" style={{ fontFamily: "'Baloo 2', cursive" }}>Home</Link>
            <a href="#features" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Features</a>
            <a href="#about" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>About</a>
            <Link to="/faq" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors" style={{ fontFamily: "'Baloo 2', cursive" }}>FAQs</Link>
            <Link to="/contact" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors" style={{ fontFamily: "'Baloo 2', cursive" }}>Contact</Link>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-3">
              <Link
                to="/login"
                className="text-gray-700 hover:text-yellow-600 font-medium transition-colors px-4 py-2 rounded-lg hover:bg-yellow-50"
                style={{ fontFamily: "'Baloo 2', cursive" }}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold px-6 py-2 rounded-lg transition-colors shadow-md hover:shadow-lg"
                style={{ fontFamily: "'Baloo 2', cursive" }}
              >
                Sign Up
              </Link>
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-600"
            >
              {mobileMenuOpen ? <MdClose className="w-6 h-6" /> : <MdMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-4 space-y-3">
            <Link to="/landing" className="block text-gray-700 hover:text-yellow-600 font-medium" style={{ fontFamily: "'Baloo 2', cursive" }}>Home</Link>
            <a href="#features" className="block text-gray-700 hover:text-yellow-600 font-medium cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>Features</a>
            <a href="#about" className="block text-gray-700 hover:text-yellow-600 font-medium cursor-pointer" style={{ fontFamily: "'Baloo 2', cursive" }}>About</a>
            <Link to="/faq" className="block text-gray-700 hover:text-yellow-600 font-medium" style={{ fontFamily: "'Baloo 2', cursive" }}>FAQs</Link>
            <Link to="/contact" className="block text-gray-700 hover:text-yellow-600 font-medium" style={{ fontFamily: "'Baloo 2', cursive" }}>Contact</Link>
            <div className="pt-4 border-t border-gray-200 space-y-3">
              <Link
                to="/login"
                className="block text-gray-700 hover:text-yellow-600 font-medium text-center py-2 px-4 rounded-lg hover:bg-yellow-50"
                style={{ fontFamily: "'Baloo 2', cursive" }}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="block bg-yellow-500 hover:bg-yellow-600 text-white font-semibold text-center py-2 px-4 rounded-lg transition-colors"
                style={{ fontFamily: "'Baloo 2', cursive" }}
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default LandingNavbar;


