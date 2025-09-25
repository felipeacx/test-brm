module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Resolve IDs at runtime in case they differ
    const transaction = await queryInterface.sequelize.transaction()
    try {
      const [users] = await queryInterface.sequelize.query(
        `SELECT id FROM users WHERE email = 'client@example.com' LIMIT 1;`,
        { transaction }
      )
      if (!users || users.length === 0) throw new Error("Client user not found")
      const userId = users[0].id

      const [p1] = await queryInterface.sequelize.query(
        `SELECT id, price FROM products WHERE name = 'Producto de prueba' LIMIT 1;`,
        { transaction }
      )
      const [p2] = await queryInterface.sequelize.query(
        `SELECT id, price FROM products WHERE name = 'Jabón Líquido 1L' LIMIT 1;`,
        { transaction }
      )
      if (!p1.length || !p2.length) throw new Error("Expected products not found")

      const now = new Date()

      const total = parseFloat(p1[0].price) * 2 + parseFloat(p2[0].price) * 1

      // Check if a similar purchase already exists for this user (same total and same product items)
      const [possible] = await queryInterface.sequelize.query(
        `SELECT p.id FROM purchases p WHERE p."userId" = ${userId} AND p.total = ${total.toFixed(2)} LIMIT 5;`,
        { transaction }
      )
      let purchaseId = null
      if (possible && possible.length) {
        // compare items for each candidate
        for (const cand of possible) {
          const [items] = await queryInterface.sequelize.query(
            `SELECT "productId" as "productId", quantity FROM purchase_items WHERE "purchaseId" = ${cand.id};`,
            { transaction }
          )
          // quick compare lengths and product ids
          const ids = items.map(i => `${i.productid || i.productId}:${i.quantity}`).sort().join(',')
          const expected = [ `${p1[0].id}:2`, `${p2[0].id}:1` ].sort().join(',')
          if (ids === expected) { purchaseId = cand.id; break }
        }
      }

      if (!purchaseId) {
        const purchaseResult = await queryInterface.bulkInsert(
          "purchases",
          [
            {
              userId,
              total: total.toFixed(2),
              createdAt: now,
              updatedAt: now,
            },
          ],
          { returning: true, transaction }
        )

        // Determine inserted purchase id across dialects
        if (Array.isArray(purchaseResult) && purchaseResult.length) {
          if (purchaseResult[0].id) purchaseId = purchaseResult[0].id
          else if (purchaseResult[0][0] && purchaseResult[0][0].id) purchaseId = purchaseResult[0][0].id
        } else if (typeof purchaseResult === 'number') {
          purchaseId = purchaseResult
        }

        if (!purchaseId) {
          const [rows] = await queryInterface.sequelize.query(
            `SELECT id FROM purchases WHERE "userId" = ${userId} ORDER BY "createdAt" DESC LIMIT 1;`,
            { transaction }
          )
          if (!rows || rows.length === 0) throw new Error('Could not determine inserted purchase id')
          purchaseId = rows[0].id
        }
      }

      // purchaseId was determined above (either found or inserted)

      await queryInterface.bulkInsert(
        "purchase_items",
        [
          {
            purchaseId,
            productId: p1[0].id,
            quantity: 2,
            price: p1[0].price,
          },
          {
            purchaseId,
            productId: p2[0].id,
            quantity: 1,
            price: p2[0].price,
          },
        ],
        { transaction }
      )

      await transaction.commit()
    } catch (err) {
      await transaction.rollback()
      throw err
    }
  },
  down: async (queryInterface, Sequelize) => {
    const transaction = await queryInterface.sequelize.transaction()
    try {
      // Remove purchase items then purchase for client@example.com
      const [purchases] = await queryInterface.sequelize.query(
        `SELECT p.id FROM purchases p JOIN users u ON p."userId" = u.id WHERE u.email = 'client@example.com';`,
        { transaction }
      )
      const ids = purchases.map((r) => r.id)
      if (ids.length) {
        await queryInterface.bulkDelete("purchase_items", { purchaseId: ids }, { transaction })
        await queryInterface.bulkDelete("purchases", { id: ids }, { transaction })
      }
      await transaction.commit()
    } catch (err) {
      await transaction.rollback()
      throw err
    }
  },
}
