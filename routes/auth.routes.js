const express = require('express')
const router = express.Router()

const upload = require('../middlewares/upload')
const authController = require('../controller/auth.controller')

router.post('/register', upload.none(), authController.registerUser)
router.post('/login', upload.none(), authController.loginAuth)

module.exports = router
