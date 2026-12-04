import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2, Menu, X, Home, LayoutDashboard, PlusCircle, FileText,
  Search, Bell, User, Info, Phone, LogOut, LogIn
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, unreadCount, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath = user?.role === 'ADMIN' ? '/admin' : user?.role === 'WORKER' ? '/worker' : '/citizen';

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand-logo" onClick={() => setOpen(false)}>
            <span className="brand-mark"><Building2 size={20} /></span>
            <span>SCITRS</span>
          </Link>

          <nav className="nav-links">
            <NavLink to="/" className="nav-link"><Home size={16} /> Home</NavLink>
            {user && (
              <NavLink to={dashboardPath} className="nav-link">
                <LayoutDashboard size={16} /> Dashboard
              </NavLink>
            )}
            {user?.role === 'CITIZEN' && (
              <>
                <NavLink to="/report" className="nav-link"><PlusCircle size={16} /> Report Issue</NavLink>
                <NavLink to="/my-complaints" className="nav-link"><FileText size={16} /> My Complaints</NavLink>
              </>
            )}
            <NavLink to="/track" className="nav-link"><Search size={16} /> Track</NavLink>
            <NavLink to="/about" className="nav-link"><Info size={16} /> About Us</NavLink>
            <NavLink to="/contact" className="nav-link"><Phone size={16} /> Contact</NavLink>
          </nav>

          <div className="nav-actions">
            {user ? (
              <>
                <NavLink to="/notifications" className="btn btn-outline btn-sm" title="Notifications">
                  <Bell size={16} />
                  {unreadCount > 0 && <span className="notif-dot">{unreadCount}</span>}
                </NavLink>
                <NavLink to="/profile" className="btn btn-outline btn-sm" style={{ display: 'none' }} />
                <NavLink to="/profile" className="nav-link" style={{ padding: '6px 10px' }}>
                  <User size={16} /> <span className="hide-xs">{user.fullName.split(' ')[0]}</span>
                </NavLink>
                <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                  <LogOut size={15} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm"><LogIn size={15} /> Login</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
              </>
            )}
            <button className="mobile-menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="mobile-drawer">
          <NavLink to="/" className="nav-link" onClick={() => setOpen(false)}><Home size={18} /> Home</NavLink>
          {user && (
            <NavLink to={dashboardPath} className="nav-link" onClick={() => setOpen(false)}>
              <LayoutDashboard size={18} /> Dashboard ({user.role})
            </NavLink>
          )}
          {user?.role === 'CITIZEN' && (
            <>
              <NavLink to="/report" className="nav-link" onClick={() => setOpen(false)}><PlusCircle size={18} /> Report an Issue</NavLink>
              <NavLink to="/my-complaints" className="nav-link" onClick={() => setOpen(false)}><FileText size={18} /> My Complaints</NavLink>
            </>
          )}
          <NavLink to="/track" className="nav-link" onClick={() => setOpen(false)}><Search size={18} /> Track Complaint</NavLink>
          {user && (
            <>
              <NavLink to="/notifications" className="nav-link" onClick={() => setOpen(false)}>
                <Bell size={18} /> Notifications {unreadCount > 0 && `(${unreadCount})`}
              </NavLink>
              <NavLink to="/profile" className="nav-link" onClick={() => setOpen(false)}><User size={18} /> Profile</NavLink>
            </>
          )}
          <NavLink to="/about" className="nav-link" onClick={() => setOpen(false)}><Info size={18} /> About Us</NavLink>
          <NavLink to="/contact" className="nav-link" onClick={() => setOpen(false)}><Phone size={18} /> Contact Us</NavLink>
          {user ? (
            <button onClick={handleLogout} className="btn btn-danger" style={{ marginTop: 12 }}>
              <LogOut size={18} /> Logout
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <Link to="/login" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setOpen(false)}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ flex: 1 }} onClick={() => setOpen(false)}>Register</Link>
            </div>
          )}
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav">
        <NavLink to="/" className="bottom-nav-item"><Home size={20} /><span>Home</span></NavLink>
        {user && (
          <NavLink to={dashboardPath} className="bottom-nav-item"><LayoutDashboard size={20} /><span>Dashboard</span></NavLink>
        )}
        {user?.role === 'CITIZEN' ? (
          <NavLink to="/report" className="bottom-nav-item"><PlusCircle size={20} /><span>Report</span></NavLink>
        ) : (
          <NavLink to="/track" className="bottom-nav-item"><Search size={20} /><span>Track</span></NavLink>
        )}
        {user ? (
          <NavLink to="/notifications" className="bottom-nav-item">
            <Bell size={20} /><span>Alerts{unreadCount > 0 ? ` (${unreadCount})` : ''}</span>
          </NavLink>
        ) : (
          <NavLink to="/login" className="bottom-nav-item"><LogIn size={20} /><span>Login</span></NavLink>
        )}
      </nav>
    </>
  );
}
