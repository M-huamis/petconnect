import React from 'react';
import { MdRestaurantMenu, MdSpa, MdFitnessCenter } from 'react-icons/md';

const PET_CARE_ITEMS = [
  {
    icon: MdRestaurantMenu,
    title: 'Nutrition and Diet:',
    description: 'Feed your pet a balanced diet for energy and health. Choose the right food and portions, and offer healthy treats.'
  },
  {
    icon: MdSpa,
    title: 'Grooming and Hygiene',
    description: 'Keep your pet clean and comfy. Brush, bathe, and care for their teeth regularly.'
  },
  {
    icon: MdFitnessCenter,
    title: 'Exercise and Mental Stimulation',
    description: 'Make sure your pet stays active and happy. Play games and take them for regular walks.'
  }
];

const PetCareSection = () => (
  <section className="py-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-extrabold mb-4 text-center" style={{ fontFamily: "'Anton', sans-serif", fontWeight: 400, color: '#333333', letterSpacing: '2px', textTransform: 'uppercase' }}>
          Effective Pet Care At Home
        </h2>
      </div>
      
      <div className="grid md:grid-cols-3 gap-8">
        {PET_CARE_ITEMS.map((item, index) => {
          const Icon = item.icon;
          return (
            <div key={index} className="rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-yellow-50 via-yellow-100 to-orange-50" style={{ border: '2px solid #FFCB2E' }}>
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Icon className="text-4xl text-orange-500" />
                </div>
              </div>
              <h3 className="text-xl font-bold mb-3 text-center" style={{ color: '#E67E22', fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}>{item.title}</h3>
              <p className="text-gray-700 text-sm leading-relaxed text-center" style={{ fontFamily: "'Baloo 2', cursive" }}>
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

export default PetCareSection;


