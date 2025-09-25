const request = require("supertest")
const express = require("express")

// Minimal model mocks (Mockear) para que las rutas puedan cargarse sin conexión a la db
jest.mock("../models", () => ({
  User: { findOne: jest.fn(), create: jest.fn() },
  Product: { create: jest.fn(), findAll: jest.fn(), findByPk: jest.fn() },
}))

const authRoutes = require("../routes/auth")
const adminRoutes = require("../routes/admin")

let app
beforeAll(() => {
  app = express()
  app.use(express.json())
  app.use("/api/auth", authRoutes)
  // Montar rutas admin con un middleware de autenticación mockeado
  jest.mocked = jest.mocked || (() => {})
})

test("register returns 400 on invalid email", async () => {
  const res = await request(app)
    .post("/api/auth/register")
    .send({ name: "T", email: "bad-email", password: "secret" })
  expect(res.status).toBe(400)
  expect(res.body).toHaveProperty("errors")
  expect(Array.isArray(res.body.errors)).toBe(true)
  expect(res.body.errors.length).toBeGreaterThan(0)
})

test("register returns 400 on short password", async () => {
  const res = await request(app)
    .post("/api/auth/register")
    .send({ name: "T", email: "t@example.com", password: "x" })
  expect(res.status).toBe(400)
  expect(res.body).toHaveProperty("errors")
  expect(Array.isArray(res.body.errors)).toBe(true)
  expect(res.body.errors.length).toBeGreaterThan(0)
})

// Para validar rutas de admin montamos la ruta y mockeamos el middleware de auth para permitir el acceso
test("admin create product fails when required fields missing", async () => {
  // Cargar ruta admin con auth mockeado (para evitar que la auth real devuelva 401)
  let app2
  jest.isolateModules(() => {
    jest.doMock("../middleware/auth", () => (req, res, next) => {
      req.user = { id: 1, role: "ADMIN" }
      next()
    })
    const admin = require("../routes/admin")
    app2 = express()
    app2.use(express.json())
    app2.use("/api/admin", admin)
  })

  const res = await request(app2)
    .post("/api/admin/products")
    .send({ name: "X", price: "10.00", quantity: 1, entryDate: "2025-09-24" })
  expect(res.status).toBe(400)
  expect(res.body).toHaveProperty("errors")
  expect(Array.isArray(res.body.errors)).toBe(true)
  expect(res.body.errors.length).toBeGreaterThan(0)
})
