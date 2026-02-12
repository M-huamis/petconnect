import React from 'react';

const PurchaseCategoryChart = ({ data }) => {
  const maxValue = Math.max(...data.map(item => item.value), 1);
  
  const colors = {
    product: { bg: '#3b82f6', text: '#1e40af' },
    pet: { bg: '#10b981', text: '#065f46' },
    service: { bg: '#f59e0b', text: '#92400e' },
    appointment: { bg: '#8b5cf6', text: '#5b21b6' }
  };
  
  const icons = {
    product: '📦',
    pet: '🐾',
    service: '🛎️',
    appointment: '📅'
  };
  
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-500">
        <div className="text-center">
          <div className="text-2xl mb-1">📊</div>
          <div className="text-xs">No purchase data available</div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-2.5">
      {data.map((item, index) => {
        const percentage = (item.value / maxValue) * 100;
        const color = colors[item.type] || { bg: '#6b7280', text: '#374151' };
        const icon = icons[item.type] || '📊';
        const total = data.reduce((sum, i) => sum + i.value, 0);
        const purchasePercentage = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
        
        return (
          <div key={index} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">{icon}</span>
                <span className="text-xs font-semibold text-gray-700">{item.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500">{item.value} {item.value === 1 ? 'purchase' : 'purchases'}</span>
                <span className="text-[8px] font-bold text-gray-600 w-10 text-right">
                  {purchasePercentage}%
                </span>
              </div>
            </div>
            <div className="w-full bg-gray-100 rounded-full overflow-hidden" style={{ height: '6px' }}>
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${percentage}%`,
                  backgroundColor: color.bg
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PurchaseCategoryChart;

