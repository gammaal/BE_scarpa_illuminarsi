'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
    static associate(models) {
      Product.hasMany(models.Transaction, {
        foreignKey: 'product_id' // Pastikan ini sesuai dengan nama kolom foreign key di tabel transactions
      });
    }
  }
  
  Product.init({
    product_name: DataTypes.STRING,
    price: DataTypes.INTEGER,
    description: DataTypes.TEXT,
    image: DataTypes.STRING,
    stock: DataTypes.INTEGER,
    
    //  TAMBAHKAN BARIS INI:
    sizes: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
      comment: 'Ukuran sepatu tersedia, format: "38,39,40"'
    }
    
  }, {
    sequelize,
    modelName: 'Product',
  });
  
  return Product;
};