'use strict';
const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
    class Payment extends Model {
        static associate(models) {
            Payment.belongsTo(models.Transaction, { foreignKey: "id_transaction", as: "transaction" })
        }
    }

    Payment.init({
        id_payment: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        id_transaction: DataTypes.INTEGER,
        payment_proof: {
            type: DataTypes.STRING,
            get() {
                const val = this.getDataValue('payment_proof')
                return val ? `http://localhost:3000/uploads/${val}` : null
            }
        },
        payment_status: { type: DataTypes.STRING, defaultValue: 'pending' }
    }, {
        sequelize,
        modelName: 'Payment',
        timestamps: true
    })

    return Payment
}
