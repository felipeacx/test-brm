module.exports = {
  up: async (queryInterface, Sequelize) => {
    const now = new Date()
    // Insert only if batchNumber doesn't already exist
    const products = [
      {
        batchNumber: 'BATCH-001',
        name: 'Producto de prueba',
        price: 9.99,
        quantity: 100,
        entryDate: '2025-09-24',
        createdAt: now,
        updatedAt: now,
      },
      {
        batchNumber: 'BATCH-002',
        name: 'Jabón Líquido 1L',
        price: 4.5,
        quantity: 200,
        entryDate: '2025-09-20',
        createdAt: now,
        updatedAt: now,
      },
      {
        batchNumber: 'BATCH-003',
        name: 'Shampoo 500ml',
        price: 6.75,
        quantity: 150,
        entryDate: '2025-09-18',
        createdAt: now,
        updatedAt: now,
      },
    ]

    const [existing] = await queryInterface.sequelize.query(`SELECT "batchNumber" FROM products WHERE "batchNumber" IN (${products.map((_,i)=>`'${products[i].batchNumber}'`).join(',')})`)
    const existingSet = new Set(existing.map(r => r.batchNumber))
    const toInsert = products.filter(p => !existingSet.has(p.batchNumber))
    if (toInsert.length) return queryInterface.bulkInsert('products', toInsert)
    return Promise.resolve()
  },
  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete(
      "products",
      {
        batchNumber: ["BATCH-001", "BATCH-002", "BATCH-003"],
      },
      {}
    )
  },
}
