import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage({ showToast }) {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.fullName}!`, 'success');
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'WORKER') navigate('/worker');
      else navigate('/citizen');
    } catch (err) {
      setError(err.message);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="page-section container" style={{ maxWidth: 480 }}>
      <div className="card" style={{ padding: 28 }}>
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <div className="brand-mark" style={{ margin: '0 auto 12px', width: 48, height: 48 }}>
            <ShieldCheck size={24} />
          </div>
          <h2>Sign In to SCITRS</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Access your Citizen, Admin, or Worker dashboard
          </p>
        </div>

        {error && (
          <div style={{ padding: '10px 14px', background: 'var(--danger-bg)', color: 'var(--danger)', borderRadius: 8, marginBottom: 16, fontSize: '0.88rem', fontWeight: 600 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" className="form-control" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            <LogIn size={17} /> {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: 22, padding: 14, background: 'var(--surface-warm)', borderRadius: 10 }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--navy)', marginBottom: 8 }}>
            DEMO ACCOUNTS (SEEDED IN MONGODB)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('citizen@scitrs.gov', 'Citizen@123')}>Citizen</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('admin@scitrs.gov', 'Admin@123')}>Admin</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('ramesh.worker@scitrs.gov', 'Worker@123')}>Worker</button>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          New citizen? <Link to="/register" style={{ color: 'var(--blue)', fontWeight: 600 }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
}
