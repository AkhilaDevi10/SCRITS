import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trash2, Droplets, Waves, Construction, Lightbulb, HelpCircle,
  ArrowRight, ShieldCheck, Users, Wrench, Search, Smartphone
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { name: 'Garbage Collection', icon: Trash2, desc: 'Overflowing bins, uncollected waste, littering.' },
  { name: 'Drainage Problems', icon: Waves, desc: 'Clogged stormwater drains, sewage overflow.' },
  { name: 'Water Leakage', icon: Droplets, desc: 'Burst pipelines, public tap leaks, supply waste.' },
  { name: 'Damaged Roads', icon: Construction, desc: 'Potholes, broken pavements, road hazards.' },
  { name: 'Streetlight Problems', icon: Lightbulb, desc: 'Non-functional streetlights, dark intersections.' },
  { name: 'Other Civic Issues', icon: HelpCircle, desc: 'Fallen trees, public park or safety hazards.' },
];

export default function HomePage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, resolved: 0, inProgress: 0, submitted: 0 });

  useEffect(() => {
    api.getPublicStats().then(setStats).catch(() => {});
  }, []);

  const dashRoute = user?.role === 'ADMIN' ? '/admin' : user?.role === 'WORKER' ? '/worker' : '/citizen';

  return (
    <div>
      <section className="hero">
        <div className="container">
          <div className="hero-badge">
            <Smartphone size={14} /> MOBILE-FIRST CIVIC PLATFORM • PWA READY
          </div>
          <h1>Smart Community Issue Tracking &amp; Resolution System</h1>
          <p style={{ maxWidth: 680, fontSize: '1.05rem', opacity: 0.92, marginBottom: 26 }}>
            Report neighborhood civic issues with photos and GPS location, track every stage in real time, and collaborate with municipal authorities and field workers for faster resolution.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {user ? (
              <Link to={dashRoute} className="btn" style={{ background: '#fff', color: 'var(--navy)' }}>
                Go to My Dashboard <ArrowRight size={17} />
              </Link>
            ) : (
              <Link to="/register" className="btn" style={{ background: '#fff', color: 'var(--navy)' }}>
                Report an Issue Now <ArrowRight size={17} />
              </Link>
            )}
            <Link to="/track" className="btn" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)' }}>
              <Search size={17} /> Track Complaint ID
            </Link>
          </div>

          <div className="grid-4" style={{ marginTop: 36 }}>
            <div className="card" style={{ background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.2)', color: '#fff' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{stats.total}</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.88 }}>Total Complaints</div>
            </div>
            <div className="card" style={{ background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.2)', color: '#fff' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{stats.submitted}</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.88 }}>Newly Submitted</div>
            </div>
            <div className="card" style={{ background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.2)', color: '#fff' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{stats.inProgress}</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.88 }}>Active In Progress</div>
            </div>
            <div className="card" style={{ background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.2)', color: '#fff' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800 }}>{stats.resolved}</div>
              <div style={{ fontSize: '0.82rem', opacity: 0.88 }}>Resolved Issues</div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section container">
        <h2 style={{ fontSize: '1.6rem', marginBottom: 8 }}>Three Core User Roles</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>
          Dedicated dashboards designed for transparency, accountability, and rapid field action.
        </p>
        <div className="grid-3">
          <div className="card card-hover" style={{ background: 'var(--gradient-card)' }}>
            <div className="brand-mark" style={{ marginBottom: 14 }}><Users size={20} /></div>
            <h3 style={{ marginBottom: 8 }}>Citizen Portal</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Submit civic complaints with photos and GPS location, get a unique tracking ID, and view live status timelines and completion proof.
            </p>
          </div>
          <div className="card card-hover" style={{ background: 'var(--gradient-card)' }}>
            <div className="brand-mark" style={{ marginBottom: 14 }}><ShieldCheck size={20} /></div>
            <h3 style={{ marginBottom: 8 }}>Admin / Authority</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Verify incoming reports, assign field workers with priorities and deadlines, monitor overdue alerts, and review analytics.
            </p>
          </div>
          <div className="card card-hover" style={{ background: 'var(--gradient-card)' }}>
            <div className="brand-mark" style={{ marginBottom: 14 }}><Wrench size={20} /></div>
            <h3 style={{ marginBottom: 8 }}>Field Worker</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Receive assigned tasks, view exact issue locations and photos, update progress notes, and upload completion photographs.
            </p>
          </div>
        </div>
      </section>

      <section className="page-section" style={{ background: 'var(--surface-warm)' }}>
        <div className="container">
          <h2 style={{ fontSize: '1.6rem', marginBottom: 8 }}>Supported Civic Issue Categories</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>
            Select a category when reporting an issue to route it directly to the right department.
          </p>
          <div className="grid-3">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div key={cat.name} className="card card-hover" style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12, background: 'var(--blue-tint)',
                    color: 'var(--blue)', display: 'grid', placeItems: 'center', flexShrink: 0
                  }}>
                    <Icon size={22} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', marginBottom: 4 }}>{cat.name}</h4>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{cat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
