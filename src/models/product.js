// Definición del modelo Product
module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define(
    "Product",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      batchNumber: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } },
      name: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: { isDecimal: true, min: 0 },
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      entryDate: { type: DataTypes.DATEONLY, allowNull: false, validate: { isDate: true } },
    },
    {
      tableName: "products",
    }
  )

  return Product
}
