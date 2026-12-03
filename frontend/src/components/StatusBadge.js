import React from 'react';

const styles = {
  Pending: 'badge-pending',
  'In Progress': 'badge-progress',
  Resolved: 'badge-resolved',
  Rejected: 'badge-rejected',
};

const StatusBadge = ({ status }) => (
  <span className={`status-badge ${styles[status] || ''}`}>{status}</span>
);

export default StatusBadge;
