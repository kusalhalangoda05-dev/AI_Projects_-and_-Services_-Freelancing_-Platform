/*
 * Replaces the placeholder / unknown passwords of the demo accounts with a
 * password you know, stored as a proper bcrypt hash (the login route uses
 * bcrypt.compare, so plain-text or "DEMO_HASH_xxx" passwords can never log in).
 *
 * Usage (run inside the backend folder, SQL Server must be running):
 *   node seedPasswords.js                -> fix freelancer/client rows whose Password is not a bcrypt hash
 *   node seedPasswords.js --all          -> reset EVERY freelancer and client to the demo password
 *   node seedPasswords.js --admin        -> also reset the admin (admin@gmail.com) to the admin password
 *
 * Passwords can be changed with environment variables:
 *   DEMO_PASSWORD   (default Password@123)
 *   ADMIN_PASSWORD  (default Admin@123)
 */
const bcrypt = require('bcryptjs')
const { sql, connectDB } = require('./db')

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'Password@123'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123'

const resetAll = process.argv.includes('--all')
const resetAdmin = process.argv.includes('--admin')

async function updateTable(table, idColumn, force) {
    const rows = await new sql.Request().query(
        `SELECT ${idColumn} AS ID, Email, Password FROM ${table}`
    )

    let updated = 0

    for (const row of rows.recordset) {
        const looksHashed = /^\$2[aby]\$\d\d\$/.test(row.Password || '')

        if (!force && looksHashed) continue

        const hash = await bcrypt.hash(DEMO_PASSWORD, 10)

        await new sql.Request()
            .input('ID', sql.Int, row.ID)
            .input('Password', sql.VarChar(255), hash)
            .query(`UPDATE ${table} SET Password = @Password WHERE ${idColumn} = @ID`)

        console.log(`  ${table}: ${row.Email}`)
        updated++
    }

    console.log(`${table}: ${updated} account(s) updated`)
}

async function main() {
    await connectDB()

    await updateTable('Freelancer', 'FreelancerID', resetAll)
    await updateTable('Client', 'ClientID', resetAll)

    if (resetAdmin) {
        const hash = await bcrypt.hash(ADMIN_PASSWORD, 10)
        const result = await new sql.Request()
            .input('Password', sql.VarChar(255), hash)
            .query(`UPDATE Admin SET Password = @Password`)
        console.log(`Admin: ${result.rowsAffected[0]} account(s) updated`)
    }

    console.log(`\nDemo accounts can now log in with: ${DEMO_PASSWORD}`)
    if (resetAdmin) console.log(`Admin password: ${ADMIN_PASSWORD}`)

    await sql.close()
}

main().catch(error => {
    console.error('Seed failed:', error.message)
    process.exit(1)
})
