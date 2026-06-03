'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Payments', {
      id_payment: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      id_transaction: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      payment_proof: {
        type: Sequelize.STRING // nama file bukti transfer
      },
      payment_status: {
        type: Sequelize.STRING,
        defaultValue: 'pending', // pending, verified, rejected
        allowNull: false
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

    // mendaftarkan relasi (FK) ke Transactions
    await queryInterface.addConstraint("Payments", {
      fields: ['id_transaction'],
      type: "foreign key",
      name: "fk_payment_transaction_id",
      references: {
        table: "Transactions",
        field: "id_transaction"
      },
      onDelete: "CASCADE", // jika transaksi dihapus, payment ikut terhapus
      onUpdate: "CASCADE"
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Payments');
  }
};