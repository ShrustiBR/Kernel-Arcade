import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { ThemeProvider } from './context/Theme';
import { AuthProvider } from './context/Auth';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider><AuthProvider><App /></AuthProvider></ThemeProvider>
  </React.StrictMode>
);
