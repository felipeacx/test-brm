const bcrypt = require("bcrypt")

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const transaction = await queryInterface.sequelize.transaction()
    try {
      const now = new Date()

      // 1) Insert additional clients (10)
      const clients = []
      for (let i = 1; i <= 10; i++) {
        clients.push({
          name: `Client ${i}`,
          email: `client${i}@example.com`,
          password: "password123",
          role: "CLIENT",
          createdAt: now,
          updatedAt: now,
        })
      }
      const hashed = await bcrypt.hash("password123", 10)
      // Use INSERT ... ON CONFLICT DO NOTHING for clients
      const clientValues = clients
        .map((c, idx) => `(:name${idx}, :email${idx}, :password, :role, :createdAt, :updatedAt)`)
        .join(",\n")
      const clientReplacements = clients.reduce((acc, c, idx) => {
        acc[`name${idx}`] = c.name
        acc[`email${idx}`] = c.email
        return acc
      }, {})
      const replacements = Object.assign({}, clientReplacements, {
        password: hashed,
        role: "CLIENT",
        createdAt: now,
        updatedAt: now,
      })
      await queryInterface.sequelize.query(
        `INSERT INTO users (name, email, password, role, "createdAt", "updatedAt") VALUES\n${clientValues}\nON CONFLICT (email) DO NOTHING;`,
        { replacements, transaction }
      )

      // 2) Insert 20 products (avoid duplicates by batchNumber)
      const sampleProducts = []
      for (let i = 4; i <= 23; i++) {
        sampleProducts.push({
          batchNumber: `BATCH-${String(i).padStart(3, "0")}`,
          name: `Producto Genérico ${i}`,
          price: (randomInt(100, 2000) / 100).toFixed(2),
          quantity: randomInt(10, 500),
          entryDate: new Date(Date.now() - randomInt(1, 30) * 24 * 3600 * 1000)
            .toISOString()
            .slice(0, 10),
          createdAt: now,
          updatedAt: now,
        })
      }

      // Query existing batchNumbers and insert only missing ones
      const [existingBatches] = await queryInterface.sequelize.query(
        `SELECT "batchNumber" FROM products;`,
        { transaction }
      )
      const existingSet = new Set(existingBatches.map((r) => r.batchNumber))
      const toInsertProducts = sampleProducts.filter((p) => !existingSet.has(p.batchNumber))
      if (toInsertProducts.length) {
        await queryInterface.bulkInsert("products", toInsertProducts, { transaction })
      }

      // 3) Create 15 purchases distributed among clients (existing and new)
      // Get user ids (clients) and product ids
      const [users] = await queryInterface.sequelize.query(
        `SELECT id FROM users WHERE role = 'CLIENT';`,
        { transaction }
      )
      const [products] = await queryInterface.sequelize.query(`SELECT id, price FROM products;`, {
        transaction,
      })
      if (!users.length || !products.length)
        throw new Error("No users or products available for purchases")

      const purchasesToInsert = []
      const purchaseItemsByPurchase = []

      for (let i = 0; i < 15; i++) {
        const user = users[randomInt(0, users.length - 1)]
        const itemsCount = randomInt(1, 4)
        let total = 0
        const thisItems = []
        for (let j = 0; j < itemsCount; j++) {
          const prod = products[randomInt(0, products.length - 1)]
          const qty = randomInt(1, 5)
          total += parseFloat(prod.price) * qty
          thisItems.push({ productId: prod.id, quantity: qty, price: prod.price })
        }
        purchasesToInsert.push({
          userId: user.id,
          total: total.toFixed(2),
          createdAt: now,
          updatedAt: now,
        })
        // We'll assign purchaseId after inserting purchases (using RETURNING)
        purchaseItemsByPurchase.push(thisItems)
      }

      // Insert purchases and get their ids
      const inserted = await queryInterface.bulkInsert("purchases", purchasesToInsert, {
        returning: true,
        transaction,
      })
      // Normalize returned ids
      const purchaseIds = inserted
        .map((r) => (r.id ? r.id : r[0] && r[0].id ? r[0].id : null))
        .filter(Boolean)
      if (purchaseIds.length !== purchasesToInsert.length) {
        // Fallback read
        const [rows] = await queryInterface.sequelize.query(
          `SELECT id FROM purchases ORDER BY "createdAt" DESC LIMIT ${purchasesToInsert.length};`,
          { transaction }
        )
        purchaseIds.length = 0
        rows.forEach((r) => purchaseIds.push(r.id))
      }

      // Build flattened purchase_items entries mapping purchaseIds to their items
      const purchaseItemsFlat = []
      for (let k = 0; k < purchaseIds.length; k++) {
        const pid = purchaseIds[k]
        const items = purchaseItemsByPurchase[k] || []
        items.forEach((it) => {
          purchaseItemsFlat.push({
            purchaseId: pid,
            productId: it.productId,
            quantity: it.quantity,
            price: it.price,
          })
        })
      }

      // Insert items
      if (purchaseItemsFlat.length) {
        await queryInterface.bulkInsert("purchase_items", purchaseItemsFlat, { transaction })
      }

      await transaction.commit()
    } catch (err) {
      await transaction.rollback()
      throw err
    }
  },
  down: async (queryInterface, Sequelize) => {
    const transaction = await queryInterface.sequelize.transaction()
    try {
      // Remove generated purchase_items and purchases (based on createdAt recent)
      await queryInterface.sequelize.query(
        `DELETE FROM purchase_items WHERE purchaseId IN (SELECT id FROM purchases WHERE "createdAt" >= now() - interval '7 days');`,
        { transaction }
      )
      await queryInterface.sequelize.query(
        `DELETE FROM purchases WHERE "createdAt" >= now() - interval '7 days';`,
        { transaction }
      )
      // Remove products added BATCH-004..BATCH-023
      const batchList = []
      for (let i = 4; i <= 23; i++) batchList.push(`BATCH-${String(i).padStart(3, "0")}`)
      await queryInterface.bulkDelete("products", { batchNumber: batchList }, { transaction })
      // Remove clients client1..client10
      const emails = []
      for (let i = 1; i <= 10; i++) emails.push(`client${i}@example.com`)
      await queryInterface.bulkDelete("users", { email: emails }, { transaction })
      await transaction.commit()
    } catch (err) {
      await transaction.rollback()
      throw err
    }
  },
}
