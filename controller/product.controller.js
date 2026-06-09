const Validator = require("fastest-validator")
const v = new Validator()
const { response } = require('../helpers/response.formatter')
const { Product, Category, ProductImage, Transaction } = require('../models')
const { Op } = require("sequelize")
const path = require('path')
const fs = require('fs')

module.exports = {
    createProduct: async (req, res) => {
        try {
            const { product_name, price, stock, description, sizes, id_category } = req.body

            const schema = {
                product_name: { type: "string", min: 3, max: 100 },
                price: { type: "number", positive: true, integer: true },
                stock: { type: "number", positive: true, integer: true },
                description: { type: "string", optional: true, max: 500 },
                sizes: { type: "string", optional: true, max: 100 },
                id_category: { type: "number", positive: true, integer: true }
            }

            const data = {
                product_name,
                price: Number(price),
                stock: Number(stock),
                description: description ?? '-',
                sizes: sizes ?? '',
                id_category: Number(id_category)
            }

            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validasi Error", validate))
            }

            const category = await Category.findByPk(data.id_category)
            if (!category) {
                return res.status(400).json(response(400, "Validasi Error", "id_category tidak ditemukan"))
            }

            if (!req.file) {
                return res.status(400).json(response(400, "Validasi Error", "Gambar produk wajib diupload"))
            }

            const product = await Product.create({
                ...data,
                image: req.file.filename
            })

            await ProductImage.create({
                id_product: product.id_product,
                image_url: req.file.filename,
                first_image: true
            })

            return res.status(201).json(response(201, "created", product))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    getProducts: async (req, res) => {
        try {
            const { name, id_category } = req.query

            let where = {}
            if (name) where.product_name = { [Op.like]: `%${name}%` }
            if (id_category) where.id_category = Number(id_category)

            const products = await Product.findAll({
                where,
                include: [
                    { model: Category, as: 'category', attributes: ['id_category', 'category_name'] },
                    { model: ProductImage, as: 'images', attributes: ['id_image', 'image_url', 'first_image'] }
                ],
                order: [['createdAt', 'DESC']]
            })

            return res.status(200).json(response(200, "success", products))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    detailProduct: async (req, res) => {
        try {
            const { id } = req.params

            const product = await Product.findByPk(id, {
                include: [
                    { model: Category, as: 'category', attributes: ['id_category', 'category_name'] },
                    { model: ProductImage, as: 'images', attributes: ['id_image', 'image_url', 'first_image'] }
                ]
            })

            if (!product) {
                return res.status(404).json(response(404, "Not Found", "Produk tidak ditemukan"))
            }

            return res.status(200).json(response(200, "success", product))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    updateProduct: async (req, res) => {
        try {
            const { id } = req.params
            const { product_name, price, stock, description, sizes, id_category } = req.body

            const schema = {
                product_name: { type: 'string', min: 3, max: 100 },
                price: { type: 'number', positive: true },
                stock: { type: 'number', min: 0, integer: true },
                description: { type: 'string', optional: true, max: 500 },
                sizes: { type: 'string', optional: true, max: 100 },
                id_category: { type: 'number', positive: true }
            }

            const data = {
                product_name: product_name,
                price: Number(price),
                stock: Number(stock),
                description: description ?? '-',
                sizes: sizes ?? '',
                id_category: Number(id_category)
            }

            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, 'Validasi Error', validate))
            }

            const productLama = await Product.findByPk(id)
            if (!productLama) {
                return res.status(404).json(response(404, 'Not Found', 'Produk tidak ditemukan'))
            }

            // kalau ada gambar baru, hapus gambar lama
            if (req.file) {
                const gambarLama = productLama.getDataValue('image')
                const pathLama = path.join(__dirname, '../uploads', gambarLama)
                if (fs.existsSync(pathLama)) fs.unlinkSync(pathLama)

                await ProductImage.update(
                    { image_url: req.file.filename },
                    { where: { id_product: id, first_image: true } }
                )

                data.image = req.file.filename
            }

            await Product.update(data, { where: { id_product: id } })
            const dataUpdate = await Product.findByPk(id)

            return res.status(200).json(response(200, 'updated', dataUpdate))
        } catch (error) {
            return res.status(500).json(response(500, 'Server Error', error.message))
        }
    },

    deleteProduct: async (req, res) => {
        try {
            const { id } = req.params

            const txCount = await Transaction.count({ where: { id_product: id } })
            if (txCount > 0) {
                return res.status(400).json(response(400, "Bad Request", "Produk tidak bisa dihapus karena sudah memiliki riwayat transaksi"))
            }

            const product = await Product.findByPk(id)
            if (!product) {
                return res.status(404).json(response(404, "Not Found", "Produk tidak ditemukan"))
            }

            const images = await ProductImage.findAll({ where: { id_product: id } })
            images.forEach(img => {
                const filePath = path.join(__dirname, "../uploads", img.getDataValue("image_url"))
                if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
            })

            await ProductImage.destroy({ where: { id_product: id } })
            await Product.destroy({ where: { id_product: id } })

            return res.status(200).json(response(200, "deleted", null))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    createCategory: async (req, res) => {
        try {
            const { category_name, description } = req.body

            const schema = {
                category_name: { type: "string", min: 3, max: 100 },
                description: { type: "string", optional: true, max: 500 }
            }

            const data = {
                category_name,
                description: description ?? '-'
            }

            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validasi Error", validate))
            }

            const existing = await Category.findOne({ where: { category_name: data.category_name } })
            if (existing) {
                return res.status(400).json(response(400, "Validasi Error", "Nama kategori sudah ada"))
            }

            const category = await Category.create(data)
            return res.status(201).json(response(201, "created", category))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    getCategories: async (req, res) => {
        try {
            const categories = await Category.findAll({ order: [['category_name', 'ASC']] })
            return res.status(200).json(response(200, "success", categories))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    deleteCategory: async (req, res) => {
        try {
            const { id } = req.params

            const productCount = await Product.count({ where: { id_category: id } })
            if (productCount > 0) {
                return res.status(400).json(response(400, "Bad Request", "Kategori tidak bisa dihapus karena masih memiliki produk"))
            }

            const category = await Category.findByPk(id)
            if (!category) {
                return res.status(404).json(response(404, "Not Found", "Kategori tidak ditemukan"))
            }

            await Category.destroy({ where: { id_category: id } })
            return res.status(200).json(response(200, "deleted", null))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    uploadProductImage: async (req, res) => {
        try {
            const { id_product, first_image } = req.body

            const schema = {
                id_product: { type: "number", positive: true, integer: true },
                first_image: { type: "boolean", optional: true }
            }

            const data = {
                id_product: Number(id_product),
                first_image: first_image === 'true' || first_image === true
            }

            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validasi Error", validate))
            }

            const product = await Product.findByPk(data.id_product)
            if (!product) {
                return res.status(400).json(response(400, "Validasi Error", "id_product tidak ditemukan"))
            }

            if (!req.file) {
                return res.status(400).json(response(400, "Validasi Error", "File gambar wajib diupload"))
            }

            if (data.first_image) {
                await ProductImage.update(
                    { first_image: false },
                    { where: { id_product: data.id_product } }
                )
            }

            const image = await ProductImage.create({
                id_product: data.id_product,
                image_url: req.file.filename,
                first_image: data.first_image
            })

            return res.status(201).json(response(201, "created", image))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    setMainImage: async (req, res) => {
        try {
            const { id } = req.params

            const image = await ProductImage.findByPk(id)
            if (!image) {
                return res.status(404).json(response(404, "Not Found", "Gambar tidak ditemukan"))
            }

            await ProductImage.update(
                { first_image: false },
                { where: { id_product: image.getDataValue("id_product") } }
            )

            await ProductImage.update(
                { first_image: true },
                { where: { id_image: id } }
            )

            const updated = await ProductImage.findByPk(id)
            return res.status(200).json(response(200, "updated", updated))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    deleteProductImage: async (req, res) => {
        try {
            const { id } = req.params

            const image = await ProductImage.findByPk(id)
            if (!image) {
                return res.status(404).json(response(404, "Not Found", "Gambar tidak ditemukan"))
            }

            const imageCount = await ProductImage.count({
                where: { id_product: image.getDataValue("id_product") }
            })
            if (imageCount <= 1) {
                return res.status(400).json(response(400, "Bad Request", "Tidak bisa menghapus gambar terakhir"))
            }

            const filePath = path.join(__dirname, "../uploads", image.getDataValue("image_url"))
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath)

            await ProductImage.destroy({ where: { id_image: id } })
            return res.status(200).json(response(200, "deleted", null))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    }
}
