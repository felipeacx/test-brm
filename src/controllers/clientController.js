const { Purchase, PurchaseItem, Product, User, sequelize } = require("../models")
// apidoc documentación de la API
/**
 * @api {post} /api/client/purchases Crear compra (Cliente)
 * @apiVersion 1.0.0
 * @apiName CreatePurchase
 * @apiGroup Client
 * @apiHeader {String} Authorization Bearer token (CLIENT)
 * @apiDescription Crear una compra con uno o varios ítems. Se valida stock y se decrementa cantidad.
 *
 * @apiParam (Request body) {Object[]} items Lista de ítems (requerido)
 * @apiParam (Request body) {Number} items.productId Id del producto
 * @apiParam (Request body) {Number} items.quantity Cantidad deseada
 *
 * @apiSuccess (201) {Object} invoice Factura con items y totales
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 201 Created
 *   {
 *     "id": 1,
 *     "userId": 1,
 *     "total": "20.00",
 *     "items": [ { "productId": 1, "quantity": 2, "price": "10.00" } ]
 *   }
 *
 * @apiError (400) ValidationError Items inválidos o stock insuficiente
 * @apiErrorExample {json} Error-Response:
 *   HTTP/1.1 400 Bad Request
 *   { "message": "Insufficient stock for product 2" }
 */
// Crear compra con múltiples ítems
exports.createPurchase = async (req, res, next) => {
  const t = await sequelize.transaction()
  try {
    const userId = req.user.id
    const items = req.body.items // [{ productId, quantity }]
    if (!items || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: "No items" })

    // Obtener productos y validar stock
    const productIds = items.map((i) => i.productId)
    const products = await Product.findAll({ where: { id: productIds }, transaction: t })
    const productMap = {}
    products.forEach((p) => {
      productMap[p.id] = p
    })

    let total = 0
    for (const it of items) {
      const p = productMap[it.productId]
      if (!p) {
        await t.rollback()
        const err = new Error(`Product ${it.productId} not found`)
        err.status = 400
        throw err
      }
      if (p.quantity < it.quantity) {
        await t.rollback()
        const err = new Error(`Insufficient stock for product ${p.id}`)
        err.status = 400
        throw err
      }
      total += parseFloat(p.price) * it.quantity
    }

    const purchase = await Purchase.create({ userId, total }, { transaction: t })
    const createItems = []
    for (const it of items) {
      const p = productMap[it.productId]
      createItems.push({
        purchaseId: purchase.id,
        productId: p.id,
        quantity: it.quantity,
        price: p.price,
      })
      // decrementar stock
      p.quantity = p.quantity - it.quantity
      await p.save({ transaction: t })
    }

    await PurchaseItem.bulkCreate(createItems, { transaction: t })
    await t.commit()

    const invoice = await Purchase.findByPk(purchase.id, {
      include: [{ model: PurchaseItem, as: "items", include: [Product] }, User],
    })
    res.status(201).json(invoice)
  } catch (err) {
    await t.rollback()
    next(err)
  }
}
// obtener factura por id
exports.getInvoice = async (req, res, next) => {
  try {
    const purchase = await Purchase.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [{ model: PurchaseItem, as: "items", include: [Product] }, User],
    })
    if (!purchase) {
      const err = new Error("Not found")
      err.status = 404
      throw err
    }
    res.json(purchase)
  } catch (err) {
    next(err)
  }
}
// apidoc documentación de la API
/**
 * @api {get} /api/client/invoices/:id Obtener factura propia
 * @apiVersion 1.0.0
 * @apiName GetInvoice
 * @apiGroup Client
 * @apiHeader {String} Authorization Bearer token (CLIENT)
 *
 * @apiParam {Number} id Id de la compra/invoice
 * @apiSuccess {Object} invoice
 * @apiError (404) NotFound Factura no encontrada
 */
// Obtener historial
exports.history = async (req, res, next) => {
  try {
    // Paginación opcional
    const page = parseInt(req.query.page) || 1
    const limit = Math.min(parseInt(req.query.limit) || 20, 100)
    const offset = (page - 1) * limit

    const purchases = await Purchase.findAll({
      where: { userId: req.user.id },
      include: [{ model: PurchaseItem, as: "items", include: [Product] }],
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    })
    res.json({ page, limit, items: purchases })
  } catch (err) {
    next(err)
  }
}
// apidoc documentación de la API
/**
 * @api {get} /api/client/history Historial de compras (paginado)
 * @apiVersion 1.0.0
 * @apiName History
 * @apiGroup Client
 * @apiHeader {String} Authorization Bearer token (CLIENT)
 *
 * @apiParam (Query) {Number} [page=1]
 * @apiParam (Query) {Number} [limit=20]
 *
 * @apiSuccess {Number} page
 * @apiSuccess {Number} limit
 * @apiSuccess {Object[]} items
 */
