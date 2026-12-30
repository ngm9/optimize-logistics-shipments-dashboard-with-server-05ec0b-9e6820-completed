import React from 'react';

function LoadingSpinner({ rows = 10 }) {
  return (
    <div role="status" aria-live="polite" aria-label="Loading shipments">
      <div style={{ marginBottom: '0.5rem', color: '#555' }}>Loading shipments…</div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ borderBottom: '1px solid #ccc', textAlign: 'left', padding: '0.5rem' }}>Tracking #</th>
            <th style={{ borderBottom: '1px solid #ccc', textAlign: 'left', padding: '0.5rem' }}>Status</th>
            <th style={{ borderBottom: '1px solid #ccc', textAlign: 'left', padding: '0.5rem' }}>Weight (kg)</th>
            <th style={{ borderBottom: '1px solid #ccc', textAlign: 'left', padding: '0.5rem' }}>Priority</th>
            <th style={{ borderBottom: '1px solid #ccc', textAlign: 'left', padding: '0.5rem' }}>Updated At</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <tr key={i}>
              {Array.from({ length: 5 }).map((__, j) => (
                <td key={j} style={{ borderBottom: '1px solid #eee', padding: '0.5rem' }}>
                  <div
                    style={{
                      height: '0.9rem',
                      width: j === 4 ? '70%' : '55%',
                      backgroundColor: '#eee',
                      borderRadius: '3px'
                    }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default LoadingSpinner;
