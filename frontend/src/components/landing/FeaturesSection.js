import React from 'react';
import { Link } from 'react-router-dom';
import { MdShoppingBag, MdStore, MdLocalHospital, MdCheckCircle } from 'react-icons/md';

const FeaturesSection = () => (
  <section id="features" className="py-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="text-3xl md:text-4xl font-extrabold mb-12 text-center" style={{ fontFamily: "'Anton', sans-serif", fontWeight: 400, color: '#333333', letterSpacing: '2px', textTransform: 'uppercase' }}>Platform Features for Everyone</h2>
      
      <div className="grid md:grid-cols-3 gap-8">
        <div className="p-8 shadow-lg" style={{ borderRadius: '40px', backgroundColor: '#FAFAFA' }}>
          <div className="flex items-center justify-start mb-6">
            <div className="w-14 h-14 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
              <MdShoppingBag className="text-2xl text-yellow-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>For Pet Owners</h3>
          </div>
          <ul className="space-y-4">
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Shop premium pet products</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Book vet appointments</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Find pets for adoption</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Access pet care services</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Track lost and found pets</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Manage orders and delivery</span>
            </li>
          </ul>
          <div className="mt-6 flex justify-center">
            <Link
              to="/register?role=buyer"
              className="inline-block text-gray-900 font-semibold px-4 py-2 text-sm transition-colors"
              style={{ borderRadius: '25px', backgroundColor: '#FEF3C7', fontFamily: "'Baloo 2', cursive" }}
            >
              Join as Pet Owner
            </Link>
          </div>
        </div>

        <div className="p-8 shadow-lg" style={{ borderRadius: '40px', backgroundColor: '#FAFAFA' }}>
          <div className="flex items-center justify-start mb-6">
            <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mr-4">
              <MdStore className="text-2xl text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>For Sellers</h3>
          </div>
          <ul className="space-y-4">
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>List and sell pet products online</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Advertise pets for sale or adoption</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Offer pet care services and bookings</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Manage inquiries and orders easily</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Reach thousands of pet owners</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Track sales and analytics dashboard</span>
            </li>
          </ul>
          <div className="mt-6 flex justify-center">
            <Link
              to="/register?role=seller"
              className="inline-block text-gray-900 font-semibold px-4 py-2 text-sm transition-colors"
              style={{ borderRadius: '25px', backgroundColor: '#FEF3C7', fontFamily: "'Baloo 2', cursive" }}
            >
              Start Selling
            </Link>
          </div>
        </div>

        <div className="p-8 shadow-lg" style={{ borderRadius: '40px', backgroundColor: '#FAFAFA' }}>
          <div className="flex items-center justify-start mb-6">
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mr-4">
              <MdLocalHospital className="text-2xl text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>For Veterinarians</h3>
          </div>
          <ul className="space-y-4">
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Manage appointments</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Track pet health records</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Build professional profile</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Connect with pet owners</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Prescribe medications</span>
            </li>
            <li className="flex items-start">
              <MdCheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0 text-xl" />
              <span className="text-gray-900 font-bold text-left" style={{ fontFamily: "'Baloo 2', cursive" }}>Access veterinary tools</span>
            </li>
          </ul>
          <div className="mt-6 flex justify-center">
            <Link
              to="/vet/register"
              className="inline-block text-gray-900 font-semibold px-4 py-2 text-sm transition-colors"
              style={{ borderRadius: '25px', backgroundColor: '#FEF3C7', fontFamily: "'Baloo 2', cursive" }}
            >
              Join as Veterinarian
            </Link>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default FeaturesSection;


