const bcrypt = require("bcrypt")
// Definición del modelo User
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true, notEmpty: true },
      },
      password: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } },
      role: { type: DataTypes.ENUM("ADMIN", "CLIENT"), allowNull: false, defaultValue: "CLIENT" },
    },
    {
      tableName: "users",
      hooks: {
        beforeCreate: async (user) => {
          if (user.password) {
            if (user.password.length < 6) throw new Error("Password too short")
            user.password = await bcrypt.hash(user.password, 10)
          }
        },
      },
    }
  )

  User.prototype.validatePassword = function (password) {
    return bcrypt.compare(password, this.password)
  }

  return User
}
