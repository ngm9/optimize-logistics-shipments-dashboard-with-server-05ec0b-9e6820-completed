const crypto = require('crypto');

function requestLogger(req, res, next) {
  const startNs = process.hrtime.bigint();
  const reqId = req.headers['x-request-id'] || crypto.randomBytes(6).toString('hex');
  res.setHeader('X-Request-Id', reqId);

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const totalMs = Number(process.hrtime.bigint() - startNs) / 1e6;
    const dbMs = res.locals.timing?.dbMs ?? 0;
    const appMs = Math.max(0, totalMs - dbMs);
    const parts = [];
    if (res.locals.timing?.dbFindMs !== undefined) {
      parts.push(`db_find;dur=${res.locals.timing.dbFindMs.toFixed(2)}`);
    }
    if (res.locals.timing?.dbCountMs !== undefined) {
      parts.push(`db_count;dur=${res.locals.timing.dbCountMs.toFixed(2)}`);
    }
    parts.push(`db;dur=${dbMs.toFixed(2)}`);
    parts.push(`app;dur=${appMs.toFixed(2)}`);
    parts.push(`total;dur=${totalMs.toFixed(2)}`);
    if (!res.headersSent) {
      res.setHeader('Server-Timing', parts.join(', '));
    }
    return originalJson(body);
  };

  res.on('finish', () => {
    const totalMs = Number(process.hrtime.bigint() - startNs) / 1e6;
    const dbMs = res.locals.timing?.dbMs ?? 0;
    const appMs = Math.max(0, totalMs - dbMs);
    const bytes = res.getHeader('content-length') || '-';
    const timing = res.locals.timing;
    const dbDetail = timing
      ? `db=${dbMs.toFixed(2)}ms (find=${timing.dbFindMs.toFixed(2)}ms count=${timing.dbCountMs.toFixed(2)}ms)`
      : 'db=0.00ms';

    console.log(
      `[${reqId}] ${req.method} ${req.originalUrl} ${res.statusCode} total=${totalMs.toFixed(2)}ms ${dbDetail} app=${appMs.toFixed(2)}ms bytes=${bytes}`
    );
  });

  next();
}

module.exports = requestLogger;
