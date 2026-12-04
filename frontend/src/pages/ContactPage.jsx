import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { api } from '../services/api';

export default function ContactPage({ showToast }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await api.submitContact(form);
      showToast(res.status, 'success');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page-section container" style={{ maxWidth: 640 }}>
      <div className="card">
        <h2 style={{ marginBottom: 6 }}>Contact SCITRS Support</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 20 }}>
          Have questions or feedback about civic issue resolution? Send us a message.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Your Name *</label>
              <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Subject</label>
            <input className="form-control" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="General Inquiry" />
          </div>
          <div className="form-group">
            <label className="form-label">Message *</label>
            <textarea className="form-control" rows={4} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={sending}>
            <Send size={16} /> {sending ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
