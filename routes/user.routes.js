const express = require('express')
const router = express.Router()

const upload = require('../middlewares/upload')
const userController = require('../controller/user.controller')
const { verifyToken, isAdmin } = require('../middlewares/auth')

// /users
router.get('/', verifyToken, isAdmin, userController.getUsers)
router.get('/:id', verifyToken, isAdmin, userController.detailUser)
router.delete('/:id', verifyToken, isAdmin, userController.deleteUser)

router.put('/customer/:id_user', verifyToken, upload.none(), userController.updateCustomer)

module.exports = router
