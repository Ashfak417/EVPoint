'use client';

import AuthIllustrationPanel from './AuthIllustrationPanel';
import '@/styles/auth.css';

/**
 * AuthLayout
 * Wraps all auth pages with the split-screen layout:
 * - Left: AuthIllustrationPanel (branded blue panel)
 * - Right: form content (children)
 */
export default function AuthLayout({ children }) {
  return (
    <div className="auth-wrapper">
      <AuthIllustrationPanel />
      <div className="auth-form-panel">
        <div className="auth-form-container">{children}</div>
      </div>
    </div>
  );
}
