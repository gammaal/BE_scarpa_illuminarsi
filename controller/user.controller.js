const Validator = require("fastest-validator")
const v = new Validator()
const { response } = require('../helpers/response.formatter')
const { User, Customer } = require('../models')
const { Op } = require("sequelize")

module.exports = {
    getUsers: async (req, res) => {
        try {
            const { name } = req.query

            const users = await User.findAll({
                where: name ? { name: { [Op.like]: `%${name}%` } } : {},
                include: [{
                    model: Customer,
                    as: 'customer',
                    attributes: ['id_customer', 'name', 'telephone', 'address']
                }],
                attributes: { exclude: ['password'] },
                order: [['createdAt', 'DESC']]
            })

            return res.status(200).json(response(200, "success", users))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    detailUser: async (req, res) => {
        try {
            const { id } = req.params

            const user = await User.findByPk(id, {
                include: [{ model: Customer, as: 'customer' }],
                attributes: { exclude: ['password'] }
            })

            if (!user) {
                return res.status(404).json(response(404, "Not Found", "User tidak ditemukan"))
            }

            return res.status(200).json(response(200, "success", user))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    updateCustomer: async (req, res) => {
        try {
            const { id_user } = req.params
            const { name, telephone, address } = req.body

            const schema = {
                name: { type: "string", min: 3, max: 100 },
                telephone: { type: "string", min: 10, max: 15 },
                address: { type: "string", min: 10, max: 500 }
            }

            const data = { name, telephone, address }

            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validasi Error", validate))
            }

            const customer = await Customer.findOne({ where: { id_user } })
            if (!customer) {
                return res.status(404).json(response(404, "Not Found", "Data pelanggan tidak ditemukan"))
            }

            await Customer.update(data, { where: { id_user } })
            const updated = await Customer.findOne({ where: { id_user } })

            return res.status(200).json(response(200, "updated", updated))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    deleteUser: async (req, res) => {
        try {
            const { id } = req.params

            const user = await User.findByPk(id)
            if (!user) {
                return res.status(404).json(response(404, "Not Found", "User tidak ditemukan"))
            }

            await Customer.destroy({ where: { id_user: id } })
            await User.destroy({ where: { id_user: id } })

            return res.status(200).json(response(200, "deleted", null))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    }
}
