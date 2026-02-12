import React from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import FloatingChatbotButton from './FloatingChatbotButton';

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen text-yellow-900" style={{ background: '#FAF9F6', width: '100%', overflowX: 'hidden' }}>
      <Sidebar />
      <Navbar />
      <main className="pt-20 md:pt-20 pb-10 px-4 md:px-6 md:ml-56" style={{ background: '#FAF9F6' }}>
        {children}
      </main>
      <FloatingChatbotButton />
    </div>
  );
};

export default MainLayout; 