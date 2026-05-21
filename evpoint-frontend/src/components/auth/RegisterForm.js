'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthLayout from '@/components/auth/AuthLayout';
import InputField from '@/components/ui/InputField';
import PasswordField from '@/components/ui/PasswordField';
import PrimaryButton from '@/components/ui/PrimaryButton';
import SocialLoginRow from '@/components/ui/SocialLoginRow';
import { mapBackendErrors, registerUser } from '@/lib/auth';
import '@/styles/auth.css';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[0-9]{7,12}$/;

function validate(fields) {
  const errors = {};

  if (!fields.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  }

  if (!fields.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!emailRegex.test(fields.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!fields.phoneNumber.trim()) {
    errors.phoneNumber = 'Phone number is required.';
  } else if (!phoneRegex.test(fields.phoneNumber)) {
    errors.phoneNumber = 'Enter a valid phone number (digits only).';
  }

  if (!fields.password) {
    errors.password = 'Password is required.';
  } else if (fields.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!fields.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (fields.password !== fields.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export default function RegisterForm() {
  const router = useRouter();
  const [fields, setFields] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const set = (key) => (event) => {
    setFields((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccessMessage('');

    const validationErrors = validate(fields);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);
      setErrors({});

      const response = await registerUser({
        fullName: fields.fullName.trim(),
        email: fields.email.trim(),
        phoneNumber: `+94${fields.phoneNumber.trim()}`,
        password: fields.password,
        confirmPassword: fields.confirmPassword,
      });

      setSuccessMessage(response.message || 'Account created successfully. Please sign in.');

      window.setTimeout(() => {
        router.push(`/login?registered=1&email=${encodeURIComponent(fields.email.trim())}`);
      }, 900);
    } catch (error) {
      const fieldErrors = mapBackendErrors(error.data, { phoneNumber: 'phoneNumber' });
      setErrors(
        Object.keys(fieldErrors).length > 0
          ? fieldErrors
          : { form: error.data?.message || 'Unable to create your account right now.' }
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="auth-heading">Create Your Account</h2>
      <p className="auth-subtext">Join the EVPoint community today.</p>

      {successMessage && (
        <div className="success-toast" role="status">
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {errors.form && (
          <div className="form-error-banner" role="alert">
            {errors.form}
          </div>
        )}

        <InputField
          id="reg-fullname"
          label="Full Name"
          value={fields.fullName}
          onChange={set('fullName')}
          placeholder="Enter your Full Name"
          error={errors.fullName}
          autoComplete="name"
        />

        <InputField
          id="reg-email"
          label="Email Address"
          type="email"
          value={fields.email}
          onChange={set('email')}
          placeholder="Enter your Email Address"
          error={errors.email}
          autoComplete="email"
        />

        <div className="field-group">
          <label className="field-label" htmlFor="reg-phone">
            Phone Number
          </label>
          <div className={`phone-input-wrapper${errors.phoneNumber ? ' error-field' : ''}`}>
            <div className="phone-prefix" aria-label="Sri Lanka country code +94">
              <span role="img" aria-label="Sri Lanka flag">
                LK
              </span>
              +94
            </div>
            <input
              id="reg-phone"
              type="tel"
              className="phone-input-field"
              value={fields.phoneNumber}
              onChange={set('phoneNumber')}
              placeholder="Enter your Mobile No."
              autoComplete="tel-national"
              maxLength={10}
              aria-invalid={!!errors.phoneNumber}
              aria-describedby={errors.phoneNumber ? 'reg-phone-error' : undefined}
            />
          </div>
          {errors.phoneNumber && (
            <span id="reg-phone-error" className="field-error" role="alert">
              {errors.phoneNumber}
            </span>
          )}
        </div>

        <PasswordField
          id="reg-password"
          label="Password"
          value={fields.password}
          onChange={set('password')}
          placeholder="Enter your Password"
          error={errors.password}
          autoComplete="new-password"
        />

        <PasswordField
          id="reg-confirm-password"
          label="Confirm Password"
          value={fields.confirmPassword}
          onChange={set('confirmPassword')}
          placeholder="Re-enter your Password"
          error={errors.confirmPassword}
          autoComplete="new-password"
        />

        <div className="form-meta-row">
          <label className="remember-label">
            <input
              type="checkbox"
              className="remember-checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              id="reg-remember"
            />
            Remember me
          </label>
          <Link href="/forgot-password" className="forgot-link">
            Forgot Password?
          </Link>
        </div>

        <PrimaryButton label="Sign Up" loading={loading} />
      </form>

      <SocialLoginRow />

      <p className="auth-redirect">
        Already have an account?
        <Link href="/login"> Sign in</Link>
      </p>
    </AuthLayout>
  );
}
