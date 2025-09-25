const { Sequelize, DataTypes } = require("sequelize")
const config = require("../config/config")[process.env.NODE_ENV || "development"]
const sequelize = new Sequelize(config.database, config.username, config.password, config)
// Objeto para contener los modelos y la instancia de Sequelize
const db = {}
// Inicialización de Sequelize
db.Sequelize = Sequelize
db.sequelize = sequelize

// Modelos
db.User = require("./user")(sequelize, DataTypes)
db.Product = require("./product")(sequelize, DataTypes)
db.Purchase = require("./purchase")(sequelize, DataTypes)
db.PurchaseItem = require("./purchaseItem")(sequelize, DataTypes)

// Asociaciones
db.User.hasMany(db.Purchase, { foreignKey: "userId" })
db.Purchase.belongsTo(db.User, { foreignKey: "userId" })

db.Purchase.hasMany(db.PurchaseItem, { foreignKey: "purchaseId", as: "items" })
db.PurchaseItem.belongsTo(db.Purchase, { foreignKey: "purchaseId" })

db.Product.hasMany(db.PurchaseItem, { foreignKey: "productId" })
db.PurchaseItem.belongsTo(db.Product, { foreignKey: "productId" })

module.exports = db
