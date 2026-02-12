import React from 'react';

const ConsultationTrendChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
        No consultation data available
      </div>
    );
  }

  const maxConsultations = Math.max(...data.map(item => item.consultations), 1);
  const maxEarnings = Math.max(...data.map(item => item.earnings), 1);

  const chartHeight = 200;
  const chartWidth = 360;
  const padding = { top: 30, right: 40, bottom: 40, left: 50 };
  const graphHeight = chartHeight - padding.top - padding.bottom;
  const graphWidth = chartWidth - padding.left - padding.right;
  const pointRadius = 4;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-sm font-bold text-yellow-700 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Consultation Trends</div>
          <div className="text-xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>6 Month Overview</div>
        </div>
      </div>
      <div className="relative" style={{ height: `${chartHeight}px`, minWidth: `${chartWidth}px` }}>
        <svg width={chartWidth} height={chartHeight} className="overflow-visible">
          <defs>
            <linearGradient id="earningsGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
            const y = padding.top + graphHeight * ratio;
            const isBaseline = ratio === 1;
            return (
              <line
                key={index}
                x1={padding.left}
                y1={y}
                x2={chartWidth - padding.right}
                y2={y}
                stroke={isBaseline ? '#d1d5db' : '#e5e7eb'}
                strokeDasharray={isBaseline ? '0' : '4,4'}
                strokeWidth={isBaseline ? 1.5 : 1}
              />
            );
          })}

          {data.map((item, index) => {
            const x = padding.left + (graphWidth / Math.max(data.length - 1, 1)) * index;
            const consultationsY = padding.top + graphHeight - (graphHeight * (item.consultations / maxConsultations || 0));
            const earningsHeight = graphHeight * (item.earnings / maxEarnings || 0);
            const earningsY = padding.top + graphHeight - earningsHeight;

            return (
              <g key={index}>
                <path
                  d={`M ${x - 20 + 8} ${earningsY} 
                      Q ${x - 20} ${earningsY} ${x - 20} ${earningsY + 8}
                      L ${x - 20} ${earningsY + earningsHeight}
                      L ${x + 20} ${earningsY + earningsHeight}
                      L ${x + 20} ${earningsY + 8}
                      Q ${x + 20} ${earningsY} ${x + 20 - 8} ${earningsY}
                      Z`}
                  fill="url(#earningsGradient)"
                />
                <circle
                  cx={x}
                  cy={consultationsY}
                  r={pointRadius}
                  fill="#8b5cf6"
                  stroke="#fff"
                  strokeWidth="2"
                />
                <text
                  x={x}
                  y={padding.top + graphHeight + 18}
                  textAnchor="middle"
                  className="text-[10px] fill-gray-500 font-medium uppercase tracking-wide"
                >
                  {item.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export default ConsultationTrendChart;


