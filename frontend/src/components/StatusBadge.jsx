import React from 'react';

export default function StatusBadge({ status }) {
  const key = (status || 'SUBMITTED').toLowerCase();
  const label = (status || 'SUBMITTED').replace('_', ' ');
  return <span className={`badge badge-${key}`}>{label}</span>;
}

export function PriorityBadge({ priority }) {
  const key = (priority || 'MEDIUM').toLowerCase();
  return <span className={`badge badge-${key}`}>{priority || 'MEDIUM'}</span>;
}
