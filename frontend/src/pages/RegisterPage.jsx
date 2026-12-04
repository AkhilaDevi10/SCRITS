import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage({ showToast }) {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', address: '', ward: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    try {
      await register(form);
      showToast('Registration successful! Welcome to SCITRS.', 'success');
      navigate('/citizen');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-section container" style={{ maxWidth: 540 }}>
      <div className="card" style={{ padding: 28 }}>
        <h2 style={{ marginBottom: 6 }}>Citizen Registration</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 20 }}>
          Create your SCITRS account to report and track community issues.
        </p>

        {error && (
          <div style={{ padding: '10px 14px', background: 'var(--danger-bg)', color: 'var(--danger)', borderRadius: 8, marginBottom: 16, fontSize: '0.88rem', fontWeight: 600 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input className="form-control" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Ananya Sharma" />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="ananya@example.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="9876543210" />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Address / Locality</label>
              <input className="form-control" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Gandhi Nagar" />
            </div>
            <div className="form-group">
              <label className="form-label">Ward / Zone</label>
              <input className="form-control" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} placeholder="Ward 12" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Password (min 6 characters) *</label>
            <input type="password" className="form-control" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Create a secure password" />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            <UserPlus size={17} /> {loading ? 'Creating Account...' : 'Create Citizen Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Already registered? <Link to="/login" style={{ color: 'var(--blue)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
