const express = require('express')
const router = express.Router()

const upload = require('../middlewares/upload')
const transactionController = require('../controller/transaction.controller')
const { verifyToken, isAdmin } = require('../middlewares/auth')

// /transactions
router.post('/', verifyToken, upload.single('payment_proof'), transactionController.createTransaction)
router.get('/admin', verifyToken, isAdmin, transactionController.getAllTransactions)
router.get('/my-orders', verifyToken, transactionController.getMyTransactions)
router.get('/export', transactionController.exportTransactions)
router.get('/:id', verifyToken, transactionController.detailTransaction)
router.put('/admin/:id', verifyToken, isAdmin, upload.none(), transactionController.verifyTransaction)

module.exports = router
