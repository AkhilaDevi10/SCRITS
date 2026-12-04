import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, Calendar, UserCheck } from 'lucide-react';
import { api, getImageUrl } from '../services/api';
import StatusBadge, { PriorityBadge } from '../components/StatusBadge';
import StatusTimeline from '../components/StatusTimeline';

export default function TrackComplaintPage() {
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (targetCode) => {
    const query = (targetCode || code).trim();
    if (!query) return;
    setLoading(true);
    setError('');
    setComplaint(null);
    try {
      const data = await api.trackComplaint(query);
      setComplaint(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = searchParams.get('code');
    if (initial) {
      handleTrack(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page-section container" style={{ maxWidth: 880 }}>
      <div className="card" style={{ marginBottom: 22 }}>
        <h2 style={{ marginBottom: 6 }}>Track Your Complaint</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 16 }}>
          Enter your unique SCITRS Complaint ID (e.g., <code>SCITRS-2026-10001</code>) to view real-time resolution progress.
        </p>
        <form onSubmit={(e) => { e.preventDefault(); handleTrack(); }} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            className="form-control"
            style={{ flex: 1, minWidth: 220 }}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter Complaint ID (e.g. SCITRS-2026-10001)"
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Search size={17} /> {loading ? 'Searching...' : 'Track Status'}
          </button>
        </form>
        {error && (
          <div style={{ marginTop: 14, padding: '10px 14px', background: 'var(--danger-bg)', color: 'var(--danger)', borderRadius: 8, fontWeight: 600 }}>
            {error}
          </div>
        )}
      </div>

      {complaint && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <div>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--blue)' }}>{complaint.complaintCode}</span>
              <h3 style={{ fontSize: '1.35rem', marginTop: 2 }}>{complaint.title}</h3>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <PriorityBadge priority={complaint.priority} />
              <StatusBadge status={complaint.status} />
            </div>
          </div>

          <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>{complaint.description}</p>

          <div className="grid-3" style={{ marginBottom: 18, padding: 14, background: 'var(--surface-warm)', borderRadius: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
              <MapPin size={16} color="var(--blue)" />
              <span><strong>Location:</strong> {complaint.locationAddress} {complaint.ward ? `(${complaint.ward})` : ''}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
              <UserCheck size={16} color="var(--blue)" />
              <span><strong>Assigned Worker:</strong> {complaint.assignedWorkerName || 'Pending Assignment'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
              <Calendar size={16} color="var(--blue)" />
              <span><strong>Deadline:</strong> {complaint.deadline ? new Date(complaint.deadline).toLocaleDateString() : 'Not set'}</span>
            </div>
          </div>

          <StatusTimeline status={complaint.status} timeline={complaint.timeline} />

          {(complaint.imageUrl || complaint.completionImageUrl) && (
            <div className="grid-2" style={{ marginTop: 20 }}>
              {complaint.imageUrl && (
                <div>
                  <h4 style={{ fontSize: '0.88rem', marginBottom: 8 }}>Reported Issue Photo</h4>
                  <img src={getImageUrl(complaint.imageUrl)} alt="Reported issue" style={{ borderRadius: 12, maxHeight: 260, objectFit: 'cover', width: '100%' }} />
                </div>
              )}
              {complaint.completionImageUrl && (
                <div>
                  <h4 style={{ fontSize: '0.88rem', marginBottom: 8 }}>Resolution Proof Photo</h4>
                  <img src={getImageUrl(complaint.completionImageUrl)} alt="Resolution proof" style={{ borderRadius: 12, maxHeight: 260, objectFit: 'cover', width: '100%' }} />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
