require("dotenv").config()
const express = require("express")
const bodyParser = require("body-parser")
const { sequelize } = require("./models")
const logger = require("./utils/logger")
const authRoutes = require("./routes/auth")
const adminRoutes = require("./routes/admin")
const clientRoutes = require("./routes/client")
const errorHandler = require("./middleware/errorHandler")
const seedAdmin = require("./controllers/seedAdmin")

// crear app express
const app = express()
// puerto de escucha
const PORT = process.env.PORT || 3000

// middleware de parseo JSON
app.use(bodyParser.json())
// usar el middleware de logging de peticiones enriquecido (añade duración y filtra campos sensibles)
app.use(logger.requestLogger)

// Rutas
// rutas de autenticación (login, registro)
app.use("/api/auth", authRoutes)
// rutas de administración (protegidas jwt)
app.use("/api/admin", adminRoutes)
// rutas de cliente (protegidas jwt)
app.use("/api/client", clientRoutes)

// middleware de manejo de errores
app.use(errorHandler)

// iniciar servidor
async function start() {
  try {
    // conectar a la base de datos
    await sequelize.authenticate()
    logger.info("Base de datos conectada")
    // sincronizar modelos (opcional)
    if (process.env.SKIP_SEQUELIZE_SYNC !== "true") {
      await sequelize.sync()
      logger.info("Base de datos sincronizada usando sequelize.sync()")
    } else {
      logger.info("Omitiendo sequelize.sync() porque SKIP_SEQUELIZE_SYNC=true.")
    }
    try {
      // crear usuario admin si no existe
      await seedAdmin()
    } catch (e) {
      logger.warn("Error al crear el admin predeterminado", e.message || e)
    }
    app.listen(PORT, () => logger.info(`Servidor escuchando en el puerto ${PORT}`))
  } catch (err) {
    logger.error("Error al iniciar el servidor", err)
    process.exit(1)
  }
}

start()

module.exports = app
