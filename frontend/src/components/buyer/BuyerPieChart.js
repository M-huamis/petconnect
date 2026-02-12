import React from 'react';
import { formatCurrency } from '../../utils/buyer/buyerHelpers';

const BuyerPieChart = ({ data }) => {
  const size = 150;
  const radius = 60;
  const centerX = size / 2;
  const centerY = size / 2;
  
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-500">
        <div className="text-center">
          <div className="text-2xl mb-1">📊</div>
          <div className="text-xs">No spending data available</div>
        </div>
      </div>
    );
  }
  
  const colors = {
    product: { fill: '#2563eb', light: '#1e40af' },
    pet: { fill: '#059669', light: '#047857' },
    service: { fill: '#d97706', light: '#b45309' },
    appointment: { fill: '#7c3aed', light: '#6d28d9' }
  };
  
  let currentAngle = -90;
  const slices = data.map((item, index) => {
    const percentage = (item.value / total) * 100;
    const angle = (item.value / total) * 360;
    
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;
    
    const startAngleRad = (startAngle * Math.PI) / 180;
    const endAngleRad = (endAngle * Math.PI) / 180;
    
    const x1 = centerX + radius * Math.cos(startAngleRad);
    const y1 = centerY + radius * Math.sin(startAngleRad);
    const x2 = centerX + radius * Math.cos(endAngleRad);
    const y2 = centerY + radius * Math.sin(endAngleRad);
    
    const largeArcFlag = angle > 180 ? 1 : 0;
    
    const pathData = [
      `M ${centerX} ${centerY}`,
      `L ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      'Z'
    ].join(' ');
    
    const color = colors[item.type] || { fill: '#6b7280', light: '#e5e7eb' };
    
    return {
      ...item,
      pathData,
      percentage: percentage.toFixed(1),
      color,
      startAngle,
      endAngle,
      midAngle: (startAngle + endAngle) / 2
    };
  });
  
  const isSingleSlice = slices.length === 1;
  
  return (
    <div className="w-full">
      {/* Horizontal legend above chart */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-3">
        {slices.map((slice, index) => (
          <div key={index} className="flex items-center gap-1.5">
            <div 
              className="w-2.5 h-2.5 rounded" 
              style={{ backgroundColor: slice.color.fill }}
            ></div>
            <div className="flex items-center gap-1">
              <span className="text-[9px] font-semibold text-gray-700 capitalize">{slice.label}</span>
              <span className="text-[9px] text-gray-600">{formatCurrency(slice.value)}</span>
              <span className="text-[9px] font-bold text-gray-800">{slice.percentage}%</span>
            </div>
          </div>
        ))}
      </div>
      
      {/* Chart */}
      <div className="flex items-center justify-center">
        <svg width={size} height={size} className="overflow-visible">
          {isSingleSlice ? (
            <g>
              <circle
                cx={centerX}
                cy={centerY}
                r={radius}
                fill={slices[0].color.fill}
                className="transition-all duration-300 hover:opacity-80 cursor-pointer"
                style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.1))' }}
              />
              <text
                x={centerX}
                y={centerY}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-[8px] font-bold fill-white"
              >
                {slices[0].percentage}%
              </text>
            </g>
          ) : (
            slices.map((slice, index) => (
              <g key={index}>
                <path
                  d={slice.pathData}
                  fill={slice.color.fill}
                  stroke="white"
                  strokeWidth="1.5"
                  className="transition-all duration-300 hover:opacity-80 cursor-pointer"
                  style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.1))' }}
                />
                {slice.percentage > 8 && (
                  <text
                    x={centerX + (radius * 0.6) * Math.cos((slice.midAngle * Math.PI) / 180)}
                    y={centerY + (radius * 0.6) * Math.sin((slice.midAngle * Math.PI) / 180)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-[8px] font-bold fill-white"
                  >
                    {slice.percentage}%
                  </text>
                )}
              </g>
            ))
          )}
        </svg>
      </div>
    </div>
  );
};

export default BuyerPieChart;

