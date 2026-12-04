import React from 'react';
import { Check, AlertTriangle } from 'lucide-react';

const STAGES = ['SUBMITTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];

export default function StatusTimeline({ status, timeline = [] }) {
  const isOverdue = status === 'OVERDUE';
  const currentIndex = isOverdue ? 3 : STAGES.indexOf(status);

  return (
    <div>
      {isOverdue && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
          background: 'var(--danger-bg)', color: 'var(--danger)', borderRadius: 10,
          fontWeight: 600, marginBottom: 14
        }}>
          <AlertTriangle size={20} />
          <span>This complaint has exceeded its target deadline and is marked OVERDUE.</span>
        </div>
      )}

      <div className="timeline-stepper">
        {STAGES.map((stage, idx) => {
          const done = idx < currentIndex || status === 'RESOLVED';
          const current = idx === currentIndex && status !== 'RESOLVED';
          return (
            <div key={stage} className={`step-item ${done ? 'done' : ''} ${current ? 'current' : ''}`}>
              <div className="step-circle">
                {done ? <Check size={16} /> : idx + 1}
              </div>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--navy)' }}>
                  {stage.replace('_', ' ')}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {timeline.length > 0 && (
        <div style={{ marginTop: 18, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
          <h4 style={{ fontSize: '0.92rem', marginBottom: 10 }}>Activity Log</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {timeline.map((item, i) => (
              <div key={i} style={{
                padding: '10px 14px', background: 'var(--bg-page)', borderRadius: 10,
                borderLeft: '3px solid var(--blue)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <strong style={{ fontSize: '0.84rem' }}>{item.status?.replace('_', ' ')}</strong>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {item.timestamp ? new Date(item.timestamp).toLocaleString() : ''}
                  </span>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>{item.note}</p>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Updated by {item.updatedBy} ({item.updatedByRole})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
