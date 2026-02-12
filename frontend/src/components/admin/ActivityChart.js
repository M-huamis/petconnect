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

const ActivityChart = ({ ordersData, appointmentsData }) => {
  const graphWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const graphHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;

  const maxActivity = Math.max(
    ...ordersData.map(d => d.count),
    ...appointmentsData.map(d => d.count),
    1
  );
  const maxValue = calculateMax(maxActivity);
  const scaleValues = generateScale(maxValue);
  const barSpacing = graphWidth / (ordersData.length + 1);
  const groupWidth = barSpacing * 0.4;
  const barWidth = groupWidth / 2;

  return (
    <div className="w-full bg-white rounded-3xl p-6 shadow-md border border-gray-200 overflow-hidden">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Activity Overview (Last 3 Months)</h3>
      <div className="relative" style={{ height: `${CHART_HEIGHT}px` }}>
        <svg width="100%" height={CHART_HEIGHT} viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="overflow-visible">
          <defs>
            <linearGradient id="orderGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="1" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="appointmentGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ec4899" stopOpacity="1" />
              <stop offset="100%" stopColor="#db2777" stopOpacity="0.9" />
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

          {ordersData.map((d, i) => {
            const groupX = PADDING.left + (i * barSpacing) + (barSpacing - groupWidth) / 2;
            
            const orderCount = d.count || 0;
            const appointmentCount = appointmentsData[i]?.count || 0;
            
            const orderHeight = (orderCount / maxValue) * graphHeight;
            const appointmentHeight = (appointmentCount / maxValue) * graphHeight;
            
            const minHeight = 3;
            const finalOrderHeight = orderCount > 0 ? Math.max(orderHeight, minHeight) : 0;
            const finalAppointmentHeight = appointmentCount > 0 ? Math.max(appointmentHeight, minHeight) : 0;
            
            const orderY = PADDING.top + graphHeight - finalOrderHeight;
            const appointmentY = PADDING.top + graphHeight - finalAppointmentHeight;

            return (
              <g key={i}>
                <path
                  d={createBarPath(groupX, orderY, barWidth, finalOrderHeight)}
                  fill="url(#orderGradient)"
                />
                <path
                  d={createBarPath(groupX + barWidth, appointmentY, barWidth, finalAppointmentHeight)}
                  fill="url(#appointmentGradient)"
                />
              </g>
            );
          })}

          {ordersData.map((d, i) => {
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
          <div className="w-3 h-3 rounded bg-indigo-500"></div>
          <span className="text-xs text-gray-600">Orders</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-pink-500"></div>
          <span className="text-xs text-gray-600">Appointments</span>
        </div>
      </div>
    </div>
  );
};

export default ActivityChart;


