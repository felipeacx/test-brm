const express = require("express")
const router = express.Router()
const auth = require("../middleware/auth")
const role = require("../middleware/role")
const productController = require("../controllers/productController")
const { body, param } = require("express-validator")
const validate = require("../middleware/validate")
const adminController = require("../controllers/adminController")

// CRUD de productos (solo Administrador) protegido con JWT
router.use(auth)
// solo ADMIN puede acceder
router.use(role("ADMIN"))
// Crear producto
router.post(
  "/products",
  [
    body("batchNumber").notEmpty(),
    body("name").notEmpty(),
    body("price").isDecimal(),
    body("quantity").isInt({ min: 0 }),
    body("entryDate").isISO8601(),
  ],
  validate,
  productController.create
)
// Listar productos
router.get("/products", productController.list)
// Ver detalle de producto
router.get("/products/:id", [param("id").isInt()], validate, productController.get)
// Actualizar producto
router.put(
  "/products/:id",
  [
    param("id").isInt(),
    body("price").optional().isDecimal(),
    body("quantity").optional().isInt({ min: 0 }),
  ],
  validate,
  productController.update
)
// Eliminar producto
router.delete("/products/:id", [param("id").isInt()], validate, productController.remove)

// Ver compras realizadas
router.get("/purchases", adminController.listPurchases)

module.exports = router
