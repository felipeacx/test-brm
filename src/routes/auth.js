const express = require("express")
const { body, validationResult } = require("express-validator")
const router = express.Router()
const authController = require("../controllers/authController")
const validate = require("../middleware/validate")
// rutas de autenticación (registro, login)

// POST /api/auth/register
router.post(
  "/register",
  [
    body("name").notEmpty(),
    body("email").isEmail(),
    body("password").isLength({ min: 6 }),
    body("role").optional().isIn(["ADMIN", "CLIENT"]),
  ],
  validate,
  authController.register
)

// POST /api/auth/login
router.post(
  "/login",
  [body("email").isEmail(), body("password").notEmpty()],
  validate,
  authController.login
)

module.exports = router
