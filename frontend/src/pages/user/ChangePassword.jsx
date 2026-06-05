import { useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../contexts/AuthContext';

const VALIDATION = {
  currentPassword: (v) => { if (!v) return 'Current password is required'; },
  newPassword: (v) => {
    if (!v) return 'New password is required';
    if (v.length < 8 || v.length > 16) return 'Password must be 8–16 characters';
    if (!/[A-Z]/.test(v)) return 'Must include at least one uppercase letter';
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(v)) return 'Must include at least one special character';
  },
  confirmPassword: (v, form) => {
    if (!v) return 'Please confirm your password';
    if (v !== form.newPassword) return 'Passwords do not match';
  },
};

export default function ChangePassword({ apiPath }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const resolvedPath = apiPath || (user?.role === 'store_owner' ? '/store-owner/password' : '/user/password');

  const validate = () => {
    const errs = {};
    Object.keys(VALIDATION).forEach(k => {
      const msg = VALIDATION[k](form[k], form);
      if (msg) errs[k] = msg;
    });
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (fieldErrors[name]) {
      const msg = VALIDATION[name]?.(value, { ...form, [name]: value });
      setFieldErrors(prev => ({ ...prev, [name]: msg || undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    const errs = validate();
    if (Object.keys(errs).length > 0) { setFieldErrors(errs); return; }

    setLoading(true);
    try {
      await api.put(resolvedPath, {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setSuccess('Password updated successfully!');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setFieldErrors({});
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: 'currentPassword', label: 'Current Password', placeholder: 'Your current password' },
    { name: 'newPassword', label: 'New Password', placeholder: '8–16 chars, uppercase + special', hint: '8–16 characters, one uppercase letter, one special character' },
    { name: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Repeat new password' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Change Password</h1>
          <p className="page-subtitle">Update your account password</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '480px' }}>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {fields.map(({ name, label, placeholder, hint }) => (
            <div key={name} className="form-group">
              <label htmlFor={name}>{label}</label>
              <input
                id={name} name={name} type="password"
                className={`form-control ${fieldErrors[name] ? 'error' : ''}`}
                placeholder={placeholder}
                value={form[name]}
                onChange={handleChange}
                autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
              />
              {fieldErrors[name] && <span className="field-error">{fieldErrors[name]}</span>}
              {hint && !fieldErrors[name] && (
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{hint}</span>
              )}
            </div>
          ))}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ marginTop: '8px' }}
          >
            {loading
              ? <><span className="spinner" style={{ width: '14px', height: '14px' }} /> Updating…</>
              : 'Update Password'
            }
          </button>
        </form>
      </div>
    </div>
  );
}
