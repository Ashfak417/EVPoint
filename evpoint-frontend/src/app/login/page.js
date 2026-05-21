import LoginForm from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Sign In – EVPoint',
  description: 'Sign in to your EVPoint account to find nearby EV charging stations.',
};

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;

  return (
    <LoginForm
      initialEmail={params?.email || ''}
      registrationComplete={params?.registered === '1'}
    />
  );
}
