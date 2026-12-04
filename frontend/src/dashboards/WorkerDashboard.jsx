import React, { useEffect, useState } from 'react';
import { Play, CheckCircle2, MapPin, Calendar, Upload } from 'lucide-react';
import { api, getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge, { PriorityBadge } from '../components/StatusBadge';

export default function WorkerDashboard({ showToast }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [tab, setTab] = useState('pending'); // pending | completed
  const [completeModal, setCompleteModal] = useState(null);
  const [note, setNote] = useState('');
  const [file, setFile] = useState(null);
  const [progressNote, setProgressNote] = useState({});

  const loadTasks = () => {
    api.getWorkerTasks()
      .then(setTasks)
      .catch((err) => showToast(err.message, 'error'));
  };

  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pendingTasks = tasks.filter((t) => t.status !== 'RESOLVED');
  const completedTasks = tasks.filter((t) => t.status === 'RESOLVED');
  const shown = tab === 'pending' ? pendingTasks : completedTasks;

  const handleStart = async (id) => {
    try {
      await api.startTask(id, 'Worker accepted task and started on-site work.');
      showToast('Task marked In Progress!', 'success');
      loadTasks();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleProgress = async (id) => {
    if (!progressNote[id]) return;
    try {
      await api.updateTaskProgress(id, progressNote[id]);
      showToast('Progress updated!', 'success');
      setProgressNote((p) => ({ ...p, [id]: '' }));
      loadTasks();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleComplete = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('note', note || 'Issue resolved and verified on-site.');
      if (file) fd.append('completionImage', file);
      await api.completeTask(completeModal.id, fd);
      showToast('Task completed and citizen notified!', 'success');
      setCompleteModal(null);
      setNote('');
      setFile(null);
      loadTasks();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="page-section container">
      <div style={{ marginBottom: 20 }}>
        <h2>Worker Task Dashboard</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          {user?.fullName} • {user?.department || 'Field Maintenance'}
        </p>
      </div>

      <div className="grid-3" style={{ marginBottom: 22 }}>
        <div className="card"><div className="kpi-value">{tasks.length}</div><div className="kpi-label">Total Assigned</div></div>
        <div className="card"><div className="kpi-value" style={{ color: 'var(--blue)' }}>{pendingTasks.length}</div><div className="kpi-label">Active / Pending</div></div>
        <div className="card"><div className="kpi-value" style={{ color: 'var(--success)' }}>{completedTasks.length}</div><div className="kpi-label">Completed</div></div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
        <button className={`btn ${tab === 'pending' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('pending')}>
          Pending Tasks ({pendingTasks.length})
        </button>
        <button className={`btn ${tab === 'completed' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('completed')}>
          Completed History ({completedTasks.length})
        </button>
      </div>

      {shown.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <p style={{ color: 'var(--text-secondary)' }}>No tasks in this view.</p>
        </div>
      ) : (
        <div className="grid-2">
          {shown.map((t) => (
            <div key={t.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontWeight: 800, color: 'var(--blue)', fontSize: '0.84rem' }}>{t.complaintCode}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </div>
              </div>
              <h4 style={{ marginBottom: 6 }}>{t.title}</h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 10 }}>{t.description}</p>
              <div style={{ fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={15} color="var(--blue)" /> {t.locationAddress}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Calendar size={15} color="var(--blue)" /> Deadline: {t.deadline ? new Date(t.deadline).toLocaleDateString() : 'Standard SLA'}</span>
              </div>

              {t.imageUrl && (
                <img src={getImageUrl(t.imageUrl)} alt="Issue" style={{ borderRadius: 10, maxHeight: 190, width: '100%', objectFit: 'cover', marginBottom: 12 }} />
              )}

              {t.status !== 'RESOLVED' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="form-control"
                      placeholder="Add work progress note..."
                      value={progressNote[t.id] || ''}
                      onChange={(e) => setProgressNote({ ...progressNote, [t.id]: e.target.value })}
                    />
                    <button className="btn btn-outline btn-sm" onClick={() => handleProgress(t.id)}>Update</button>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {t.status === 'ASSIGNED' && (
                      <button className="btn btn-primary btn-sm" onClick={() => handleStart(t.id)}>
                        <Play size={15} /> Accept &amp; Start
                      </button>
                    )}
                    <button className="btn btn-success btn-sm" onClick={() => setCompleteModal(t)}>
                      <CheckCircle2 size={15} /> Upload Proof &amp; Complete
                    </button>
                  </div>
                </div>
              )}

              {t.completionImageUrl && (
                <div style={{ marginTop: 10 }}>
                  <strong style={{ fontSize: '0.8rem' }}>Completion Photo:</strong>
                  <img src={getImageUrl(t.completionImageUrl)} alt="Completed" style={{ borderRadius: 10, maxHeight: 160, marginTop: 6 }} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {completeModal && (
        <div className="modal-backdrop" onClick={() => setCompleteModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 12 }}>Complete Task — {completeModal.complaintCode}</h3>
            <form onSubmit={handleComplete}>
              <div className="form-group">
                <label className="form-label">Completion Notes *</label>
                <textarea className="form-control" rows={3} required value={note} onChange={(e) => setNote(e.target.value)} placeholder="Describe the repair or cleanup completed..." />
              </div>
              <div className="form-group">
                <label className="form-label">Upload Completion Photo</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 14, border: '2px dashed var(--border)', borderRadius: 10, cursor: 'pointer' }}>
                  <Upload size={18} color="var(--blue)" />
                  <span>{file ? file.name : 'Choose completion photograph'}</span>
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => setFile(e.target.files[0])} />
                </label>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-success" style={{ flex: 1 }}>Mark as Resolved</button>
                <button type="button" className="btn btn-outline" onClick={() => setCompleteModal(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
