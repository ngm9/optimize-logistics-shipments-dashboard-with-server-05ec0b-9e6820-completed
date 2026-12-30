const { z } = require('zod');
const shipmentService = require('../services/shipmentService');

const ALLOWED_STATUSES = ['pending', 'in_transit', 'delivered', 'cancelled'];
const ALLOWED_SORT_FIELDS = ['trackingNumber', 'status', 'weightKg', 'priority', 'updatedAt'];
const ALLOWED_SORT_ORDERS = ['asc', 'desc'];
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 1000;
const DEFAULT_SORT_BY = 'updatedAt';
const DEFAULT_SORT_ORDER = 'desc';

const positiveIntParam = (fieldName, { min = 1, max } = {}) =>
  z
    .string({ invalid_type_error: `${fieldName} must be a single string value` })
    .regex(/^\d+$/, `${fieldName} must be a positive integer`)
    .transform((val) => Number(val))
    .refine((n) => Number.isSafeInteger(n) && n >= min, {
      message: `${fieldName} must be at least ${min}`
    })
    .refine((n) => max === undefined || n <= max, {
      message: `${fieldName} must be at most ${max}`
    });

const listShipmentsQuerySchema = z.object({
  status: z
    .string({ invalid_type_error: 'status must be a single string value' })
    .refine((v) => ALLOWED_STATUSES.includes(v), {
      message: `status must be one of: ${ALLOWED_STATUSES.join(', ')}`
    })
    .optional(),
  page: positiveIntParam('page', { min: 1 }).optional().default(DEFAULT_PAGE),
  limit: positiveIntParam('limit', { min: 1, max: MAX_LIMIT }).optional().default(DEFAULT_LIMIT),
  sortBy: z
    .string({ invalid_type_error: 'sortBy must be a single string value' })
    .refine((v) => ALLOWED_SORT_FIELDS.includes(v), {
      message: `sortBy must be one of: ${ALLOWED_SORT_FIELDS.join(', ')}`
    })
    .optional()
    .default(DEFAULT_SORT_BY),
  sortOrder: z
    .string({ invalid_type_error: 'sortOrder must be a single string value' })
    .refine((v) => ALLOWED_SORT_ORDERS.includes(v), {
      message: `sortOrder must be one of: ${ALLOWED_SORT_ORDERS.join(', ')}`
    })
    .optional()
    .default(DEFAULT_SORT_ORDER)
});

async function listShipments(req, res, next) {
  try {
    const parsed = listShipmentsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'query',
        message: issue.message
      }));
      return res.status(400).json({
        error: `Invalid query parameters: ${details.map((d) => d.message).join('; ')}`,
        details
      });
    }

    const { status, page, limit, sortBy, sortOrder } = parsed.data;
    const { total, items, timing } = await shipmentService.findShipments({
      status,
      page,
      limit,
      sortBy,
      sortOrder
    });

    res.locals.timing = timing;

    res.json({
      total,
      page,
      limit,
      items
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listShipments,
  ALLOWED_STATUSES,
  ALLOWED_SORT_FIELDS,
  ALLOWED_SORT_ORDERS,
  DEFAULT_LIMIT,
  MAX_LIMIT
};
