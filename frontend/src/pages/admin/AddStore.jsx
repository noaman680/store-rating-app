import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const VALIDATION = {
  name: (v) => {
    if (!v?.trim()) return 'Store name is required';
    if (v.trim().length < 20) return 'Name must be at least 20 characters';
    if (v.trim().length > 60) return 'Name must not exceed 60 characters';
  },
  email: (v) => {
    if (!v) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Must be a valid email address';
  },
  address: (v) => {
    if (v && v.length > 400) return 'Address must not exceed 400 characters';
  },
};

export default function AddStore() {
  const [form, setForm] = useState({ name: '', email: '', address: '', owner_id: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [owners, setOwners] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/admin/store-owners')
      .then(({ data }) => setOwners(data))
      .catch(() => {});
  }, []);

  const validate = () => {
    const errs = {};
    ['name', 'email', 'address'].forEach(k => {
      const msg = VALIDATION[k](form[k]);
      if (msg) errs[k] = msg;
    });
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (fieldErrors[name]) {
      const msg = VALIDATION[name]?.(value);
      setFieldErrors(prev => ({ ...prev, [name]: msg || undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(''); setSuccess('');
    const errs = validate();
    if (Object.keys(errs).length > 0) { setFieldErrors(errs); return; }

    setLoading(true);
    try {
      const payload = { ...form, owner_id: form.owner_id || null };
      await api.post('/admin/stores', payload);
      setSuccess('Store created successfully!');
      setForm({ name: '', email: '', address: '', owner_id: '' });
      setFieldErrors({});
    } catch (err) {
      if (err.response?.data?.errors) {
        const apiErrs = {};
        err.response.data.errors.forEach(e => { apiErrs[e.path] = e.msg; });
        setFieldErrors(apiErrs);
      } else {
        setServerError(err.response?.data?.message || 'Failed to create store');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/admin/stores')} style={{ marginBottom: '12px' }}>
            ← Back to Stores
          </button>
          <h1 className="page-title">Add New Store</h1>
          <p className="page-subtitle">Register a new store on the platform</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '560px' }}>
        {serverError && <div className="alert alert-error">{serverError}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="form-group">
            <label htmlFor="name">Store Name</label>
            <input
              id="name" name="name" type="text"
              className={`form-control ${fieldErrors.name ? 'error' : ''}`}
              placeholder="Store name (min. 20 characters)"
              value={form.name}
              onChange={handleChange}
            />
            {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            {!fieldErrors.name && <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>20–60 characters required</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Store Email</label>
            <input
              id="email" name="email" type="email"
              className={`form-control ${fieldErrors.email ? 'error' : ''}`}
              placeholder="store@example.com"
              value={form.email}
              onChange={handleChange}
            />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea
              id="address" name="address"
              className={`form-control ${fieldErrors.address ? 'error' : ''}`}
              placeholder="Store address (max 400 characters)"
              value={form.address}
              onChange={handleChange}
              rows={3} style={{ resize: 'vertical' }}
            />
            {fieldErrors.address && <span className="field-error">{fieldErrors.address}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="owner_id">Store Owner (optional)</label>
            <select
              id="owner_id" name="owner_id"
              className="form-control"
              value={form.owner_id}
              onChange={handleChange}
            >
              <option value="">— No owner assigned —</option>
              {owners.map(o => (
                <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
              ))}
            </select>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Only users with Store Owner role are shown
            </span>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner" style={{ width: '14px', height: '14px' }} /> Creating…</> : 'Create Store'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/stores')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
