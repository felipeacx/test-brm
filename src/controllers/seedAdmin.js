const { User } = require("../models")
// Crear usuario admin si no existe
module.exports = async function seed() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@gmail.com"
  const found = await User.findOne({ where: { email: adminEmail } })
  if (!found) {
    await User.create({
      name: "Administrator",
      email: adminEmail,
      password: process.env.SEED_ADMIN_PASS || "admin",
      role: "ADMIN",
    })
    console.log("Seeded admin user:", adminEmail)
  }
}
