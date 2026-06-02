const express = require('express');
const router = express.Router();
const productController = require('../controller/product.controller');
const { verifyToken, isAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

//  Perhatikan: upload.single('image') harus sama dengan nama field di frontend
router.post('/', verifyToken, isAdmin, upload.single('image'), productController.createProduct);
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.put('/:id', verifyToken, isAdmin, upload.single('image'), productController.updateProduct);
router.delete('/:id', verifyToken, isAdmin, productController.deleteProduct);

module.exports = router;