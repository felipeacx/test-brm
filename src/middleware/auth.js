const jwt = require("jsonwebtoken")
const { User } = require("../models")
// Middleware para autenticar usando JWT
module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) return res.status(401).json({ message: "Token no proporcionado" })
    const parts = authHeader.split(" ")
    if (parts.length !== 2) return res.status(401).json({ message: "Token inválido" })
    const token = parts[1]
    const payload = jwt.verify(token, process.env.JWT_SECRET || "secret")
    const user = await User.findByPk(payload.id)
    if (!user) return res.status(401).json({ message: "Usuario no encontrado" })
    req.user = { id: user.id, role: user.role, email: user.email }
    next()
  } catch (err) {
    return res.status(401).json({ message: "Token inválido" })
  }
}
