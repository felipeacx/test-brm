const express = require("express")
const router = express.Router()
const auth = require("../middleware/auth")
const role = require("../middleware/role")
const clientController = require("../controllers/clientController")
const { body, param } = require("express-validator")
const validate = require("../middleware/validate")
// rutas de cliente (protegidas con jwt)
router.use(auth)
// solo CLIENT puede acceder
router.use(role("CLIENT"))
// Crear compra
router.post(
  "/purchases",
  [
    body("items").isArray({ min: 1 }),
    body("items.*.productId").isInt({ min: 1 }),
    body("items.*.quantity").isInt({ min: 1 }),
  ],
  validate,
  clientController.createPurchase
)
// Ver facturas
router.get("/invoices/:id", [param("id").isInt()], validate, clientController.getInvoice)
// Historial de compras
router.get("/history", clientController.history)

module.exports = router
