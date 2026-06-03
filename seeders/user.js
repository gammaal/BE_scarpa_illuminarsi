'use strict';
const passwordHash = require('password-hash')

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // insert users
    await queryInterface.bulkInsert('Users', [
      {
        name: "Administrator",
        email: "admin@scarpa.com",
        password: passwordHash.generate('admin123'), // enkripsi password
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "John Doe",
        email: "john@email.com",
        password: passwordHash.generate('user123'), // enkripsi password
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Jane Smith",
        email: "jane@email.com",
        password: passwordHash.generate('user123'), // enkripsi password
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ]);

    // insert customers (data pelanggan untuk setiap user)
    await queryInterface.bulkInsert('Customers', [
      {
        id_user: 1,
        name: "Administrator",
        telephone: "081234567890",
        address: "Jl. Admin No. 1, Jakarta",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id_user: 2,
        name: "John Doe",
        telephone: "081234567891",
        address: "Jl. Merdeka No. 10, Bandung",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id_user: 3,
        name: "Jane Smith",
        telephone: "081234567892",
        address: "Jl. Sudirman No. 25, Surabaya",
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    // menghapus atau mengosongkan data table Customers & Users
    await queryInterface.bulkDelete('Customers', null, {});
    await queryInterface.bulkDelete('Users', null, {});
  }
};