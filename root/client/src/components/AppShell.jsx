import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function AppShell() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/">
          <span className="brand__badge">PM</span>
          <div>
            <strong>ProjectFlow</strong>
            <p>Interview-ready workspace</p>
          </div>
        </Link>

        <nav className="sidebar__nav">
          <NavLink className="sidebar__link" to="/">
            Dashboard
          </NavLink>
        </nav>

        <div className="sidebar__footer">
          <div className="user-chip">
            <strong>{user?.name}</strong>
            <span>
              {user?.email} · {user?.role}
            </span>
          </div>
          <button className="button button--ghost" type="button" onClick={logout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
