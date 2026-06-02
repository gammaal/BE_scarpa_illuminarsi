const Validator = require("fastest-validator");
const v = new Validator();
const { response } = require("../helpers/response.formatter");
const { Transaction, Payment, Product, User, sequelize } = require("../models");

const schema = {
    id_user: { type: "number", integer: true, positive: true },
    id_product: { type: "number", integer: true, positive: true },
    quantity: { type: "number", integer: true, min: 1 },
    payment_method: { type: "string", empty: false, optional: true }
};

module.exports = {
    createTransaction: async (req, res) => {
        const t = await sequelize.transaction();
        try {
            const { id_user, id_product, quantity, payment_method } = req.body;
            const data = { id_user: Number(id_user), id_product: Number(id_product), quantity: Number(quantity), payment_method: payment_method || 'bank_transfer' };
            
            const validate = v.validate(data, schema);
            if (validate.length) { await t.rollback(); return res.status(400).json(response(400, 'error validasi', validate)); }

            const product = await Product.findByPk(data.id_product, { transaction: t });
            if (!product || product.stock < data.quantity) {
                await t.rollback();
                return res.status(400).json(response(400, product ? `stok tidak cukup. Tersedia: ${product.stock}` : 'produk tidak ditemukan'));
            }

            const newTrx = await Transaction.create({ ...data, total_price: product.price * data.quantity, status: 'pending' }, { transaction: t });
            await product.update({ stock: product.stock - data.quantity }, { transaction: t });
            if (req.file) await Payment.create({ id_transaction: newTrx.id_transaction, payment_proof: req.file.filename, payment_status: 'pending' }, { transaction: t });
            
            await t.commit();
            const result = await Transaction.findByPk(newTrx.id_transaction, { include: [{ model: User, as: 'user', attributes: ['id_user', 'name', 'email'] }, { model: Product, as: 'product' }, { model: Payment, as: 'payment' }] });
            return res.status(201).json(response(201, 'transaksi berhasil dibuat', result));
        } catch (error) {
            if (!t.finished) await t.rollback();
            return res.status(500).json(response(500, 'server error', error.message));
        }
    },

    getAllTransactions: async (req, res) => {
        try {
            const transactions = await Transaction.findAll({ include: [{ model: User, as: 'user', attributes: ['id_user', 'name', 'email'] }, { model: Product, as: 'product' }, { model: Payment, as: 'payment' }], order: [['createdAt', 'DESC']] });
            return res.status(200).json(response(200, 'success', transactions));
        } catch (error) { return res.status(500).json(response(500, 'server error', error.message)); }
    },

    getTransactionById: async (req, res) => {
        try {
            const trx = await Transaction.findByPk(req.params.id, { include: [{ model: User, as: 'user' }, { model: Product, as: 'product' }, { model: Payment, as: 'payment' }] });
            if (!trx) return res.status(404).json(response(404, 'transaksi tidak ditemukan'));
            return res.status(200).json(response(200, 'success', trx));
        } catch (error) { return res.status(500).json(response(500, 'server error', error.message)); }
    },

    verifyTransaction: async (req, res) => {
        const t = await sequelize.transaction();
        try {
            const { id } = req.params;
            const { status } = req.body;
            if (!['verified', 'rejected'].includes(status)) { await t.rollback(); return res.status(400).json(response(400, 'status tidak valid')); }

            const trx = await Transaction.findByPk(id, { transaction: t });
            if (!trx) { await t.rollback(); return res.status(404).json(response(404, 'transaksi tidak ditemukan')); }

            await trx.update({ status }, { transaction: t });
            const payment = await Payment.findOne({ where: { id_transaction: id }, transaction: t });
            
            if (payment) {
                await payment.update({ payment_status: status === 'verified' ? 'verified' : 'rejected' }, { transaction: t });
                if (status === 'rejected') {
                    const prod = await Product.findByPk(trx.id_product, { transaction: t });
                    if (prod) await prod.update({ stock: prod.stock + trx.quantity }, { transaction: t });
                }
            }
            await t.commit();
            return res.status(200).json(response(200, `transaksi di-${status}`, trx));
        } catch (error) {
            if (!t.finished) await t.rollback();
            return res.status(500).json(response(500, 'server error', error.message));
        }
    },

    getMyTransactions: async (req, res) => {
        try {
            const transactions = await Transaction.findAll({ where: { id_user: req.user.id_user }, include: [{ model: Product, as: 'product' }, { model: Payment, as: 'payment' }], order: [['createdAt', 'DESC']] });
            return res.status(200).json(response(200, 'success', transactions));
        } catch (error) { return res.status(500).json(response(500, 'server error', error.message)); }
    },

    exportTransactions: async (req, res) => {
        try {
            const PDFDocument = require('pdfkit');
            const doc = new PDFDocument({ margin: 30 });
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=laporan-${new Date().toISOString().split('T')[0]}.pdf`);
            doc.pipe(res);

            const txs = await Transaction.findAll({ include: [{ model: User, as: 'user' }, { model: Product, as: 'product' }, { model: Payment, as: 'payment' }], order: [['createdAt', 'DESC']] });
            
            doc.fontSize(16).text('Laporan Transaksi - Scarpa Illuminarsi', { align: 'center' });
            doc.fontSize(10).text(`Total: ${txs.length} | Verified: ${txs.filter(t => t.status === 'verified').length} | Pendapatan: Rp ${txs.filter(t => t.status === 'verified').reduce((s, t) => s + (t.total_price || 0), 0).toLocaleString('id-ID')}`);
            doc.moveDown(1);

            let y = doc.y;
            doc.fontSize(9).font('Helvetica-Bold').text('No', 30, y).text('Pelanggan', 60, y).text('Produk', 150, y).text('Total', 350, y).text('Status', 430, y);
            doc.moveTo(30, y + 10).lineTo(560, y + 10).stroke();
            
            txs.forEach((t, i) => {
                y += 15;
                if (y > 750) { doc.addPage(); y = 30; }
                doc.fontSize(8).font('Helvetica').text(`${i + 1}.`, 30, y).text(t.user?.name || '-', 60, y).text(t.product?.product_name || '-', 150, y, { width: 180 }).text(`Rp ${(t.total_price || 0).toLocaleString('id-ID')}`, 350, y).text(t.status, 430, y);
            });
            doc.end();
        } catch (error) { res.status(500).json(response(500, 'gagal export', error.message)); }
    }
};