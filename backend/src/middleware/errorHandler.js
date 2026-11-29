class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600
    ? error.status
    : 500;
  const body = { error: { message: status === 500 ? 'Erro interno do servidor.' : error.message } };
  if (error.details && status < 500) body.error.details = error.details;

  res.status(status).json(body);
}

module.exports = { AppError, errorHandler };
