import React from 'react';
import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="grid-3" style={{ gap: 24, marginBottom: 24 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: '1.15rem', color: '#fff', marginBottom: 10 }}>
              <Building2 size={20} /> SCITRS
            </div>
            <p style={{ fontSize: '0.88rem', opacity: 0.8 }}>
              Smart Community Issue Tracking &amp; Resolution System — empowering citizens, field workers, and municipal authorities for cleaner, safer communities.
            </p>
          </div>
          <div>
            <h4 style={{ color: '#fff', marginBottom: 10, fontSize: '0.95rem' }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.88rem' }}>
              <Link to="/">Home</Link>
              <Link to="/track">Track Complaint</Link>
              <Link to="/about">About Us</Link>
              <Link to="/contact">Contact Us</Link>
            </div>
          </div>
          <div>
            <h4 style={{ color: '#fff', marginBottom: 10, fontSize: '0.95rem' }}>Community Service Project</h4>
            <p style={{ fontSize: '0.86rem', opacity: 0.8 }}>
              III B.Tech I Semester • Batch A1<br />
              Built with React.js PWA, Java Spring Boot &amp; MongoDB.
            </p>
          </div>
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 16, fontSize: '0.82rem', opacity: 0.75, textAlign: 'center' }}>
          © {new Date().getFullYear()} SCITRS — Smart Community Issue Tracking &amp; Resolution System.
        </div>
      </div>
    </footer>
  );
}
