// Controlador de salud
// apidoc documentación de la API
/**
 * @api {get} /api/health Comprobar estado del servidor
 * @apiVersion 1.0.0
 * @apiName HealthCheck
 * @apiGroup Health
 *
 * @apiSuccess {Boolean} ok Estado del servidor
 *
 * @apiSuccessExample {json} Success-Response:
 *   HTTP/1.1 200 OK
 *   {
 *     "ok": true
 *   }
 */
exports.ping = (req, res) => res.json({ ok: true })
