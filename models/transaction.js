'use strict';
const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
    class Transaction extends Model {
        static associate(models) {
            Transaction.belongsTo(models.User, { foreignKey: "id_user", as: "user" })
            Transaction.belongsTo(models.Product, { foreignKey: "id_product", as: "product" })
            Transaction.hasOne(models.Payment, { foreignKey: "id_transaction", as: "payment" })
        }
    }

    Transaction.init({
        id_transaction: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        id_user: DataTypes.INTEGER,
        id_product: DataTypes.INTEGER,
        quantity: { type: DataTypes.INTEGER, defaultValue: 1 },
        total_price: DataTypes.BIGINT,
        status: { type: DataTypes.STRING, defaultValue: 'pending' },
        size: DataTypes.STRING
    }, {
        sequelize,
        modelName: 'Transaction',
        timestamps: true
    })

    return Transaction
}
