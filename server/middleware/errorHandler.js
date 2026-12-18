const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

const errorHandler = (error, _req, res, _next) => {
  console.error(error);

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation failed',
      errors: Object.values(error.errors).map((item) => ({ field: item.path, message: item.message })),
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier' });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: 'An account with that email already exists' });
  }

  const status = error.statusCode || 500;
  const message = status >= 500 ? 'Internal server error' : error.message;
  return res.status(status).json({ message });
};

export { notFound, errorHandler };
