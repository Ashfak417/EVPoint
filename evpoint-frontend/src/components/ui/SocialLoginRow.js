'use client';

import { FcGoogle } from 'react-icons/fc';
import { FaFacebook, FaTwitter } from 'react-icons/fa';
import '@/styles/auth.css';

/**
 * SocialLoginRow
 * Renders the OR divider + Google / Facebook / Twitter circular icon buttons.
 * No OAuth wired yet – buttons are placeholder.
 */
export default function SocialLoginRow() {
  const handleSocial = (provider) => {
    // TODO: integrate OAuth provider (Google, Facebook, Twitter)
    console.log(`[SocialLogin] ${provider} clicked – OAuth not connected yet.`);
  };

  return (
    <>
      {/* Divider */}
      <div className="or-divider">
        <span>or</span>
      </div>

      {/* Social buttons */}
      <div className="social-row">
        <button
          type="button"
          className="social-btn google"
          onClick={() => handleSocial('Google')}
          aria-label="Continue with Google"
          title="Continue with Google"
        >
          <FcGoogle />
        </button>
        <button
          type="button"
          className="social-btn facebook"
          onClick={() => handleSocial('Facebook')}
          aria-label="Continue with Facebook"
          title="Continue with Facebook"
        >
          <FaFacebook />
        </button>
        <button
          type="button"
          className="social-btn twitter"
          onClick={() => handleSocial('Twitter')}
          aria-label="Continue with Twitter"
          title="Continue with Twitter"
        >
          <FaTwitter />
        </button>
      </div>
    </>
  );
}
