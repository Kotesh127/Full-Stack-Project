import React from 'react';

export default function StatCard({ title, value, change }) {
  return (
    <div style={styles.card}>
      <span style={styles.title}>{title}</span>
      <h3 style={styles.value}>{value}</h3>
      {change && <span style={styles.change}>{change}</span>}
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: '#ffffff',
    padding: '18px 24px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
    flex: '1',
    minWidth: '200px',
    border: '1px solid #e2e8f0'
  },
  title: {
    color: '#64748b',
    fontSize: '0.85rem',
    fontWeight: '600',
    textTransform: 'uppercase'
  },
  value: {
    margin: '10px 0 4px',
    fontSize: '1.8rem',
    color: '#0f172a'
  },
  change: {
    fontSize: '0.8rem',
    color: '#16a34a'
  }
};