
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { setupDevMocks } from './utils/devMocks';

// Setup mocks if we are in development mode (npm run dev)
// Safely check for DEV environment to avoid runtime errors in production builds
if (import.meta.env?.DEV) {
  setupDevMocks();
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
