import React from 'react';

const SpendingChart = ({ currentMonthData }) => {
  const chartHeight = 220;
  const chartWidth = 340;
  const padding = { top: 30, right: 30, bottom: 45, left: 50 };
  const graphWidth = chartWidth - padding.left - padding.right;
  const graphHeight = chartHeight - padding.top - padding.bottom;
  
  const calculateMaxSpending = (value) => {
    if (value <= 10000) return 10000;
    return Math.ceil(value / 5000) * 5000;
  };
  
  const maxSpending = calculateMaxSpending(currentMonthData.spending);
  
  const generateSpendingScale = (max) => {
    if (max <= 10000) {
      return [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000];
    }
    const scale = [0];
    for (let i = 5000; i <= max; i += 5000) {
      scale.push(i);
    }
    return scale;
  };
  
  const spendingScaleValues = generateSpendingScale(maxSpending);
  const barWidth = graphWidth * 0.2;
  const barX = padding.left + (graphWidth - barWidth) / 2;
  
  const spendingHeight = (currentMonthData.spending / maxSpending) * graphHeight;
  const minHeight = 4;
  const finalSpendingHeight = currentMonthData.spending > 0 ? Math.max(spendingHeight, minHeight) : 0;
  const spendingY = padding.top + graphHeight - finalSpendingHeight;

  return (
    <div className="w-full">
      <div className="flex items-center justify-center mb-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-gradient-to-br from-slate-300 to-slate-400 shadow-sm"></div>
          <span className="text-sm font-semibold text-gray-800">Total Spending (Rs)</span>
        </div>
      </div>
      
      <div className="relative" style={{ height: `${chartHeight}px`, minWidth: `${chartWidth}px` }}>
        <svg width={chartWidth} height={chartHeight} className="overflow-visible">
          <defs>
            <linearGradient id="spendingGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.1" />
            </linearGradient>
            <filter id="spendingShadow">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.1"/>
            </filter>
          </defs>

          {spendingScaleValues.filter((v, i) => i % 3 === 0 || v === 0).map((value, i) => {
            const ratio = 1 - (value / maxSpending);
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
            
            return spendingScaleValues.map((value, i) => {
              const ratio = 1 - (value / maxSpending);
              const y = padding.top + (ratio * graphHeight);
              let label = '0';
              if (value >= 1000) label = `${Math.round(value / 1000)}k`;
              else if (value > 0) label = value.toString();
              
              const tooClose = shownLabels.some(prevY => Math.abs(y - prevY) < minSpacing);
              
              if (i === 0 || i === spendingScaleValues.length - 1 || !tooClose) {
                shownLabels.push(y);
                return (
                  <text
                    key={`spending-label-${i}`}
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

          {currentMonthData.spending > 0 && (
            <g>
              <path
                d={`M ${barX + 8} ${spendingY} 
                    Q ${barX} ${spendingY} ${barX} ${spendingY + 8}
                    L ${barX} ${spendingY + finalSpendingHeight}
                    L ${barX + barWidth} ${spendingY + finalSpendingHeight}
                    L ${barX + barWidth} ${spendingY + 8}
                    Q ${barX + barWidth} ${spendingY} ${barX + barWidth - 8} ${spendingY}
                    Z`}
                fill="url(#spendingGradient)"
                filter="url(#spendingShadow)"
                className="transition-all duration-300 hover:opacity-90 cursor-pointer"
              />
              <path
                d={`M ${barX + 8} ${spendingY} 
                    Q ${barX} ${spendingY} ${barX} ${spendingY + 8}
                    L ${barX} ${spendingY + finalSpendingHeight}
                    L ${barX + barWidth} ${spendingY + finalSpendingHeight}
                    L ${barX + barWidth} ${spendingY + 8}
                    Q ${barX + barWidth} ${spendingY} ${barX + barWidth - 8} ${spendingY}
                    Z`}
                fill="#94a3b8"
                className="transition-all duration-300 hover:opacity-100 cursor-pointer"
                style={{ opacity: 0.9 }}
              />
              {currentMonthData.spending > 0 && (
                <text
                  x={barX + barWidth / 2}
                  y={spendingY - 6}
                  textAnchor="middle"
                  className="text-xs fill-slate-700 font-bold"
                >
                  Rs {Math.round(currentMonthData.spending).toLocaleString()}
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

export default SpendingChart;

