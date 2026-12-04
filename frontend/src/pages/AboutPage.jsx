import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="page-section container" style={{ maxWidth: 920 }}>
      <div className="card" style={{ marginBottom: 22 }}>
        <span className="badge badge-submitted" style={{ marginBottom: 10 }}>Community Service Project • Batch A1</span>
        <h2 style={{ marginBottom: 12 }}>About SCITRS</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
          The <strong>Smart Community Issue Tracking &amp; Resolution System (SCITRS)</strong> is a student-led Community Service Project (III B.Tech I Semester) built to bridge the gap between citizens, field workers, and municipal authorities. It digitizes civic issue reporting—covering uncollected garbage, drainage overflow, water leakage, damaged roads, and faulty streetlights—with real-time status tracking and overdue escalation.
        </p>

        <div className="grid-2">
          <div style={{ padding: 16, background: 'var(--surface-warm)', borderRadius: 12 }}>
            <h4 style={{ marginBottom: 10 }}>Key Objectives</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem' }}>
              <li style={{ display: 'flex', gap: 8 }}><CheckCircle2 size={18} color="var(--blue)" /> Simple, mobile-first platform for reporting civic issues</li>
              <li style={{ display: 'flex', gap: 8 }}><CheckCircle2 size={18} color="var(--blue)" /> Real-time tracking until resolution</li>
              <li style={{ display: 'flex', gap: 8 }}><CheckCircle2 size={18} color="var(--blue)" /> Faster resolution via notifications &amp; overdue alerts</li>
              <li style={{ display: 'flex', gap: 8 }}><CheckCircle2 size={18} color="var(--blue)" /> Transparency across citizens, workers, and authorities</li>
            </ul>
          </div>
          <div style={{ padding: 16, background: 'var(--blue-tint)', borderRadius: 12 }}>
            <h4 style={{ marginBottom: 10 }}>Technology Stack</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem' }}>
              <li><strong>Frontend:</strong> React.js, React Router, HTML5, CSS3, PWA</li>
              <li><strong>Backend:</strong> Java 17 Spring Boot, REST APIs, JWT Security</li>
              <li><strong>Database:</strong> MongoDB</li>
              <li><strong>Tools:</strong> VS Code, Git &amp; GitHub</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
