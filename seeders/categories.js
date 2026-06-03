'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.bulkInsert('Categories', [
            {
                category_name: "Running Shoes",
                description: "Sepatu khusus untuk lari dan jogging dengan teknologi cushioning",
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                category_name: "Basketball Shoes",
                description: "Sepatu basket dengan ankle support dan grip yang kuat",
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                category_name: "Casual Sneakers",
                description: "Sepatu casual untuk aktivitas sehari-hari, nyaman dan stylish",
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                category_name: "Formal Shoes",
                description: "Sepatu formal untuk acara resmi dan pekerjaan",
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                category_name: "Training Shoes",
                description: "Sepatu training untuk gym dan olahraga indoor",
                createdAt: new Date(),
                updatedAt: new Date(),
            }
        ])
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('Categories', null, {})
    }
}
