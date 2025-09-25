const winston = require("winston")
const path = require("path")
const fs = require("fs")

// asegurar que el directorio de logs existe (usar la carpeta de logs del proyecto)
const logsDir = path.join(__dirname, "..", "logs")
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true })

// nivel de logeo (error, warn, info, verbose, debug, silly)
const level = process.env.LOG_LEVEL || "info"
// formatos
const fileFormat = winston.format.combine(winston.format.timestamp(), winston.format.json())
// formato consola legible
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp(),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaKeys = Object.keys(meta)
    const metaStr = metaKeys.length ? ` ${JSON.stringify(meta)}` : ""
    return `${timestamp} [${level}] ${message}${metaStr}`
  })
)
// crear logger
const logger = winston.createLogger({
  level,
  transports: [
    // solo errores
    new winston.transports.File({
      filename: path.join(logsDir, "error.log"),
      level: "error",
      format: fileFormat,
    }),
    // log general de la app
    new winston.transports.File({
      filename: path.join(logsDir, "app.log"),
      level: "info",
      format: fileFormat,
    }),
    // consola legible
    new winston.transports.Console({ format: consoleFormat }),
  ],
  exitOnError: false,
})

// middleware ligero de logging de peticiones para capturar tiempo de respuesta + body seguro
logger.requestLogger = (req, res, next) => {
  const start = Date.now()
  res.on("finish", () => {
    const duration = Date.now() - start
    const safeBody = Object.assign({}, req.body || {})
    if (safeBody.password) safeBody.password = "[FILTERED]"
    logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`, {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration, // ms
      body: safeBody,
      params: req.params,
      query: req.query,
      ip: req.ip,
    })
  })
  next()
}

module.exports = logger
