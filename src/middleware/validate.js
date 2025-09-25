const { validationResult } = require("express-validator")
// Middleware para validar solicitudes y manejar errores de validación
module.exports = (req, res, next) => {
  const errors = validationResult(req)
  if (errors.isEmpty()) return next()
  return res.status(400).json({ errors: errors.array() })
}
