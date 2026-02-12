import React from 'react';
import React from 'react';
import AppCard from './AppCard';

export default function ProductCard({ product, onAddToCart, onOpenDescription }) {
  const imageUrl = Array.isArray(product.images) && product.images.length > 0
    ? product.images[0]
    : "/no-image-placeholder.png";

  const meta = (
    <div className="text-right">
      <div className="text-sm text-gray-500 dark:text-gray-300">Stock: {typeof product.stock === 'number' ? product.stock : 'N/A'}</div>
      <div className="text-lg font-semibold text-primary">${product.price}</div>
    </div>
  );

  return (
    <AppCard
      image={imageUrl}
      title={product.name}
      subtitle={product.category || ''}
      meta={meta}
      onClick={() => onOpenDescription(product)}
      actions={[{ label: 'Add to Cart', onClick: () => onAddToCart(product), variant: 'primary' }]}
    >
      {product.description && <p className="line-clamp-3">{product.description}</p>}
    </AppCard>
  );
}
