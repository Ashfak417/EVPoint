'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MdEmail } from 'react-icons/md';
import { HiArrowLeft } from 'react-icons/hi';
import AuthLayout from '@/components/auth/AuthLayout';
import InputField from '@/components/ui/InputField';
import PrimaryButton from '@/components/ui/PrimaryButton';
import { forgotPassword } from '@/lib/auth';
import '@/styles/auth.css';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }

    if (!emailRegex.test(email)) {
      setError('Enter a valid email address.');
      return;
    }

    setError('');

    try {
      setLoading(true);
      const response = await forgotPassword({ email: email.trim() });
      setMessage(response.message || 'Password reset link would be sent to the registered email.');
    } catch (requestError) {
      setError(requestError.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="forgot-icon-circle" aria-hidden="true">
        <MdEmail />
      </div>

      <h2 className="auth-heading">Forgot Password?</h2>
      <p className="auth-subtext">
        Enter your registered email address and we&apos;ll start the password reset flow.
      </p>

      {message ? (
        <div className="success-toast" role="status">
          {message}
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <InputField
            id="forgot-email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your Email Address"
            error={error}
            autoComplete="email"
          />

          <PrimaryButton label="Send Reset Link" loading={loading} />
        </form>
      )}

      <Link href="/login" className="back-to-login">
        <HiArrowLeft size={15} />
        Back to Sign In
      </Link>
    </AuthLayout>
  );
}
