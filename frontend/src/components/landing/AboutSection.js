import React from 'react';
import { MdPets, MdShield, MdCheckCircle } from 'react-icons/md';

const ABOUT_ITEMS = [
  { icon: MdPets, title: 'Trusted Platform', color: 'yellow' },
  { icon: MdShield, title: 'Secure & Safe', color: 'blue' },
  { icon: MdCheckCircle, title: 'Easy to Use', color: 'green' }
];

const AboutSection = () => (
  <section id="about" className="py-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-extrabold mb-4 text-center" style={{ fontFamily: "'Anton', sans-serif", fontWeight: 400, color: '#333333', letterSpacing: '2px', textTransform: 'uppercase' }}>About PetConnect</h2>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto" style={{ fontFamily: "'Baloo 2', cursive" }}>
          PetConnect is your one-stop platform for all pet care needs. We connect pet owners with trusted veterinarians, 
          provide access to premium pet products, facilitate pet adoptions, and offer comprehensive pet care services.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-8">
        {ABOUT_ITEMS.map((item, index) => {
          const Icon = item.icon;
          const bgColor = `${item.color}-100`;
          const iconColor = `${item.color}-600`;
          return (
            <div key={index} className="text-center">
              <div className={`w-16 h-16 bg-${bgColor} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <Icon className={`text-3xl text-${iconColor}`} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

export default AboutSection;


