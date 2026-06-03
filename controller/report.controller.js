const { response } = require('../helpers/response.formatter')
const { Transaction, Payment, Product, User, Customer, Category } = require('../models')
const { Op } = require("sequelize")

module.exports = {
    getSalesReport: async (req, res) => {
        try {
            const { start_date, end_date, id_category } = req.query

            let where = { status: 'verified' }
            let productInclude = {
                model: Product,
                as: 'product',
                attributes: ['id_product', 'product_name', 'price'],
                include: [{ model: Category, as: 'category', attributes: ['category_name'] }]
            }

            if (id_category) productInclude.where = { id_category: Number(id_category) }

            if (start_date && end_date) {
                where.createdAt = { [Op.between]: [new Date(start_date), new Date(end_date)] }
            }

            const transactions = await Transaction.findAll({
                where,
                include: [
                    {
                        model: User, as: 'user', attributes: ['id_user', 'name', 'email'],
                        include: [{ model: Customer, as: 'customer', attributes: ['telephone', 'address'] }]
                    },
                    productInclude,
                    { model: Payment, as: 'payment' }
                ],
                order: [['createdAt', 'DESC']]
            })

            const totalRevenue = transactions.reduce((sum, t) => sum + (t.total_price || 0), 0)
            const totalItems = transactions.reduce((sum, t) => sum + (t.quantity || 0), 0)

            const result = {
                summary: {
                    total_transaction: transactions.length,
                    total_revenue: totalRevenue,
                    total_items_sold: totalItems
                },
                data: transactions
            }

            return res.status(200).json(response(200, "success", result))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    getReportByCategory: async (req, res) => {
        try {
            const categories = await Category.findAll({
                include: [{
                    model: Product,
                    as: 'products',
                    include: [{
                        model: Transaction,
                        as: 'transactions',
                        where: { status: 'verified' },
                        required: false,
                        attributes: ['quantity', 'total_price']
                    }]
                }]
            })

            const report = categories.map(cat => {
                const products = cat.products || []
                let totalSold = 0
                let totalRevenue = 0

                products.forEach(prod => {
                    (prod.transactions || []).forEach(trx => {
                        totalSold += trx.quantity
                        totalRevenue += trx.total_price
                    })
                })

                return {
                    id_category: cat.id_category,
                    category_name: cat.category_name,
                    total_products: products.length,
                    total_sold: totalSold,
                    total_revenue: totalRevenue
                }
            })

            return res.status(200).json(response(200, "success", report))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    }
}
