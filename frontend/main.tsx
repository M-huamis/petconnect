import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './src/App.js'
import './src/index.css'
import './src/styles/modern-animations.css'

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Failed to find the root element');
}

const root = createRoot(rootElement);
root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);