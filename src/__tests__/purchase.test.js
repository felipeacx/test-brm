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
        const p = { id, ...data }
        purchases.push(p)
        return p
      }),
      findByPk: jest.fn(async (id) => purchases.find((p) => p.id === id)),
    },
    PurchaseItem: {
      bulkCreate: jest.fn(async (items) => items),
    },
    User: {
      findByPk: jest.fn(async (id) => ({ id, name: "Test", email: "t@example.com" })),
    },
  }
})

// Mockear middleware de autenticación antes de cargar las rutas para que las rutas protegidas acepten la petición (Mockear)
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

test("compra - flujo feliz devuelve 201 y factura", async () => {
  const res = await request(app)
    .post("/api/client/purchases")
    .send({ items: [{ productId: 1, quantity: 2 }] })
  expect(res.status).toBe(201)
  expect(res.body).toHaveProperty("id")
})

test("compra falla por stock insuficiente", async () => {
  const res = await request(app)
    .post("/api/client/purchases")
    .send({ items: [{ productId: 2, quantity: 5 }] })
  expect(res.status).toBe(400)
  expect(res.body).toHaveProperty("message")
})
