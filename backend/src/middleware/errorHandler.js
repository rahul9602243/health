export function notFound(_req, res) {
  res.status(404).json({ error: 'Route not found' });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) {
    console.error('[server error]', err.message);
  }
  res.status(status).json({
    error: status >= 500 ? 'Internal server error' : err.message,
  });
}
