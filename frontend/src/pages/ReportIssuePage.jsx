import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

const CATEGORIES = [
  'Garbage Collection',
  'Drainage Problems',
  'Water Leakage',
  'Damaged Roads',
  'Streetlight Problems',
  'Other Civic Issues',
];

export default function ReportIssuePage({ showToast }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    category: 'Garbage Collection',
    description: '',
    locationAddress: '',
    ward: '',
    latitude: '',
    longitude: '',
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        setForm((prev) => ({
          ...prev,
          latitude: lat,
          longitude: lng,
          locationAddress: prev.locationAddress || `GPS (${lat}, ${lng})`,
        }));
        showToast('GPS coordinates captured!', 'success');
      },
      () => showToast('Unable to fetch GPS location. Please enter address manually.', 'error')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('category', form.category);
      fd.append('description', form.description);
      fd.append('locationAddress', form.locationAddress);
      fd.append('ward', form.ward);
      if (form.latitude) fd.append('latitude', form.latitude);
      if (form.longitude) fd.append('longitude', form.longitude);
      if (image) fd.append('image', image);

      const res = await api.createComplaint(fd);
      setCreated(res);
      showToast(`Complaint ${res.complaintCode} submitted!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    return (
      <div className="page-section container" style={{ maxWidth: 600 }}>
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <CheckCircle2 size={54} color="var(--success)" style={{ margin: '0 auto 14px' }} />
          <h2>Complaint Submitted Successfully!</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '10px 0 18px' }}>
            Save your unique tracking ID to follow updates in real time:
          </p>
          <div style={{
            display: 'inline-block', padding: '10px 22px', background: 'var(--blue-tint)',
            color: 'var(--blue)', fontWeight: 800, fontSize: '1.25rem', borderRadius: 12, marginBottom: 22
          }}>
            {created.complaintCode}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => navigate(`/track?code=${created.complaintCode}`)}>
              Track This Complaint
            </button>
            <button className="btn btn-outline" onClick={() => navigate('/my-complaints')}>
              View My Complaints
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-section container" style={{ maxWidth: 740 }}>
      <div className="card">
        <h2 style={{ marginBottom: 6 }}>Report a Community Issue</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 22 }}>
          Provide accurate details, a photo, and the location so authorities can dispatch a worker quickly.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Issue Category *</label>
              <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Ward / Zone</label>
              <input className="form-control" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} placeholder="e.g. Ward 12" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Issue Title *</label>
            <input className="form-control" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Brief summary (e.g. Overflowing garbage bin near Gandhi Park)" />
          </div>

          <div className="form-group">
            <label className="form-label">Location / Landmark *</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input className="form-control" style={{ flex: 1, minWidth: 220 }} required value={form.locationAddress} onChange={(e) => setForm({ ...form, locationAddress: e.target.value })} placeholder="Street name, landmark, or area" />
              <button type="button" className="btn btn-secondary" onClick={detectLocation}>
                <MapPin size={16} /> Use GPS
              </button>
            </div>
            {form.latitude && (
              <small style={{ color: 'var(--success)', fontWeight: 600 }}>
                Coordinates attached: {form.latitude}, {form.longitude}
              </small>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Detailed Description *</label>
            <textarea className="form-control" rows={4} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the severity, duration, and any safety impact..." />
          </div>

          <div className="form-group">
            <label className="form-label">Upload Issue Photograph</label>
            <label style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              padding: 18, border: '2px dashed var(--border)', borderRadius: 12, cursor: 'pointer',
              background: 'var(--bg-page)'
            }}>
              <Camera size={20} color="var(--blue)" />
              <span style={{ fontWeight: 600, color: 'var(--navy)' }}>
                {image ? image.name : 'Tap to capture or choose an image (max 10MB)'}
              </span>
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageChange} />
            </label>
            {preview && (
              <img src={preview} alt="Preview" style={{ marginTop: 12, borderRadius: 12, maxHeight: 220, objectFit: 'cover' }} />
            )}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            <Send size={17} /> {submitting ? 'Submitting Complaint...' : 'Submit Complaint'}
          </button>
        </form>
      </div>
    </div>
  );
}
