import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const VALIDATION = {
  name: (v) => {
    if (!v?.trim()) return 'Name is required';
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
  password: (v) => {
    if (!v) return 'Password is required';
    if (v.length < 8 || v.length > 16) return 'Password must be 8–16 characters';
    if (!/[A-Z]/.test(v)) return 'Must include at least one uppercase letter';
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(v)) return 'Must include at least one special character';
  },
  role: (v) => { if (!v) return 'Role is required'; },
};

export default function AddUser() {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'user' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    Object.keys(VALIDATION).forEach(k => {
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
      await api.post('/admin/users', form);
      setSuccess('User created successfully!');
      setForm({ name: '', email: '', address: '', password: '', role: 'user' });
      setFieldErrors({});
    } catch (err) {
      if (err.response?.data?.errors) {
        const apiErrs = {};
        err.response.data.errors.forEach(e => { apiErrs[e.path] = e.msg; });
        setFieldErrors(apiErrs);
      } else {
        setServerError(err.response?.data?.message || 'Failed to create user');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/admin/users')} style={{ marginBottom: '12px' }}>
            ← Back to Users
          </button>
          <h1 className="page-title">Add New User</h1>
          <p className="page-subtitle">Create an admin, normal user, or store owner account</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '560px' }}>
        {serverError && <div className="alert alert-error">{serverError}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {[
            { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Full name (min. 20 characters)', hint: '20–60 characters required' },
            { name: 'email', label: 'Email Address', type: 'email', placeholder: 'user@example.com' },
            { name: 'password', label: 'Password', type: 'password', placeholder: '••••••••', hint: '8–16 chars, uppercase + special char' },
          ].map(({ name, label, type, placeholder, hint }) => (
            <div key={name} className="form-group">
              <label htmlFor={name}>{label}</label>
              <input
                id={name} name={name} type={type}
                className={`form-control ${fieldErrors[name] ? 'error' : ''}`}
                placeholder={placeholder}
                value={form[name]}
                onChange={handleChange}
              />
              {fieldErrors[name] && <span className="field-error">{fieldErrors[name]}</span>}
              {hint && !fieldErrors[name] && <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{hint}</span>}
            </div>
          ))}

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea
              id="address" name="address"
              className={`form-control ${fieldErrors.address ? 'error' : ''}`}
              placeholder="User's address (max 400 characters)"
              value={form.address}
              onChange={handleChange}
              rows={3} style={{ resize: 'vertical' }}
            />
            {fieldErrors.address && <span className="field-error">{fieldErrors.address}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="role">Role</label>
            <select
              id="role" name="role"
              className={`form-control ${fieldErrors.role ? 'error' : ''}`}
              value={form.role}
              onChange={handleChange}
            >
              <option value="user">Normal User</option>
              <option value="admin">Administrator</option>
              <option value="store_owner">Store Owner</option>
            </select>
            {fieldErrors.role && <span className="field-error">{fieldErrors.role}</span>}
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner" style={{ width: '14px', height: '14px' }} /> Creating…</> : 'Create User'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/users')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
