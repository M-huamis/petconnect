import React from 'react';

const Section = ({ title, icon, description, items, emptyState, renderItem }) => (
  <div className="rounded-2xl border border-yellow-200 bg-white shadow-sm">
    <div className="border-b border-yellow-100 px-6 py-4 flex items-center justify-between">
      <div>
        <div className="flex items-center gap-2 text-yellow-800 font-semibold text-sm uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>
          <span className="text-base">{icon}</span>
          {typeof title === 'string' ? title : title}
        </div>
        {description && <p className="text-xs text-gray-500 mt-1" style={{ fontFamily: "'Baloo 2', cursive" }}>{description}</p>}
      </div>
      <div className="text-xs font-semibold text-gray-500">
        {items.length} {items.length === 1 ? 'item' : 'items'}
      </div>
    </div>
    <div className="p-6">
      {items.length === 0 ? (
        <div className="text-center text-sm text-gray-500 py-6">{emptyState}</div>
      ) : (
        <div className="space-y-4">
          {items.map(renderItem)}
        </div>
      )}
    </div>
  </div>
);

export default Section;

