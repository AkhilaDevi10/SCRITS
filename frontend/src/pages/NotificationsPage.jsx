import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function NotificationsPage({ showToast }) {
  const { refreshUnread } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const data = await api.getNotifications();
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markOne = async (id) => {
    await api.markNotificationRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    refreshUnread();
  };

  const markAll = async () => {
    await api.markAllNotificationsRead();
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    refreshUnread();
    showToast('All notifications marked as read.', 'success');
  };

  return (
    <div className="page-section container" style={{ maxWidth: 780 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <h2>Notifications</h2>
        {items.some((n) => !n.read) && (
          <button className="btn btn-secondary btn-sm" onClick={markAll}>
            <CheckCheck size={16} /> Mark All Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="card">Loading notifications...</div>
      ) : items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <Bell size={36} color="var(--text-muted)" style={{ margin: '0 auto 10px' }} />
          <p style={{ color: 'var(--text-secondary)' }}>You have no notifications yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((n) => (
            <div
              key={n.id}
              className="card"
              style={{
                borderLeft: n.read ? '4px solid var(--border)' : '4px solid var(--blue)',
                background: n.read ? 'var(--white)' : 'var(--blue-tint)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div>
                  <h4 style={{ fontSize: '0.98rem' }}>{n.title}</h4>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 4 }}>{n.message}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {new Date(n.createdAt).toLocaleString()} {n.complaintCode ? `• ${n.complaintCode}` : ''}
                  </span>
                </div>
                {!n.read && (
                  <button className="btn btn-outline btn-sm" onClick={() => markOne(n.id)}>Mark Read</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
