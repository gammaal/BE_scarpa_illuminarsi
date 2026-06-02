const express = require('express');
const router = express.Router();
const authController = require('../controller/auth.controller');

// Register & Login 
router.post('/register', authController.register);
router.post('/login', authController.login);

module.exports = router;