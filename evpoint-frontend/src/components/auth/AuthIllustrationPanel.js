'use client';

import Image from 'next/image';
import '@/styles/auth.css';

/**
 * AuthIllustrationPanel
 * Left-side branded panel shared by Login, Register, and Forgot Password pages.
 * Matches the Figma blue gradient panel with EVPoint branding and EV illustration.
 */
export default function AuthIllustrationPanel() {
  return (
    <div className="auth-illustration-panel">
      {/* Brand */}
      <div className="panel-brand">
        <h1 className="panel-logo-title">EVPoint</h1>
        <p className="panel-logo-subtitle">Find a Station Near You.</p>
      </div>

      {/* EV Illustration */}
      <div className="panel-illustration">
        <Image
          src="/evpoint-image.svg"
          alt="EV charging station illustration"
          width={400}
          height={300}
          priority
          style={{ width: '100%', height: 'auto' }}
        />
      </div>

      {/* Marketing copy */}
      <div className="panel-copy">
        <p className="panel-copy-headline">
          Locate, charge, and pay with ease.
        </p>
        <p className="panel-copy-body">
          Access a global network of charging points. Real-time availability
          and smart scheduling at your service.
        </p>
      </div>
    </div>
  );
}
