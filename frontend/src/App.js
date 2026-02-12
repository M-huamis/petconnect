import React from 'react';
import './utils/axiosSetup';
import { BrowserRouter as Router } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import { SocketProvider } from './contexts/SocketContext';
import { CartProvider } from './contexts/CartContext';

// Optimize React rendering
function App() {
  return (
    <SocketProvider>
      <CartProvider>
        <Router>
          <AppRoutes />
        </Router>
      </CartProvider>
    </SocketProvider>
  );
}

export default React.memo(App);
