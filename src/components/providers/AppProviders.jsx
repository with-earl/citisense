'use client';

import { Suspense } from 'react';
import { AuthProvider } from '@core/context/AuthContext.jsx';
import AuthModal from '../AuthModal/AuthModal.jsx';
import RouteAccessGuard from './RouteAccessGuard.jsx';
import NavigationLoader from '../NavigationLoader/NavigationLoader.jsx';
import DocumentTitle from './DocumentTitle.jsx';

export default function AppProviders({ children }) {
  return (
    <AuthProvider>
      <NavigationLoader />
      <Suspense fallback={null}>
        <DocumentTitle />
      </Suspense>
      <RouteAccessGuard />
      {children}
      <AuthModal />
    </AuthProvider>
  );
}
