import React from 'react';
import { Link } from 'react-router-dom';
import { MdShoppingBag, MdStore, MdLocalHospital } from 'react-icons/md';

const HeroBanner = () => (
  <section className="relative py-20 md:py-32">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-center">
        <div className="text-left">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-4" style={{ fontFamily: "'Playfair Display', serif", fontWeight: 900 }}>
            Your Complete Pet Care Platform
          </h1>
          <p className="text-lg md:text-xl text-gray-600 leading-relaxed" style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700 }}>
            Connect with trusted veterinarians, shop premium products, find pets for adoption, and access professional pet care services all in one place.
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Link
              to="/register?role=buyer"
              className="bg-white p-4 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center group cursor-pointer"
              style={{ borderRadius: '40px' }}
            >
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-yellow-200 transition-colors">
                <MdShoppingBag className="text-2xl text-yellow-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>I'm a Pet Owner</h3>
              <p className="text-sm text-gray-600 mb-2" style={{ fontFamily: "'Baloo 2', cursive" }}>Shop products, book vet appointments, find pets for adoption, and access pet care services</p>
              <span className="text-yellow-600 font-semibold text-sm group-hover:text-yellow-700">Get Started →</span>
            </Link>

            <Link
              to="/register?role=seller"
              className="bg-white p-4 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center group cursor-pointer"
              style={{ borderRadius: '40px' }}
            >
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-200 transition-colors">
                <MdStore className="text-2xl text-blue-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>I'm a Seller</h3>
              <p className="text-sm text-gray-600 mb-2" style={{ fontFamily: "'Baloo 2', cursive" }}>List your products, pets, and services. Reach thousands of pet owners and grow your business</p>
              <span className="text-blue-600 font-semibold text-sm group-hover:text-blue-700">Start Selling →</span>
            </Link>
          </div>

          <Link
            to="/vet/register"
            className="bg-white p-4 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center group cursor-pointer block"
            style={{ borderRadius: '40px' }}
          >
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-green-200 transition-colors">
              <MdLocalHospital className="text-2xl text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>I'm a Veterinarian</h3>
            <p className="text-sm text-gray-600 mb-2" style={{ fontFamily: "'Baloo 2', cursive" }}>Manage appointments, track pet health records, and provide consultations to pet owners</p>
            <span className="text-green-600 font-semibold text-sm group-hover:text-green-700">Join as Vet →</span>
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default HeroBanner;


