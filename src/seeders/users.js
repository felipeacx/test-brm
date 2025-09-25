const bcrypt = require("bcrypt")

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const now = new Date()
    const transaction = await queryInterface.sequelize.transaction()
    try {
      const hashed = await bcrypt.hash("password123", 10)

      await queryInterface.sequelize.query(
        `INSERT INTO users (name, email, password, role, "createdAt", "updatedAt") VALUES
          (:name1, :email1, :password1, :role1, :createdAt, :updatedAt),
          (:name2, :email2, :password2, :role2, :createdAt, :updatedAt)
          ON CONFLICT (email) DO NOTHING;`,
        {
          replacements: {
            name1: "Admin User",
            email1: "admin@example.com",
            password1: hashed,
            role1: "ADMIN",
            name2: "Client User",
            email2: "client@example.com",
            password2: hashed,
            role2: "CLIENT",
            createdAt: now,
            updatedAt: now,
          },
          transaction,
        }
      )

      await transaction.commit()
    } catch (err) {
      await transaction.rollback()
      throw err
    }
  },
  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete(
      "users",
      {
        email: ["admin@example.com", "client@example.com"],
      },
      {}
    )
  },
}
