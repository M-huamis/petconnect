import { useState, useEffect } from 'react';

export const useCarousel = (slidesLength, autoPlayInterval = 6000) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slidesLength);
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [slidesLength, autoPlayInterval]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slidesLength);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slidesLength) % slidesLength);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  return { currentSlide, nextSlide, prevSlide, goToSlide };
};


