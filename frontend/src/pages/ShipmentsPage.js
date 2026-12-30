import React, { useEffect, useCallback } from 'react';
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import ShipmentsTable from '../components/ShipmentsTable';
import ShipmentFilters from '../components/ShipmentFilters';
import LoadingSpinner from '../components/LoadingSpinner';
import PaginationControls from '../components/PaginationControls';
import api from '../services/api';

const DEFAULT_PAGE_SIZE = 50;
const ALLOWED_PAGE_SIZES = [50, 100, 500, 1000];
const ALLOWED_STATUSES = ['pending', 'in_transit', 'delivered', 'cancelled'];
const ALLOWED_SORT_FIELDS = ['trackingNumber', 'status', 'weightKg', 'priority', 'updatedAt'];
const ALLOWED_SORT_ORDERS = ['asc', 'desc'];
const DEFAULT_SORT_BY = 'updatedAt';
const DEFAULT_SORT_ORDER = 'desc';

async function fetchShipments({ status, page, limit, sortBy, sortOrder, signal }) {
  const params = { page, limit, sortBy, sortOrder };
  if (status) {
    params.status = status;
  }
  const response = await api.get('/shipments', { params, signal });
  return response.data;
}

function ShipmentsPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get('status') || '';
  const status = ALLOWED_STATUSES.includes(rawStatus) ? rawStatus : '';
  const rawPage = Number(searchParams.get('page'));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const rawLimit = Number(searchParams.get('limit'));
  const limit = ALLOWED_PAGE_SIZES.includes(rawLimit) ? rawLimit : DEFAULT_PAGE_SIZE;
  const rawSortBy = searchParams.get('sortBy') || '';
  const sortBy = ALLOWED_SORT_FIELDS.includes(rawSortBy) ? rawSortBy : DEFAULT_SORT_BY;
  const rawSortOrder = searchParams.get('sortOrder') || '';
  const sortOrder = ALLOWED_SORT_ORDERS.includes(rawSortOrder)
    ? rawSortOrder
    : DEFAULT_SORT_ORDER;

  const {
    data,
    error,
    isPending,
    isError,
    isFetching,
    isPlaceholderData,
    refetch
  } = useQuery({
    queryKey: ['shipments', { status, page, limit, sortBy, sortOrder }],
    queryFn: ({ signal }) =>
      fetchShipments({ status, page, limit, sortBy, sortOrder, signal }),
    placeholderData: keepPreviousData
  });

  const shipments = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  // Prefetch the next page in the background so pagination feels instant.
  useEffect(() => {
    if (!isPlaceholderData && page < totalPages) {
      const nextPage = page + 1;
      queryClient.prefetchQuery({
        queryKey: ['shipments', { status, page: nextPage, limit, sortBy, sortOrder }],
        queryFn: ({ signal }) =>
          fetchShipments({ status, page: nextPage, limit, sortBy, sortOrder, signal })
      });
    }
  }, [queryClient, status, page, limit, sortBy, sortOrder, totalPages, isPlaceholderData]);

  const updateParams = useCallback(
    (overrides) => {
      const nextStatus = 'status' in overrides ? overrides.status : status;
      const nextPage = 'page' in overrides ? overrides.page : page;
      const nextLimit = 'limit' in overrides ? overrides.limit : limit;
      const nextSortBy = 'sortBy' in overrides ? overrides.sortBy : sortBy;
      const nextSortOrder = 'sortOrder' in overrides ? overrides.sortOrder : sortOrder;
      const next = {
        page: String(nextPage),
        limit: String(nextLimit),
        sortBy: nextSortBy,
        sortOrder: nextSortOrder
      };
      if (nextStatus) next.status = nextStatus;
      setSearchParams(next);
    },
    [status, page, limit, sortBy, sortOrder, setSearchParams]
  );

  const handleStatusChange = useCallback(
    (newStatus) => updateParams({ status: newStatus, page: 1 }),
    [updateParams]
  );

  const handleLimitChange = useCallback(
    (newLimit) => updateParams({ limit: newLimit, page: 1 }),
    [updateParams]
  );

  const handlePageChange = useCallback(
    (newPage) => updateParams({ page: Math.max(1, newPage) }),
    [updateParams]
  );

  const handleSortChange = useCallback(
    (field) => {
      if (field === sortBy) {
        updateParams({ sortOrder: sortOrder === 'asc' ? 'desc' : 'asc', page: 1 });
      } else {
        const defaultOrder = field === 'updatedAt' ? 'desc' : 'asc';
        updateParams({ sortBy: field, sortOrder: defaultOrder, page: 1 });
      }
    },
    [sortBy, sortOrder, updateParams]
  );

  const errorMessage =
    error?.response?.data?.error || error?.message || 'Failed to load shipments';

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <h2 style={{ margin: '0.5rem 0' }}>Shipments</h2>
        {!isPending && !isError && (
          <span style={{ fontSize: '0.9rem', color: '#555' }}>
            ({total.toLocaleString()} total)
          </span>
        )}
        {isFetching && !isPending && (
          <span
            role="status"
            aria-live="polite"
            style={{ fontSize: '0.85rem', color: '#555' }}
          >
            Updating…
          </span>
        )}
      </div>

      <ShipmentFilters
        status={status}
        limit={limit}
        onStatusChange={handleStatusChange}
        onLimitChange={handleLimitChange}
      />

      {isError && (
        <div
          role="alert"
          style={{
            color: '#a00',
            backgroundColor: '#fee',
            border: '1px solid #fcc',
            padding: '0.75rem 1rem',
            borderRadius: '4px',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}
        >
          <span>{errorMessage}</span>
          <button type="button" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}

      {isPending ? (
        <LoadingSpinner rows={10} />
      ) : (
        <>
          <ShipmentsTable
            shipments={shipments}
            isUpdating={isFetching && isPlaceholderData}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSortChange={handleSortChange}
          />
          <PaginationControls
            page={page}
            total={total}
            limit={limit}
            isPlaceholderData={isPlaceholderData}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}

export default ShipmentsPage;
