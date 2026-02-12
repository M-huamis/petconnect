import React, { useEffect } from 'react';

const Sparkle = () => {
  useEffect(() => {
    const sparkleStyle = `@keyframes sparkle {
      0%, 100% { opacity: 0; transform: scale(0.8) rotate(0deg); }
      10% { opacity: 1; transform: scale(1.2) rotate(10deg); }
      20% { opacity: 0; transform: scale(0.8) rotate(0deg); }
      100% { opacity: 0; }
    }`;
    
    if (typeof window !== 'undefined' && !document.getElementById('sparkle-style')) {
      const style = document.createElement('style');
      style.id = 'sparkle-style';
      style.innerHTML = sparkleStyle;
      document.head.appendChild(style);
    }
  }, []);

  return (
    <svg className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" width="24" height="24" viewBox="0 0 24 24" fill="none" style={{animation: 'sparkle 1.5s infinite'}}>
      <g filter="url(#filter0_d_1_2)"><path d="M12 2L13.09 8.26L19 9.27L14.5 13.14L15.82 19.02L12 15.77L8.18 19.02L9.5 13.14L5 9.27L10.91 8.26L12 2Z" fill="#facc15"/></g>
      <defs><filter id="filter0_d_1_2" x="0" y="0" width="24" height="24" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feFlood floodOpacity="0" result="BackgroundImageFix"/><feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/><feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur_1_2"/></filter></defs>
    </svg>
  );
};

export default Sparkle;


