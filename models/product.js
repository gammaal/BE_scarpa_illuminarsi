'use strict';
const { Model } = require('sequelize')

module.exports = (sequelize, DataTypes) => {
    class Category extends Model {
        static associate(models) {
            Category.hasMany(models.Product, { foreignKey: "id_category", as: "products" })
        }
    }

    Category.init({
        id_category: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        category_name: { type: DataTypes.STRING, unique: true },
        description: DataTypes.TEXT
    }, {
        sequelize,
        modelName: 'Category',
        timestamps: true
    })

    class Product extends Model {
        static associate(models) {
            Product.belongsTo(models.Category, { foreignKey: "id_category", as: "category" })
            Product.hasMany(models.ProductImage, { foreignKey: "id_product", as: "images" })
            Product.hasMany(models.Transaction, { foreignKey: "id_product", as: "transactions" })
        }
    }

    Product.init({
        id_product: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        id_category: DataTypes.INTEGER,
        product_name: DataTypes.STRING,
        price: DataTypes.BIGINT,
        description: DataTypes.TEXT,
        image: {
            type: DataTypes.STRING,
            get() {
                const val = this.getDataValue('image')
                return val ? `http://localhost:3000/uploads/${val}` : null
            }
        },
        sizes: DataTypes.STRING,
        stock: { type: DataTypes.INTEGER, defaultValue: 0 }
    }, {
        sequelize,
        modelName: 'Product',
        timestamps: true
    })

    class ProductImage extends Model {
        static associate(models) {
            ProductImage.belongsTo(models.Product, { foreignKey: "id_product", as: "product" })
        }
    }

    ProductImage.init({
        id_image: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        id_product: DataTypes.INTEGER,
        image_url: {
            type: DataTypes.STRING,
            get() {
                const val = this.getDataValue('image_url')
                return val ? `http://localhost:3000/uploads/${val}` : null
            }
        },
        first_image: { type: DataTypes.BOOLEAN, defaultValue: false }
    }, {
        sequelize,
        modelName: 'ProductImage',
        timestamps: true
    })

    return { Category, Product, ProductImage }
}
