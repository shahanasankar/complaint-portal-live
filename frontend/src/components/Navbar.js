import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, roleHome } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="civic-navbar">
      <div className="container d-flex flex-wrap align-items-center justify-content-between py-2 gap-2">
        <Link className="brand" to="/">
          <span className="brand-mark">&#9873;</span> Civic Connect
        </Link>
        <div className="d-flex align-items-center gap-3 flex-wrap">
          {user ? (
            <>
              <Link className="nav-link-civic" to={roleHome(user.role)}>
                Dashboard
              </Link>
              <span className="role-pill">{user.role}</span>
              <button className="btn btn-amber btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="nav-link-civic" to="/login">
                Login
              </Link>
              <Link className="btn btn-amber btn-sm" to="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
