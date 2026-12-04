import React, { useEffect, useState, useCallback } from 'react';
import {
  Search, CheckCircle, UserPlus, Bell, Download, Eye, BarChart3, Users
} from 'lucide-react';
import { api, getImageUrl } from '../services/api';
import StatusBadge, { PriorityBadge } from '../components/StatusBadge';
import StatusTimeline from '../components/StatusTimeline';

export default function AdminDashboard({ showToast }) {
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [tab, setTab] = useState('complaints'); // complaints | workers | analytics
  const [filters, setFilters] = useState({ status: 'ALL', category: 'ALL', search: '' });
  const [selected, setSelected] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [assignForm, setAssignForm] = useState({ workerId: '', priority: 'MEDIUM', deadline: '', note: '' });
  const [newWorker, setNewWorker] = useState({ fullName: '', email: '', phone: '', department: '', ward: '', password: '' });
  const [notifyModal, setNotifyModal] = useState(null);
  const [notifyForm, setNotifyForm] = useState({ title: '', message: '' });

  const loadAll = useCallback(async () => {
    try {
      const [s, c, w] = await Promise.all([
        api.getAdminStats(),
        api.getAllComplaints(filters),
        api.getWorkers(),
      ]);
      setStats(s);
      setComplaints(c);
      setWorkers(w);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [filters, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleVerify = async (id) => {
    try {
      await api.verifyComplaint(id, 'Verified by Municipal Authority.');
      showToast('Complaint verified!', 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        workerId: assignForm.workerId,
        priority: assignForm.priority,
        note: assignForm.note,
      };
      if (assignForm.deadline) {
        payload.deadline = new Date(assignForm.deadline).toISOString();
      }
      await api.assignWorker(assignModal.id, payload);
      showToast('Worker assigned & notified!', 'success');
      setAssignModal(null);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.updateComplaintStatus(id, { status, note: `Status changed to ${status} by Admin.` });
      showToast(`Status updated to ${status}`, 'success');
      setSelected(null);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateWorker = async (e) => {
    e.preventDefault();
    try {
      await api.createWorker(newWorker);
      showToast('Worker account created!', 'success');
      setNewWorker({ fullName: '', email: '', phone: '', department: '', ward: '', password: '' });
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSendNotify = async (e) => {
    e.preventDefault();
    try {
      await api.sendCustomNotification({
        userId: notifyModal.userId,
        complaintCode: notifyModal.complaintCode,
        title: notifyForm.title,
        message: notifyForm.message,
      });
      showToast('Notification sent!', 'success');
      setNotifyModal(null);
      setNotifyForm({ title: '', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const exportCsv = () => {
    const header = ['Complaint ID', 'Title', 'Category', 'Status', 'Priority', 'Citizen', 'Worker', 'Location', 'Created'];
    const rows = complaints.map((c) => [
      c.complaintCode, `"${(c.title || '').replace(/"/g, '""')}"`, c.category, c.status, c.priority,
      c.citizenName, c.assignedWorkerName || 'Unassigned', `"${(c.locationAddress || '').replace(/"/g, '""')}"`,
      new Date(c.createdAt).toLocaleDateString()
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SCITRS_Complaints_Report.csv';
    a.click();
  };

  return (
    <div className="page-section container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h2>Admin / Authority Dashboard</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Verify complaints, dispatch workers, monitor overdue alerts, and review analytics.
          </p>
        </div>
        <button className="btn btn-outline" onClick={exportCsv}><Download size={16} /> Export CSV</button>
      </div>

      {stats && (
        <div className="grid-4" style={{ marginBottom: 22 }}>
          <div className="card"><div className="kpi-value">{stats.total}</div><div className="kpi-label">Total Complaints</div></div>
          <div className="card"><div className="kpi-value" style={{ color: 'var(--warning)' }}>{stats.pending}</div><div className="kpi-label">Pending Verification</div></div>
          <div className="card"><div className="kpi-value" style={{ color: 'var(--blue)' }}>{stats.inProgress + stats.assigned}</div><div className="kpi-label">Assigned / In Progress</div></div>
          <div className="card"><div className="kpi-value" style={{ color: 'var(--danger)' }}>{stats.overdue}</div><div className="kpi-label">Overdue Alerts</div></div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
        <button className={`btn ${tab === 'complaints' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('complaints')}>
          Complaints ({complaints.length})
        </button>
        <button className={`btn ${tab === 'workers' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('workers')}>
          <Users size={16} /> Workers ({workers.length})
        </button>
        <button className={`btn ${tab === 'analytics' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('analytics')}>
          <BarChart3 size={16} /> Reports &amp; Analytics
        </button>
      </div>

      {tab === 'complaints' && (
        <>
          <div className="card" style={{ marginBottom: 18 }}>
            <div className="grid-3">
              <div style={{ position: 'relative' }}>
                <input
                  className="form-control"
                  placeholder="Search ID, title, citizen, location..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />
              </div>
              <select className="form-control" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
                <option value="ALL">All Statuses</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="VERIFIED">Verified</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="OVERDUE">Overdue</option>
              </select>
              <select className="form-control" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
                <option value="ALL">All Categories</option>
                <option value="Garbage Collection">Garbage Collection</option>
                <option value="Drainage Problems">Drainage Problems</option>
                <option value="Water Leakage">Water Leakage</option>
                <option value="Damaged Roads">Damaged Roads</option>
                <option value="Streetlight Problems">Streetlight Problems</option>
                <option value="Other Civic Issues">Other Civic Issues</option>
              </select>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Issue</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Worker</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 700, color: 'var(--blue)' }}>{c.complaintCode}</td>
                    <td>
                      <strong>{c.title}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.citizenName} • {c.locationAddress}</div>
                    </td>
                    <td>{c.category}</td>
                    <td><PriorityBadge priority={c.priority} /></td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>{c.assignedWorkerName || <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button className="btn btn-outline btn-sm" onClick={() => setSelected(c)} title="View Details"><Eye size={14} /></button>
                        {c.status === 'SUBMITTED' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => handleVerify(c.id)} title="Verify"><CheckCircle size={14} /> Verify</button>
                        )}
                        <button className="btn btn-primary btn-sm" onClick={() => {
                          setAssignModal(c);
                          setAssignForm({ workerId: c.assignedWorkerId || (workers[0]?.id || ''), priority: c.priority || 'MEDIUM', deadline: '', note: '' });
                        }}>
                          <UserPlus size={14} /> Assign
                        </button>
                        <button className="btn btn-outline btn-sm" onClick={() => setNotifyModal({ userId: c.citizenId, complaintCode: c.complaintCode, name: c.citizenName })} title="Notify Citizen">
                          <Bell size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'workers' && (
        <div className="grid-2">
          <div className="card">
            <h3 style={{ marginBottom: 14 }}>Field Workers &amp; Activity</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Name</th><th>Department</th><th>Active</th><th>Completed</th></tr>
                </thead>
                <tbody>
                  {workers.map((w) => (
                    <tr key={w.id}>
                      <td><strong>{w.fullName}</strong><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{w.email}</div></td>
                      <td>{w.department || w.ward}</td>
                      <td>{w.activeTasks}</td>
                      <td>{w.completedTasks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 14 }}>Add New Field Worker</h3>
            <form onSubmit={handleCreateWorker}>
              <div className="form-group"><label className="form-label">Full Name *</label><input className="form-control" required value={newWorker.fullName} onChange={(e) => setNewWorker({ ...newWorker, fullName: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Email *</label><input type="email" className="form-control" required value={newWorker.email} onChange={(e) => setNewWorker({ ...newWorker, email: e.target.value })} /></div>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={newWorker.phone} onChange={(e) => setNewWorker({ ...newWorker, phone: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Department</label><input className="form-control" value={newWorker.department} onChange={(e) => setNewWorker({ ...newWorker, department: e.target.value })} placeholder="Sanitation / Roads" /></div>
              </div>
              <div className="form-group"><label className="form-label">Initial Password</label><input type="password" className="form-control" value={newWorker.password} onChange={(e) => setNewWorker({ ...newWorker, password: e.target.value })} placeholder="Default: Worker@123" /></div>
              <button type="submit" className="btn btn-primary">Create Worker Account</button>
            </form>
          </div>
        </div>
      )}

      {tab === 'analytics' && stats && (
        <div className="grid-2">
          <div className="card">
            <h3 style={{ marginBottom: 14 }}>Resolution Performance</h3>
            <div style={{ fontSize: '2.6rem', fontWeight: 800, color: 'var(--success)' }}>{stats.resolutionRate}%</div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>Overall Resolution Rate ({stats.resolved} of {stats.total} resolved)</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {Object.entries(stats.byPriority || {}).map(([p, count]) => (
                <div key={p} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--surface-warm)', borderRadius: 8 }}>
                  <strong>{p} Priority</strong><span>{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 14 }}>Complaints by Category</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {Object.entries(stats.byCategory || {}).map(([cat, count]) => {
                const pct = stats.total > 0 ? Math.round((count * 100) / stats.total) : 0;
                return (
                  <div key={cat}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: 4 }}>
                      <strong>{cat}</strong><span>{count} ({pct}%)</span>
                    </div>
                    <div style={{ height: 10, background: 'var(--surface-warm)', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'var(--gradient-civic)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontWeight: 800, color: 'var(--blue)' }}>{selected.complaintCode}</span>
              <StatusBadge status={selected.status} />
            </div>
            <h3 style={{ marginBottom: 8 }}>{selected.title}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 12 }}>{selected.description}</p>
            <p style={{ fontSize: '0.86rem', marginBottom: 12 }}><strong>Location:</strong> {selected.locationAddress} • <strong>Citizen:</strong> {selected.citizenName} ({selected.citizenPhone})</p>
            {selected.imageUrl && <img src={getImageUrl(selected.imageUrl)} alt="Issue" style={{ borderRadius: 10, maxHeight: 220, marginBottom: 12 }} />}
            {selected.completionImageUrl && <img src={getImageUrl(selected.completionImageUrl)} alt="Completion" style={{ borderRadius: 10, maxHeight: 220, marginBottom: 12 }} />}
            <StatusTimeline status={selected.status} timeline={selected.timeline} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
              {['VERIFIED', 'IN_PROGRESS', 'RESOLVED', 'OVERDUE'].map((st) => (
                <button key={st} className="btn btn-outline btn-sm" onClick={() => handleStatusChange(selected.id, st)}>Set {st.replace('_', ' ')}</button>
              ))}
            </div>
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: 14 }} onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}

      {/* Assign Worker Modal */}
      {assignModal && (
        <div className="modal-backdrop" onClick={() => setAssignModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 14 }}>Assign Worker — {assignModal.complaintCode}</h3>
            <form onSubmit={handleAssignSubmit}>
              <div className="form-group">
                <label className="form-label">Select Worker *</label>
                <select className="form-control" required value={assignForm.workerId} onChange={(e) => setAssignForm({ ...assignForm, workerId: e.target.value })}>
                  <option value="">Choose worker...</option>
                  {workers.map((w) => <option key={w.id} value={w.id}>{w.fullName} ({w.department || 'General'})</option>)}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-control" value={assignForm.priority} onChange={(e) => setAssignForm({ ...assignForm, priority: e.target.value })}>
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Target Deadline</label>
                  <input type="date" className="form-control" value={assignForm.deadline} onChange={(e) => setAssignForm({ ...assignForm, deadline: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Instructions</label>
                <textarea className="form-control" rows={3} value={assignForm.note} onChange={(e) => setAssignForm({ ...assignForm, note: e.target.value })} placeholder="Dispatch instructions for the worker..." />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Confirm Assignment</button>
                <button type="button" className="btn btn-outline" onClick={() => setAssignModal(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Notification Modal */}
      {notifyModal && (
        <div className="modal-backdrop" onClick={() => setNotifyModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 12 }}>Send Notification to {notifyModal.name}</h3>
            <form onSubmit={handleSendNotify}>
              <div className="form-group"><label className="form-label">Title</label><input className="form-control" required value={notifyForm.title} onChange={(e) => setNotifyForm({ ...notifyForm, title: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Message</label><textarea className="form-control" rows={3} required value={notifyForm.message} onChange={(e) => setNotifyForm({ ...notifyForm, message: e.target.value })} /></div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Send</button>
                <button type="button" className="btn btn-outline" onClick={() => setNotifyModal(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
