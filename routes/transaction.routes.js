const express = require('express');
const router = express.Router();
const transactionController = require('../controller/transaction.controller');
const { verifyToken, isAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

//       SPECIFIC ROUTES - HARUS DI ATAS dynamic routes!
router.get('/export', verifyToken, isAdmin, transactionController.exportTransactions);
router.get('/my-orders', verifyToken, transactionController.getMyTransactions);

//       Dynamic routes - HARUS DI BAWAH
router.post('/', verifyToken, upload.single('payment_proof'), transactionController.createTransaction);
router.get('/', verifyToken, isAdmin, transactionController.getAllTransactions);
router.get('/:id', verifyToken, transactionController.getTransactionById);
router.put('/:id/verify', verifyToken, isAdmin, transactionController.verifyTransaction);

module.exports = router;