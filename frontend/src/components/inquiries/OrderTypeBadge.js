import React from 'react';
import { orderTypeConfig } from '../../utils/inquiries/inquiryConstants';

const OrderTypeBadge = ({ orderType }) => {
  const config = orderTypeConfig[orderType] || orderTypeConfig.pet;
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${config.badge}`} style={{ fontFamily: "'Baloo 2', cursive" }}>
      <Icon className="text-sm" />
      {config.label}
    </span>
  );
};

export default OrderTypeBadge;

