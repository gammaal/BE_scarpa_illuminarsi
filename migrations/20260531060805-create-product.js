'use strict';
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('Categories', {
            id_category: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER
            },
            category_name: {
                type: Sequelize.STRING,
                allowNull: false,
                unique: true
            },
            description: { type: Sequelize.TEXT },
            createdAt: { allowNull: false, type: Sequelize.DATE },
            updatedAt: { allowNull: false, type: Sequelize.DATE }
        });

        await queryInterface.createTable('Products', {
            id_product: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER
            },
            id_category: {
                type: Sequelize.INTEGER,
                allowNull: false
            },
            product_name: { type: Sequelize.STRING, allowNull: false },
            price: { type: Sequelize.BIGINT, allowNull: false },
            description: { type: Sequelize.TEXT },
            image: { type: Sequelize.STRING },
            sizes: { type: Sequelize.STRING },
            stock: { type: Sequelize.INTEGER, defaultValue: 0 },
            createdAt: { allowNull: false, type: Sequelize.DATE },
            updatedAt: { allowNull: false, type: Sequelize.DATE }
        });

        await queryInterface.createTable('ProductImages', {
            id_image: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER
            },
            id_product: { type: Sequelize.INTEGER, allowNull: false },
            image_url: { type: Sequelize.STRING, allowNull: false },
            first_image: { type: Sequelize.BOOLEAN, defaultValue: false },
            createdAt: { allowNull: false, type: Sequelize.DATE },
            updatedAt: { allowNull: false, type: Sequelize.DATE }
        });

        await queryInterface.addConstraint("Products", {
            fields: ['id_category'],
            type: "foreign key",
            name: "fk_product_category_id",
            references: { table: "Categories", field: "id_category" },
            onDelete: "CASCADE",
            onUpdate: "CASCADE"
        });

        await queryInterface.addConstraint("ProductImages", {
            fields: ['id_product'],
            type: "foreign key",
            name: "fk_product_image_product_id",
            references: { table: "Products", field: "id_product" },
            onDelete: "CASCADE",
            onUpdate: "CASCADE"
        });
    },
    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('ProductImages');
        await queryInterface.dropTable('Products');
        await queryInterface.dropTable('Categories');
    }
};