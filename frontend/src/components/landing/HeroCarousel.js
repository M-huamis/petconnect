import React from 'react';
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
import { useCarousel } from '../../hooks/landing/useCarousel';
import { CAROUSEL_SLIDES } from '../../utils/landing/landingConstants';

const HeroCarousel = () => {
  const { currentSlide, nextSlide, prevSlide, goToSlide } = useCarousel(CAROUSEL_SLIDES.length);


  return (
    <section className="w-full mt-6 md:mt-8 pt-16">
      <div className="w-full px-4 md:px-6">
        <div className="relative overflow-hidden w-full">
          <div className="relative h-[500px] md:h-[600px] w-full" style={{ borderRadius: '150px', overflow: 'hidden' }}>
            {CAROUSEL_SLIDES.map((slide, index) => (
              <div
                key={index}
                className={`absolute inset-0 transition-opacity duration-1000 ${
                  index === currentSlide ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div className="relative h-full w-full" style={{ backgroundColor: '#FFCB2E' }}>
                  <div className="h-full w-full grid md:grid-cols-2 gap-0">
                    {/* Image on Left */}
                    <div className="relative h-full w-full flex items-center justify-center overflow-hidden">
                      <img
                        src={encodeURI(slide.image)}
                        alt={slide.heading}
                        className="w-full h-full object-cover transition-opacity duration-1000"
                        style={{ objectPosition: 'center center' }}
                        loading="eager"
                        decoding="async"
                        fetchpriority="high"
                      />
                    </div>
                    {/* Text on Right */}
                    <div className="flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8">
                      <h2 
                        className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-extrabold mb-4 leading-tight text-white"
                        style={{ 
                          fontFamily: "'Anton', sans-serif",
                          fontWeight: 400,
                          letterSpacing: '2px',
                          textTransform: 'uppercase',
                          textShadow: '2px 2px 8px rgba(0,0,0,0.3), 0 0 20px rgba(0,0,0,0.2)',
                          lineHeight: '1.3',
                          maxWidth: '100%'
                        }}
                      >
                        {slide.heading}
                      </h2>
                      <p className={`text-lg md:text-xl max-w-2xl ${
                        index === 0 ? 'text-white/95 drop-shadow-lg' : 'text-gray-800'
                      }`}>
                        {slide.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={prevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-yellow-200/50 hover:bg-yellow-200/70 text-gray-800 p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110 z-10"
              aria-label="Previous slide"
            >
              <MdChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-yellow-200/50 hover:bg-yellow-200/70 text-gray-800 p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110 z-10"
              aria-label="Next slide"
            >
              <MdChevronRight className="w-6 h-6" />
            </button>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
              {CAROUSEL_SLIDES.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentSlide
                      ? 'bg-yellow-400/70 w-8'
                      : 'bg-yellow-200/40 hover:bg-yellow-200/60'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroCarousel;


