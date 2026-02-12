import React, { useMemo } from 'react';
import MiniBar from './MiniBar';

const NewCustomersAnalysis = ({ orders, inquiries }) => {
  const customerData = useMemo(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = user?.id || user?._id;
    
    const orderCustomers = new Set();
    const completedOrders = orders.filter(o => o.status === 'completed' || o.status === 'delivered');
    completedOrders.forEach(order => {
      const items = (order.items || []).filter(i => {
        const sellerId = i.seller?._id?.toString() || i.seller?.toString() || i.seller;
        return String(sellerId) === String(userId);
      });
      if (items.length > 0 && order.buyer) {
        orderCustomers.add(order.buyer._id?.toString() || order.buyer.toString() || order.buyer);
      }
    });
    
    const inquiryCustomers = new Set();
    const completedInquiries = inquiries.filter(i => {
      const status = i.status?.toLowerCase();
      return status === 'completed';
    });
    completedInquiries.forEach(inquiry => {
      const inquirySellerId = inquiry.seller?._id?.toString() || inquiry.seller?.toString() || inquiry.seller;
      if (String(inquirySellerId) === String(userId) && inquiry.buyer) {
        inquiryCustomers.add(inquiry.buyer._id?.toString() || inquiry.buyer.toString() || inquiry.buyer);
      }
    });
    
    const allCustomers = new Set([...orderCustomers, ...inquiryCustomers]);
    
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const currentMonthCustomers = new Set();
    
    completedOrders.forEach(order => {
      const orderDate = new Date(order.orderDate || order.createdAt);
      if (orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear) {
        const items = (order.items || []).filter(i => {
          const sellerId = i.seller?._id?.toString() || i.seller?.toString() || i.seller;
          return String(sellerId) === String(userId);
        });
        if (items.length > 0 && order.buyer) {
          currentMonthCustomers.add(order.buyer._id?.toString() || order.buyer.toString() || order.buyer);
        }
      }
    });
    
    completedInquiries.forEach(inquiry => {
      const inquirySellerId = inquiry.seller?._id?.toString() || inquiry.seller?.toString() || inquiry.seller;
      if (String(inquirySellerId) === String(userId)) {
        const inquiryDate = new Date(inquiry.updatedAt || inquiry.createdAt);
        if (inquiryDate.getMonth() === currentMonth && inquiryDate.getFullYear() === currentYear && inquiry.buyer) {
          currentMonthCustomers.add(inquiry.buyer._id?.toString() || inquiry.buyer.toString() || inquiry.buyer);
        }
      }
    });
    
    return {
      total: allCustomers.size,
      thisMonth: currentMonthCustomers.size,
      previousMonth: allCustomers.size - currentMonthCustomers.size
    };
  }, [orders, inquiries]);
  
  // Get last 6 months customer data
  const monthlyCustomerData = useMemo(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = user?.id || user?._id;
    const now = new Date();
    const months = [];
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const month = d.getMonth();
      months.push({ year, month, key: `${year}-${month}`, label: d.toLocaleString('default', { month: 'short' }) });
    }
    
    const monthlyCustomers = months.map(m => {
      const customers = new Set();
      const completedOrders = orders.filter(o => {
        if (o.status !== 'completed' && o.status !== 'delivered') return false;
        const orderDate = new Date(o.orderDate || o.createdAt);
        return orderDate.getMonth() === m.month && orderDate.getFullYear() === m.year;
      });
      
      completedOrders.forEach(order => {
        const items = (order.items || []).filter(i => {
          const sellerId = i.seller?._id?.toString() || i.seller?.toString() || i.seller;
          return String(sellerId) === String(userId);
        });
        if (items.length > 0 && order.buyer) {
          customers.add(order.buyer._id?.toString() || order.buyer.toString() || order.buyer);
        }
      });
      
      const completedInquiries = inquiries.filter(i => {
        const status = i.status?.toLowerCase();
        if (status !== 'completed') return false;
        const inquirySellerId = i.seller?._id?.toString() || i.seller?.toString() || i.seller;
        if (String(inquirySellerId) !== String(userId)) return false;
        const inquiryDate = new Date(i.updatedAt || i.createdAt);
        return inquiryDate.getMonth() === m.month && inquiryDate.getFullYear() === m.year;
      });
      
      completedInquiries.forEach(inquiry => {
        if (inquiry.buyer) {
          customers.add(inquiry.buyer._id?.toString() || inquiry.buyer.toString() || inquiry.buyer);
        }
      });
      
      return { label: m.label, value: customers.size };
    });
    
    return monthlyCustomers;
  }, [orders, inquiries]);
  
  return (
    <div className="w-full">
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-3 rounded-lg border border-purple-200 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <div className="font-semibold text-purple-800 text-xs" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Customers</div>
            <div className="w-6 h-6 rounded-lg bg-purple-200 flex items-center justify-center">
              <span className="text-purple-700 text-sm">👥</span>
            </div>
          </div>
          <div className="text-xl font-extrabold text-purple-900" style={{ fontFamily: "'Baloo 2', cursive" }}>
            {customerData.total}
          </div>
        </div>
        <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-3 rounded-lg border border-indigo-200 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <div className="font-semibold text-indigo-800 text-xs" style={{ fontFamily: "'Baloo 2', cursive" }}>This Month</div>
            <div className="w-6 h-6 rounded-lg bg-indigo-200 flex items-center justify-center">
              <span className="text-indigo-700 text-sm">🆕</span>
            </div>
          </div>
          <div className="text-xl font-extrabold text-indigo-900" style={{ fontFamily: "'Baloo 2', cursive" }}>
            {customerData.thisMonth}
          </div>
        </div>
      </div>
      
      {customerData.thisMonth > customerData.previousMonth && (
        <div className="mb-4 p-2 rounded-lg bg-green-50 border border-green-200">
          <div className="flex items-center gap-2 text-xs text-green-700">
            <span>📈</span>
            <span className="font-semibold" style={{ fontFamily: "'Baloo 2', cursive" }}>Growth: +{customerData.thisMonth - customerData.previousMonth} new customers this month</span>
          </div>
        </div>
      )}
      
      <div className="mt-4">
        <div className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Last 6 Months Trend</div>
        <MiniBar data={monthlyCustomerData} />
      </div>
    </div>
  );
};

export default NewCustomersAnalysis;

