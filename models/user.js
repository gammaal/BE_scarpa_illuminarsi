'use strict';
const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
    class User extends Model {
        static associate(models) {
            User.hasOne(models.Customer, { foreignKey: "id_user", as: "customer" })
            User.hasMany(models.Transaction, { foreignKey: "id_user", as: "transactions" })
        }
    }

    User.init({
        id_user: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        name: DataTypes.STRING,
        email: { type: DataTypes.STRING, unique: true },
        password: DataTypes.STRING,
        role: { type: DataTypes.STRING, defaultValue: 'user' }
    }, {
        sequelize,
        modelName: 'User',
        timestamps: true
    })

    class Customer extends Model {
        static associate(models) {
            Customer.belongsTo(models.User, { foreignKey: "id_user", as: "user" })
        }
    }

    Customer.init({
        id_customer: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        id_user: DataTypes.INTEGER,
        name: DataTypes.STRING,
        telephone: DataTypes.STRING,
        address: DataTypes.TEXT
    }, {
        sequelize,
        modelName: 'Customer',
        timestamps: true
    })

    return { User, Customer }
}
