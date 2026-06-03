const express = require('express')
const router = express.Router()

const reportController = require('../controller/report.controller')
const { verifyToken, isAdmin } = require('../middlewares/auth')

// /reports
router.get('/sales', verifyToken, isAdmin, reportController.getSalesReport)
router.get('/by-category', verifyToken, isAdmin, reportController.getReportByCategory)

module.exports = router
