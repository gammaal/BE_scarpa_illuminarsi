const express = require('express')
const cors = require('cors')
const app = express()
const port = process.env.PORT || 3000

const db = require('./models')

// import semua routes
const authRoutes = require('./routes/auth.routes')
const userRoutes = require('./routes/user.routes')
const productRoutes = require('./routes/product.routes')
const transactionRoutes = require('./routes/transaction.routes')
const reportRoutes = require('./routes/report.routes')

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// folder uploads bisa diakses dari browser
app.use('/uploads', express.static('uploads'))

// daftarkan semua routes dengan prefix masing-masing
app.use('/auth', authRoutes)
app.use('/users', userRoutes)
app.use('/products', productRoutes)
app.use('/transactions', transactionRoutes)
app.use('/reports', reportRoutes)

app.get('/', (req, res) => {
    res.json({ status: 200, message: 'Scarpa Illuminarsi API' })
})

app.use((err, req, res, next) => {
    console.error(err)
    return res.status(err.status || 500).json({
        status: err.status || 500,
        message: err.message || 'Internal Server Error'
    })
})

// koneksi ke database, lalu jalankan server
db.sequelize.authenticate()
    .then(() => {
        console.log('database connected')
        return db.sequelize.sync({ alter: true })
    })
    .then(() => {
        app.listen(port, () => {
            console.log(`server running on port ${port}`)
        })
    })
    .catch(err => {
        console.error('database error:', err)
        process.exit(1)
    })
