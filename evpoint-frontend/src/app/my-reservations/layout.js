import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function MyReservationsLayout({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
