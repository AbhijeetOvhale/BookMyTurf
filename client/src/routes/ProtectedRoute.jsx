// BookMyTurf/client/src/routes/ProtectedRoute.jsx
import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';

export default function ProtectedRoute({ guestOnly = false, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-6 text-center">Loading... the server may take a minute to wake.</p>;
  if (guestOnly) return user ? <Navigate to="/" replace /> : <Outlet />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}