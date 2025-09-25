const { Purchase, PurchaseItem, User, Product } = require("../models")
// apidoc documentación de la API
/**
 * @api {get} /api/admin/purchases Listar compras (Administrador)
 * @apiVersion 1.0.0
 * @apiName ListPurchases
 * @apiGroup Admin
 * @apiHeader {String} Authorization Bearer token (ADMIN)
 *
 * @apiSuccess {Object[]} purchases Lista de compras con items y usuario
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   [ { "id": 1, "userId": 1, "total": "100.00", "items": [] } ]
 */
// Listar todas las compras con sus items y el usuario que la realizó
exports.listPurchases = async (req, res, next) => {
  try {
    const purchases = await Purchase.findAll({
      include: [
        { model: User, attributes: ["id", "name", "email"] },
        {
          model: PurchaseItem,
          as: "items",
          include: [{ model: Product, attributes: ["id", "name", "batchNumber"] }],
        },
      ],
      order: [["createdAt", "DESC"]],
    })
    res.json(purchases)
  } catch (err) {
    next(err)
  }
}
