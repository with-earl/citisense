'use client';

import { useEffect } from 'react';
import { AuthProvider } from '@core/context/AuthContext.jsx';
import AuthModal from '../AuthModal/AuthModal.jsx';
import RouteAccessGuard from './RouteAccessGuard.jsx';
import NavigationLoader from '../NavigationLoader/NavigationLoader.jsx';
import { applyTheme, getThemeChoice } from '@core/lib/theme.js';

export default function AppProviders({ children }) {
  // With "System", follow the device when it switches between light and dark.
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const follow = () => { if (getThemeChoice() === 'system') applyTheme('system'); };
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  }, []);

  return (
    <AuthProvider>
      <NavigationLoader />
      <RouteAccessGuard />
      {children}
      <AuthModal />
    </AuthProvider>
  );
}
