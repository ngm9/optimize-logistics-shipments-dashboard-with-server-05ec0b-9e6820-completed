import React from 'react';

const PAGE_SIZE_OPTIONS = [50, 100, 500, 1000];

function ShipmentFilters({ status, limit, onStatusChange, onLimitChange }) {
  return (
    <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
      <label>
        Status:
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          style={{ marginLeft: '0.5rem' }}
        >
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="in_transit">In Transit</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </label>

      <label>
        Per page:
        <select
          value={limit}
          onChange={(e) => onLimitChange(Number(e.target.value))}
          style={{ marginLeft: '0.5rem' }}
        >
          {PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export default ShipmentFilters;
