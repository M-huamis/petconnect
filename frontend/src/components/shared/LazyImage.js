import React, { useState, useRef, useEffect, memo } from 'react';

/**
 * LazyImage - Optimized image component with lazy loading and error handling
 * Features:
 * - Lazy loading (only loads when in viewport)
 * - Image optimization (lazy loading, blur placeholder)
 * - Error handling with fallback
 * - Performance optimized
 */
const LazyImage = ({ 
  src, 
  alt = '', 
  className = '', 
  fallback = '/no-image-placeholder.png',
  loading = 'lazy',
  ...props 
}) => {
  const [imageSrc, setImageSrc] = useState(null);
  const [imageRef, setImageRef] = useState(null);
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const observerRef = useRef(null);

  useEffect(() => {
    let observer;

    if (imageRef && imageSrc === null) {
      // Use native lazy loading if supported, otherwise use IntersectionObserver
      if ('loading' in HTMLImageElement.prototype) {
        setImageSrc(src);
      } else {
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                setImageSrc(src);
                observerRef.current?.disconnect();
              }
            });
          },
          {
            threshold: 0.01,
            rootMargin: '50px',
          }
        );

        observer.observe(imageRef);
        observerRef.current = observer;
      }
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [imageRef, imageSrc, src]);

  const handleError = () => {
    if (!hasError && imageSrc !== fallback) {
      setHasError(true);
      setImageSrc(fallback);
    }
  };

  const handleLoad = () => {
    setIsLoaded(true);
  };

  return (
    <div className={`relative overflow-hidden ${className}`} style={props.style}>
      <img
        ref={setImageRef}
        src={imageSrc || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"%3E%3C/svg%3E'}
        alt={alt}
        loading={loading}
        onError={handleError}
        onLoad={handleLoad}
        className={`transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
      {!isLoaded && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
};

export default memo(LazyImage);

