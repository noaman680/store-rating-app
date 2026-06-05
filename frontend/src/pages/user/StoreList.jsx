import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { StarRating, StarDisplay } from '../../components/StarRating';

function RatingModal({ store, onClose, onSave }) {
  const [rating, setRating] = useState(store.user_rating || 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isEdit = !!store.user_rating_id;

  const handleSubmit = async () => {
    if (!rating) { setError('Please select a rating'); return; }
    setLoading(true);
    setError('');
    try {
      if (isEdit) {
        await api.put(`/user/ratings/${store.user_rating_id}`, { rating });
      } else {
        await api.post('/user/ratings', { store_id: store.id, rating });
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="modal-title">{isEdit ? 'Update Rating' : 'Rate This Store'}</div>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>{store.name}</div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
            Select your rating
          </p>
          <StarRating value={rating} onChange={setRating} />
          {rating > 0 && (
            <p style={{ marginTop: '12px', color: 'var(--text-secondary)', fontSize: '14px' }}>
              {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]} — {rating} star{rating !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading || !rating}>
            {loading ? <><span className="spinner" style={{ width: '14px', height: '14px' }} /> Saving…</> : isEdit ? 'Update Rating' : 'Submit Rating'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UserStoreList() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [error, setError] = useState('');
  const [ratingModal, setRatingModal] = useState(null);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await api.get('/user/stores', { params });
      setStores(data);
    } catch {
      setError('Failed to load stores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStores(); }, []);

  const handleSearch = (e) => { e.preventDefault(); fetchStores(); };
  const handleReset = () => { setFilters({ name: '', address: '' }); setTimeout(fetchStores, 50); };

  const handleRatingSaved = () => {
    setRatingModal(null);
    fetchStores();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Stores</h1>
          <p className="page-subtitle">Discover and rate stores on the platform</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSearch} className="filter-bar">
        <input
          className="form-control"
          placeholder="Search by store name…"
          value={filters.name}
          onChange={e => setFilters(f => ({ ...f, name: e.target.value }))}
        />
        <input
          className="form-control"
          placeholder="Search by address…"
          value={filters.address}
          onChange={e => setFilters(f => ({ ...f, address: e.target.value }))}
        />
        <button type="submit" className="btn btn-primary">Search</button>
        <button type="button" className="btn btn-ghost" onClick={handleReset}>Reset</button>
      </form>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : stores.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏪</div>
          <p>No stores found. Try adjusting your search.</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '18px',
        }}>
          {stores.map(store => (
            <div key={store.id} className="card" style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <div style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '17px',
                  fontWeight: '700',
                  color: 'var(--text-primary)',
                  marginBottom: '4px',
                }}>{store.name}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {store.address || 'No address listed'}
                </div>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px',
                background: 'var(--bg-3)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
              }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
                    Overall Rating
                  </div>
                  <StarDisplay value={store.avg_rating} />
                  {store.total_ratings > 0 && (
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {store.total_ratings} review{store.total_ratings !== 1 ? 's' : ''}
                    </div>
                  )}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
                    Your Rating
                  </div>
                  {store.user_rating ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ color: 'var(--star-filled)', fontSize: '14px' }}>★</span>
                      <span style={{ fontWeight: '600', fontSize: '14px' }}>{store.user_rating}</span>
                    </div>
                  ) : (
                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Not rated</span>
                  )}
                </div>
              </div>

              <button
                className={`btn ${store.user_rating ? 'btn-ghost' : 'btn-primary'}`}
                onClick={() => setRatingModal(store)}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {store.user_rating ? '✏️ Modify Rating' : '⭐ Rate This Store'}
              </button>
            </div>
          ))}
        </div>
      )}

      {ratingModal && (
        <RatingModal
          store={ratingModal}
          onClose={() => setRatingModal(null)}
          onSave={handleRatingSaved}
        />
      )}
    </div>
  );
}
