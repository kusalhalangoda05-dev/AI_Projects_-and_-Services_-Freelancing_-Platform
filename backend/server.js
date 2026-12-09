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

// GET ALL AI SKILLS FOR PROJECT REQUIREMENTS
app.get('/api/skills', async (req, res) => {
    try {

        const result = await new sql.Request().query(`
            SELECT SkillID, SkillName
            FROM AISkill
            ORDER BY SkillID
        `)

        res.json(result.recordset)

    } catch (error) {

        console.log('Get AI Skills Error:', error.message)

        res.status(500).json({
            message: 'Failed to load AI skills'
        })
    }
})

// GET ALL AI SERVICES FOR FREELANCERS
app.get('/api/services', async (req, res) => {
    try {
        const result = await new sql.Request().query(`
            SELECT
                ServiceID,
                ServiceName,
                Description
            FROM AIService
            ORDER BY ServiceID
        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Get AI Services Error:', error.message)

        res.status(500).json({
            message: 'Failed to load AI services'
        })
    }
})


// ADMIN DASHBOARD STATISTICS API
app.get(
    '/api/admin/dashboard',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const result = await new sql.Request().query(`
                SELECT
                    (SELECT COUNT(*) FROM Freelancer) AS TotalFreelancers,
                    (SELECT COUNT(*) FROM Client) AS TotalClients,
                    (SELECT COUNT(*) FROM Project) AS TotalProjects,
                    (SELECT COUNT(*) FROM AIService) AS TotalServices,
                    (SELECT COUNT(*) FROM AISkill) AS TotalSkills,
                    (SELECT COUNT(*) FROM Proposal) AS TotalProposals
            `)

            res.json(result.recordset[0])

        } catch (error) {
            console.error('Admin Dashboard Error:', error.message)

            res.status(500).json({
                message: 'Failed to load dashboard statistics'
            })
        }
    }
)

// ADMIN - GET ALL SKILLS
app.get(
    '/api/admin/skills',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const result = await new sql.Request().query(`
                SELECT SkillID, SkillName, Description
                FROM AISkill
                ORDER BY SkillID DESC
            `);

            res.json(result.recordset);

        } catch (error) {
            console.error('Get Skills Error:', error.message);
            res.status(500).json({
                message: 'Failed to load skills'
            });
        }
    }
);

// ADMIN - ADD NEW SKILL
app.post(
    '/api/admin/skills',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const { SkillName, Description } = req.body;

            if (!SkillName || !SkillName.trim()) {
                return res.status(400).json({
                    message: 'Skill name is required'
                });
            }

            const result = await new sql.Request()
                .input('SkillName', sql.VarChar(100), SkillName.trim())
                .input('Description', sql.VarChar(500), Description || null)
                .query(`
                    INSERT INTO AISkill (SkillName, Description)
                    OUTPUT INSERTED.SkillID,
                           INSERTED.SkillName,
                           INSERTED.Description
                    VALUES (@SkillName, @Description)
                `);

                            // Save Admin Activity Log
            const logRequest = new sql.Request();

            logRequest.input('AdminID', sql.Int, req.user.id);
            logRequest.input('ActionType', sql.VarChar(50), 'ADD SKILL');
            logRequest.input(
                'Description',
                sql.VarChar(500),
                `Added new AI Skill: ${SkillName.trim()}`
            );

            await logRequest.query(`
                INSERT INTO ActivityLog
                    (AdminID, ActionType, Description)
                VALUES
                    (@AdminID, @ActionType, @Description)
            `);

            res.status(201).json({
                message: 'Skill added successfully',
                skill: result.recordset[0]
            });

        } catch (error) {
            console.error('Add Skill Error:', error.message);

            res.status(500).json({
                message: 'Failed to add skill'
            });
        }
    }
);

// ADMIN - UPDATE SKILL
app.put(
    '/api/admin/skills/:skillID',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const skillID = Number(req.params.skillID);
            const { SkillName, Description } = req.body;

            if (!Number.isInteger(skillID) || skillID <= 0) {
                return res.status(400).json({
                    message: 'Invalid Skill ID'
                });
            }

            if (!SkillName || !SkillName.trim()) {
                return res.status(400).json({
                    message: 'Skill name is required'
                });
            }

            const result = await new sql.Request()
                .input('SkillID', sql.Int, skillID)
                .input('SkillName', sql.VarChar(100), SkillName.trim())
                .input('Description', sql.VarChar(500), Description || null)
                .query(`
                    UPDATE AISkill
                    SET SkillName = @SkillName,
                        Description = @Description
                    WHERE SkillID = @SkillID;

                    SELECT SkillID, SkillName, Description
                    FROM AISkill
                    WHERE SkillID = @SkillID;
                `);
                

            if (result.recordset.length === 0) {
                return res.status(404).json({
                    message: 'Skill not found'
                });
            }

            

            // Save Admin Activity Log
const logRequest = new sql.Request();

logRequest.input('AdminID', sql.Int, req.user.id);
logRequest.input('ActionType', sql.VarChar(50), 'UPDATE SKILL');

logRequest.input(
    'Description',
    sql.VarChar(500),
    `Updated AI Skill: ${SkillName.trim()}`
);

await logRequest.query(`
    INSERT INTO ActivityLog
        (AdminID, ActionType, Description)
    VALUES
        (@AdminID, @ActionType, @Description)
`);

            res.json({
                message: 'Skill updated successfully',
                skill: result.recordset[0]
            });

        } catch (error) {
            console.error('Update Skill Error:', error.message);

            res.status(500).json({
                message: 'Failed to update skill'
            });
        }
    }
);

// ADMIN - DELETE SKILL
app.delete(
    '/api/admin/skills/:skillID',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const skillID = Number(req.params.skillID);

            if (!Number.isInteger(skillID) || skillID <= 0) {
                return res.status(400).json({
                    message: 'Invalid Skill ID'
                });
            }

            const request = new sql.Request();

            request.input('SkillID', sql.Int, skillID);

            // Check whether the skill is assigned to freelancers
            const check = await request.query(`
                SELECT SkillID
                FROM AISkill
                WHERE SkillID = @SkillID;

                SELECT FreelancerID
                FROM FreelancerSkill
                WHERE SkillID = @SkillID;
            `);

            if (check.recordsets[0].length === 0) {
                return res.status(404).json({
                    message: 'Skill not found'
                });
            }

            if (check.recordsets[1].length > 0) {
                return res.status(409).json({
                    message: 'Cannot delete this skill because freelancers are using it'
                });
            }

            await new sql.Request()
                .input('SkillID', sql.Int, skillID)
                .query(`
                    DELETE FROM AISkill
                    WHERE SkillID = @SkillID
                `);

                // Save Admin Activity Log
const logRequest = new sql.Request();

logRequest.input('AdminID', sql.Int, req.user.id);
logRequest.input('ActionType', sql.VarChar(50), 'DELETE SKILL');

logRequest.input(
    'Description',
    sql.VarChar(500),
    `Deleted AI Skill ID: ${skillID}`
);

await logRequest.query(`
    INSERT INTO ActivityLog
        (AdminID, ActionType, Description)
    VALUES
        (@AdminID, @ActionType, @Description)
`);

            res.json({
                message: 'Skill deleted successfully'
            });

        } catch (error) {
            console.error('Delete Skill Error:', error.message);

            res.status(500).json({
                message: 'Failed to delete skill'
            });
        }
    }
);

// ADMIN - GET ALL SERVICES
app.get(
    '/api/admin/services',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const result = await new sql.Request().query(`
                SELECT ServiceID, ServiceName, Description
                FROM AIService
                ORDER BY ServiceID DESC
            `);

            res.json(result.recordset);

        } catch (error) {
            console.error('Get Services Error:', error.message);

            res.status(500).json({
                message: 'Failed to load services'
            });
        }
    }
);

// ADMIN - ADD NEW SERVICE
app.post(
    '/api/admin/services',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const { ServiceName, Description } = req.body;

            if (!ServiceName || !ServiceName.trim()) {
                return res.status(400).json({
                    message: 'Service name is required'
                });
            }

            const result = await new sql.Request()
                .input('ServiceName', sql.VarChar(100), ServiceName.trim())
                .input('Description', sql.VarChar(500), Description || null)
                .query(`
                    INSERT INTO AIService (ServiceName, Description)
                    OUTPUT INSERTED.ServiceID,
                           INSERTED.ServiceName,
                           INSERTED.Description
                    VALUES (@ServiceName, @Description)
                `);

                       // Save Admin Activity Log
            const logRequest = new sql.Request();

            logRequest.input('AdminID', sql.Int, req.user.id);
            logRequest.input('ActionType', sql.VarChar(50), 'ADD SERVICE');
            logRequest.input(
                'Description',
                sql.VarChar(500),
                `Added new AI Service: ${ServiceName.trim()}`
            );

            await logRequest.query(`
                INSERT INTO ActivityLog
                    (AdminID, ActionType, Description)
                VALUES
                    (@AdminID, @ActionType, @Description)
            `);

            res.status(201).json({
                message: 'Service added successfully',
                service: result.recordset[0]
            });
        } catch (error) {
            console.error('Add Service Error:', error.message);

            res.status(500).json({
                message: 'Failed to add service'
            });
        }
    }
);

// ADMIN - UPDATE SERVICE
app.put(
    '/api/admin/services/:serviceID',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const serviceID = Number(req.params.serviceID);
            const { ServiceName, Description } = req.body;

            if (!Number.isInteger(serviceID) || serviceID <= 0) {
                return res.status(400).json({
                    message: 'Invalid Service ID'
                });
            }

            if (!ServiceName || !ServiceName.trim()) {
                return res.status(400).json({
                    message: 'Service name is required'
                });
            }

            const result = await new sql.Request()
                .input('ServiceID', sql.Int, serviceID)
                .input('ServiceName', sql.VarChar(100), ServiceName.trim())
                .input('Description', sql.VarChar(500), Description || null)
                .query(`
                    UPDATE AIService
                    SET ServiceName = @ServiceName,
                        Description = @Description
                    WHERE ServiceID = @ServiceID;

                    SELECT ServiceID, ServiceName, Description
                    FROM AIService
                    WHERE ServiceID = @ServiceID;
                `);

            if (result.recordset.length === 0) {
                return res.status(404).json({
                    message: 'Service not found'
                });
            }
             
            // Save Admin Activity Log
const logRequest = new sql.Request();

logRequest.input('AdminID', sql.Int, req.user.id);
logRequest.input('ActionType', sql.VarChar(50), 'UPDATE SERVICE');

logRequest.input(
    'Description',
    sql.VarChar(500),
    `Updated AI Service: ${ServiceName.trim()}`
);

await logRequest.query(`
    INSERT INTO ActivityLog
        (AdminID, ActionType, Description)
    VALUES
        (@AdminID, @ActionType, @Description)
`);

            res.json({
                message: 'Service updated successfully',
                service: result.recordset[0]
            });

        } catch (error) {
            console.error('Update Service Error:', error.message);

            res.status(500).json({
                message: 'Failed to update service'
            });
        }
    }
);

// ADMIN - DELETE SERVICE
app.delete(
    '/api/admin/services/:serviceID',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const serviceID = Number(req.params.serviceID);

            if (!Number.isInteger(serviceID) || serviceID <= 0) {
                return res.status(400).json({
                    message: 'Invalid Service ID'
                });
            }

            const request = new sql.Request();

            request.input('ServiceID', sql.Int, serviceID);

            const check = await request.query(`
                SELECT ServiceID
                FROM AIService
                WHERE ServiceID = @ServiceID;

                SELECT FreelancerID
                FROM FreelancerService
                WHERE ServiceID = @ServiceID;
            `);

            if (check.recordsets[0].length === 0) {
                return res.status(404).json({
                    message: 'Service not found'
                });
            }

            if (check.recordsets[1].length > 0) {
                return res.status(409).json({
                    message: 'Cannot delete this service because freelancers are using it'
                });
            }

            await new sql.Request()
                .input('ServiceID', sql.Int, serviceID)
                .query(`
                    DELETE FROM AIService
                    WHERE ServiceID = @ServiceID
                `);

                // Save Admin Activity Log
const logRequest = new sql.Request();

logRequest.input('AdminID', sql.Int, req.user.id);
logRequest.input('ActionType', sql.VarChar(50), 'DELETE SERVICE');

logRequest.input(
    'Description',
    sql.VarChar(500),
    `Deleted AI Service ID: ${serviceID}`
);

await logRequest.query(`
    INSERT INTO ActivityLog
        (AdminID, ActionType, Description)
    VALUES
        (@AdminID, @ActionType, @Description)
`);



            res.json({
                message: 'Service deleted successfully'
            });

        } catch (error) {
            console.error('Delete Service Error:', error.message);

            res.status(500).json({
                message: 'Failed to delete service'
            });
        }
    }
);

// ADMIN - GET ALL USERS
app.get(
    '/api/admin/users',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const result = await new sql.Request().query(`
                SELECT
                    ClientID AS UserID,
                    FullName,
                    Email,
                    CompanyName,
                    CAST(NULL AS VARCHAR(1000)) AS Bio,
                    'Client' AS UserType
                FROM Client

                UNION ALL

                SELECT
                    FreelancerID AS UserID,
                    FullName,
                    Email,
                    CAST(NULL AS VARCHAR(255)) AS CompanyName,
                    Bio,
                    'Freelancer' AS UserType
                FROM Freelancer

                ORDER BY UserType, FullName
            `);

            res.json(result.recordset);

        } catch (error) {
            console.error('Get Admin Users Error:', error.message);

            res.status(500).json({
                message: 'Failed to retrieve users'
            });
        }
    }
);


 // ADMIN - UPDATE USER
app.put(
    '/api/admin/users/:userType/:userID',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const { userType, userID } = req.params;
            const { FullName, Email, CompanyName, Bio } = req.body;

            const id = Number(userID);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    message: 'Invalid User ID'
                });
            }

            if (!FullName?.trim() || !Email?.trim()) {
                return res.status(400).json({
                    message: 'Full Name and Email are required'
                });
            }

            const request = new sql.Request();

            request.input('UserID', sql.Int, id);
            request.input('FullName', FullName.trim());
            request.input('Email', Email.trim());

            let result;

            if (userType === 'client') {
                request.input('CompanyName', CompanyName || null);

                result = await request.query(`
                    UPDATE Client
                    SET
                        FullName = @FullName,
                        Email = @Email,
                        CompanyName = @CompanyName
                    WHERE ClientID = @UserID
                `);

            } else if (userType === 'freelancer') {
                request.input('Bio', Bio || null);

                result = await request.query(`
                    UPDATE Freelancer
                    SET
                        FullName = @FullName,
                        Email = @Email,
                        Bio = @Bio
                    WHERE FreelancerID = @UserID
                `);

            } else {
                return res.status(400).json({
                    message: 'Invalid User Type'
                });
            }

            if (result.rowsAffected[0] === 0) {
                return res.status(404).json({
                    message: 'User not found'
                });
            }

            // Save Admin Activity Log
const logRequest = new sql.Request();

logRequest.input('AdminID', sql.Int, req.user.id);
logRequest.input('ActionType', sql.VarChar(50), 'UPDATE USER');

logRequest.input(
    'Description',
    sql.VarChar(500),
    `Updated ${userType} user ID: ${id}`
);

await logRequest.query(`
    INSERT INTO ActivityLog
        (AdminID, ActionType, Description)
    VALUES
        (@AdminID, @ActionType, @Description)
`);

            res.json({
                message: 'User updated successfully'
            });

        } catch (error) {
            console.error('Update User Error:', error.message);

            res.status(500).json({
                message: 'Failed to update user'
            });
        }
    }
);


 // ADMIN - DELETE USER
app.delete(
    '/api/admin/users/:userType/:userID',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const { userType, userID } = req.params;
            const id = Number(userID);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    message: 'Invalid User ID'
                });
            }

            const request = new sql.Request();
            request.input('UserID', sql.Int, id);

            let result;

            if (userType === 'client') {
                result = await request.query(`
                    DELETE FROM Client
                    WHERE ClientID = @UserID
                `);

            } else if (userType === 'freelancer') {
                result = await request.query(`
                    DELETE FROM Freelancer
                    WHERE FreelancerID = @UserID
                `);

            } else {
                return res.status(400).json({
                    message: 'Invalid User Type'
                });
            }

            if (result.rowsAffected[0] === 0) {
                return res.status(404).json({
                    message: 'User not found'
                });
            }

            // Save Admin Activity Log
const logRequest = new sql.Request();

logRequest.input('AdminID', sql.Int, req.user.id);
logRequest.input('ActionType', sql.VarChar(50), 'DELETE USER');

logRequest.input(
    'Description',
    sql.VarChar(500),
    `Deleted ${userType} user ID: ${id}`
);

await logRequest.query(`
    INSERT INTO ActivityLog
        (AdminID, ActionType, Description)
    VALUES
        (@AdminID, @ActionType, @Description)
`);

            res.json({
                message: 'User deleted successfully'
            });

        } catch (error) {
            console.error('Delete User Error:', error.message);

            res.status(500).json({
                message: 'Failed to delete user. This user may have related records.'
            });
        }
    }
);


 // ADMIN - GET ACTIVITY LOGS
app.get(
    '/api/admin/activity-logs',
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const result = await new sql.Request().query(`
                SELECT
                    ActivityID,
                    AdminID,
                    ActionType,
                    Description,
                    CreatedAt
                FROM ActivityLog
                ORDER BY CreatedAt DESC
            `);

            res.json(result.recordset);

        } catch (error) {
            console.error('Activity Log Error:', error.message);

            res.status(500).json({
                message: 'Failed to load activity logs'
            });
        }
    }
);

// Get Freelancer Profile API
app.get('/api/freelancers/:freelancerID', async (req, res) => {
    try {
        const freelancerID = Number(req.params.freelancerID);

        if (!Number.isInteger(freelancerID) || freelancerID <= 0) {
            return res.status(400).json({
                message: 'Invalid Freelancer ID'
            });
        }

        const request = new sql.Request();

        request.input('FreelancerID', sql.Int, freelancerID);

        const result = await request.query(`
            SELECT
                F.FreelancerID,
                F.FullName,
                F.Bio,
                F.ProfilePicture,

                S.SkillID,
                S.SkillName,
                S.Description AS SkillDescription,

                (
                    SELECT CAST(
                        AVG(CAST(R.Rating AS DECIMAL(10,2)))
                        AS DECIMAL(4,2)
                    )
                    FROM Review R
                    INNER JOIN Assignment A
                        ON R.AssignmentID = A.AssignmentID
                    WHERE A.FreelancerID = F.FreelancerID
                ) AS AverageRating,

                (
                    SELECT COUNT(*)
                    FROM Review R
                    INNER JOIN Assignment A
                        ON R.AssignmentID = A.AssignmentID
                    WHERE A.FreelancerID = F.FreelancerID
                ) AS TotalReviews,

                (
                    SELECT COUNT(*)
                    FROM Assignment A
                    WHERE A.FreelancerID = F.FreelancerID
                    AND UPPER(A.Status) = 'COMPLETED'
                ) AS CompletedProjects

            FROM Freelancer F

            LEFT JOIN FreelancerSkill FS
                ON F.FreelancerID = FS.FreelancerID

            LEFT JOIN AISkill S
                ON FS.SkillID = S.SkillID

            WHERE F.FreelancerID = @FreelancerID
        `);

        if (result.recordset.length === 0) {
            return res.status(404).json({
                message: 'Freelancer not found'
            });
        }

        res.json(result.recordset);

    } catch (error) {
        console.log('Freelancer Profile Error:', error.message);

        res.status(500).json({
            message: 'Failed to load freelancer profile'
        });
    }
});


// GET FREELANCER SELECTED SERVICES
app.get(
    '/api/freelancers/:freelancerID/services',
    authenticateToken,
    requireOwnFreelancer,
    async (req, res) => {
        try {
            const freelancerID = Number(req.params.freelancerID)

            const request = new sql.Request()

            request.input('FreelancerID', sql.Int, freelancerID)

            const result = await request.query(`
                SELECT
                    FS.ServiceID,
                    S.ServiceName,
                    S.Description
                FROM FreelancerService FS
                INNER JOIN AIService S
                    ON FS.ServiceID = S.ServiceID
                WHERE FS.FreelancerID = @FreelancerID
                ORDER BY S.ServiceName
            `)

            res.json(result.recordset)

        } catch (error) {
            console.log('Get Freelancer Services Error:', error.message)

            res.status(500).json({
                message: 'Failed to load freelancer services'
            })
        }
    }
)

// UPDATE FREELANCER SELECTED SERVICES
app.put(
    '/api/freelancers/:freelancerID/services',
    authenticateToken,
    requireOwnFreelancer,
    async (req, res) => {
        const transaction = new sql.Transaction()
        let transactionStarted = false

        try {
            const freelancerID = Number(req.params.freelancerID)
            const { serviceIDs } = req.body

            if (
                !Array.isArray(serviceIDs) ||
                !serviceIDs.every(id =>
                    Number.isInteger(id) && id > 0
                )
            ) {
                return res.status(400).json({
                    message: 'Invalid service IDs'
                })
            }

            const uniqueServiceIDs = [...new Set(serviceIDs)]

            await transaction.begin()
            transactionStarted = true

            // Check freelancer exists
            const freelancerRequest = new sql.Request(transaction)

            freelancerRequest.input(
                'FreelancerID',
                sql.Int,
                freelancerID
            )

            const freelancerResult = await freelancerRequest.query(`
                SELECT FreelancerID
                FROM Freelancer
                WHERE FreelancerID = @FreelancerID
            `)

            if (freelancerResult.recordset.length === 0) {
                await transaction.rollback()
                transactionStarted = false

                return res.status(404).json({
                    message: 'Freelancer not found'
                })
            }

            // Check selected services exist
            if (uniqueServiceIDs.length > 0) {
                const checkRequest = new sql.Request(transaction)

                const parameters = uniqueServiceIDs.map((id, index) => {
                    checkRequest.input(`ServiceID${index}`, sql.Int, id)
                    return `@ServiceID${index}`
                })

                const checkResult = await checkRequest.query(`
                    SELECT ServiceID
                    FROM AIService
                    WHERE ServiceID IN (${parameters.join(', ')})
                `)

                if (checkResult.recordset.length !== uniqueServiceIDs.length) {
                    await transaction.rollback()
                    transactionStarted = false

                    return res.status(400).json({
                        message: 'One or more services do not exist'
                    })
                }
            }

            // Remove previous services
            const deleteRequest = new sql.Request(transaction)

            deleteRequest.input(
                'FreelancerID',
                sql.Int,
                freelancerID
            )

            await deleteRequest.query(`
                DELETE FROM FreelancerService
                WHERE FreelancerID = @FreelancerID
            `)

            // Insert newly selected services
            for (const serviceID of uniqueServiceIDs) {
                const insertRequest = new sql.Request(transaction)

                insertRequest.input('FreelancerID', sql.Int, freelancerID)
                insertRequest.input('ServiceID', sql.Int, serviceID)

                await insertRequest.query(`
                    INSERT INTO FreelancerService
                    (FreelancerID, ServiceID)
                    VALUES
                    (@FreelancerID, @ServiceID)
                `)
            }

            await transaction.commit()
            transactionStarted = false

            res.json({
                message: 'Freelancer services updated successfully'
            })

        } catch (error) {
            console.log('Update Freelancer Services Error:', error.message)

            if (transactionStarted) {
                try {
                    await transaction.rollback()
                } catch (rollbackError) {
                    console.log('Rollback Error:', rollbackError.message)
                }
            }

            res.status(500).json({
                message: 'Failed to update freelancer services'
            })
        }
    }
)

// Update Freelancer Bio API
app.put(
    '/api/freelancers/:freelancerID/bio',
    authenticateToken,
    requireOwnFreelancer,
    async (req, res) => {
    try {
        const freelancerID = Number(req.params.freelancerID)
        const { bio } = req.body

        if (!Number.isInteger(freelancerID) || freelancerID <= 0) {
            return res.status(400).json({
                message: 'Invalid Freelancer ID'
            })
        }

        if (typeof bio !== 'string' || bio.trim().length > 1000) {
            return res.status(400).json({
                message: 'Bio must be a text with maximum 1000 characters'
            })
        }

        const request = new sql.Request()

        request.input('FreelancerID', sql.Int, freelancerID)
        request.input('Bio', sql.VarChar(1000), bio.trim() || null)

        const result = await request.query(`
            UPDATE Freelancer
            SET Bio = @Bio
            WHERE FreelancerID = @FreelancerID;

            SELECT @@ROWCOUNT AS UpdatedRows;
        `)

        if (result.recordset[0].UpdatedRows === 0) {
            return res.status(404).json({
                message: 'Freelancer not found'
            })
        }

        res.json({
            message: 'Profile bio updated successfully!'
        })

    } catch (error) {
        console.log('Update Freelancer Bio Error:', error.message)

        res.status(500).json({
            message: 'Failed to update profile bio'
        })
    }
})



// Upload Freelancer Profile Picture API
app.post(
    '/api/freelancers/:freelancerID/profile-picture',
    authenticateToken,
    requireOwnFreelancer,
    upload.single('profilePicture'),
    async (req, res) => {

        try {

            const freelancerID = Number(req.params.freelancerID)

            if (!Number.isInteger(freelancerID) || freelancerID <= 0) {
                if (req.file) fs.unlinkSync(req.file.path)

                return res.status(400).json({
                    message: 'Invalid Freelancer ID'
                })
            }

            if (!req.file) {
                return res.status(400).json({
                    message: 'Please select an image'
                })
            }

            // Get existing profile picture
            const getRequest = new sql.Request()

            getRequest.input('FreelancerID', sql.Int, freelancerID)

            const oldResult = await getRequest.query(`
                SELECT ProfilePicture
                FROM Freelancer
                WHERE FreelancerID = @FreelancerID
            `)

            if (oldResult.recordset.length === 0) {

                fs.unlinkSync(req.file.path)

                return res.status(404).json({
                    message: 'Freelancer not found'
                })
            }

            const oldProfilePicture =
                oldResult.recordset[0].ProfilePicture

            // Update database with new picture
            const updateRequest = new sql.Request()

            updateRequest.input('FreelancerID', sql.Int, freelancerID)

            updateRequest.input(
                'ProfilePicture',
                sql.VarChar(500),
                `/uploads/profiles/${req.file.filename}`
            )

            await updateRequest.query(`
                UPDATE Freelancer
                SET ProfilePicture = @ProfilePicture
                WHERE FreelancerID = @FreelancerID
            `)

            // Delete old picture after successful database update
            if (
                oldProfilePicture &&
                oldProfilePicture.startsWith('/uploads/profiles/')
            ) {

                const oldFileName = path.basename(oldProfilePicture)

                const oldFilePath = path.join(
                    uploadFolder,
                    oldFileName
                )

                if (
                    oldFileName &&
                    oldFileName !== req.file.filename &&
                    fs.existsSync(oldFilePath)
                ) {

                    try {
                        fs.unlinkSync(oldFilePath)
                    } catch (deleteError) {
                        console.log(
                            'Old image deletion failed:',
                            deleteError.message
                        )
                    }

                }
            }

            res.json({
                message: 'Profile picture uploaded successfully!',
                imageUrl: `http://localhost:5000/uploads/profiles/${req.file.filename}`
            })

        } catch (error) {

            console.log('Profile Picture Upload Error:', error.message)

            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path)
            }

            res.status(500).json({
                message: 'Failed to upload profile picture'
            })

        }

    }
)


// Get Freelancer Completed Projects API
app.get('/api/freelancers/:freelancerID/completed-projects', async (req, res) => {
    try {
        const freelancerID = Number(req.params.freelancerID)

        if (!Number.isInteger(freelancerID) || freelancerID <= 0) {
            return res.status(400).json({
                message: 'Invalid Freelancer ID'
            })
        }

        const request = new sql.Request()

        request.input('FreelancerID', sql.Int, freelancerID)

        const result = await request.query(`
            SELECT
                P.ProjectID,
                P.ProjectTitle,
                P.Description,
                P.Budget,
                P.Deadline,
                MIN(A.AssignedDate) AS AssignedDate,
                'COMPLETED' AS Status
            FROM Assignment A
            INNER JOIN Project P
                ON A.ProjectID = P.ProjectID
            WHERE A.FreelancerID = @FreelancerID
            AND UPPER(A.Status) = 'COMPLETED'
            GROUP BY
                P.ProjectID,
                P.ProjectTitle,
                P.Description,
                P.Budget,
                P.Deadline
            ORDER BY MIN(A.AssignedDate) DESC

        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Completed Projects Error:', error.message)

        res.status(500).json({
            message: 'Failed to load completed projects'
        })
    }
})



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

