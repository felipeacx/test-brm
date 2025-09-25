const request = require("supertest")
const express = require("express")

// Mockear modelos (sin conexión a la db)
jest.mock("../models", () => {
  const products = []
  const purchases = [{ id: 1, userId: 1, total: 100, items: [] }]

  return {
    Product: {
      create: jest.fn(async (data) => {
        const id = products.length + 1
        const p = {
          id,
          ...data,
          update: async function (changes) {
            Object.assign(this, changes)
            return this
          },
          destroy: async function () {
            const idx = products.findIndex((x) => x.id === this.id)
            if (idx >= 0) products.splice(idx, 1)
            return
          },
        }
        products.push(p)
        return p
      }),
      findAll: jest.fn(async () => products),
      findByPk: jest.fn(async (id) => products.find((p) => p.id === parseInt(id))),
    },
    Purchase: {
      findAll: jest.fn(async () => purchases),
    },
    PurchaseItem: {},
    User: {},
  }
})

// Mockear middleware de autenticación de administrador
jest.mock("../middleware/auth", () => {
  return (req, res, next) => {
    req.user = { id: 1, role: "ADMIN" }
    next()
  }
})

const adminRoutes = require("../routes/admin")

let app
beforeAll(() => {
  app = express()
  app.use(express.json())
  app.use("/api/admin", adminRoutes)
})

test("admin puede crear y listar productos", async () => {
  const createRes = await request(app).post("/api/admin/products").send({
    batchNumber: "B1",
    name: "Product A",
    price: "10.00",
    quantity: 5,
    entryDate: "2025-09-24",
  })
  expect(createRes.status).toBe(201)
  expect(createRes.body).toHaveProperty("id")

  const listRes = await request(app).get("/api/admin/products")
  expect(listRes.status).toBe(200)
  expect(Array.isArray(listRes.body)).toBe(true)
})

test("admin puede obtener, actualizar y eliminar producto", async () => {
  // crear uno primero
  await request(app).post("/api/admin/products").send({
    batchNumber: "B2",
    name: "Product B",
    price: "20.00",
    quantity: 3,
    entryDate: "2025-09-24",
  })

  const getRes = await request(app).get("/api/admin/products/1")
  expect(getRes.status).toBe(200)
  expect(getRes.body).toHaveProperty("id")

  const updateRes = await request(app).put("/api/admin/products/1").send({ price: "15.00" })
  expect([200, 201, 204]).toContain(updateRes.status)

  const deleteRes = await request(app).delete("/api/admin/products/1")
  expect(deleteRes.status).toBe(200)
})

test("admin puede listar compras", async () => {
  const res = await request(app).get("/api/admin/purchases")
  expect(res.status).toBe(200)
  expect(Array.isArray(res.body)).toBe(true)
})
