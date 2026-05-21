import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

export const metadata = {
  title: 'EVPoint - Find a Charging Station Near You',
  description:
    'EVPoint helps you locate, charge, and pay at EV charging stations near you. Real-time availability and smart scheduling.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
