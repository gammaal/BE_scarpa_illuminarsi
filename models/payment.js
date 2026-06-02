'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Payment extends Model {
    static associate(models) {
      // Relasi: Payment milik satu Transaction
      Payment.belongsTo(models.Transaction, { foreignKey: 'id_transaction', as: 'transaction' });
    }
  }

  Payment.init({
    id_payment: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    id_transaction: DataTypes.BIGINT,
    payment_proof: DataTypes.STRING, // path file upload
    payment_status: { 
      type: DataTypes.STRING, 
      defaultValue: 'pending',
      allowNull: false 
    } // pending, verified, rejected
  }, {
    sequelize,
    modelName: 'Payment',
    tableName: 'payments',
    timestamps: true
  });

  return Payment;
};