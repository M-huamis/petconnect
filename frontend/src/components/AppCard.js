import React from 'react';

/**
 * AppCard - a small, reusable card used across the app.
 * Props:
 *  - image: string (url)
 *  - title: string
 *  - subtitle: string
 *  - meta: node (price, badges)
 *  - children: node (additional description)
 *  - actions: array of {label, onClick, variant}
 *  - onClick: function (click whole card)
 */
export default function AppCard({ image, title, subtitle, meta, children, actions = [], onClick, className = '' }) {
  const [imageError, setImageError] = React.useState(false);
  const [imageSrc, setImageSrc] = React.useState(image);

  React.useEffect(() => {
    setImageSrc(image);
    setImageError(false);
  }, [image]);

  const handleImageError = () => {
    setImageError(true);
    setImageSrc('/no-image-placeholder.png');
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter') onClick && onClick(e); }}
      className={`group rounded-xl overflow-hidden flex flex-col h-full shadow-sm transition transform hover:-translate-y-0.5 ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div className="w-full h-36 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 flex items-center justify-center overflow-hidden">
        {imageSrc && !imageError ? (
          <img 
            src={imageSrc} 
            alt={title} 
            className="w-full h-full object-cover"
            onError={(e) => {
              // Try fallback URL if proxy doesn't work
              if (!imageSrc.startsWith('http://') && !imageSrc.startsWith('https://')) {
                const backendUrl = process.env.VITE_BACKEND_URL || 'http://localhost:5001';
                const fallbackSrc = imageSrc.startsWith('/uploads/') 
                  ? `${backendUrl}${imageSrc}` 
                  : `${backendUrl}/uploads/${imageSrc}`;
                // Image failed, trying fallback
                e.target.src = fallbackSrc;
                e.target.onerror = handleImageError; // If fallback also fails, show placeholder
              } else {
                handleImageError();
              }
            }}
          />
        ) : (
          <div className="text-gray-400 text-sm">No image</div>
        )}
      </div>

      <div className="p-3 flex flex-col flex-grow bg-white dark:bg-gray-900">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-tight">{title}</h3>
            {subtitle && <div className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">{subtitle}</div>}
          </div>
          {meta && <div className="ml-2 self-start">{meta}</div>}
        </div>

        {children && <div className="text-xs text-gray-700 dark:text-gray-300 mt-2 flex-1">{children}</div>}

        {actions && actions.length > 0 && (
          <div className="mt-3 flex items-center gap-2">
            {actions.map((a, idx) => (
              <button
                key={idx}
                onClick={(e) => { e.stopPropagation(); a.onClick && a.onClick(e); }}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition shadow-sm focus:outline-none ${
                  a.variant === 'primary' ? 'bg-yellow-700 text-white hover:bg-yellow-800' :
                  a.variant === 'danger' ? 'bg-red-600 text-white hover:bg-red-700' :
                  'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 hover:opacity-90'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
