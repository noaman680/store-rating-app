import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';

const adminLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: '◈' },
  { to: '/admin/users', label: 'Users', icon: '◉' },
  { to: '/admin/stores', label: 'Stores', icon: '◎' },
  { to: '/admin/add-user', label: 'Add User', icon: '⊕' },
  { to: '/admin/add-store', label: 'Add Store', icon: '⊞' },
];

const userLinks = [
  { to: '/stores', label: 'Browse Stores', icon: '◎' },
  { to: '/change-password', label: 'Change Password', icon: '⬡' },
];

const ownerLinks = [
  { to: '/owner/dashboard', label: 'My Store', icon: '◈' },
  { to: '/owner/change-password', label: 'Change Password', icon: '⬡' },
];

const roleLinkMap = {
  admin: adminLinks,
  user: userLinks,
  store_owner: ownerLinks,
};

const roleLabels = {
  admin: 'Administrator',
  user: 'Normal User',
  store_owner: 'Store Owner',
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = roleLinkMap[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: 'var(--sidebar-width)',
        background: 'var(--bg-2)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0, bottom: 0, left: 0,
        zIndex: 100,
        overflowY: 'auto',
      }}>
        {/* Logo */}
        <div style={{
          padding: '24px 20px 20px',
          borderBottom: '1px solid var(--border)',
        }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '20px',
            fontWeight: '800',
            letterSpacing: '-0.02em',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <span style={{
              width: '28px', height: '28px',
              background: 'var(--accent)',
              borderRadius: '6px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '16px',
              boxShadow: '0 0 14px var(--accent-glow)',
            }}>★</span>
            StoreRate
          </div>
        </div>

        {/* User info */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border)',
        }}>
          <div style={{
            width: '36px', height: '36px',
            borderRadius: '50%',
            background: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px',
            fontWeight: '700',
            marginBottom: '8px',
            color: '#fff',
          }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div style={{
            fontSize: '14px',
            fontWeight: '600',
            color: 'var(--text-primary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>{user?.name}</div>
          <span className={`badge badge-${user?.role}`} style={{ marginTop: '4px' }}>
            {roleLabels[user?.role]}
          </span>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '12px 12px' }}>
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 12px',
                borderRadius: 'var(--radius-sm)',
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-subtle)' : 'transparent',
                fontWeight: isActive ? '600' : '400',
                fontSize: '14px',
                transition: 'all 0.15s',
                textDecoration: 'none',
                marginBottom: '2px',
                border: isActive ? '1px solid rgba(79,135,255,0.15)' : '1px solid transparent',
              })}
            >
              <span style={{ fontSize: '16px', lineHeight: '1' }}>{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: '12px 12px', borderTop: '1px solid var(--border)' }}>
          <button
            onClick={handleLogout}
            className="btn btn-ghost"
            style={{ width: '100%', justifyContent: 'center', gap: '8px' }}
          >
            <span>⎋</span> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{
        marginLeft: 'var(--sidebar-width)',
        flex: 1,
        minHeight: '100vh',
        padding: '32px',
        background: 'var(--bg)',
        overflowX: 'hidden',
      }}>
        {children}
      </main>
    </div>
  );
}
