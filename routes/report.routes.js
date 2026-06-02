const express = require('express');
const router = express.Router();
const reportController = require('../controller/report.controller');
const { verifyToken, isAdmin } = require('../middlewares/auth');

router.get('/transactions', verifyToken, isAdmin, reportController.exportTransactions);

module.exports = router;