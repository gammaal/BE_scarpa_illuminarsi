// backend/controller/product.controller.js
const Validator = require("fastest-validator");
const v = new Validator();
const { response } = require("../helpers/response.formatter");
const { Product } = require("../models");
const fs = require('fs');
const path = require('path');

// Schema Validasi ( TAMBAH: sizes)
const schema = {
    product_name: { type: "string", empty: false, min: 3, max: 100, trim: true },
    price: { type: "number", integer: true, min: 1000 },
    stock: { type: "number", integer: true, min: 0 },
    description: { type: "string", optional: true, max: 500 },
    sizes: { type: "string", optional: true, max: 100 } //  Format: "38,39,40"
};

// Helper: Format sizes dari array/frontend jadi string koma
const formatSizes = (sizes) => {
    if (!sizes) return '';
    if (Array.isArray(sizes)) return sizes.filter(Boolean).join(',');
    if (typeof sizes === 'string') return sizes.split(',').filter(Boolean).join(',');
    return '';
};

module.exports = {
    //  CREATE PRODUCT
    createProduct: async (req, res) => {
        console.log(' Create Product - Body:', req.body);
        console.log(' Create Product - File:', req.file ? req.file.originalname : 'NO FILE');
        
        try {
            const { product_name, price, stock, description, sizes } = req.body;
            
            // Validasi data
            const data = {
                product_name,
                price: Number(price),
                stock: Number(stock),
                description: description || "",
                sizes: formatSizes(sizes) //  Format sizes
            };

            const validate = v.validate(data, schema);
            if (validate.length > 0) {
                console.log(' Validation Error:', validate);
                return res.status(400).json(response(400, 'error validasi', validate));
            }

            // Validasi file upload
            if (!req.file) {
                console.log(' No file uploaded');
                return res.status(400).json(response(400, 'gambar produk wajib diupload'));
            }

            console.log(' Saving to database...', data);
            
            // Simpan ke database
            const product = await Product.create({
                product_name: data.product_name,
                price: data.price,
                stock: data.stock,
                description: data.description,
                sizes: data.sizes, //  Simpan sizes
                image: req.file.filename
            });

            console.log(' Product created:', product.id);
            return res.status(201).json(response(201, 'produk berhasil ditambahkan', product));
            
        } catch (error) {
            console.error(' Create Product Error:', error);
            
            if (error.code === 'ENOENT' && error.path?.includes('uploads')) {
                return res.status(500).json(response(500, 'Folder uploads tidak ditemukan. Buat folder "uploads" di root backend.'));
            }
            
            if (error.name === 'SequelizeDatabaseError') {
                return res.status(500).json(response(500, 'Database error: ' + error.message));
            }
            
            return res.status(500).json(response(500, 'server error', error.message));
        }
    },

    //  READ ALL PRODUCTS
    getAllProducts: async (req, res) => {
        try {
            const products = await Product.findAll({ order: [['createdAt', 'DESC']] });
            return res.status(200).json(response(200, 'success', products));
        } catch (error) {
            console.error(error);
            return res.status(500).json(response(500, 'server error', error.message));
        }
    },

    //  READ PRODUCT BY ID
    getProductById: async (req, res) => {
        try {
            const { id } = req.params;
            const product = await Product.findByPk(id);
            if (!product) {
                return res.status(404).json(response(404, 'produk tidak ditemukan'));
            }
            return res.status(200).json(response(200, 'success', product));
        } catch (error) {
            console.error(error);
            return res.status(500).json(response(500, 'server error', error.message));
        }
    },

    //  UPDATE PRODUCT 
    updateProduct: async (req, res) => {
        try {
            const { id } = req.params;
            const { product_name, price, stock, description, sizes } = req.body;

            const product = await Product.findByPk(id);
            if (!product) {
                return res.status(404).json(response(404, 'produk tidak ditemukan'));
            }

            const updateData = {
                product_name: product_name || product.product_name,
                price: price ? Number(price) : product.price,
                stock: stock !== undefined ? Number(stock) : product.stock,
                description: description !== undefined ? description : product.description
            };

            //  Handle sizes jika ada input baru
            if (sizes !== undefined) {
                updateData.sizes = formatSizes(sizes);
            }

            if (req.file) {
                updateData.image = req.file.filename;
            }

            await product.update(updateData);
            return res.status(200).json(response(200, 'produk berhasil diupdate', product));
        } catch (error) {
            console.error(error);
            return res.status(500).json(response(500, 'server error', error.message));
        }
    },

    //  DELETE PRODUCT
    deleteProduct: async (req, res) => {
        try {
            const { id } = req.params;
            const product = await Product.findByPk(id);
            if (!product) {
                return res.status(404).json(response(404, 'produk tidak ditemukan'));
            }
            await product.destroy();
            return res.status(200).json(response(200, 'produk berhasil dihapus'));
        } catch (error) {
            console.error(error);
            return res.status(500).json(response(500, 'server error', error.message));
        }
    }
};