import React from 'react';

export const StatusBadge = ({ status }) => {
  const cls = status?.replace(/\s+/g, '-') || 'Pending';
  return <span className={`status-badge status-${cls}`}>{status}</span>;
};

export const PriorityBadge = ({ priority }) => (
  <span className={`priority-badge priority-${priority}`}>{priority}</span>
);
