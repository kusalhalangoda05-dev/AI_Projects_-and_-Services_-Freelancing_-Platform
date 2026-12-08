require('dotenv').config({ quiet: true })

const sql = require('mssql')

const REQUIRED_ENV = [
    'DB_USER',
    'DB_PASSWORD',
    'DB_SERVER',
    'DB_NAME',
    'DB_PORT',
    'JWT_SECRET'
]

function checkEnv() {
    const missing = REQUIRED_ENV.filter(name => !process.env[name])

    if (missing.length > 0) {
        throw new Error(
            'Missing values in backend/.env: ' + missing.join(', ') +
            '  (copy .env.example to .env and fill it in)'
        )
    }
}

function buildConfig() {
    return {
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        server: process.env.DB_SERVER,
        port: Number(process.env.DB_PORT),
        database: process.env.DB_NAME,

        options: {
            encrypt: false,
            trustServerCertificate: true
        },

        pool: {
            max: 10,
            min: 0,
            idleTimeoutMillis: 30000
        }
    }
}

// Connects once and THROWS on failure, so the server can stop with a clear
// message instead of running and answering every request with a 500 error.
async function connectDB() {
    checkEnv()

    sql.on('error', error => {
        console.log('SQL Server pool error:', error.message)
    })

    await sql.connect(buildConfig())
    console.log('SQL Server Database Connected Successfully!')
}

module.exports = {
    sql,
    connectDB
}
