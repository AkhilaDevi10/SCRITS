import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, PlusCircle } from 'lucide-react';
import { api, getImageUrl } from '../services/api';
import StatusBadge, { PriorityBadge } from '../components/StatusBadge';
import StatusTimeline from '../components/StatusTimeline';

export default function MyComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMyComplaints()
      .then(setComplaints)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'ALL' ? complaints : complaints.filter((c) => c.status === filter);

  return (
    <div className="page-section container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h2>My Complaints</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Track all issues you have reported</p>
        </div>
        <Link to="/report" className="btn btn-primary"><PlusCircle size={17} /> New Complaint</Link>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        {['ALL', 'SUBMITTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'OVERDUE'].map((st) => (
          <button key={st} className={`btn btn-sm ${filter === st ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(st)}>
            {st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card">Loading your complaints...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 12 }}>No complaints found for this filter.</p>
          <Link to="/report" className="btn btn-secondary">Report Your First Issue</Link>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((c) => (
            <div key={c.id} className="card card-hover">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--blue)' }}>{c.complaintCode}</span>
                <StatusBadge status={c.status} />
              </div>
              <h4 style={{ marginBottom: 6 }}>{c.title}</h4>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                {c.category} • {c.locationAddress}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {new Date(c.createdAt).toLocaleDateString()}
                </span>
                <button className="btn btn-outline btn-sm" onClick={() => setSelected(c)}>
                  <Eye size={15} /> View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontWeight: 800, color: 'var(--blue)' }}>{selected.complaintCode}</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <PriorityBadge priority={selected.priority} />
                <StatusBadge status={selected.status} />
              </div>
            </div>
            <h3 style={{ marginBottom: 8 }}>{selected.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 14 }}>{selected.description}</p>
            <StatusTimeline status={selected.status} timeline={selected.timeline} />
            {(selected.imageUrl || selected.completionImageUrl) && (
              <div className="grid-2" style={{ marginTop: 16 }}>
                {selected.imageUrl && (
                  <div>
                    <strong style={{ fontSize: '0.8rem' }}>Issue Photo</strong>
                    <img src={getImageUrl(selected.imageUrl)} alt="Issue" style={{ borderRadius: 10, marginTop: 6 }} />
                  </div>
                )}
                {selected.completionImageUrl && (
                  <div>
                    <strong style={{ fontSize: '0.8rem' }}>Completion Photo</strong>
                    <img src={getImageUrl(selected.completionImageUrl)} alt="Completion" style={{ borderRadius: 10, marginTop: 6 }} />
                  </div>
                )}
              </div>
            )}
            <button className="btn btn-outline" style={{ width: '100%', marginTop: 18 }} onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
