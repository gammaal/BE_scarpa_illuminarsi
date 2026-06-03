const express = require('express')
const router = express.Router()

const upload = require('../middlewares/upload')
const productController = require('../controller/product.controller')
const { verifyToken, isAdmin } = require('../middlewares/auth')

// /products
router.post('/', verifyToken, isAdmin, upload.single('image'), productController.createProduct)
router.get('/', productController.getProducts)
router.get('/:id', productController.detailProduct)
router.put('/:id', verifyToken, isAdmin, upload.single('image'), productController.updateProduct)
router.delete('/:id', verifyToken, isAdmin, productController.deleteProduct)

// category
router.post('/category', verifyToken, isAdmin, upload.none(), productController.createCategory)
router.get('/category/all', productController.getCategories)
router.delete('/category/:id', verifyToken, isAdmin, productController.deleteCategory)

// product images
router.post('/image', verifyToken, isAdmin, upload.single('image'), productController.uploadProductImage)
router.put('/image/:id/set-main', verifyToken, isAdmin, upload.none(), productController.setMainImage)
router.delete('/image/:id', verifyToken, isAdmin, productController.deleteProductImage)

module.exports = router
