import { useState, useMemo } from 'react';

export default function SortableTable({ columns, data, emptyMessage = 'No records found' }) {
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState('asc');

  const handleSort = (field) => {
    if (!field) return;
    if (sortField === field) {
      setSortOrder(o => o === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sorted = useMemo(() => {
    if (!sortField) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortField] ?? '';
      const bVal = b[sortField] ?? '';
      const cmp = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [data, sortField, sortOrder]);

  return (
    <>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              {columns.map(col => (
                <th
                  key={col.key || col.label}
                  className={[
                    col.sortable ? 'sortable' : '',
                    sortField === col.sortKey ? 'sort-active' : '',
                  ].join(' ')}
                  onClick={() => col.sortable && handleSort(col.sortKey || col.key)}
                >
                  {col.label}
                  {col.sortable && (
                    <span className="sort-icon">
                      {sortField === (col.sortKey || col.key)
                        ? sortOrder === 'asc' ? ' ▲' : ' ▼'
                        : ' ⇅'}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <div className="empty-state">
                    <p>{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              sorted.map((row, i) => (
                <tr key={row.id || i}>
                  {columns.map(col => (
                    <td key={col.key || col.label}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {sorted.length > 0 && (
        <p className="table-info">{sorted.length} record{sorted.length !== 1 ? 's' : ''}</p>
      )}
    </>
  );
}
