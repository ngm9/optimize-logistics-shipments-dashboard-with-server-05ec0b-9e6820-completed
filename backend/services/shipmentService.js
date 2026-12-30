const Shipment = require('../models/Shipment');

// Only return fields rendered by the dashboard table.
const LIST_PROJECTION = {
  _id: 1,
  trackingNumber: 1,
  status: 1,
  weightKg: 1,
  priority: 1,
  updatedAt: 1
};

function hrMs(startNs) {
  return Number(process.hrtime.bigint() - startNs) / 1e6;
}

async function findShipments({ status, page, limit, sortBy = 'updatedAt', sortOrder = 'desc' }) {
  const filter = status ? { status } : {};
  const skip = (page - 1) * limit;
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const findStart = process.hrtime.bigint();
  const findPromise = Shipment.find(filter)
    .select(LIST_PROJECTION)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .lean()
    .exec()
    .then((docs) => ({ docs, ms: hrMs(findStart) }));

  const countStart = process.hrtime.bigint();
  const countPromise = Shipment.countDocuments(filter)
    .exec()
    .then((count) => ({ count, ms: hrMs(countStart) }));

  const dbStart = process.hrtime.bigint();
  const [findResult, countResult] = await Promise.all([findPromise, countPromise]);
  const dbMs = hrMs(dbStart);

  return {
    total: countResult.count,
    items: findResult.docs,
    timing: {
      dbFindMs: Number(findResult.ms.toFixed(2)),
      dbCountMs: Number(countResult.ms.toFixed(2)),
      dbMs: Number(dbMs.toFixed(2))
    }
  };
}

module.exports = {
  findShipments,
  LIST_PROJECTION
};
