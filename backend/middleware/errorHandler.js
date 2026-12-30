function errorHandler(err, req, res, next) {
  console.error('Error:', err.message || err);

  if (res.headersSent) {
    return next(err);
  }

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  // Mongoose cast / validation errors
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message || 'Validation error' });
  }

  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600
    ? err.status
    : 500;
  const message = status >= 500 ? 'Internal Server Error' : (err.message || 'Request Error');

  res.status(status).json({ error: message });
}

module.exports = errorHandler;
