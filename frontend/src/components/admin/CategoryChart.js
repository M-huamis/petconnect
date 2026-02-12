import React from 'react';

const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];
const radius = 80;
const centerX = 150;
const centerY = 150;

const CategoryChart = ({ data }) => {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  
  if (total === 0) {
    return (
      <div className="w-full bg-white rounded-3xl p-6 shadow-md border border-gray-200 overflow-hidden">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Product Categories</h3>
        <div className="flex items-center justify-center h-64 text-gray-500">
          No category data available
        </div>
      </div>
    );
  }

  let currentAngle = -90;

  return (
    <div className="w-full bg-white rounded-3xl p-6 shadow-md border border-gray-200 overflow-hidden">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Product Categories</h3>
      <div className="flex items-center justify-center overflow-x-auto">
        <svg width="300" height="300" className="overflow-visible" style={{ minWidth: '300px' }}>
          {data.map((item, i) => {
            const percentage = (item.count / total) * 100;
            const angle = (percentage / 100) * 360;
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

            return (
              <path
                key={i}
                d={pathData}
                fill={colors[i % colors.length]}
                opacity="0.8"
                stroke="white"
                strokeWidth="2"
              />
            );
          })}
        </svg>
        <div className="ml-8 space-y-2">
          {data.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded"
                style={{ backgroundColor: colors[i % colors.length] }}
              ></div>
              <span className="text-sm text-gray-700">{item.name}</span>
              <span className="text-sm font-semibold text-gray-900">
                ({item.count})
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryChart;


