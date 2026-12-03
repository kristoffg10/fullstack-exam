import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { clearSession, getUser } from '../lib/auth';

/**
 * App chrome for authenticated pages: top nav + logout + nested page content.
 * Used as the parent route around Admin/Employee pages.
 */
export function Layouts() {
  const navigate = useNavigate();
  const user = getUser();

  function handleLogout() {
    // Wipe JWT/user so ProtectedRoute will bounce to /login.
    clearSession();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/admins" className="brand">
          Staff Admin
        </Link>
        <nav className="app-nav">
          <NavLink to="/admins">Admins</NavLink>
          <NavLink to="/employees">Employees</NavLink>
        </nav>
        <div className="app-user">
          <span>
            {user?.name} ({user?.type})
          </span>
          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>
      <main className="app-main">
        {/* Child route (list/form) renders here */}
        <Outlet />
      </main>
    </div>
  );
}
