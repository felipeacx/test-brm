const { Product } = require("../models")
const logger = require("../utils/logger")
// apidoc documentación de la API
/**
 * @api {post} /api/admin/products Crear producto
 * @apiVersion 1.0.0
 * @apiName CreateProduct
 * @apiGroup Admin
 * @apiHeader {String} Authorization Bearer token (ADMIN)
 *
 * @apiParam (Request body) {String} batchNumber Número de lote (requerido)
 * @apiParam (Request body) {String} name Nombre (requerido)
 * @apiParam (Request body) {Number} price Precio (requerido, >= 0)
 * @apiParam (Request body) {Number} quantity Cantidad (requerido, >= 0)
 * @apiParam (Request body) {String} entryDate Fecha ISO (YYYY-MM-DD) (requerido)
 *
 * @apiSuccess (201) {Number} id
 * @apiSuccess (201) {String} name
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 201 Created
 *   {
 *     "id": 5,
 *     "batchNumber": "B1",
 *     "name": "Product A",
 *     "price": "10.00",
 *     "quantity": 5,
 *     "entryDate": "2025-09-24"
 *   }
 *
 * @apiError (400) ValidationError Parámetros inválidos
 */
// Crear nuevo producto
exports.create = async (req, res, next) => {
  try {
    const { batchNumber, name, price, quantity, entryDate } = req.body
    const p = await Product.create({ batchNumber, name, price, quantity, entryDate })
    res.status(201).json(p)
  } catch (err) {
    next(err)
  }
}
// listar todos los productos
exports.list = async (req, res, next) => {
  try {
    const products = await Product.findAll()
    res.json(products)
  } catch (err) {
    next(err)
  }
}
// apidoc documentación de la API
/**
 * @api {get} /api/admin/products Listar productos
 * @apiVersion 1.0.0
 * @apiName ListProducts
 * @apiGroup Admin
 * @apiHeader {String} Authorization Bearer token (ADMIN)
 * @apiSuccess {Object[]} products
 */
// Obtener producto por id
exports.get = async (req, res, next) => {
  try {
    const p = await Product.findByPk(req.params.id)
    if (!p) return res.status(404).json({ message: "No encontrado" })
    res.json(p)
  } catch (err) {
    next(err)
  }
}
// apidoc documentación de la API
/**
 * @api {get} /api/admin/products/:id Obtener producto
 * @apiVersion 1.0.0
 * @apiName GetProduct
 * @apiGroup Admin
 * @apiHeader {String} Authorization Bearer token (ADMIN)
 *
 * @apiParam {Number} id Id del producto
 * @apiSuccess {Object} product
 * @apiError (404) NotFound No encontrado
 */
// Actualizar producto
exports.update = async (req, res, next) => {
  try {
    const p = await Product.findByPk(req.params.id)
    if (!p) return res.status(404).json({ message: "No encontrado" })
    await p.update(req.body)
    res.json(p)
  } catch (err) {
    next(err)
  }
}
// apidoc documentación de la API
/**
 * @api {put} /api/admin/products/:id Actualizar producto
 * @apiVersion 1.0.0
 * @apiName UpdateProduct
 * @apiGroup Admin
 * @apiHeader {String} Authorization Bearer token (ADMIN)
 *
 * @apiParam {Number} id Id del producto
 * @apiParam (Request body) {Number} [price] Precio (opcional)
 * @apiParam (Request body) {Number} [quantity] Cantidad (opcional)
 * @apiSuccess {Object} product
 */
// Eliminar producto
exports.remove = async (req, res, next) => {
  try {
    const p = await Product.findByPk(req.params.id)
    if (!p) return res.status(404).json({ message: "No encontrado" })
    await p.destroy()
    res.json({ message: "Eliminado" })
  } catch (err) {
    next(err)
  }
}
// apidoc documentación de la API
/**
 * @api {delete} /api/admin/products/:id Eliminar producto
 * @apiVersion 1.0.0
 * @apiName DeleteProduct
 * @apiGroup Admin
 * @apiHeader {String} Authorization Bearer token (ADMIN)
 *
 * @apiParam {Number} id Id del producto
 * @apiSuccess {String} message
 */
