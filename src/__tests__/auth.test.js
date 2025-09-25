const request = require("supertest")
const express = require("express")

// Mockear modelos para evitar conexión a la db
jest.mock("../models", () => {
  const users = []
  return {
    User: {
      findOne: jest.fn(async ({ where }) => users.find((u) => u.email === where.email) || null),
      create: jest.fn(async (data) => {
        const u = { id: users.length + 1, ...data }
        users.push(u)
        return u
      }),
    },
  }
})

const { User } = require("../models")
const authRoutes = require("../routes/auth")

let app
beforeAll(() => {
  app = express()
  app.use(express.json())
  app.use("/api/auth", authRoutes)
})

test("register crea un usuario y devuelve 201", async () => {
  const res = await request(app)
    .post("/api/auth/register")
    .send({ name: "Test", email: "t@example.com", password: "secret" })
  expect(res.status).toBe(201)
  expect(res.body).toHaveProperty("id")
  expect(User.create).toHaveBeenCalled()
})

test("login con credenciales inválidas devuelve 401", async () => {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "nope@example.com", password: "x" })
  expect(res.status).toBe(401)
})
