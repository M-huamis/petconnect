import React, { useMemo } from 'react';

const MiniBar = ({ data }) => {
  const maxVal = useMemo(() => Math.max(...data.map(d => d.value), 1), [data]);
  return (
    <div className="flex items-end gap-2 h-24">
      {data.map((d, i) => (
        <div key={i} className="flex-1">
          <div className="w-full bg-yellow-200/60 rounded-t-md" style={{ height: `${(d.value / maxVal) * 100}%` }} />
          <div className="text-[10px] text-yellow-700 text-center mt-1">{d.label}</div>
        </div>
      ))}
    </div>
  );
};

export default MiniBar;

