const Validator = require("fastest-validator")
const v = new Validator()
const { response } = require('../helpers/response.formatter')
const { Transaction, Payment, Product, User, Customer, Category, sequelize } = require('../models')

module.exports = {
    createTransaction: async (req, res) => {
        const dbTx = await sequelize.transaction()
        try {
            const { id_product, quantity, size } = req.body

            const schema = {
                id_product: { type: "number", positive: true, integer: true },
                quantity: { type: "number", positive: true, integer: true, min: 1 },
                size: { type: "string", optional: true }
            }

            const data = {
                id_user: req.user.id_user,
                id_product: Number(id_product),
                quantity: Number(quantity),
                size: size ?? ''
            }

            const validate = v.validate(data, schema)
            if (validate.length > 0) {
                await dbTx.rollback()
                return res.status(400).json(response(400, "Validasi Error", validate))
            }

            const product = await Product.findByPk(data.id_product, { transaction: dbTx })
            if (!product) {
                await dbTx.rollback()
                return res.status(404).json(response(404, "Not Found", "Produk tidak ditemukan"))
            }
            if (product.stock < data.quantity) {
                await dbTx.rollback()
                return res.status(400).json(response(400, "Validasi Error", `Stok tidak cukup. Tersedia: ${product.stock}`))
            }

            const total_price = product.price * data.quantity

            const newTrx = await Transaction.create({
                id_user: data.id_user,
                id_product: data.id_product,
                quantity: data.quantity,
                total_price,
                status: 'pending',
                size: data.size
            }, { transaction: dbTx })

            await Product.update(
                { stock: product.stock - data.quantity },
                { where: { id_product: data.id_product }, transaction: dbTx }
            )

            if (req.file) {
                await Payment.create({
                    id_transaction: newTrx.id_transaction,
                    payment_proof: req.file.filename,
                    payment_status: 'pending'
                }, { transaction: dbTx })
            }

            await dbTx.commit()

            const result = await Transaction.findByPk(newTrx.id_transaction, {
                include: [
                    {
                        model: User, as: 'user', attributes: ['id_user', 'name', 'email'],
                        include: [{ model: Customer, as: 'customer', attributes: ['telephone', 'address'] }]
                    },
                    {
                        model: Product, as: 'product', attributes: ['id_product', 'product_name', 'price'],
                        include: [{ model: Category, as: 'category', attributes: ['category_name'] }]
                    },
                    { model: Payment, as: 'payment' }
                ]
            })

            return res.status(201).json(response(201, "created", result))
        } catch (error) {
            if (!dbTx.finished) await dbTx.rollback()
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    getAllTransactions: async (req, res) => {
        try {
            const transactions = await Transaction.findAll({
                include: [
                    {
                        model: User, as: 'user', attributes: ['id_user', 'name', 'email'],
                        include: [{ model: Customer, as: 'customer', attributes: ['telephone', 'address'] }]
                    },
                    {
                        model: Product, as: 'product', attributes: ['id_product', 'product_name', 'price'],
                        include: [{ model: Category, as: 'category', attributes: ['category_name'] }]
                    },
                    { model: Payment, as: 'payment' }
                ],
                order: [['createdAt', 'DESC']]
            })
            return res.status(200).json(response(200, "success", transactions))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    getMyTransactions: async (req, res) => {
        try {
            const transactions = await Transaction.findAll({
                where: { id_user: req.user.id_user },
                include: [
                    {
                        model: Product, as: 'product', attributes: ['id_product', 'product_name', 'price', 'image'],
                        include: [{ model: Category, as: 'category', attributes: ['category_name'] }]
                    },
                    { model: Payment, as: 'payment' }
                ],
                order: [['createdAt', 'DESC']]
            })
            return res.status(200).json(response(200, "success", transactions))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    detailTransaction: async (req, res) => {
        try {
            const { id } = req.params

            const transaction = await Transaction.findByPk(id, {
                include: [
                    {
                        model: User, as: 'user', attributes: ['id_user', 'name', 'email'],
                        include: [{ model: Customer, as: 'customer', attributes: ['telephone', 'address'] }]
                    },
                    {
                        model: Product, as: 'product', attributes: ['id_product', 'product_name', 'price', 'image'],
                        include: [{ model: Category, as: 'category', attributes: ['category_name'] }]
                    },
                    { model: Payment, as: 'payment' }
                ]
            })

            if (!transaction) {
                return res.status(404).json(response(404, "Not Found", "Transaksi tidak ditemukan"))
            }

            if (req.user.role !== 'admin' && transaction.id_user !== req.user.id_user) {
                return res.status(403).json(response(403, "Forbidden", "Akses ditolak"))
            }

            return res.status(200).json(response(200, "success", transaction))
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    verifyTransaction: async (req, res) => {
        const dbTx = await sequelize.transaction()
        try {
            const { id } = req.params
            const { status } = req.body

            if (!status || (status !== 'verified' && status !== 'rejected')) {
                await dbTx.rollback()
                return res.status(400).json(response(400, "Validasi Error", "Status harus 'verified' atau 'rejected'"))
            }

            const trx = await Transaction.findByPk(id, { transaction: dbTx })
            if (!trx) {
                await dbTx.rollback()
                return res.status(404).json(response(404, "Not Found", "Transaksi tidak ditemukan"))
            }

            await Transaction.update({ status }, { where: { id_transaction: id }, transaction: dbTx })

            const payment = await Payment.findOne({ where: { id_transaction: id }, transaction: dbTx })

            if (payment) {
                const paymentStatus = status === 'verified' ? 'verified' : 'rejected'
                await Payment.update(
                    { payment_status: paymentStatus },
                    { where: { id_transaction: id }, transaction: dbTx }
                )

                if (status === 'rejected') {
                    const product = await Product.findByPk(trx.id_product, { transaction: dbTx })
                    if (product) {
                        await Product.update(
                            { stock: product.stock + trx.quantity },
                            { where: { id_product: trx.id_product }, transaction: dbTx }
                        )
                    }
                }
            }

            await dbTx.commit()
            const updated = await Transaction.findByPk(id)
            return res.status(200).json(response(200, `transaksi di-${status}`, updated))
        } catch (error) {
            if (!dbTx.finished) await dbTx.rollback()
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    },

    exportTransactions: async (req, res) => {
        try {
            const PDFDocument = require('pdfkit')
            const doc = new PDFDocument({ margin: 30 })

            res.setHeader('Content-Type', 'application/pdf')
            res.setHeader('Content-Disposition', `attachment; filename=laporan-${new Date().toISOString().split('T')[0]}.pdf`)
            doc.pipe(res)

            const txs = await Transaction.findAll({
                include: [
                    { model: User, as: 'user' },
                    { model: Product, as: 'product' },
                    { model: Payment, as: 'payment' }
                ],
                order: [['createdAt', 'DESC']]
            })

            doc.fontSize(16).text('Laporan Transaksi - Scarpa Illuminarsi', { align: 'center' })
            doc.fontSize(10).text(`Total: ${txs.length} | Verified: ${txs.filter(t => t.status === 'verified').length} | Pendapatan: Rp ${txs.filter(t => t.status === 'verified').reduce((s, t) => s + (t.total_price || 0), 0).toLocaleString('id-ID')}`)
            doc.moveDown(1)

            let y = doc.y
            doc.fontSize(9).font('Helvetica-Bold').text('No', 30, y).text('Pelanggan', 60, y).text('Produk', 150, y).text('Total', 350, y).text('Status', 430, y)
            doc.moveTo(30, y + 10).lineTo(560, y + 10).stroke()

            txs.forEach((t, i) => {
                y += 15
                if (y > 750) { doc.addPage(); y = 30 }
                doc.fontSize(8).font('Helvetica').text(`${i + 1}.`, 30, y).text(t.user?.name || '-', 60, y).text(t.product?.product_name || '-', 150, y, { width: 180 }).text(`Rp ${(t.total_price || 0).toLocaleString('id-ID')}`, 350, y).text(t.status, 430, y)
            })
            doc.end()
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message))
        }
    }
}
