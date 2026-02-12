import React from 'react';

const CHART_HEIGHT = 280;
const CHART_WIDTH = 600;
const PADDING = { top: 30, right: 40, bottom: 50, left: 60 };

const calculateMax = (value) => {
  if (value <= 10) return 10;
  return Math.ceil(value / 5) * 5;
};

const generateScale = (max) => {
  if (max <= 10) {
    return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  }
  const scale = [0];
  for (let i = 5; i <= max; i += 5) {
    scale.push(i);
  }
  return scale;
};

const createBarPath = (x, y, width, height, cornerRadius = 3) => {
  if (height === 0) return '';
  const bottomY = y + height;
  return `M ${x} ${bottomY} L ${x} ${y + cornerRadius} Q ${x} ${y} ${x + cornerRadius} ${y} L ${x + width - cornerRadius} ${y} Q ${x + width} ${y} ${x + width} ${y + cornerRadius} L ${x + width} ${bottomY} Z`;
};

const UserGrowthChart = ({ data }) => {
  const graphWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const graphHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;

  const maxUsers = Math.max(...data.map(d => d.total), 1);
  const maxValue = calculateMax(maxUsers);
  const scaleValues = generateScale(maxValue);
  const barSpacing = graphWidth / (data.length + 1);
  const groupWidth = barSpacing * 0.5;
  const barWidth = groupWidth / 3;

  return (
    <div className="w-full bg-white rounded-3xl p-6 shadow-md border border-gray-200 overflow-hidden">
      <h3 className="text-lg font-bold text-gray-900 mb-4">User Growth (Last 3 Months)</h3>
      <div className="relative" style={{ height: `${CHART_HEIGHT}px` }}>
        <svg width="100%" height={CHART_HEIGHT} viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="overflow-visible">
          <defs>
            <linearGradient id="buyerGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="1" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="sellerGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="1" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="vetGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="1" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {scaleValues.filter((v, i) => i % 2 === 0 || v === 0).map((value, i) => {
            const ratio = 1 - (value / maxValue);
            const y = PADDING.top + (ratio * graphHeight);
            return (
              <line
                key={`grid-${i}`}
                x1={PADDING.left}
                y1={y}
                x2={CHART_WIDTH - PADDING.right}
                y2={y}
                stroke={value === 0 ? "#d1d5db" : "#e5e7eb"}
                strokeWidth={value === 0 ? "1.5" : "1"}
                strokeDasharray={value === 0 ? "0" : "4,4"}
                opacity="0.5"
              />
            );
          })}

          {scaleValues.filter((v, i) => i % 2 === 0 || v === 0 || v === maxValue).map((value, i) => {
            const ratio = 1 - (value / maxValue);
            const y = PADDING.top + (ratio * graphHeight);
            return (
              <text
                key={`label-${i}`}
                x={PADDING.left - 10}
                y={y + 5}
                textAnchor="end"
                className="text-[10px] fill-gray-500 font-medium"
              >
                {value}
              </text>
            );
          })}

          {data.map((d, i) => {
            const groupX = PADDING.left + (i * barSpacing) + (barSpacing - groupWidth) / 2;
            
            const buyerCount = d.buyers || 0;
            const sellerCount = d.sellers || 0;
            const vetCount = d.vets || 0;
            
            const buyerHeight = (buyerCount / maxValue) * graphHeight;
            const sellerHeight = (sellerCount / maxValue) * graphHeight;
            const vetHeight = (vetCount / maxValue) * graphHeight;
            
            const minHeight = 2;
            const finalBuyerHeight = buyerCount > 0 ? Math.max(buyerHeight, minHeight) : 0;
            const finalSellerHeight = sellerCount > 0 ? Math.max(sellerHeight, minHeight) : 0;
            const finalVetHeight = vetCount > 0 ? Math.max(vetHeight, minHeight) : 0;
            
            const buyerY = PADDING.top + graphHeight - finalBuyerHeight;
            const sellerY = PADDING.top + graphHeight - finalSellerHeight;
            const vetY = PADDING.top + graphHeight - finalVetHeight;

            return (
              <g key={i}>
                <path
                  d={createBarPath(groupX, buyerY, barWidth, finalBuyerHeight)}
                  fill="url(#buyerGradient)"
                />
                <path
                  d={createBarPath(groupX + barWidth, sellerY, barWidth, finalSellerHeight)}
                  fill="url(#sellerGradient)"
                />
                <path
                  d={createBarPath(groupX + barWidth * 2, vetY, barWidth, finalVetHeight)}
                  fill="url(#vetGradient)"
                />
              </g>
            );
          })}

          {data.map((d, i) => {
            const x = PADDING.left + (i * barSpacing) + barSpacing / 2;
            return (
              <text
                key={`x-label-${i}`}
                x={x}
                y={CHART_HEIGHT - PADDING.bottom + 15}
                textAnchor="middle"
                className="text-[11px] fill-gray-600 font-medium"
              >
                {d.label}
              </text>
            );
          })}
        </svg>
      </div>
      <div className="flex justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-blue-500"></div>
          <span className="text-xs text-gray-600">Buyers</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-green-500"></div>
          <span className="text-xs text-gray-600">Sellers</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-purple-500"></div>
          <span className="text-xs text-gray-600">Vets</span>
        </div>
      </div>
    </div>
  );
};

export default UserGrowthChart;


