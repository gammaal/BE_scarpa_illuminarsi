const jwt = require('jsonwebtoken')
const { auth_secret } = require('../config/base.config')
const { response } = require('../helpers/response.formatter')

module.exports = {
    verifyToken: async (req, res, next) => {
        const authHeader = req.header('Authorization')
        if (!authHeader) {
            return res.status(401).json(response(401, "unauthorized"))
        }

        // ambil token, buang prefix "Bearer " kalau ada
        const token = authHeader.startsWith('Bearer ')
            ? authHeader.slice(7)
            : authHeader

        try {
            const dataUser = jwt.verify(token, auth_secret)
            req.user = dataUser
            next()
        } catch (error) {
            return res.status(401).json(response(401, "unauthorized"))
        }
    },

    isAdmin: async (req, res, next) => {
        if (req.user.role !== 'admin') {
            return res.status(403).json(response(403, "forbidden, admin only"))
        }
        next()
    },

    isUser: async (req, res, next) => {
        if (req.user.role !== 'user') {
            return res.status(403).json(response(403, "forbidden, user only"))
        }
        next()
    }
}
