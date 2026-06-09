'use strict';

const passwordHash = require('password-hash')

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert('Users', [
            {
                name: 'Administrator',
                email: 'admin@gmail.com',
                password: passwordHash.generate('123456'),
                role: 'admin',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                name: 'John Doe',
                email: 'john@email.com',
                password: passwordHash.generate('user123'),
                role: 'user',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                name: 'Jane Smith',
                email: 'jane@email.com',
                password: passwordHash.generate('user123'),
                role: 'user',
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ]);

        await queryInterface.bulkInsert('Customers', [
            {
                id_user: 1,
                name: 'Administrator',
                telephone: '081234567890',
                address: 'Jl. Admin No. 1, Jakarta',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id_user: 2,
                name: 'John Doe',
                telephone: '081234567891',
                address: 'Jl. Merdeka No. 10, Bandung',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id_user: 3,
                name: 'Jane Smith',
                telephone: '081234567892',
                address: 'Jl. Sudirman No. 25, Surabaya',
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ]);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('Customers', null, {});
        await queryInterface.bulkDelete('Users', null, {});
    }
};
