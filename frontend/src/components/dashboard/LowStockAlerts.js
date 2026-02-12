import React, { useMemo } from 'react';

const LowStockAlerts = ({ products }) => {
  const lowStockProducts = useMemo(() => {
    return products
      .filter(p => p.stock !== undefined && p.stock <= 10 && p.stock > 0)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5);
  }, [products]);
  
  const outOfStockProducts = useMemo(() => {
    return products.filter(p => p.stock === 0 || p.stock === undefined).slice(0, 3);
  }, [products]);
  
  if (lowStockProducts.length === 0 && outOfStockProducts.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-500">
        <div className="text-center">
          <div className="text-2xl mb-1">✅</div>
          <div className="text-xs">All products are well stocked</div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-3">
      {lowStockProducts.length > 0 && (
        <div>
          <div className="text-xs font-semibold text-orange-700 mb-2 flex items-center gap-1">
            <span>⚠️</span>
            <span style={{ fontFamily: "'Baloo 2', cursive" }}>Low Stock ({lowStockProducts.length})</span>
          </div>
          <div className="space-y-2">
            {lowStockProducts.map(product => (
              <div key={product._id} className="flex items-center justify-between p-2 rounded-lg bg-orange-50 border border-orange-200">
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-gray-800 truncate" style={{ fontFamily: "'Baloo 2', cursive" }}>{product.name}</div>
                  <div className="text-[10px] text-gray-600" style={{ fontFamily: "'Baloo 2', cursive" }}>{product.category}</div>
                </div>
                <div className="flex items-center gap-2 ml-2">
                  <span className="text-xs font-bold text-orange-700" style={{ fontFamily: "'Baloo 2', cursive" }}>{product.stock} left</span>
                  <div className={`w-2 h-2 rounded-full ${product.stock <= 5 ? 'bg-red-500' : 'bg-orange-500'}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {outOfStockProducts.length > 0 && (
        <div>
          <div className="text-xs font-semibold text-red-700 mb-2 flex items-center gap-1">
            <span>🚫</span>
            <span style={{ fontFamily: "'Baloo 2', cursive" }}>Out of Stock ({outOfStockProducts.length})</span>
          </div>
          <div className="space-y-2">
            {outOfStockProducts.map(product => (
              <div key={product._id} className="flex items-center justify-between p-2 rounded-lg bg-red-50 border border-red-200">
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-gray-800 truncate" style={{ fontFamily: "'Baloo 2', cursive" }}>{product.name}</div>
                  <div className="text-[10px] text-gray-600" style={{ fontFamily: "'Baloo 2', cursive" }}>{product.category}</div>
                </div>
                <div className="flex items-center gap-2 ml-2">
                  <span className="text-xs font-bold text-red-700" style={{ fontFamily: "'Baloo 2', cursive" }}>0 left</span>
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LowStockAlerts;

