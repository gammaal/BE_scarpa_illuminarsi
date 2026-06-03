const Validator = require("fastest-validator")
const v = new Validator()
const { response } = require('../helpers/response.formatter')
const { User, Customer } = require('../models')
const passwordHash = require('password-hash')
const jwt = require('jsonwebtoken')
const { auth_secret } = require('../config/base.config')

module.exports = {
    registerUser: async (req, res) => {
        try {
            const { name, email, password } = req.body

            const schema = {
                name: { type: "string", min: 3, max: 100 },
                email: { type: "email" },
                password: { type: "string", min: 6 }
            }

            const data = { name, email, password }

            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validasi Error", validate))
            }

            const existingUser = await User.findOne({ where: { email: data.email } })
            if (existingUser) {
                return res.status(400).json(response(400, "Validasi Error", "Email sudah terdaftar"))
            }

            const hashedPassword = passwordHash.generate(data.password)

            const user = await User.create({
                name: data.name,
                email: data.email,
                password: hashedPassword,
                role: 'user'
            })

            // buat data customer otomatis
            await Customer.create({
                id_user: user.id_user,
                name: data.name,
                telephone: '-',
                address: '-'
            })

            const result = {
                id_user: user.id_user,
                name: user.name,
                email: user.email,
                role: user.role
            }

            return res.status(201).json(response(201, "registered", result))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    loginAuth: async (req, res) => {
        try {
            const { email, password } = req.body

            const schema = {
                email: { type: "email" },
                password: { type: "string" }
            }

            const validate = v.validate({ email, password }, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validasi Error", validate))
            }

            const user = await User.findOne({ where: { email } })
            if (!user) {
                return res.status(400).json(response(400, "Validasi Error", "Email tidak ditemukan"))
            }

            const passwordCheck = passwordHash.verify(password, user.password)
            if (!passwordCheck) {
                return res.status(400).json(response(400, "Validasi Error", "Password salah, coba lagi!"))
            }

            const token = jwt.sign(
                {
                    id_user: user.id_user,
                    email: user.email,
                    name: user.name,
                    role: user.role
                },
                auth_secret,
                { expiresIn: '1d' }
            )

            const result = {
                user: {
                    id_user: user.id_user,
                    name: user.name,
                    email: user.email,
                    role: user.role
                },
                token
            }

            return res.status(200).json(response(200, "success", result))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    }
}
