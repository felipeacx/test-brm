const { User } = require("../models")
const jwt = require("jsonwebtoken")
const logger = require("../utils/logger")
// apidoc documentación de la API
/**
 * @api {post} /api/auth/register Registrar usuario
 * @apiVersion 1.0.0
 * @apiName RegisterUser
 * @apiGroup Auth
 * @apiDescription Crea un nuevo usuario. La contraseña se almacena hasheada.
 *
 * @apiParam (Request body) {String} name Nombre completo (requerido)
 * @apiParam (Request body) {String} email Email válido (requerido)
 * @apiParam (Request body) {String{6..}} password Contraseña (mínimo 6 caracteres) (requerido)
 * @apiParam (Request body) {String="ADMIN","CLIENT"} [role] Role del usuario (opcional)
 *
 * @apiSuccess (201) {Number} id Id del usuario
 * @apiSuccess (201) {String} name Nombre
 * @apiSuccess (201) {String} email Email
 * @apiSuccess (201) {String} role Role
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 201 Created
 *   {
 *     "id": 12,
 *     "name": "Test User",
 *     "email": "t@example.com",
 *     "role": "CLIENT"
 *   }
 *
 * @apiError (400) ValidationError Datos inválidos o email ya registrado
 * @apiErrorExample {json} Error-Response:
 *   HTTP/1.1 400 Bad Request
 *   { "message": "Email already registered" }
 */
// Registrar nuevo usuario
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body
    const existing = await User.findOne({ where: { email } })
    if (existing) return res.status(400).json({ message: "Email already registered" })
    const user = await User.create({ name, email, password, role: role || "CLIENT" })
    logger.info(`User registered: ${user.email}`)
    res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role })
  } catch (err) {
    next(err)
  }
}
// apidoc documentación de la API
/**
 * @api {post} /api/auth/login Iniciar sesión
 * @apiVersion 1.0.0
 * @apiName Login
 * @apiGroup Auth
 * @apiDescription Devuelve un token JWT para usar en la cabecera Authorization.
 *
 * @apiParam (Request body) {String} email Email (requerido)
 * @apiParam (Request body) {String} password Contraseña (requerido)
 *
 * @apiSuccess {String} token JWT válido
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   {
 *     "token": "eyJhbGciOiJI..."
 *   }
 *
 * @apiError (401) Unauthorized Credenciales inválidas
 * @apiErrorExample {json} Error-Response:
 *   HTTP/1.1 401 Unauthorized
 *   { "message": "Invalid credentials" }
 */
// Iniciar sesión y devolver token JWT
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ where: { email } })
    if (!user) return res.status(401).json({ message: "Invalid credentials" })
    const valid = await user.validatePassword(password)
    if (!valid) return res.status(401).json({ message: "Invalid credentials" })
    const payload = { id: user.id, role: user.role, email: user.email }
    const token = jwt.sign(payload, process.env.JWT_SECRET || "secret", {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    })
    res.json({ token })
  } catch (err) {
    next(err)
  }
}
