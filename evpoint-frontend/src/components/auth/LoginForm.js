'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthLayout from '@/components/auth/AuthLayout';
import InputField from '@/components/ui/InputField';
import PasswordField from '@/components/ui/PasswordField';
import PrimaryButton from '@/components/ui/PrimaryButton';
import SocialLoginRow from '@/components/ui/SocialLoginRow';
import { useAuth } from '@/context/AuthContext';
import { isAuthenticated, loginUser } from '@/lib/auth';
import '@/styles/auth.css';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(fields) {
  const errors = {};

  if (!fields.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!emailRegex.test(fields.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!fields.password) {
    errors.password = 'Password is required.';
  }

  return errors;
}

export default function LoginForm({ initialEmail = '', registrationComplete = false }) {
  const router = useRouter();
  const { login } = useAuth();
  const [fields, setFields] = useState({ email: initialEmail, password: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace('/dashboard');
    }
  }, [router]);

  const set = (key) => (event) => setFields((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccess(false);

    const validationErrors = validate(fields);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);
      setErrors({});

      const response = await loginUser({
        email: fields.email.trim(),
        password: fields.password,
      });

      login(response, rememberMe);
      setSuccess(true);
      window.setTimeout(() => {
        router.push('/dashboard');
      }, 300);
    } catch (error) {
      setErrors({
        form: error.data?.message || 'Unable to sign in with those credentials.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="auth-heading">Hello Again</h2>
      <p className="auth-subtext">
        Welcome back. Sign in with your EVPoint account to continue.
      </p>

      {registrationComplete && (
        <div className="success-toast" role="status">
          Account created successfully. Sign in to continue.
        </div>
      )}

      {success && (
        <div className="success-toast" role="status">
          Signed in successfully! Redirecting...
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {errors.form && (
          <div className="form-error-banner" role="alert">
            {errors.form}
          </div>
        )}

        <InputField
          id="login-email"
          label="Email Address"
          type="email"
          value={fields.email}
          onChange={set('email')}
          placeholder="Enter your Email Address"
          error={errors.email}
          autoComplete="email"
        />

        <PasswordField
          id="login-password"
          label="Password"
          value={fields.password}
          onChange={set('password')}
          placeholder="Enter your Password"
          error={errors.password}
          autoComplete="current-password"
        />

        <div className="form-meta-row">
          <label className="remember-label">
            <input
              type="checkbox"
              className="remember-checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              id="login-remember"
            />
            Remember me
          </label>
          <Link href="/forgot-password" className="forgot-link">
            Forgot Password?
          </Link>
        </div>

        <PrimaryButton label="Sign In" loading={loading} />
      </form>

      <SocialLoginRow />

      <p className="auth-redirect">
        Don&apos;t have an account yet?
        <Link href="/register"> Sign up</Link>
      </p>
    </AuthLayout>
  );
}
