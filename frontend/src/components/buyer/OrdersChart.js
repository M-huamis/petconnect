import React from 'react';

const OrdersChart = ({ currentMonthData }) => {
  const chartHeight = 220;
  const chartWidth = 340;
  const padding = { top: 30, right: 30, bottom: 45, left: 50 };
  const graphWidth = chartWidth - padding.left - padding.right;
  const graphHeight = chartHeight - padding.top - padding.bottom;
  
  const calculateMaxOrders = (value) => {
    if (value <= 10) return 10;
    return Math.ceil(value / 5) * 5;
  };
  
  const maxOrders = calculateMaxOrders(currentMonthData.ordersCount);
  
  const generateOrdersScale = (max) => {
    if (max <= 10) {
      return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    }
    const scale = [0];
    for (let i = 5; i <= max; i += 5) {
      scale.push(i);
    }
    return scale;
  };
  
  const ordersScaleValues = generateOrdersScale(maxOrders);
  const barWidth = graphWidth * 0.2;
  const barX = padding.left + (graphWidth - barWidth) / 2;
  
  const ordersHeight = (currentMonthData.ordersCount / maxOrders) * graphHeight;
  const minHeight = 4;
  const finalOrdersHeight = currentMonthData.ordersCount > 0 ? Math.max(ordersHeight, minHeight) : 0;
  const ordersY = padding.top + graphHeight - finalOrdersHeight;

  return (
    <div className="w-full">
      <div className="flex items-center justify-center mb-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-sm"></div>
          <span className="text-sm font-semibold text-gray-800">Total Orders</span>
        </div>
      </div>
      
      <div className="relative" style={{ height: `${chartHeight}px`, minWidth: `${chartWidth}px` }}>
        <svg width={chartWidth} height={chartHeight} className="overflow-visible">
          <defs>
            <linearGradient id="ordersGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.1" />
            </linearGradient>
            <filter id="ordersShadow">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.1"/>
            </filter>
          </defs>

          {ordersScaleValues.filter((v, i) => i % 3 === 0 || v === 0).map((value, i) => {
            const ratio = 1 - (value / maxOrders);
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
            const minSpacing = 14;
            const shownLabels = [];
            
            return ordersScaleValues.map((value, i) => {
              const ratio = 1 - (value / maxOrders);
              const y = padding.top + (ratio * graphHeight);
              
              const tooClose = shownLabels.some(prevY => Math.abs(y - prevY) < minSpacing);
              
              if (i === 0 || i === ordersScaleValues.length - 1 || !tooClose) {
                shownLabels.push(y);
                return (
                  <text
                    key={`orders-label-${i}`}
                    x={padding.left - 12}
                    y={y + 5}
                    textAnchor="end"
                    className="text-[9px] fill-gray-500 font-medium"
                    style={{ opacity: 0.6 }}
                  >
                    {value}
                  </text>
                );
              }
              return null;
            });
          })()}

          {currentMonthData.ordersCount > 0 && (
            <g>
              <path
                d={`M ${barX + 8} ${ordersY} 
                    Q ${barX} ${ordersY} ${barX} ${ordersY + 8}
                    L ${barX} ${ordersY + finalOrdersHeight}
                    L ${barX + barWidth} ${ordersY + finalOrdersHeight}
                    L ${barX + barWidth} ${ordersY + 8}
                    Q ${barX + barWidth} ${ordersY} ${barX + barWidth - 8} ${ordersY}
                    Z`}
                fill="url(#ordersGradient)"
                filter="url(#ordersShadow)"
                className="transition-all duration-300 hover:opacity-90 cursor-pointer"
              />
              <path
                d={`M ${barX + 8} ${ordersY} 
                    Q ${barX} ${ordersY} ${barX} ${ordersY + 8}
                    L ${barX} ${ordersY + finalOrdersHeight}
                    L ${barX + barWidth} ${ordersY + finalOrdersHeight}
                    L ${barX + barWidth} ${ordersY + 8}
                    Q ${barX + barWidth} ${ordersY} ${barX + barWidth - 8} ${ordersY}
                    Z`}
                fill="#6366f1"
                className="transition-all duration-300 hover:opacity-100 cursor-pointer"
                style={{ opacity: 0.9 }}
              />
              {currentMonthData.ordersCount > 0 && (
                <text
                  x={barX + barWidth / 2}
                  y={ordersY - 6}
                  textAnchor="middle"
                  className="text-xs fill-indigo-700 font-bold"
                >
                  {currentMonthData.ordersCount}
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

export default OrdersChart;

