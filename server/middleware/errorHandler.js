const notFound = (_req, res) => res.status(404).json({ message: 'Route not found' });

const errorHandler = (error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Malformed JSON request body' });
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Request body too large' });
  if (error.name === 'ValidationError') return res.status(400).json({ message: 'Validation failed', errors: Object.values(error.errors).map((item) => ({ field: item.path, message: item.message })) });
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid resource identifier' });
  if (error.code === 11000) return res.status(409).json({ message: 'An account with that email already exists' });
  const status = Number.isInteger(error.statusCode) && error.statusCode >= 400 && error.statusCode < 600 ? error.statusCode : 500;
  console.error(`Request error: category=${status >= 500 ? 'server' : 'client'} status=${status}`);
  return res.status(status).json({ message: status >= 500 ? 'Internal server error' : 'Request could not be processed' });
};
export { notFound, errorHandler };
