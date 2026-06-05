import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const VALIDATION = {
  name: (v) => {
    if (!v) return 'Name is required';
    if (v.length < 20) return 'Name must be at least 20 characters';
    if (v.length > 60) return 'Name must not exceed 60 characters';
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
};

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    Object.keys(VALIDATION).forEach(field => {
      const msg = VALIDATION[field](form[field]);
      if (msg) errs[field] = msg;
    });
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) {
      const msg = VALIDATION[name]?.(value);
      setErrors(prev => ({ ...prev, [name]: msg || undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/signup', form);
      login(data.token, data.user);
      navigate('/stores');
    } catch (err) {
      if (err.response?.data?.errors) {
        const apiErrs = {};
        err.response.data.errors.forEach(e => { apiErrs[e.path] = e.msg; });
        setErrors(apiErrs);
      } else {
        setServerError(err.response?.data?.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ name, label, type = 'text', placeholder, hint }) => (
    <div className="form-group">
      <label htmlFor={name}>{label}</label>
      {name === 'address' ? (
        <textarea
          id={name}
          name={name}
          className={`form-control ${errors[name] ? 'error' : ''}`}
          placeholder={placeholder}
          value={form[name]}
          onChange={handleChange}
          rows={3}
          style={{ resize: 'vertical' }}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          className={`form-control ${errors[name] ? 'error' : ''}`}
          placeholder={placeholder}
          value={form[name]}
          onChange={handleChange}
        />
      )}
      {errors[name] && <span className="field-error">{errors[name]}</span>}
      {hint && !errors[name] && <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{hint}</span>}
    </div>
  );

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 16px',
      background: 'var(--bg)',
    }}>
      <div style={{ width: '100%', maxWidth: '460px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          marginBottom: '32px', justifyContent: 'center',
        }}>
          <div style={{
            width: '32px', height: '32px',
            background: 'var(--accent)',
            borderRadius: '7px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px',
            boxShadow: '0 0 18px var(--accent-glow)',
          }}>★</div>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '20px',
            fontWeight: '800',
          }}>StoreRate</span>
        </div>

        <div className="card" style={{ padding: '32px' }}>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '24px',
            fontWeight: '700',
            marginBottom: '6px',
          }}>Create your account</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '28px' }}>
            Join StoreRate to discover and review stores
          </p>

          {serverError && <div className="alert alert-error">{serverError}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Field
              name="name"
              label="Full Name"
              placeholder="Your full name (min. 20 characters)"
              hint="Between 20 and 60 characters"
            />
            <Field
              name="email"
              label="Email Address"
              type="email"
              placeholder="you@example.com"
            />
            <Field
              name="address"
              label="Address"
              placeholder="Your address (optional)"
              hint="Max 400 characters"
            />
            <Field
              name="password"
              label="Password"
              type="password"
              placeholder="••••••••"
              hint="8–16 chars, one uppercase, one special character"
            />

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ justifyContent: 'center', marginTop: '8px' }}
            >
              {loading
                ? <><span className="spinner" style={{ width: '16px', height: '16px' }} /> Creating account…</>
                : 'Create Account'
              }
            </button>
          </form>

          <p style={{ marginTop: '20px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: '500' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
