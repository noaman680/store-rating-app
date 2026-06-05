import { useState, useEffect } from 'react';
import api from '../../api/axios';
import SortableTable from '../../components/SortableTable';
import { StarDisplay } from '../../components/StarRating';
import { useAuth } from '../../contexts/AuthContext';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/store-owner/dashboard')
      .then(({ data }) => setData(data))
      .catch(() => setError('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const raterColumns = [
    { key: 'name', label: 'Customer Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    {
      key: 'address', label: 'Address',
      render: (row) => row.address || <span style={{ color: 'var(--text-muted)' }}>—</span>,
    },
    {
      key: 'rating', label: 'Rating', sortable: true,
      render: (row) => (
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ color: 'var(--star-filled)' }}>★</span>
          <strong>{row.rating}</strong>
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>/5</span>
        </span>
      ),
    },
    {
      key: 'rated_at', label: 'Date', sortable: true,
      render: (row) => new Date(row.rated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    },
  ];

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  const { store, raters } = data || {};

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Store Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name?.split(' ')[0]}</p>
        </div>
      </div>

      {!store ? (
        <div className="empty-state card" style={{ padding: '60px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏪</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-primary)' }}>
            No Store Assigned
          </div>
          <p style={{ color: 'var(--text-secondary)' }}>
            Contact an administrator to assign you as a store owner.
          </p>
        </div>
      ) : (
        <>
          {/* Store info card */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '18px', marginBottom: '32px' }}>
            <div className="stat-card">
              <div className="stat-icon">⭐</div>
              <div className="stat-value" style={{ color: 'var(--warning)' }}>
                {store.avg_rating ? parseFloat(store.avg_rating).toFixed(1) : '—'}
              </div>
              <div className="stat-label">Average Rating</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-value" style={{ color: 'var(--accent)' }}>
                {store.total_ratings}
              </div>
              <div className="stat-label">Total Reviews</div>
            </div>
          </div>

          {/* Store details */}
          <div className="card" style={{ marginBottom: '28px' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>
              Store Information
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
              {[
                { label: 'Store Name', value: store.name },
                { label: 'Email', value: store.email },
                { label: 'Address', value: store.address || '—' },
                { label: 'Rating', value: <StarDisplay value={store.avg_rating} /> },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
                    {label}
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: '500' }}>
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Raters table */}
          <div className="page-header" style={{ marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: '700' }}>
                Customer Reviews
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
                Users who have submitted ratings for your store
              </p>
            </div>
          </div>

          <SortableTable
            columns={raterColumns}
            data={raters}
            emptyMessage="No ratings yet — share your store to get reviews!"
          />
        </>
      )}
    </div>
  );
}
