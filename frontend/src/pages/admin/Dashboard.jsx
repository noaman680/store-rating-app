import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(({ data }) => setStats(data))
      .catch(() => setError('Failed to load dashboard stats'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Platform overview and key metrics</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {stats && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '20px',
          marginBottom: '40px',
        }}>
          <div className="stat-card" style={{ '--stat-color': 'var(--accent)' }}>
            <div className="stat-icon">👤</div>
            <div className="stat-value" style={{ color: 'var(--accent)' }}>{stats.totalUsers}</div>
            <div className="stat-label">Registered Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏪</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.totalStores}</div>
            <div className="stat-label">Stores on Platform</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⭐</div>
            <div className="stat-value" style={{ color: 'var(--warning)' }}>{stats.totalRatings}</div>
            <div className="stat-label">Ratings Submitted</div>
          </div>
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '16px',
      }}>
        {[
          { title: 'Manage Users', desc: 'View, filter and manage all users on the platform', link: '/admin/users', icon: '👥', color: 'var(--role-admin)' },
          { title: 'Manage Stores', desc: 'Browse and manage all registered stores', link: '/admin/stores', icon: '🏬', color: 'var(--success)' },
          { title: 'Add New User', desc: 'Create admin, normal user, or store owner accounts', link: '/admin/add-user', icon: '➕', color: 'var(--accent)' },
          { title: 'Add New Store', desc: 'Register a new store and assign an owner', link: '/admin/add-store', icon: '🆕', color: 'var(--warning)' },
        ].map(item => (
          <a
            key={item.title}
            href={item.link}
            style={{
              display: 'block',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              padding: '22px',
              textDecoration: 'none',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-2)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
          >
            <div style={{ fontSize: '28px', marginBottom: '12px' }}>{item.icon}</div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: '16px',
              fontWeight: '700',
              color: 'var(--text-primary)',
              marginBottom: '6px',
            }}>{item.title}</div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{item.desc}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
