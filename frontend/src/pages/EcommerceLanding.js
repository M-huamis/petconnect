import React from 'react';
import { useLanding } from '../hooks/landing/useLanding';
import LandingNavbar from '../components/landing/LandingNavbar';
import HeroCarousel from '../components/landing/HeroCarousel';
import HeroBanner from '../components/landing/HeroBanner';
import FeaturesSection from '../components/landing/FeaturesSection';
import PetCareSection from '../components/landing/PetCareSection';
import AboutSection from '../components/landing/AboutSection';
import LandingFooter from '../components/landing/LandingFooter';

const EcommerceLanding = () => {
  useLanding();

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-yellow-100 to-orange-50">
      <LandingNavbar />
      <HeroCarousel />
      <HeroBanner />
      <FeaturesSection />
      <PetCareSection />
      <AboutSection />
      <LandingFooter />
    </div>
  );
};

export default EcommerceLanding;
