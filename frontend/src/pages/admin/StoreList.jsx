import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import SortableTable from '../../components/SortableTable';
import { StarDisplay } from '../../components/StarRating';

export default function AdminStoreList() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await api.get('/admin/stores', { params });
      setStores(data);
    } catch {
      setError('Failed to load stores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStores(); }, []);

  const handleFilter = (e) => { e.preventDefault(); fetchStores(); };
  const handleReset = () => { setFilters({ name: '', email: '', address: '' }); setTimeout(fetchStores, 50); };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    {
      key: 'address', label: 'Address', sortable: true,
      render: (row) => (
        <span style={{ maxWidth: '180px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {row.address || <span style={{ color: 'var(--text-muted)' }}>—</span>}
        </span>
      ),
    },
    {
      key: 'avg_rating', label: 'Rating', sortable: true, sortKey: 'avg_rating',
      render: (row) => (
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <StarDisplay value={row.avg_rating} />
          {row.total_ratings > 0 && (
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              ({row.total_ratings})
            </span>
          )}
        </span>
      ),
    },
    {
      key: 'owner_name', label: 'Owner',
      render: (row) => row.owner_name
        ? <span style={{ fontSize: '13px' }}>{row.owner_name}</span>
        : <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No owner</span>,
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Stores</h1>
          <p className="page-subtitle">All registered stores on the platform</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/admin/add-store')}>
          + Add Store
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleFilter} className="filter-bar">
        <input
          className="form-control"
          placeholder="Filter by name…"
          value={filters.name}
          onChange={e => setFilters(f => ({ ...f, name: e.target.value }))}
        />
        <input
          className="form-control"
          placeholder="Filter by email…"
          value={filters.email}
          onChange={e => setFilters(f => ({ ...f, email: e.target.value }))}
        />
        <input
          className="form-control"
          placeholder="Filter by address…"
          value={filters.address}
          onChange={e => setFilters(f => ({ ...f, address: e.target.value }))}
        />
        <button type="submit" className="btn btn-primary">Filter</button>
        <button type="button" className="btn btn-ghost" onClick={handleReset}>Reset</button>
      </form>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : (
        <SortableTable columns={columns} data={stores} emptyMessage="No stores found" />
      )}
    </div>
  );
}
