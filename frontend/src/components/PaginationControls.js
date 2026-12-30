import React from 'react';

function PaginationControls({ page, total, limit, isPlaceholderData, onPageChange }) {
  const totalPages = limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1;
  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = total === 0 ? 0 : Math.min(page * limit, total);

  return (
    <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
      >
        Prev
      </button>
      <span>
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={isPlaceholderData || page >= totalPages}
      >
        Next
      </button>
      <span style={{ color: '#666', fontSize: '0.9rem' }}>
        {total === 0 ? '0 results' : `Showing ${startItem}–${endItem} of ${total}`}
      </span>
    </div>
  );
}

export default PaginationControls;
