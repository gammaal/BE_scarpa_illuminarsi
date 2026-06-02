'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Transaction extends Model {
    static associate(models) {
      // Relasi: User memiliki banyak Transaction
      //  id_user = BIGINT (sesuai dengan User.id_user)
      Transaction.belongsTo(models.User, { foreignKey: 'id_user', as: 'user' });
      
      // Relasi: Product memiliki banyak Transaction
      //  FIX: id_product = INTEGER (sesuai dengan Product.id default Sequelize)
      Transaction.belongsTo(models.Product, { foreignKey: 'id_product', as: 'product' });
      
      // Relasi: Transaction memiliki satu Payment
      Transaction.hasOne(models.Payment, { foreignKey: 'id_transaction', as: 'payment' });
    }
  }

  Transaction.init({
    // Primary Key Transaction
    id_transaction: { 
      type: DataTypes.BIGINT, 
      primaryKey: true, 
      autoIncrement: true 
    },
    
    id_user: DataTypes.BIGINT,
    
    // Foreign Key ke Product (INTEGER karena Product.id = INTEGER default)
    id_product: DataTypes.INTEGER,
    
    quantity: DataTypes.INTEGER,
    total_price: DataTypes.BIGINT,
    
    status: { 
      type: DataTypes.STRING, 
      defaultValue: 'pending',
      allowNull: false 
    } // pending, verified, shipped, cancelled
  }, {
    sequelize,
    modelName: 'Transaction',
    tableName: 'transactions',
    timestamps: true
  });

  return Transaction;
};