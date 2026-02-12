import React from 'react';
import { MdShoppingCart, MdCheckCircle, MdCancel, MdList } from 'react-icons/md';

const InquirySummaryCards = ({ summary, activeFilter, onFilterChange }) => {
  const cards = [
    {
      key: 'active',
      label: 'Active',
      value: summary.active,
      icon: <MdShoppingCart className="text-2xl" />,
      color: 'yellow',
      description: 'Pending & Contacted'
    },
    {
      key: 'completed',
      label: 'Completed',
      value: summary.completed,
      icon: <MdCheckCircle className="text-2xl" />,
      color: 'green',
      description: 'Successful Orders'
    },
    {
      key: 'cancelled',
      label: 'Cancelled',
      value: summary.cancelled,
      icon: <MdCancel className="text-2xl" />,
      color: 'red',
      description: 'Cancelled Orders'
    },
    {
      key: 'all',
      label: 'All',
      value: summary.all,
      icon: <MdList className="text-2xl" />,
      color: 'blue',
      description: 'Total Inquiries'
    }
  ];

  return (
    <div className="flex flex-wrap gap-3 mb-6">
      {cards.map(card => (
        <button
          key={card.key}
          onClick={() => onFilterChange(card.key)}
          className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
            activeFilter === card.key
              ? 'bg-yellow-600 text-white shadow-sm'
              : 'bg-white text-gray-700 border border-gray-200 hover:border-yellow-300 hover:text-yellow-700'
          }`}
          style={{ fontFamily: "'Baloo 2', cursive" }}
        >
          {card.label}
          <span className={`ml-2 text-xs font-semibold ${
            activeFilter === card.key ? 'text-yellow-100' : 'text-gray-400'
          }`}>
            {card.value}
          </span>
        </button>
      ))}
    </div>
  );
};

export default InquirySummaryCards;

