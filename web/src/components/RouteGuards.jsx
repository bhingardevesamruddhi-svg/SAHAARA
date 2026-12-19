import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LoadingState } from './LoadingState.jsx';

export function homeForRole(role) {
  return role === 'caregiver' ? '/caregiver' : '/home';
}

export function RequireAuth({ role }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <LoadingState label="Restoring your session..." />
      </div>
    );
  }
  if (!user) return <Navigate to="/auth?mode=signin" replace />;
  if (role && user.role !== role) {
    return <Navigate to={homeForRole(user.role)} replace />;
  }
  return <Outlet />;
}

export function PublicOnly() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <LoadingState label="Opening SAHAARA..." />
      </div>
    );
  }
  if (user) return <Navigate to={homeForRole(user.role)} replace />;
  return <Outlet />;
}
