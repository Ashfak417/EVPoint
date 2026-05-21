import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function MyVehiclesLayout({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
