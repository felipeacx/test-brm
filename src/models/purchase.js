// Definición del modelo Product
module.exports = (sequelize, DataTypes) => {
  const Purchase = sequelize.define(
    "Purchase",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.INTEGER, allowNull: false },
      total: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: { isDecimal: true, min: 0 },
      },
    },
    {
      tableName: "purchases",
      timestamps: true,
    }
  )

  return Purchase
}
