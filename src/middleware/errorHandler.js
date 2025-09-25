const logger = require("../utils/logger")
const { v4: uuidv4 } = require("uuid")
// Middleware de manejo centralizado de errores
module.exports = (err, req, res, next) => {
  const id = uuidv4()
  const status = err.status || err.statusCode || 500
  const message = err.expose ? err.message : status === 500 ? "Internal server error" : err.message
  const details = err.details || null

  // Registrar error completo con contexto de la petición y id único
  logger.error("Error handled", {
    id,
    message: err.message,
    status,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method,
    params: req.params,
    query: req.query,
    body: req.body
      ? Object.assign({}, req.body, { password: req.body.password ? "[FILTERED]" : undefined })
      : undefined,
  })

  const payload = { code: status, message }
  if (details) payload.details = details
  // incluir id del error para soporte (no expone detalles internos)
  payload.errorId = id

  res.status(status).json(payload)
}
