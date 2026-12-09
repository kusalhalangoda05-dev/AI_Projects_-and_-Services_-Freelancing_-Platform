const express = require('express')
const cors = require('cors')
const multer = require('multer')
const path = require('path')
const jwt = require('jsonwebtoken')
require('dotenv').config()


const { connectDB, sql } = require('./db')
const authRoutes = require('./routes/authRoutes')


const app = express()


function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
        return res.status(401).json({
            message: 'Access denied. Please login.'
        })
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        req.user = decoded
        next()

    } catch (error) {
        return res.status(403).json({
            message: 'Invalid or expired token'
        })
    }
}


function requireOwnFreelancer(req, res, next) {
    const freelancerID = Number(req.params.freelancerID)

    if (
        req.user.role !== 'freelancer' ||
        Number(req.user.id) !== freelancerID
    ) {
        return res.status(403).json({
            message: 'You are not authorized to edit this profile'
        })
    }

    next()
}

// Admin Authorization Middleware
function requireAdmin(req, res, next) {

    if (req.user.role !== 'admin') {
        return res.status(403).json({
            message: 'Admin access only'
        })
    }

    next()
}


// Profile Picture Upload Setup
const fs = require('fs')

const uploadFolder = path.join(__dirname, 'uploads', 'profiles')

if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true })
}

const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, uploadFolder)
    },

    filename: function (req, file, cb) {
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, uniqueName + path.extname(file.originalname).toLowerCase())
    }

})

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 2 * 1024 * 1024
    },
    fileFilter: function (req, file, cb) {

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true)
        } else {
            cb(new Error('Only JPG, PNG and WEBP images are allowed'))
        }

    }
})

// Make uploaded images accessible
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

// Authentication Routes
app.use('/api/auth', authRoutes)


// Global Error Handler (upload errors, invalid JSON, anything uncaught)
app.use((err, req, res, next) => {

    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            message: err.code === 'LIMIT_FILE_SIZE'
                ? 'Image must be 2MB or smaller'
                : err.message
        })
    }

    if (err && err.message && err.message.startsWith('Only JPG')) {
        return res.status(400).json({ message: err.message })
    }

    if (err && err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Invalid JSON in request body' })
    }

    console.log('Unhandled Error:', err && err.message ? err.message : err)

    res.status(500).json({
        message: 'Internal server error'
    })
})

process.on('unhandledRejection', reason => {
    console.log('Unhandled Promise Rejection:', reason)
})

// Start Server (only after the database is connected)
const PORT = process.env.PORT || 5000

async function startServer() {
    try {
        await connectDB()
    } catch (error) {
        console.log('')
        console.log('Could not start the backend:', error.message)
        console.log('Check that SQL Server is running, TCP/IP is enabled on port ' +
            (process.env.DB_PORT || 1433) + ', and DB_USER / DB_PASSWORD in backend/.env are correct.')
        process.exit(1)
    }

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`)
    })
}

startServer()

