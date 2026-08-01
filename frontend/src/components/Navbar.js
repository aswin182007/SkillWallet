import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, LayoutDashboard, LogOut, PlusCircle, UserCheck, BellDot } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin';
    if (user.role === 'AGENT') return '/agent';
    return '/dashboard';
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-logo">
          <ShieldCheck size={26} />
          ResolvX
        </Link>

        <div className="nav-links">
          {user ? (
            <>
              <Link
                to={getDashboardPath()}
                className="nav-item"
                style={{ color: isActive(getDashboardPath()) ? 'var(--text-main)' : '' }}
              >
                <LayoutDashboard size={17} />
                <span>Dashboard</span>
              </Link>

              {user.role === 'USER' && (
                <Link
                  to="/dashboard?new=true"
                  className="btn btn-primary btn-sm"
                  style={{ marginLeft: '0.25rem' }}
                >
                  <PlusCircle size={15} />
                  <span>New Ticket</span>
                </Link>
              )}

              <div className="user-chip" style={{ marginLeft: '0.25rem' }}>
                <UserCheck size={15} />
                <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{user.name}</span>
                <span className={`role-pill role-${user.role.toLowerCase()}`}>{user.role}</span>
              </div>

              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-item">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
