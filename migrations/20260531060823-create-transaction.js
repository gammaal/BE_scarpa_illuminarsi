'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Transactions', {
      id_transaction: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      id_user: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      id_product: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1
      },
      total_price: {
        type: Sequelize.BIGINT,
        allowNull: false
      },
      status: {
        type: Sequelize.STRING,
        defaultValue: 'pending', // pending, verified, rejected
        allowNull: false
      },
      size: {
        type: Sequelize.STRING // size sepatu yang dipilih user (contoh: "40")
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // mendaftarkan relasi (FK) ke Users
    await queryInterface.addConstraint("Transactions", {
      fields: ['id_user'],
      type: "foreign key",
      name: "fk_transaction_user_id",
      references: {
        table: "Users",
        field: "id_user"
      },
      onDelete: "CASCADE",
      onUpdate: "CASCADE"
    });

    // mendaftarkan relasi (FK) ke Products
    await queryInterface.addConstraint("Transactions", {
      fields: ['id_product'],
      type: "foreign key",
      name: "fk_transaction_product_id",
      references: {
        table: "Products",
        field: "id_product"
      },
      onDelete: "CASCADE",
      onUpdate: "CASCADE"
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Transactions');
  }
};