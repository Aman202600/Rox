import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_ROUTES = {
  admin:       '/admin/dashboard',
  user:        '/user/dashboard',
  store_owner: '/owner/dashboard',
};

/**
 * Protects a route by role.
 * - Unauthenticated → /login
 * - Wrong role      → own dashboard
 * - Correct role    → renders children
 */
const ProtectedRoute = ({ children, allowedRole }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="spinner-wrapper" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={ROLE_ROUTES[user.role] || '/login'} replace />;
  }

  return children;
};

export default ProtectedRoute;
