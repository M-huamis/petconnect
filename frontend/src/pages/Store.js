import React from 'react';
import StoreSection from '../components/StoreSection';
import ErrorBoundary from '../components/ErrorBoundary';

const Store = () => {
  return (
    <ErrorBoundary>
      <StoreSection />
    </ErrorBoundary>
  );
};

export default Store;