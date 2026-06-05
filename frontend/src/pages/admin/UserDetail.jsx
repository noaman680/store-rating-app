import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { StarDisplay } from '../../components/StarRating';

export default function UserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/admin/users/${id}`)
      .then(({ data }) => setUser(data))
      .catch(() => setError('User not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (error) return (
    <div>
      <div className="alert alert-error">{error}</div>
      <button className="btn btn-secondary" onClick={() => navigate('/admin/users')}>← Back</button>
    </div>
  );

  const rows = [
    { label: 'Full Name', value: user.name },
    { label: 'Email Address', value: user.email },
    { label: 'Address', value: user.address || '—' },
    {
      label: 'Role',
      value: <span className={`badge badge-${user.role}`}>{user.role.replace('_', ' ')}</span>
    },
    { label: 'Joined', value: new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) },
    ...(user.role === 'store_owner' ? [{
      label: 'Store Rating',
      value: <StarDisplay value={user.store_rating} />,
    }] : []),
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/admin/users')}
            style={{ marginBottom: '12px' }}
          >
            ← Back to Users
          </button>
          <h1 className="page-title">User Details</h1>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '600px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
          <div style={{
            width: '56px', height: '56px',
            borderRadius: '50%',
            background: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px',
            fontWeight: '700',
            color: '#fff',
            flexShrink: 0,
          }}>
            {user.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: '700' }}>
              {user.name}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{user.email}</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
          {rows.map(({ label, value }) => (
            <div key={label} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '14px 0',
              borderBottom: '1px solid var(--border)',
              gap: '16px',
            }}>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '500', minWidth: '120px' }}>
                {label}
              </span>
              <span style={{ fontSize: '14px', color: 'var(--text-primary)', textAlign: 'right' }}>
                {value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
