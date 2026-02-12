import React from 'react';

const RevenueChart = ({ currentMonthData }) => {
  const chartHeight = 220;
  const chartWidth = 340;
  const padding = { top: 30, right: 30, bottom: 45, left: 50 };
  const graphWidth = chartWidth - padding.left - padding.right;
  const graphHeight = chartHeight - padding.top - padding.bottom;
  
  const calculateMaxRevenue = (value) => {
    if (value <= 100000) return 100000;
    return Math.ceil(value / 10000) * 10000;
  };
  
  const maxRevenue = calculateMaxRevenue(currentMonthData.revenue);
  
  const generateRevenueScale = (max) => {
    if (max <= 100000) {
      return [0, 10000, 20000, 30000, 40000, 50000, 60000, 70000, 80000, 90000, 100000];
    }
    const intervals = 10;
    const step = max / intervals;
    const scale = [0];
    for (let i = 1; i <= intervals; i++) {
      scale.push(Math.round(step * i));
    }
    return scale;
  };
  
  const revenueScaleValues = generateRevenueScale(maxRevenue);
  
  const barWidth = graphWidth * 0.4;
  const barX = padding.left + (graphWidth - barWidth) / 2;
  
  const revenueHeight = (currentMonthData.revenue / maxRevenue) * graphHeight;
  const minHeight = 4;
  const finalRevenueHeight = currentMonthData.revenue > 0 ? Math.max(revenueHeight, minHeight) : 0;
  const revenueY = padding.top + graphHeight - finalRevenueHeight;

  return (
    <div className="w-full">
      <div className="flex items-center justify-center mb-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-sm"></div>
          <span className="text-sm font-semibold text-gray-800">Revenue (Rs)</span>
        </div>
      </div>
      
      <div className="relative" style={{ height: `${chartHeight}px`, minWidth: `${chartWidth}px` }}>
        <svg width={chartWidth} height={chartHeight} className="overflow-visible">
          <defs>
            <linearGradient id="revenueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.05" />
            </linearGradient>
            <filter id="revenueShadow">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.1"/>
            </filter>
          </defs>

          {revenueScaleValues.filter((v, i) => i % 2 === 0 || v === 0 || v === maxRevenue).map((value, i) => {
            const ratio = 1 - (value / maxRevenue);
            const y = padding.top + (ratio * graphHeight);
            return (
              <line
                key={`grid-${i}`}
                x1={padding.left}
                y1={y}
                x2={chartWidth - padding.right}
                y2={y}
                stroke={value === 0 ? "#d1d5db" : "#e5e7eb"}
                strokeWidth={value === 0 ? "1.5" : "1"}
                strokeDasharray={value === 0 ? "0" : "4,4"}
                opacity="0.5"
              />
            );
          })}
          
          {(() => {
            const minSpacing = 18;
            const shownLabels = [];
            
            return revenueScaleValues.map((value, i) => {
              const ratio = 1 - (value / maxRevenue);
              const y = padding.top + (ratio * graphHeight);
              let label = '0';
              if (value >= 1000000) label = `${(value / 1000000).toFixed(1)}M`;
              else if (value >= 100000) label = `${Math.round(value / 1000)}k`;
              else if (value >= 10000) label = `${Math.round(value / 1000)}k`;
              else if (value >= 1000) label = `${(value / 1000).toFixed(1)}k`;
              else if (value > 0) label = value.toString();
              
              const tooClose = shownLabels.some(prevY => Math.abs(y - prevY) < minSpacing);
              
              if (i === 0 || i === revenueScaleValues.length - 1 || !tooClose) {
                shownLabels.push(y);
                return (
                  <text
                    key={`revenue-label-${i}`}
                    x={padding.left - 12}
                    y={y + 5}
                    textAnchor="end"
                    className="text-[9px] fill-gray-500 font-medium"
                    style={{ opacity: 0.6 }}
                  >
                    {label}
                  </text>
                );
              }
              return null;
            });
          })()}

          {currentMonthData.revenue > 0 && (
            <g>
              <path
                d={`M ${barX + 8} ${revenueY} 
                    Q ${barX} ${revenueY} ${barX} ${revenueY + 8}
                    L ${barX} ${revenueY + finalRevenueHeight}
                    L ${barX + barWidth} ${revenueY + finalRevenueHeight}
                    L ${barX + barWidth} ${revenueY + 8}
                    Q ${barX + barWidth} ${revenueY} ${barX + barWidth - 8} ${revenueY}
                    Z`}
                fill="url(#revenueGradient)"
                filter="url(#revenueShadow)"
                className="transition-all duration-300 hover:opacity-90 cursor-pointer"
              />
              <path
                d={`M ${barX + 8} ${revenueY} 
                    Q ${barX} ${revenueY} ${barX} ${revenueY + 8}
                    L ${barX} ${revenueY + finalRevenueHeight}
                    L ${barX + barWidth} ${revenueY + finalRevenueHeight}
                    L ${barX + barWidth} ${revenueY + 8}
                    Q ${barX + barWidth} ${revenueY} ${barX + barWidth - 8} ${revenueY}
                    Z`}
                fill="#10b981"
                className="transition-all duration-300 hover:opacity-100 cursor-pointer"
                style={{ opacity: 0.9 }}
              />
              {currentMonthData.revenue > 0 && (
                <text
                  x={barX + barWidth / 2}
                  y={revenueY - 6}
                  textAnchor="middle"
                  className="text-xs fill-emerald-700 font-bold"
                >
                  {currentMonthData.revenue.toLocaleString()}
                </text>
              )}
            </g>
          )}
        </svg>
        
        <div className="absolute bottom-0 left-0 right-0 text-center" style={{ paddingBottom: '8px' }}>
          <div className="text-sm text-gray-700 font-semibold">{currentMonthData.monthName}</div>
        </div>
      </div>
    </div>
  );
};

export default RevenueChart;

