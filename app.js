const express = require('express');
const cors = require('cors'); // Wajib untuk requirement "Pemisahan BE dan FE"
const app = express();
const port = process.env.PORT || 3000;

// Import Database & Models
const db = require('./models');

// Import Routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const productRoutes = require('./routes/product.routes');
const transactionRoutes = require('./routes/transaction.routes');
const reportRoutes = require('./routes/report.routes');

// Middleware Global (urutan penting!)
app.use(cors()); // Mengizinkan request dari Flutter/FE lain
app.use(express.json()); // Parsing body JSON
app.use(express.urlencoded({ extended: true })); // Parsing body form-data

// Static Files (untuk akses gambar upload via browser/FE)
app.use('/uploads', express.static('uploads'));

// Daftarkan Semua Routes (HARUS sebelum app.listen)
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/products', productRoutes);
app.use('/transactions', transactionRoutes);
app.use('/reports', reportRoutes);

// Root Route (Health Check)
app.get('/', (req, res) => {
    res.json({
        status: 200,
        message: 'Scarpa illuminarsi API is running!',
        docs: 'Gunakan Postman atau Flutter untuk mengakses endpoint'
    });
});

// Error Handling Middleware (paling bawah, menangkap error tak terduga)
app.use((err, req, res, next) => {
    console.error('Global Error:', err);
    return res.status(err.status || 500).json({
        status: err.status || 500,
        message: err.message || 'Internal Server Error'
    });
});

// Koneksi Database & Start Server (dengan promise chaining yang benar)
db.sequelize.authenticate()
    .then(() => {
        console.log('Database berhasil tersambung');
        // Sync database: buat/update tabel jika perlu (data TIDAK dihapus)
        return db.sequelize.sync({ alter: true });
    })
    .then(() => {
        console.log('Tabel database siap (auto-sync completed)');
        // Server baru start SETELAH database & tabel siap
        app.listen(port, () => {
            console.log(`Server running on http://localhost:${port}`);
        });
    })
    .catch(err => {
        console.error('Error database:', err);
        process.exit(1); // Hentikan server jika DB gagal connect
    });