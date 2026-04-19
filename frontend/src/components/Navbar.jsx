import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import SecurityToggle from './SecurityToggle';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleBadgeColor = { admin: 'danger', librarian: 'warning', student: 'info', guest: 'secondary' };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark glass-card mx-3 mt-3 px-4">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold text-gradient fs-5" to="/">
          📚 OLMS<span className="text-muted fw-normal"> · CyberDemo</span>
        </Link>

        <button
          className="navbar-toggler border-secondary"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto gap-1">
            {user && (
              <>
                <li className="nav-item">
                  <Link className="nav-link px-3" to="/">Dashboard</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link px-3" to="/books">Books</Link>
                </li>
                {user.role === 'admin' && (
                  <>
                    <li className="nav-item">
                      <Link className="nav-link px-3" to="/admin">Admin</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link px-3" to="/audit-logs">Audit Logs</Link>
                    </li>
                  </>
                )}
                <li className="nav-item dropdown">
                  <a className="nav-link dropdown-toggle px-3 text-info fw-bold" href="#" id="cloudDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    ☁️ Cloud
                  </a>
                  <ul className="dropdown-menu dropdown-menu-dark" aria-labelledby="cloudDropdown">
                    <li><Link className="dropdown-item" to="/cloud-overview">Cloud overview</Link></li>
                    <li><Link className="dropdown-item" to="/security-status">Security status</Link></li>
                    <li><Link className="dropdown-item" to="/system-health">System health</Link></li>
                  </ul>
                </li>
              </>
            )}
            <li className="nav-item">
              <Link className="nav-link px-3 text-warning fw-bold" to="/security-demo">⚔️ STRIDE Demo</Link>
            </li>
          </ul>

          <div className="d-flex align-items-center flex-wrap gap-3">
            <SecurityToggle />

            {user ? (
              <>
                <span
                  className={`badge bg-${roleBadgeColor[user.role] || 'secondary'} bg-opacity-25 text-${roleBadgeColor[user.role] || 'secondary'} border border-${roleBadgeColor[user.role] || 'secondary'} px-3 py-2`}
                >
                  {user.role.toUpperCase()}
                </span>
                <span className="text-muted small d-none d-lg-inline">{user.email}</span>
                <button className="btn btn-outline-danger btn-sm px-3 fw-bold" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btn-primary-custom btn-sm px-4 fw-bold">
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
