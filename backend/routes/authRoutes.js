
const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { sql } = require('../db')

const router = express.Router()


// ======================================
// Get Available Freelancer Skills
// ======================================

router.get('/skills', async (req, res) => {
    try {

        const result = await new sql.Request().query(`
            SELECT SkillID, SkillName
            FROM AISkill
            ORDER BY SkillName
        `)

        res.json(result.recordset)

    } catch (error) {

        console.log('Skills Error:', error.message)

        res.status(500).json({
            message: 'Failed to load skills'
        })

    }
})


// ======================================
// User Registration
// ======================================

router.post('/register', async (req, res) => {

    const transaction = new sql.Transaction()

    let transactionStarted = false
    let transactionCommitted = false

    try {

        const {
            fullName,
            email,
            password,
            accountType,
            skills = []
        } = req.body

        // Validate required fields
        if (!fullName || !email || !password || !accountType) {

            return res.status(400).json({
                message: 'All fields are required'
            })

        }

        // Validate account type
        if (!['freelancer', 'client'].includes(accountType)) {

            return res.status(400).json({
                message: 'Invalid account type'
            })

        }

        // Validate skills array
        if (!Array.isArray(skills)) {

            return res.status(400).json({
                message: 'Invalid skills selection'
            })

        }

        // Freelancer must select at least one skill
        if (accountType === 'freelancer' && skills.length === 0) {

            return res.status(400).json({
                message: 'Please select at least one skill'
            })

        }

        // Clients do not need freelancer skills
        if (accountType === 'client' && skills.length > 0) {

            return res.status(400).json({
                message: 'Clients cannot select freelancer skills'
            })

        }

        // Remove duplicate Skill IDs
        const selectedSkills = [...new Set(skills.map(Number))]

        // Validate Skill IDs
        if (
            selectedSkills.some(
                id => !Number.isInteger(id) || id <= 0
            )
        ) {

            return res.status(400).json({
                message: 'Invalid skill selection'
            })

        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        // Start database transaction
        await transaction.begin()
        transactionStarted = true

        const request = new sql.Request(transaction)

        request.input('FullName', sql.VarChar(100), fullName)
        request.input('Email', sql.VarChar(100), email)
        request.input('Password', sql.VarChar(255), hashedPassword)

        // Freelancer Registration
        if (accountType === 'freelancer') {

            const result = await request.query(`
                INSERT INTO Freelancer
                    (FullName, Email, Password)

                OUTPUT INSERTED.FreelancerID

                VALUES
                    (@FullName, @Email, @Password)
            `)

            const freelancerID = result.recordset[0].FreelancerID

            // Save selected skills
            for (const skillID of selectedSkills) {

                // Check whether skill exists
                const skillRequest = new sql.Request(transaction)

                skillRequest.input(
                    'SkillID',
                    sql.Int,
                    skillID
                )

                const skillResult = await skillRequest.query(`
                    SELECT SkillID
                    FROM AISkill
                    WHERE SkillID = @SkillID
                `)

                if (skillResult.recordset.length === 0) {

                    throw new Error(`Invalid Skill ID: ${skillID}`)

                }

                // Insert Freelancer Skill
                const insertRequest = new sql.Request(transaction)

                insertRequest.input(
                    'FreelancerID',
                    sql.Int,
                    freelancerID
                )

                insertRequest.input(
                    'SkillID',
                    sql.Int,
                    skillID
                )

                await insertRequest.query(`
                    INSERT INTO FreelancerSkill
                        (FreelancerID, SkillID)

                    VALUES
                        (@FreelancerID, @SkillID)
                `)

            }

        }

        // Client Registration
        else {

            await request.query(`
                INSERT INTO Client
                    (FullName, Email, Password)

                VALUES
                    (@FullName, @Email, @Password)
            `)

        }

        // Save all changes
        await transaction.commit()
        transactionCommitted = true

        res.status(201).json({
            message: 'Account created successfully!'
        })

    } catch (error) {

        // Rollback if registration fails
        if (transactionStarted && !transactionCommitted) {

            try {

                await transaction.rollback()

            } catch (rollbackError) {

                console.log('Rollback Error:', rollbackError.message)

            }

        }

        console.log('Registration Error:', error.message)

        if (error.message.startsWith('Invalid Skill ID:')) {

            return res.status(400).json({
                message: error.message
            })

        }

        res.status(500).json({
            message: 'Registration failed'
        })

    }

})


// ======================================
// User Login
// ======================================

router.post('/login', async (req, res) => {

    try {

        const { email, password } = req.body

        if (!email || !password) {

            return res.status(400).json({
                message: 'Email and password are required'
            })

        }

        let user = null
        let accountType = ''

        // Check Freelancer
        let result = await new sql.Request()
            .input('Email', sql.VarChar(100), email)
            .query(`
                SELECT *
                FROM Freelancer
                WHERE Email = @Email
            `)

        if (result.recordset.length > 0) {

            user = result.recordset[0]
            accountType = 'freelancer'

        }

        // Check Client
        else {

            result = await new sql.Request()
                .input('Email', sql.VarChar(100), email)
                .query(`
                    SELECT *
                    FROM Client
                    WHERE Email = @Email
                `)

            if (result.recordset.length > 0) {

                user = result.recordset[0]
                accountType = 'client'

            }

        }

        if (!user) {

            return res.status(401).json({
                message: 'Invalid email or password'
            })

        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.Password
        )

        if (!isMatch) {

            return res.status(401).json({
                message: 'Invalid email or password'
            })

        }

        // Generate JWT Token
        const token = jwt.sign(
            {
                id: accountType === 'freelancer'
                    ? user.FreelancerID
                    : user.ClientID,

                email: user.Email,
                role: accountType
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        )

        res.json({

            message: 'Login successful!',

            token,

            user: {

                id: accountType === 'freelancer'
                    ? user.FreelancerID
                    : user.ClientID,

                fullName: user.FullName,
                email: user.Email,
                accountType

            }

        })

    } catch (error) {

        console.log('Login Error:', error.message)

        res.status(500).json({
            message: 'Login failed'
        })

    }

})

// ADMIN LOGIN
router.post('/admin-login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const result = await new sql.Request()
            .input('email', sql.VarChar(100), email)
            .query(`
                SELECT AdminID, FullName, Email, Password
                FROM Admin
                WHERE Email = @email
            `);

        if (result.recordset.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const admin = result.recordset[0];

        const isMatch = await bcrypt.compare(
            password,
            admin.Password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            {
                id: admin.AdminID,
                email: admin.Email,
                role: 'admin'
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            message: 'Admin login successful',
            token,
            user: {
                id: admin.AdminID,
                fullName: admin.FullName,
                email: admin.Email,
                accountType: 'admin'
            }
        });

    } catch (error) {
        console.error('Admin Login Error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
});

module.exports = router
