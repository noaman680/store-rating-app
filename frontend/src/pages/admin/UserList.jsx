import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import SortableTable from '../../components/SortableTable';
import { StarDisplay } from '../../components/StarRating';

export default function AdminUserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await api.get('/admin/users', { params });
      setUsers(data);
    } catch {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleReset = () => {
    setFilters({ name: '', email: '', address: '', role: '' });
    setTimeout(fetchUsers, 50);
  };

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    {
      key: 'address', label: 'Address', sortable: true,
      render: (row) => (
        <span style={{ maxWidth: '200px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {row.address || <span style={{ color: 'var(--text-muted)' }}>—</span>}
        </span>
      ),
    },
    {
      key: 'role', label: 'Role', sortable: true,
      render: (row) => <span className={`badge badge-${row.role}`}>{row.role.replace('_', ' ')}</span>,
    },
    {
      key: 'store_rating', label: 'Store Rating',
      render: (row) => row.role === 'store_owner'
        ? <StarDisplay value={row.store_rating} />
        : <span style={{ color: 'var(--text-muted)' }}>—</span>,
    },
    {
      key: 'actions', label: 'Actions',
      render: (row) => (
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => navigate(`/admin/users/${row.id}`)}
        >
          View Details
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">Manage all platform users</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/admin/add-user')}>
          + Add User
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
        <select
          className="form-control"
          value={filters.role}
          onChange={e => setFilters(f => ({ ...f, role: e.target.value }))}
          style={{ maxWidth: '180px' }}
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">Normal User</option>
          <option value="store_owner">Store Owner</option>
        </select>
        <button type="submit" className="btn btn-primary">Filter</button>
        <button type="button" className="btn btn-ghost" onClick={handleReset}>Reset</button>
      </form>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : (
        <SortableTable columns={columns} data={users} emptyMessage="No users found" />
      )}
    </div>
  );
}
