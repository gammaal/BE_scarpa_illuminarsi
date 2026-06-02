const { Transaction, User, Product, Payment } = require('../models');

exports.exportTransactions = async (req, res) => {
    try {
        const { format } = req.query;
        console.log(`📥 Export request: format=${format}`);

        // Ambil data dengan limit (jangan ambil semua jika data banyak)
        const transactions = await Transaction.findAll({
            include: [
                { model: User, as: 'user', attributes: ['name', 'email'] },
                { model: Product, as: 'product', attributes: ['product_name', 'price'] },
                { model: Payment, as: 'payment', attributes: ['payment_proof', 'payment_status'] }
            ],
            order: [['createdAt', 'DESC']],
            limit: 100 //  Batasi 100 transaksi terbaru agar tidak berat
        });

        console.log(`📊 Found ${transactions.length} transactions`);

        if (format === 'pdf') {
            await generatePDF(res, transactions);
        } else if (format === 'csv') {
            await generateCSV(res, transactions);
        } else {
            return res.status(400).json({ message: 'Format tidak valid. Gunakan pdf atau csv' });
        }

    } catch (error) {
        console.error(' Export error:', error);
        res.status(500).json({ 
            message: 'Gagal export laporan', 
            error: error.message 
        });
    }
};

// Generate PDF
async function generatePDF(res, transactions) {
    try {
        const PDFDocument = require('pdfkit');
        const doc = new PDFDocument({ margin: 40 });
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=laporan-${Date.now()}.pdf`);
        
        doc.pipe(res);
        
        // Header
        doc.fontSize(20).font('Helvetica-Bold').text('Laporan Transaksi', { align: 'center' });
        doc.fontSize(12).font('Helvetica').text(`Tanggal: ${new Date().toLocaleDateString('id-ID')}`, { align: 'center' });
        doc.moveDown(2);
        
        // Table Header
        doc.fontSize(10).font('Helvetica-Bold').text('ID | User | Produk | Qty | Total | Status', { align: 'left' });
        doc.moveDown(0.5);
        
        // Data Rows
        transactions.forEach((t, i) => {
            const row = `${t.id_transaction} | ${t.user?.name || '-'} | ${t.product?.product_name || '-'} | ${t.quantity} | Rp ${t.total_price?.toLocaleString('id-ID')} | ${t.status}`;
            doc.fontSize(9).font('Helvetica').text(row);
        });
        
        doc.end();
        console.log(' PDF generated successfully');
    } catch (error) {
        console.error(' PDF generation error:', error);
        throw error;
    }
}

// Generate CSV
async function generateCSV(res, transactions) {
    try {
        const { Parser } = require('json2csv');
        
        const data = transactions.map(t => ({
            'ID Transaksi': t.id_transaction,
            'Tanggal': new Date(t.createdAt).toLocaleString('id-ID'),
            'Nama User': t.user?.name || '-',
            'Email': t.user?.email || '-',
            'Produk': t.product?.product_name || '-',
            'Harga Satuan': `Rp ${t.product?.price?.toLocaleString('id-ID') || 0}`,
            'Quantity': t.quantity,
            'Total': `Rp ${t.total_price?.toLocaleString('id-ID') || 0}`,
            'Status': t.status,
            'Metode Pembayaran': t.payment_method || '-',
            'Payment Status': t.payment?.payment_status || '-'
        }));
        
        const parser = new Parser();
        const csv = parser.parse(data);
        
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename=laporan-${Date.now()}.csv`);
        res.send(csv);
        console.log(' CSV generated successfully');
    } catch (error) {
        console.error(' CSV generation error:', error);
        throw error;
    }
}