'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { isAuthenticated as hasStoredAuth } from '@/lib/auth';
import '@/styles/auth.css';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !hasStoredAuth()) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="auth-status-screen">
        <div className="auth-status-card">
          <div className="btn-spinner auth-status-spinner" aria-hidden="true" />
          <p>Checking your account session...</p>
        </div>
      </div>
    );
  }

  return children;
}
