'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import AuthModal from '../../src/components/AuthModal/AuthModal.jsx';

function AuthRouteInner() {
  const tab = useSearchParams().get('tab') === 'signup' ? 'create' : 'login';
  return <AuthModal presentation="page" initialTab={tab} />;
}

// Same flow as the sign-in dialog, shown as a page (design-audit §11.3).
export default function AuthRoute() {
  return (
    <Suspense fallback={null}>
      <AuthRouteInner />
    </Suspense>
  );
}
