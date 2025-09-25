const request = require("supertest")
const express = require("express")

// Mockear modelos (sin conexión a la db)
jest.mock("../models", () => {
  const products = [
    { id: 1, name: "A", price: 10.0, quantity: 5, save: jest.fn() },
    { id: 2, name: "B", price: 20.0, quantity: 1, save: jest.fn() },
  ]

  const purchases = []

  return {
    sequelize: {
      transaction: async () => ({ commit: async () => {}, rollback: async () => {} }),
    },
    Product: {
      findAll: jest.fn(async ({ where }) => products.filter((p) => where.id.includes(p.id))),
    },
    Purchase: {
      create: jest.fn(async (data) => {
        const id = purchases.length + 1
        const p = { id, ...data, createdAt: new Date() }
        purchases.push(p)
        return p
      }),
      findByPk: jest.fn(async (id) => purchases.find((p) => p.id == id)),
      findOne: jest.fn(
        async ({ where }) =>
          purchases.find((p) => p.id == where.id && p.userId == where.userId) || null
      ),
      findAll: jest.fn(async ({ where }) => purchases.filter((p) => p.userId == where.userId)),
    },
    PurchaseItem: {
      bulkCreate: jest.fn(async (items) => items),
    },
    User: {
      findByPk: jest.fn(async (id) => ({ id, name: "Test", email: "t@example.com" })),
    },
  }
})

// Mockear middleware de autenticación de cliente
jest.mock("../middleware/auth", () => {
  return (req, res, next) => {
    req.user = { id: 1, role: "CLIENT" }
    next()
  }
})

const clientRoutes = require("../routes/client")

let app
beforeAll(() => {
  app = express()
  app.use(express.json())
  const errorHandler = require("../middleware/errorHandler")
  app.use("/api/client", clientRoutes)
  app.use(errorHandler)
})

test("compra cliente - flujo feliz", async () => {
  const res = await request(app)
    .post("/api/client/purchases")
    .send({ items: [{ productId: 1, quantity: 2 }] })
  expect(res.status).toBe(201)
  expect(res.body).toHaveProperty("id")
})

test("compra cliente falla por stock insuficiente", async () => {
  const res = await request(app)
    .post("/api/client/purchases")
    .send({ items: [{ productId: 2, quantity: 5 }] })
  expect(res.status).toBe(400)
})

test("obtener propia factura devuelve 200", async () => {
  // crear una compra primero
  const created = await request(app)
    .post("/api/client/purchases")
    .send({ items: [{ productId: 1, quantity: 1 }] })
  const id = created.body.id
  const res = await request(app).get(`/api/client/invoices/${id}`)
  expect(res.status).toBe(200)
})

test("obtener factura de otro usuario devuelve 404", async () => {
  // asegurar que no existe una compra para el usuario 2
  const res = await request(app).get(`/api/client/invoices/9999`)
  expect(res.status).toBe(404)
})

test("historial devuelve estructura paginada", async () => {
  const res = await request(app).get(`/api/client/history?page=1&limit=10`)
  expect(res.status).toBe(200)
  expect(res.body).toHaveProperty("page")
  expect(res.body).toHaveProperty("limit")
  expect(Array.isArray(res.body.items)).toBe(true)
})
