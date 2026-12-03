import { Navigate, Outlet } from 'react-router-dom';
import { getUser, isAuthenticated } from '../lib/auth';

type ProtectedRouteProps = {
  /** When set, only this account type may enter (e.g. admin-only CRUD pages). */
  requireType?: 'admin' | 'employee';
};

/**
 * Route guard for private pages.
 * - No token → redirect to /login
 * - Wrong account type → redirect to /login (or a home page if you add one)
 * - Otherwise render nested routes via <Outlet />
 */
export function ProtectedRoute({ requireType }: ProtectedRouteProps) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  const user = getUser();
  // Backend RolesGuard also enforces admin for /admins and /employees;
  // this check gives a friendlier UX before the API returns 403.
  if (requireType && user?.type !== requireType) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
