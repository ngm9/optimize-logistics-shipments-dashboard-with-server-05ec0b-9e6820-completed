import React from 'react';

const cellStyle = { borderBottom: '1px solid #eee', padding: '0.5rem' };
const headerStyle = {
  borderBottom: '1px solid #ccc',
  textAlign: 'left',
  padding: '0.5rem',
  cursor: 'pointer',
  userSelect: 'none',
  whiteSpace: 'nowrap'
};

const COLUMNS = [
  { key: 'trackingNumber', label: 'Tracking #' },
  { key: 'status', label: 'Status' },
  { key: 'weightKg', label: 'Weight (kg)' },
  { key: 'priority', label: 'Priority' },
  { key: 'updatedAt', label: 'Updated At' }
];

function formatUpdatedAt(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

const ShipmentRow = React.memo(function ShipmentRow({ shipment }) {
  return (
    <tr>
      <td style={cellStyle}>{shipment.trackingNumber}</td>
      <td style={cellStyle}>{shipment.status}</td>
      <td style={cellStyle}>{shipment.weightKg}</td>
      <td style={cellStyle}>{shipment.priority}</td>
      <td style={cellStyle}>{formatUpdatedAt(shipment.updatedAt)}</td>
    </tr>
  );
});

const ShipmentsTable = React.memo(function ShipmentsTable({
  shipments,
  isUpdating,
  sortBy,
  sortOrder,
  onSortChange
}) {
  return (
    <table
      style={{
        width: '100%',
        borderCollapse: 'collapse',
        opacity: isUpdating ? 0.6 : 1,
        transition: 'opacity 150ms ease'
      }}
      aria-busy={isUpdating ? 'true' : 'false'}
    >
      <thead>
        <tr>
          {COLUMNS.map((col) => {
            const isActive = sortBy === col.key;
            const arrow = isActive ? (sortOrder === 'asc' ? ' ▲' : ' ▼') : '';
            return (
              <th
                key={col.key}
                style={headerStyle}
                onClick={() => onSortChange(col.key)}
                aria-sort={
                  isActive ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'
                }
                title={`Sort by ${col.label}`}
              >
                {col.label}
                <span style={{ color: isActive ? '#333' : '#bbb', fontSize: '0.75rem' }}>
                  {arrow}
                </span>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {shipments.length === 0 ? (
          <tr>
            <td colSpan={5} style={{ padding: '1rem', textAlign: 'center', color: '#666' }}>
              No shipments match the selected filter.
            </td>
          </tr>
        ) : (
          shipments.map((s) => <ShipmentRow key={s._id} shipment={s} />)
        )}
      </tbody>
    </table>
  );
});

export default ShipmentsTable;
