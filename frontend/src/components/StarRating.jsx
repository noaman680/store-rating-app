import { useState } from 'react';

export function StarRating({ value, onChange, readonly = false }) {
  const [hover, setHover] = useState(0);

  if (readonly) {
    return (
      <div className="star-display">
        {[1, 2, 3, 4, 5].map(i => (
          <span key={i} className={`star ${i <= Math.round(value || 0) ? 'filled' : ''}`}>★</span>
        ))}
      </div>
    );
  }

  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map(i => (
        <span
          key={i}
          className={`star ${i <= (hover || value) ? 'filled' : ''}`}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange?.(i)}
          role="button"
          aria-label={`Rate ${i} star${i !== 1 ? 's' : ''}`}
          tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && onChange?.(i)}
          style={{ fontSize: '24px' }}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export function StarDisplay({ value, showNumber = true }) {
  const rounded = Math.round((value || 0) * 10) / 10;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
      <span style={{ color: 'var(--star-filled)', fontSize: '14px' }}>★</span>
      <span style={{
        fontSize: '13px',
        fontWeight: '600',
        color: value ? 'var(--text-primary)' : 'var(--text-muted)',
      }}>
        {value ? rounded.toFixed(1) : 'N/A'}
      </span>
    </span>
  );
}
