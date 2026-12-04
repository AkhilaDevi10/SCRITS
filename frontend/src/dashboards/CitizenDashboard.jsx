import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search, FileText, Bell, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function CitizenDashboard() {
  const { user, unreadCount } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMyComplaints()
      .then(setComplaints)
      .finally(() => setLoading(false));
  }, []);

  const total = complaints.length;
  const active = complaints.filter((c) => !['RESOLVED', 'OVERDUE'].includes(c.status)).length;
  const resolved = complaints.filter((c) => c.status === 'RESOLVED').length;
  const overdue = complaints.filter((c) => c.status === 'OVERDUE').length;

  return (
    <div className="page-section container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 22 }}>
        <div>
          <h2>Welcome, {user?.fullName}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Citizen Dashboard • {user?.ward || 'Community Member'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/report" className="btn btn-primary"><PlusCircle size={17} /> Report New Issue</Link>
          <Link to="/track" className="btn btn-outline"><Search size={17} /> Track ID</Link>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="kpi-value">{total}</div>
          <div className="kpi-label">Total Submitted</div>
        </div>
        <div className="card">
          <div className="kpi-value" style={{ color: 'var(--blue)' }}>{active}</div>
          <div className="kpi-label">Active / In Progress</div>
        </div>
        <div className="card">
          <div className="kpi-value" style={{ color: 'var(--success)' }}>{resolved}</div>
          <div className="kpi-label">Resolved</div>
        </div>
        <div className="card">
          <div className="kpi-value" style={{ color: 'var(--danger)' }}>{overdue}</div>
          <div className="kpi-label">Overdue</div>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <Link to="/report" className="card card-hover" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="brand-mark"><PlusCircle size={20} /></div>
          <div>
            <h4>Submit Complaint</h4>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Upload photo &amp; location</p>
          </div>
        </Link>
        <Link to="/my-complaints" className="card card-hover" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="brand-mark"><FileText size={20} /></div>
          <div>
            <h4>Complaint History</h4>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>View status &amp; proof photos</p>
          </div>
        </Link>
        <Link to="/notifications" className="card card-hover" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="brand-mark"><Bell size={20} /></div>
          <div>
            <h4>Notifications ({unreadCount})</h4>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Status change alerts</p>
          </div>
        </Link>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3>Recent Complaints</h3>
          <Link to="/my-complaints" style={{ color: 'var(--blue)', fontWeight: 600, fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            View All <ArrowRight size={15} />
          </Link>
        </div>
        {loading ? (
          <p>Loading...</p>
        ) : complaints.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>You haven&apos;t submitted any complaints yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {complaints.slice(0, 5).map((c) => (
                  <tr key={c.id}>
                    <td><Link to={`/track?code=${c.complaintCode}`} style={{ color: 'var(--blue)', fontWeight: 700 }}>{c.complaintCode}</Link></td>
                    <td>{c.title}</td>
                    <td>{c.category}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
