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

// Home Route
app.get('/', (req, res) => {
    res.send('AI Freelance Backend Server is Running!')
})

// Get All Projects API
app.get('/api/projects', async (req, res) => {
    try {
        const result = await new sql.Request().query(`
            SELECT
                P.ProjectID,
                P.ClientID,
                P.ProjectTitle,
                P.Description,
                P.Budget,
                P.Deadline,
                P.Status,
                S.SkillID,
                S.SkillName
            FROM Project P
            LEFT JOIN ProjectRequirement PR
                ON P.ProjectID = PR.ProjectID
            LEFT JOIN AISkill S
                ON PR.SkillID = S.SkillID
            ORDER BY P.ProjectID DESC, S.SkillID
        `)

        // Group skills under each project
        const projectsMap = new Map()

        result.recordset.forEach((row) => {

            if (!projectsMap.has(row.ProjectID)) {
                projectsMap.set(row.ProjectID, {
                    ProjectID: row.ProjectID,
                    ClientID: row.ClientID,
                    ProjectTitle: row.ProjectTitle,
                    Description: row.Description,
                    Budget: row.Budget,
                    Deadline: row.Deadline,
                    Status: row.Status,
                    RequiredSkills: []
                })
            }

            if (row.SkillID !== null) {
                projectsMap.get(row.ProjectID).RequiredSkills.push({
                    SkillID: row.SkillID,
                    SkillName: row.SkillName
                })
            }
        })

        res.json(Array.from(projectsMap.values()))

    } catch (error) {
        console.log('Get Projects Error:', error.message)

        res.status(500).json({
            message: 'Failed to get projects'
        })
    }
})

// AI Freelancer Recommendation API
// Uses Skill Match (70%), Average Rating (20%) and Completed Projects (10%)
app.get('/api/recommendations/:projectID', async (req, res) => {
    try {
        const projectID = Number(req.params.projectID)

        if (!Number.isInteger(projectID) || projectID <= 0) {
            return res.status(400).json({
                message: 'Invalid Project ID'
            })
        }

        const request = new sql.Request()
        request.input('ProjectID', sql.Int, projectID)

        const result = await request.query(`
            -- Count required skills
            WITH RequiredSkills AS (
                SELECT COUNT(DISTINCT SkillID) AS TotalRequiredSkills
                FROM ProjectRequirement
                WHERE ProjectID = @ProjectID
            ),

            -- Calculate matched skills for each freelancer
            SkillMatches AS (
                SELECT
                    FS.FreelancerID,
                    COUNT(DISTINCT PR.SkillID) AS MatchedSkills
                FROM FreelancerSkill FS
                INNER JOIN ProjectRequirement PR
                    ON FS.SkillID = PR.SkillID
                WHERE PR.ProjectID = @ProjectID
                GROUP BY FS.FreelancerID
            ),

            -- Calculate freelancer ratings and completed projects
            FreelancerStats AS (
                SELECT
                    F.FreelancerID,

                    AVG(CAST(R.Rating AS DECIMAL(10,2)))
                        AS AverageRating,

                    COUNT(DISTINCT CASE
                        WHEN UPPER(A.Status) = 'COMPLETED'
                        THEN A.AssignmentID
                    END) AS CompletedProjects

                FROM Freelancer F
                LEFT JOIN Assignment A
                    ON F.FreelancerID = A.FreelancerID
                LEFT JOIN Review R
                    ON A.AssignmentID = R.AssignmentID
                GROUP BY F.FreelancerID
            )

            SELECT
                F.FreelancerID,
                F.FullName,
                F.Bio,

                ISNULL(SM.MatchedSkills, 0) AS MatchedSkills,

                CAST(
                    CASE
                        WHEN RS.TotalRequiredSkills = 0 THEN 0
                        ELSE
                            ISNULL(SM.MatchedSkills, 0) * 100.0
                            / RS.TotalRequiredSkills
                    END
                    AS DECIMAL(5,2)
                ) AS MatchPercentage,

                CAST(ISNULL(FS.AverageRating, 0) AS DECIMAL(5,2))
                    AS AverageRating,

                FS.CompletedProjects,

                -- Calculate final recommendation score
                CAST(
                    (
                        CASE
                            WHEN RS.TotalRequiredSkills = 0 THEN 0
                            ELSE
                                ISNULL(SM.MatchedSkills, 0) * 100.0
                                / RS.TotalRequiredSkills
                        END * 0.70
                    )
                    +
                    (ISNULL(FS.AverageRating, 0) * 20 * 0.20)
                    +
                    (
                        CASE
                            WHEN FS.CompletedProjects >= 5 THEN 100
                            ELSE FS.CompletedProjects * 20
                        END * 0.10
                    )
                    AS DECIMAL(5,2)
                ) AS RecommendationScore

            FROM Freelancer F

            CROSS JOIN RequiredSkills RS

            LEFT JOIN SkillMatches SM
                ON F.FreelancerID = SM.FreelancerID

            LEFT JOIN FreelancerStats FS
                ON F.FreelancerID = FS.FreelancerID

            ORDER BY
                RecommendationScore DESC,
                MatchPercentage DESC,
                CompletedProjects DESC
        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Recommendation Error:', error.message)

        res.status(500).json({
            message: 'Failed to generate freelancer recommendations'
        })
    }
})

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

        // Create New Project API
app.post('/api/projects', async (req, res) => {
    const transaction = new sql.Transaction()

    try {
        const {
            clientID,
            projectTitle,
            description,
            budget,
            deadline,
            requiredSkills
        } = req.body

        if (!clientID || !projectTitle) {
            return res.status(400).json({
                message: 'Client ID and Project Title are required'
            })
        }

        if (
            !Array.isArray(requiredSkills) ||
            requiredSkills.length === 0
        ) {
            return res.status(400).json({
                message: 'Please select at least one required skill'
            })
        }

        await transaction.begin()

        const request = new sql.Request(transaction)

        request.input('ClientID', sql.Int, clientID)
        request.input('ProjectTitle', sql.VarChar(150), projectTitle)
        request.input('Description', sql.VarChar(1000), description || null)
        request.input('Budget', sql.Decimal(10, 2), budget || null)
        request.input('Deadline', sql.Date, deadline || null)

        const result = await request.query(`
            INSERT INTO Project
            (ClientID, ProjectTitle, Description, Budget, Deadline, Status)
            OUTPUT INSERTED.ProjectID
            VALUES
            (@ClientID, @ProjectTitle, @Description, @Budget, @Deadline, 'OPEN')
        `)

        const projectID = result.recordset[0].ProjectID

        for (const skillID of [...new Set(requiredSkills)]) {
            const skillRequest = new sql.Request(transaction)

            skillRequest.input('ProjectID', sql.Int, projectID)
            skillRequest.input('SkillID', sql.Int, Number(skillID))

            await skillRequest.query(`
                INSERT INTO ProjectRequirement
                (ProjectID, SkillID)
                VALUES
                (@ProjectID, @SkillID)
            `)
        }

        await transaction.commit()

        res.status(201).json({
            message: 'Project created successfully!',
            projectID
        })

    } catch (error) {
        if (transaction._aborted !== true) {
            try {
                await transaction.rollback()
            } catch (rollbackError) {
                console.log('Rollback Error:', rollbackError.message)
            }
        }

        console.log('Create Project Error:', error.message)

        res.status(500).json({
            message: 'Failed to create project'
        })
    }
})

// Submit Proposal API
// Automatically sends notification to Client
app.post('/api/proposals', async (req, res) => {
    try {
        const {
            projectID,
            freelancerID,
            proposedAmount,
            coverLetter
        } = req.body

        if (
            !Number.isInteger(Number(projectID)) ||
            Number(projectID) <= 0 ||
            !Number.isInteger(Number(freelancerID)) ||
            Number(freelancerID) <= 0 ||
            !Number.isFinite(Number(proposedAmount)) ||
            Number(proposedAmount) <= 0
        ) {
            return res.status(400).json({
                message: 'Project ID, Freelancer ID and valid Proposed Amount are required'
            })
        }

        const request = new sql.Request()

        request.input('ProjectID', sql.Int, Number(projectID))
        request.input('FreelancerID', sql.Int, Number(freelancerID))
        request.input('ProposedAmount', sql.Decimal(10, 2), Number(proposedAmount))
        request.input('CoverLetter', sql.VarChar(1000), coverLetter || null)

        const result = await request.query(`
            INSERT INTO Proposal
            (
                ProjectID,
                FreelancerID,
                ProposedAmount,
                CoverLetter,
                Status
            )
            OUTPUT INSERTED.ProposalID
            VALUES
            (
                @ProjectID,
                @FreelancerID,
                @ProposedAmount,
                @CoverLetter,
                'PENDING'
            )
        `)

        const proposalID = result.recordset[0].ProposalID

        // Get Project Owner Details
        const projectRequest = new sql.Request()

        projectRequest.input(
            'ProjectID',
            sql.Int,
            Number(projectID)
        )

        const projectResult = await projectRequest.query(`
            SELECT ClientID, ProjectTitle
            FROM Project
            WHERE ProjectID = @ProjectID
        `)

        // Send Notification to Client
        if (projectResult.recordset.length > 0) {
            const project = projectResult.recordset[0]
            const notificationRequest = new sql.Request()

            notificationRequest.input('UserID', sql.Int, project.ClientID)
            notificationRequest.input('UserType', sql.VarChar(20), 'CLIENT')
            notificationRequest.input('Title', sql.VarChar(150), 'New Proposal Received')

            notificationRequest.input(
                'Message',
                sql.VarChar(500),
                `A freelancer has submitted a proposal for your project: ${project.ProjectTitle}`
            )

            await notificationRequest.query(`
                INSERT INTO Notification
                (UserID, UserType, Title, Message)
                VALUES
                (@UserID, @UserType, @Title, @Message)
            `)
        }

        res.status(201).json({
            message: 'Proposal submitted successfully!',
            proposalID: proposalID
        })

    } catch (error) {
        console.log('Submit Proposal Error:', error.message)
        res.status(500).json({
            message: 'Failed to submit proposal'
        })
    }
})

// Get Proposals by Freelancer ID API
app.get('/api/proposals/:freelancerID', async (req, res) => {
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
                Proposal.ProposalID,
                Proposal.ProjectID,
                Proposal.FreelancerID,
                Project.ProjectTitle,
                Proposal.ProposedAmount,
                Proposal.CoverLetter,
                Proposal.Status
            FROM Proposal
            INNER JOIN Project
                ON Proposal.ProjectID = Project.ProjectID
            WHERE Proposal.FreelancerID = @FreelancerID
            ORDER BY Proposal.ProposalID DESC
        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Get Proposals Error:', error.message)
        res.status(500).json({
            message: 'Failed to load proposals'
        })
    }
})

// Get Proposals Received by Client API
app.get('/api/client-proposals/:clientID', async (req, res) => {
    try {
        const clientID = Number(req.params.clientID)

        if (!Number.isInteger(clientID) || clientID <= 0) {
            return res.status(400).json({
                message: 'Invalid Client ID'
            })
        }

        const request = new sql.Request()
        request.input('ClientID', sql.Int, clientID)

        const result = await request.query(`
            SELECT
                P.ProposalID,
                P.ProjectID,
                P.FreelancerID,
                PR.ProjectTitle,
                F.FullName AS FreelancerName,
                P.ProposedAmount,
                P.CoverLetter,
                P.Status
            FROM Proposal P
            INNER JOIN Project PR
                ON P.ProjectID = PR.ProjectID
            INNER JOIN Freelancer F
                ON P.FreelancerID = F.FreelancerID
            WHERE PR.ClientID = @ClientID
            ORDER BY P.ProposalID DESC
        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Client Proposals Error:', error.message)
        res.status(500).json({
            message: 'Failed to load client proposals'
        })
    }
})

// Accept or Reject Proposal API
// Automatically creates Assignment when proposal is accepted
app.put('/api/proposals/:proposalID/status', async (req, res) => {

    const transaction = new sql.Transaction()
    let transactionStarted = false

    try {
        const proposalID = Number(req.params.proposalID)
        const { clientID, status } = req.body
        const newStatus = String(status || '').toUpperCase()

        if (
            !Number.isInteger(proposalID) ||
            proposalID <= 0 ||
            !Number.isInteger(Number(clientID)) ||
            Number(clientID) <= 0 ||
            !['ACCEPTED', 'REJECTED'].includes(newStatus)
        ) {
            return res.status(400).json({
                message: 'Invalid proposal details'
            })
        }

        await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE)
        transactionStarted = true

        const request = new sql.Request(transaction)

        request.input('ProposalID', sql.Int, proposalID)
        request.input('ClientID', sql.Int, Number(clientID))

        const proposalResult = await request.query(`
            SELECT
                P.ProposalID,
                P.ProjectID,
                P.FreelancerID,
                PR.ProjectTitle
            FROM Proposal P WITH (UPDLOCK, HOLDLOCK)
            INNER JOIN Project PR WITH (UPDLOCK, HOLDLOCK)
                ON P.ProjectID = PR.ProjectID
            WHERE P.ProposalID = @ProposalID
            AND PR.ClientID = @ClientID
            AND UPPER(P.Status) = 'PENDING'
        `)

        if (proposalResult.recordset.length === 0) {
            await transaction.rollback()
            transactionStarted = false

            return res.status(404).json({
                message: 'Pending proposal not found for this client'
            })
        }

        const proposal = proposalResult.recordset[0]

        // Check existing assignment
        if (newStatus === 'ACCEPTED') {
            const assignmentCheck = new sql.Request(transaction)

            assignmentCheck.input(
                'ProjectID',
                sql.Int,
                proposal.ProjectID
            )

            const existingAssignment = await assignmentCheck.query(`
                SELECT AssignmentID
                FROM Assignment WITH (UPDLOCK, HOLDLOCK)
                WHERE ProjectID = @ProjectID
            `)

            if (existingAssignment.recordset.length > 0) {
                await transaction.rollback()
                transactionStarted = false

                return res.status(409).json({
                    message: 'This project already has an assignment'
                })
            }
        }

        // Update Proposal Status
        const updateRequest = new sql.Request(transaction)

        updateRequest.input('ProposalID', sql.Int, proposalID)
        updateRequest.input('Status', sql.VarChar(30), newStatus)

        await updateRequest.query(`
            UPDATE Proposal
            SET Status = @Status
            WHERE ProposalID = @ProposalID
        `)

        // Create Assignment when accepted
        if (newStatus === 'ACCEPTED') {
            const assignmentRequest = new sql.Request(transaction)

            assignmentRequest.input(
                'ProjectID',
                sql.Int,
                proposal.ProjectID
            )

            assignmentRequest.input(
                'FreelancerID',
                sql.Int,
                proposal.FreelancerID
            )

            await assignmentRequest.query(`
                INSERT INTO Assignment
                (
                    ProjectID,
                    FreelancerID,
                    AssignedDate,
                    Status
                )
                VALUES
                (
                    @ProjectID,
                    @FreelancerID,
                    CAST(GETDATE() AS DATE),
                    'IN_PROGRESS'
                )
            `)
        }

        // Add Freelancer Notification
        const notificationRequest = new sql.Request(transaction)

        notificationRequest.input(

                        'UserID',
            sql.Int,
            proposal.FreelancerID
        )

        notificationRequest.input(
            'UserType',
            sql.VarChar(20),
            'FREELANCER'
        )

        notificationRequest.input(
            'Title',
            sql.VarChar(150),
            newStatus === 'ACCEPTED'
                ? 'Proposal Accepted'
                : 'Proposal Rejected'
        )

        notificationRequest.input(
            'Message',
            sql.VarChar(500),
            newStatus === 'ACCEPTED'
                ? `Your proposal for ${proposal.ProjectTitle} has been accepted.`
                : `Your proposal for ${proposal.ProjectTitle} has been rejected.`
        )

        await notificationRequest.query(`
            INSERT INTO Notification
            (UserID, UserType, Title, Message)
            VALUES
            (@UserID, @UserType, @Title, @Message)
        `)

        // Commit Transaction
        await transaction.commit()
        transactionStarted = false

        res.json({
            message: newStatus === 'ACCEPTED'
                ? 'Proposal accepted and assignment created successfully!'
                : 'Proposal rejected successfully!'
        })

    } catch (error) {
        console.log('Update Proposal Error:', error.message)

        if (transactionStarted) {
            try {
                await transaction.rollback()
            } catch (rollbackError) {
                console.log('Rollback Error:', rollbackError.message)
            }
        }

        res.status(500).json({
            message: 'Failed to update proposal status'
        })
    }
})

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
// Client Dashboard Statistics API
app.get('/api/client-dashboard/:clientID', async (req, res) => {
    try {
        const clientID = Number(req.params.clientID)

        if (!Number.isInteger(clientID) || clientID <= 0) {
            return res.status(400).json({
                message: 'Invalid Client ID'
            })
        }

        const request = new sql.Request()
        request.input('ClientID', sql.Int, clientID)

        const result = await request.query(`
            SELECT
                COUNT(DISTINCT P.ProjectID) AS TotalProjects,

                COUNT(DISTINCT CASE
                   WHEN UPPER(A.Status) = 'IN_PROGRESS'
                   THEN P.ProjectID
                END) AS ActiveProjects,

                 COUNT(DISTINCT CASE
                     WHEN UPPER(A.Status) = 'COMPLETED'
                     THEN P.ProjectID
                     END) AS CompletedProjects

            FROM Project P
            LEFT JOIN Assignment A
                  ON P.ProjectID = A.ProjectID
            WHERE P.ClientID = @ClientID;

            SELECT
                COUNT(*) AS ReceivedProposals
            FROM Proposal P
            INNER JOIN Project PR
                ON P.ProjectID = PR.ProjectID
            WHERE PR.ClientID = @ClientID;
        `)

        res.json({
            totalProjects: result.recordsets[0][0].TotalProjects || 0,
            activeProjects: result.recordsets[0][0].ActiveProjects || 0,
            completedProjects: result.recordsets[0][0].CompletedProjects || 0,
            receivedProposals: result.recordsets[1][0].ReceivedProposals || 0
        })

    } catch (error) {
        console.log(error.message)
        res.status(500).json({
            message: 'Failed to load client dashboard statistics'
        })
    }
})

// Get Assignments by Freelancer ID API
app.get('/api/assignments/:freelancerID', async (req, res) => {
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
                A.AssignmentID,
                A.ProjectID,
                A.FreelancerID,
                PR.ProjectTitle,
                PR.Description,
                PR.Budget,
                PR.Deadline,
                A.AssignedDate,
                A.Status
            FROM Assignment A
            INNER JOIN Project PR
                ON A.ProjectID = PR.ProjectID
            WHERE A.FreelancerID = @FreelancerID
            ORDER BY A.AssignmentID DESC
        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Assignments Error:', error.message)
        res.status(500).json({
            message: 'Failed to load assignments'
        })
    }
})

// Submit Assignment Work API - Advanced Version
app.post('/api/assignments/:assignmentID/submit', async (req, res) => {
    try {
        const assignmentID = Number(req.params.assignmentID)

        const {
            freelancerID,
            submissionLink,
            deliveryMessage,
            deliveryTitle,
            completedFeatures,
            technologiesUsed,
            additionalNotes
        } = req.body

        // Validate required fields
        if (
            !Number.isInteger(assignmentID) ||
            assignmentID <= 0 ||
            !Number.isInteger(Number(freelancerID)) ||
            Number(freelancerID) <= 0 ||
            !submissionLink?.trim() ||
            !deliveryTitle?.trim() ||
            !completedFeatures?.trim() ||
            !technologiesUsed?.trim()
        ) {
            return res.status(400).json({
                message: 'Please complete all required fields'
            })
        }

        // Validate project URL
        let projectURL

        try {
            projectURL = new URL(submissionLink.trim())

            if (!['http:', 'https:'].includes(projectURL.protocol)) {
                throw new Error('Invalid URL protocol')
            }
        } catch {
            return res.status(400).json({
                message: 'Please enter a valid project URL'
            })
        }

        const request = new sql.Request()

        request.input('AssignmentID', sql.Int, assignmentID)
        request.input('FreelancerID', sql.Int, Number(freelancerID))
        request.input('SubmissionLink', sql.VarChar(500), projectURL.toString())
        request.input('DeliveryMessage', sql.VarChar(1000), deliveryMessage?.trim() || null)
        request.input('DeliveryTitle', sql.NVarChar(200), deliveryTitle.trim())
        request.input('CompletedFeatures', sql.NVarChar(sql.MAX), completedFeatures.trim())
        request.input('TechnologiesUsed', sql.NVarChar(500), technologiesUsed.trim())
        request.input('AdditionalNotes', sql.NVarChar(1000), additionalNotes?.trim() || null)

        const result = await request.query(`
            IF NOT EXISTS (
                SELECT 1
                FROM Assignment
                WHERE AssignmentID = @AssignmentID
                AND FreelancerID = @FreelancerID
                AND UPPER(Status) = 'IN_PROGRESS'
            )
            BEGIN
                SELECT 'NOT_ALLOWED' AS Result
            END

            ELSE IF EXISTS (
                SELECT 1
                FROM AssignmentSubmission
                WHERE AssignmentID = @AssignmentID
                AND UPPER(SubmissionStatus) = 'SUBMITTED'
            )
            BEGIN
                SELECT 'ALREADY_SUBMITTED' AS Result
            END

            ELSE
            BEGIN
                INSERT INTO AssignmentSubmission
                (
                    AssignmentID,
                    SubmissionLink,
                    DeliveryMessage,
                    DeliveryTitle,
                    CompletedFeatures,
                    TechnologiesUsed,
                    AdditionalNotes,
                    SubmissionStatus
                )
                VALUES
                (
                    @AssignmentID,
                    @SubmissionLink,
                    @DeliveryMessage,
                    @DeliveryTitle,
                    @CompletedFeatures,
                    @TechnologiesUsed,
                    @AdditionalNotes,
                    'SUBMITTED'
                )

                SELECT 'SUCCESS' AS Result
            END
        `)

        const status = result.recordset[0].Result

        if (status === 'NOT_ALLOWED') {
            return res.status(403).json({
                message: 'Assignment cannot be submitted'
            })
        }

        if (status === 'ALREADY_SUBMITTED') {
            return res.status(409).json({
                message: 'This assignment has already been submitted'
            })
        }

        res.status(201).json({
            message: 'Project delivery submitted successfully!'
        })

    } catch (error) {
        console.log('Submit Assignment Error:', error.message)

        res.status(500).json({
            message: 'Failed to submit project delivery'
        })
    }
})
// Get Project Deliveries for Client
app.get('/api/client-assignment-submissions/:clientID', async (req, res) => {
    try {
        const clientID = Number(req.params.clientID)

        if (!Number.isInteger(clientID) || clientID <= 0) {
            return res.status(400).json({
                message: 'Invalid Client ID'
            })
        }

        const request = new sql.Request()
        request.input('ClientID', sql.Int, clientID)

        const result = await request.query(`
            SELECT
                S.SubmissionID,
                S.AssignmentID,
                S.SubmissionLink,
                S.DeliveryTitle,
                S.CompletedFeatures,
                S.TechnologiesUsed,
                S.DeliveryMessage,
                S.AdditionalNotes,
                S.SubmittedDate,
                S.SubmissionStatus,
                A.Status AS AssignmentStatus,
                P.ProjectID,
                P.ProjectTitle,
                P.Description,
                F.FreelancerID,
                F.FullName AS FreelancerName
            FROM AssignmentSubmission S
            INNER JOIN Assignment A
                ON S.AssignmentID = A.AssignmentID
            INNER JOIN Project P
                ON A.ProjectID = P.ProjectID
            INNER JOIN Freelancer F
                ON A.FreelancerID = F.FreelancerID
            WHERE P.ClientID = @ClientID
            ORDER BY S.SubmittedDate DESC
        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Client Submissions Error:', error.message)

        res.status(500).json({
            message: 'Failed to load project deliveries'
        })
    }
})



// Client Review Project Delivery API
app.put('/api/assignment-submissions/:submissionID/review', async (req, res) => {
    const transaction = new sql.Transaction()

    try {
        const submissionID = Number(req.params.submissionID)
        const { clientID, status, clientFeedback } = req.body

        if (
            !Number.isInteger(submissionID) ||
            submissionID <= 0 ||
            !Number.isInteger(Number(clientID)) ||
            Number(clientID) <= 0
        ) {
            return res.status(400).json({
                message: 'Invalid submission or client ID'
            })
        }

        if (!['APPROVED', 'REVISION_REQUESTED'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid review status'
            })
        }

        if (
            status === 'REVISION_REQUESTED' &&
            !clientFeedback?.trim()
        ) {
            return res.status(400).json({
                message: 'Please provide revision feedback'
            })
        }

        await transaction.begin()

        const request = new sql.Request(transaction)

        request.input('SubmissionID', sql.Int, submissionID)
        request.input('ClientID', sql.Int, Number(clientID))

        const result = await request.query(`
            SELECT
                S.AssignmentID,
                A.FreelancerID,
                AP.ProposedAmount
            FROM AssignmentSubmission S
            INNER JOIN Assignment A
                ON S.AssignmentID = A.AssignmentID
            INNER JOIN Project P
                ON A.ProjectID = P.ProjectID
            OUTER APPLY (
                SELECT TOP 1 ProposedAmount
                FROM Proposal
                WHERE ProjectID = A.ProjectID
                  AND FreelancerID = A.FreelancerID
                  AND UPPER(Status) = 'ACCEPTED'
                ORDER BY ProposalID DESC
            ) AP
            WHERE S.SubmissionID = @SubmissionID
              AND P.ClientID = @ClientID
              AND UPPER(S.SubmissionStatus) = 'SUBMITTED'
        `)

        if (result.recordset.length === 0) {
            await transaction.rollback()

            return res.status(404).json({
                message: 'Submission not found or already reviewed'
            })
        }

        const assignmentID = result.recordset[0].AssignmentID
        const freelancerID = result.recordset[0].FreelancerID
        const proposedAmount = result.recordset[0].ProposedAmount

        if (status === 'APPROVED' && proposedAmount == null) {
            await transaction.rollback()

            return res.status(400).json({
                message: 'Accepted proposal amount not found'
            })
        }

        const updateRequest = new sql.Request(transaction)

        updateRequest.input('SubmissionID', sql.Int, submissionID)
        updateRequest.input('AssignmentID', sql.Int, assignmentID)
        updateRequest.input('Status', sql.VarChar(30), status)
        updateRequest.input(
            'ClientFeedback',
            sql.NVarChar(1000),
            clientFeedback?.trim() || null
        )

        await updateRequest.query(`
            UPDATE AssignmentSubmission
            SET
                SubmissionStatus = @Status,
                ClientFeedback = @ClientFeedback
            WHERE SubmissionID = @SubmissionID

            IF @Status = 'APPROVED'
            BEGIN
                UPDATE Assignment
                SET Status = 'COMPLETED'
                WHERE AssignmentID = @AssignmentID
            END
        `)

        // Automatically create pending payment after approval
        if (status === 'APPROVED') {
            const paymentRequest = new sql.Request(transaction)

            paymentRequest.input('AssignmentID', sql.Int, assignmentID)
            paymentRequest.input(
                'Amount',
                sql.Decimal(10, 2),
                proposedAmount
            )

            await paymentRequest.query(`
                IF NOT EXISTS (
                    SELECT 1
                    FROM Payment
                    WHERE AssignmentID = @AssignmentID
                )
                BEGIN
                    INSERT INTO Payment
                        (AssignmentID, Amount, PaymentDate, PaymentStatus)
                    VALUES
                        (@AssignmentID, @Amount, CAST(GETDATE() AS DATE), 'PENDING')
                END
            `)
        }

        const notificationRequest = new sql.Request(transaction)

        notificationRequest.input('FreelancerID', sql.Int, freelancerID)
        notificationRequest.input(
            'Title',
            sql.VarChar(200),
            status === 'APPROVED'
                ? 'Project Delivery Approved'
                : 'Revision Requested'
        )
        notificationRequest.input(
            'Message',
            sql.VarChar(1000),
            status === 'APPROVED'
                ? 'Your project delivery has been approved by the client.'
                : `The client requested revisions: ${clientFeedback.trim()}`
        )

        await notificationRequest.query(`
            INSERT INTO Notification
                (UserID, UserType, Title, Message)
            VALUES
                (@FreelancerID, 'Freelancer', @Title, @Message)
        `)

        await transaction.commit()

        res.json({
            message: status === 'APPROVED'
                ? 'Project approved and payment created successfully!'
                : 'Revision request sent successfully!'
        })

    } catch (error) {
        if (transaction._aborted !== true) {
            try {
                await transaction.rollback()
            } catch (rollbackError) {
                console.log('Rollback Error:', rollbackError.message)
            }
        }

        console.log('Review Submission Error:', error.message)

        res.status(500).json({
            message: 'Failed to review project delivery'
        })
    }
})


// Freelancer Dashboard Statistics API
app.get('/api/freelancer-dashboard/:freelancerID', async (req, res) => {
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
                COUNT(*) AS TotalProposals,
                SUM(CASE
                    WHEN UPPER(Status) = 'PENDING'
                    THEN 1 ELSE 0
                END) AS PendingProposals
            FROM Proposal
            WHERE FreelancerID = @FreelancerID;

            SELECT
                COUNT(*) AS ActiveAssignments
            FROM Assignment
            WHERE FreelancerID = @FreelancerID
            AND UPPER(Status) = 'IN_PROGRESS';

            SELECT
                COUNT(*) AS CompletedAssignments
            FROM Assignment
            WHERE FreelancerID = @FreelancerID
            AND UPPER(Status) = 'COMPLETED';
        `)

        res.json({
            totalProposals: result.recordsets[0][0].TotalProposals || 0,
            pendingProposals: result.recordsets[0][0].PendingProposals || 0,
            activeAssignments: result.recordsets[1][0].ActiveAssignments || 0,
            completedAssignments: result.recordsets[2][0].CompletedAssignments || 0
        })

    } catch (error) {
        console.log('Freelancer Dashboard Error:', error.message)
        res.status(500).json({
            message: 'Failed to load freelancer dashboard statistics'
        })
    }
})

// Get Payments by Freelancer ID API
app.get('/api/payments/:freelancerID', async (req, res) => {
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
                P.PaymentID,
                P.AssignmentID,
                PR.ProjectTitle,
                P.Amount,
                P.PaymentDate,
                P.PaymentStatus
            FROM Payment P
            INNER JOIN Assignment A
                ON P.AssignmentID = A.AssignmentID
            INNER JOIN Project PR
                ON A.ProjectID = PR.ProjectID
            WHERE A.FreelancerID = @FreelancerID
            ORDER BY P.PaymentID DESC
        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Freelancer Payments Error:', error.message)
        res.status(500).json({
            message: 'Failed to load freelancer payments'
        })
    }
})

// Get Payments by Client ID API
app.get('/api/client-payments/:clientID', async (req, res) => {
    try {
        const clientID = Number(req.params.clientID)

        if (!Number.isInteger(clientID) || clientID <= 0) {
            return res.status(400).json({
                message: 'Invalid Client ID'
            })
        }

        const request = new sql.Request()
        request.input('ClientID', sql.Int, clientID)

        const result = await request.query(`
            SELECT
                P.PaymentID,
                P.AssignmentID,
                PR.ProjectTitle,
                P.Amount,
                P.PaymentDate,
                P.PaymentStatus
            FROM Payment P
            INNER JOIN Assignment A
                ON P.AssignmentID = A.AssignmentID
            INNER JOIN Project PR
                ON A.ProjectID = PR.ProjectID
            WHERE PR.ClientID = @ClientID
            ORDER BY P.PaymentID DESC
        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Client Payments Error:', error.message)
        res.status(500).json({
            message: 'Failed to load client payments'
        })
    }
})

// Create Payment API
// Creates one PENDING payment using the accepted proposal amount
app.post('/api/payments', async (req, res) => {
    try {
        const assignmentID = Number(req.body.assignmentID)
        const clientID = Number(req.body.clientID)

        if (
            !Number.isInteger(assignmentID) ||
            assignmentID <= 0 ||
            !Number.isInteger(clientID) ||
            clientID <= 0
        ) {
            return res.status(400).json({
                message: 'Valid Assignment ID and Client ID are required'
            })
        }

        // Check assignment, client ownership, accepted proposal and existing payment
        const checkRequest = new sql.Request()

        checkRequest.input('AssignmentID', sql.Int, assignmentID)
        checkRequest.input('ClientID', sql.Int, clientID)

        const checkResult = await checkRequest.query(`
            SELECT
                A.AssignmentID,
                A.Status AS AssignmentStatus,
                PR.ClientID,
                P.PaymentID,
                AP.ProposedAmount
            FROM Assignment A
            INNER JOIN Project PR
                ON A.ProjectID = PR.ProjectID
            OUTER APPLY (
                SELECT TOP 1 ProposedAmount
                FROM Proposal
                WHERE ProjectID = A.ProjectID
                  AND FreelancerID = A.FreelancerID
                  AND UPPER(Status) = 'ACCEPTED'
                ORDER BY ProposalID DESC
            ) AP
            LEFT JOIN Payment P
                ON A.AssignmentID = P.AssignmentID
            WHERE A.AssignmentID = @AssignmentID
              AND PR.ClientID = @ClientID
        `)

        if (checkResult.recordset.length === 0) {
            return res.status(404).json({
                message: 'Assignment not found for this client'
            })
        }

        const assignment = checkResult.recordset[0]

        if (String(assignment.AssignmentStatus).toUpperCase() !== 'COMPLETED') {
            return res.status(400).json({
                message: 'Assignment must be completed before payment'
            })
        }

        if (assignment.ProposedAmount === null) {
            return res.status(400).json({
                message: 'Accepted proposal not found'
            })
        }

        if (assignment.PaymentID !== null) {
            return res.status(409).json({
                message: 'A payment already exists for this assignment'
            })
        }

        const amount = Number(assignment.ProposedAmount)

        // Insert payment without OUTPUT because Payment has a trigger
        const insertRequest = new sql.Request()

        insertRequest.input('AssignmentID', sql.Int, assignmentID)
        insertRequest.input('Amount', sql.Decimal(10, 2), amount)

        await insertRequest.query(`
            INSERT INTO Payment
            (
                AssignmentID,
                Amount,
                PaymentDate,
                PaymentStatus
            )
            VALUES
            (
                @AssignmentID,
                @Amount,
                CAST(GETDATE() AS DATE),
                'PENDING'
            )
        `)

        // Get newly created payment
        const selectRequest = new sql.Request()

        selectRequest.input('AssignmentID', sql.Int, assignmentID)

        const paymentResult = await selectRequest.query(`
            SELECT
                PaymentID,
                AssignmentID,
                Amount,
                PaymentDate,
                PaymentStatus
            FROM Payment
            WHERE AssignmentID = @AssignmentID
        `)

        return res.status(201).json({
            message: 'Payment created successfully',
            payment: paymentResult.recordset[0]
        })

    } catch (error) {
        // Unique index prevents duplicate payments
        if (error.number === 2601 || error.number === 2627) {
            return res.status(409).json({
                message: 'A payment already exists for this assignment'
            })
        }

        console.log('Create Payment Error:', error.message)

        return res.status(500).json({
            message: 'Failed to create payment'
        })
    }
})


 
// Payment Simulation API
// Simulates SUCCESS, FAILED and CANCELLED payment outcomes
app.put('/api/payments/:paymentID/simulate', async (req, res) => {
    try {
        const paymentID = Number(req.params.paymentID)
        const outcome = String(req.body.outcome || '').toUpperCase()

        if (!Number.isInteger(paymentID) || paymentID <= 0) {
            return res.status(400).json({
                message: 'Valid Payment ID is required'
            })
        }

        if (!['SUCCESS', 'FAILED', 'CANCELLED'].includes(outcome)) {
            return res.status(400).json({
                message: 'Outcome must be SUCCESS, FAILED or CANCELLED'
            })
        }

        // Check payment
        const checkRequest = new sql.Request()
        checkRequest.input('PaymentID', sql.Int, paymentID)

        const checkResult = await checkRequest.query(`
            SELECT PaymentID, PaymentStatus
            FROM Payment
            WHERE PaymentID = @PaymentID
        `)

        if (checkResult.recordset.length === 0) {
            return res.status(404).json({
                message: 'Payment not found'
            })
        }

        const payment = checkResult.recordset[0]

        if (String(payment.PaymentStatus).toUpperCase() !== 'PENDING') {
            return res.status(409).json({
                message: 'Only PENDING payments can be simulated',
                currentStatus: payment.PaymentStatus
            })
        }

        // Cancel keeps the payment as PENDING
        if (outcome === 'CANCELLED') {
            return res.status(200).json({
                message: 'Payment cancelled. No payment status was changed.',
                paymentStatus: 'PENDING'
            })
        }

        const newStatus = outcome === 'SUCCESS' ? 'PAID' : 'FAILED'

        // Update payment status
        const updateRequest = new sql.Request()
        updateRequest.input('PaymentID', sql.Int, paymentID)
        updateRequest.input('PaymentStatus', sql.VarChar(50), newStatus)

        await updateRequest.query(`
            UPDATE Payment
            SET PaymentStatus = @PaymentStatus
            WHERE PaymentID = @PaymentID
              AND PaymentStatus = 'PENDING'
        `)

        // Get updated payment
        const resultRequest = new sql.Request()
        resultRequest.input('PaymentID', sql.Int, paymentID)

        const result = await resultRequest.query(`
            SELECT
                PaymentID,
                AssignmentID,
                Amount,
                PaymentDate,
                PaymentStatus
            FROM Payment
            WHERE PaymentID = @PaymentID
        `)

        return res.status(200).json({
            message: outcome === 'SUCCESS'
                ? 'Payment successful (simulation)'
                : 'Payment failed (simulation)',
            payment: result.recordset[0]
        })

    } catch (error) {
        console.log('Payment Simulation Error:', error.message)

        return res.status(500).json({
            message: 'Payment simulation failed'
        })
    }
})


// Get Reviews by Freelancer ID API
app.get('/api/reviews/:freelancerID', async (req, res) => {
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
                R.ReviewID,
                R.AssignmentID,
                R.ReviewerType,
                R.Rating,
                R.Comment,
                R.ReviewDate,
                PR.ProjectTitle
            FROM Review R
            INNER JOIN Assignment A
                ON R.AssignmentID = A.AssignmentID
            INNER JOIN Project PR
                ON A.ProjectID = PR.ProjectID
            WHERE A.FreelancerID = @FreelancerID
            ORDER BY R.ReviewID DESC
        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Reviews Error:', error.message)
        res.status(500).json({
            message: 'Failed to load reviews'
        })
    }
})




// Get Reviews by Client ID API
app.get('/api/client-reviews/:clientID', async (req, res) => {
    try {
        const clientID = Number(req.params.clientID)

        if (!Number.isInteger(clientID) || clientID <= 0) {
            return res.status(400).json({
                message: 'Invalid Client ID'
            })
        }

        const request = new sql.Request()
        request.input('ClientID', sql.Int, clientID)

        const result = await request.query(`
            SELECT
                R.ReviewID,
                R.AssignmentID,
                R.ReviewerType,
                R.Rating,
                R.Comment,
                R.ReviewDate,
                PR.ProjectTitle
            FROM Review R
            INNER JOIN Assignment A
                ON R.AssignmentID = A.AssignmentID
            INNER JOIN Project PR
                ON A.ProjectID = PR.ProjectID
            WHERE PR.ClientID = @ClientID
            ORDER BY R.ReviewID DESC
        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Client Reviews Error:', error.message)
        res.status(500).json({
            message: 'Failed to load client reviews'
        })
    }
})

// Add Review API
app.post('/api/reviews', async (req, res) => {
    try {
        const { assignmentID, clientID, rating, comment } = req.body

        if (
            !Number.isInteger(Number(assignmentID)) ||
            !Number.isInteger(Number(clientID)) ||
            !Number.isInteger(Number(rating)) ||
            Number(rating) < 1 ||
            Number(rating) > 5
        ) {
            return res.status(400).json({
                message: 'Invalid review details'
            })
        }

        const request = new sql.Request()

        request.input('AssignmentID', sql.Int, Number(assignmentID))
        request.input('ClientID', sql.Int, Number(clientID))
        request.input('Rating', sql.Int, Number(rating))
        request.input('Comment', sql.VarChar(500), comment || null)

        const result = await request.query(`
            IF NOT EXISTS (
                SELECT 1
                FROM Assignment A
                INNER JOIN Project P ON A.ProjectID = P.ProjectID
                WHERE A.AssignmentID = @AssignmentID
                AND P.ClientID = @ClientID
                AND A.Status = 'COMPLETED'
            )
            BEGIN
                SELECT 'NOT_ALLOWED' AS Result
            END
            ELSE IF EXISTS (
                SELECT 1
                FROM Review
                WHERE AssignmentID = @AssignmentID
                AND ReviewerType = 'CLIENT'
            )
            BEGIN
                SELECT 'ALREADY_REVIEWED' AS Result
            END
            ELSE
            BEGIN
                INSERT INTO Review
                (AssignmentID, ReviewerType, Rating, Comment, ReviewDate)
                VALUES
                (@AssignmentID, 'CLIENT', @Rating, @Comment, CAST(GETDATE() AS DATE))

                SELECT 'SUCCESS' AS Result
            END
        `)

        const status = result.recordset[0].Result

        if (status === 'NOT_ALLOWED') {
            return res.status(403).json({
                message: 'You cannot review this assignment'
            })
        }

        if (status === 'ALREADY_REVIEWED') {
            return res.status(409).json({
                message: 'This assignment has already been reviewed'
            })
        }

        res.status(201).json({
            message: 'Review added successfully'
        })

    } catch (error) {
        console.log('Add Review Error:', error.message)
        res.status(500).json({
            message: 'Failed to add review'
        })
    }
})

// Get Completed Assignments by Client ID
app.get('/api/client-completed-assignments/:clientID', async (req, res) => {
    try {
        const clientID = Number(req.params.clientID)

        if (!Number.isInteger(clientID) || clientID <= 0) {
            return res.status(400).json({
                message: 'Invalid Client ID'
            })
        }

        const request = new sql.Request()
        request.input('ClientID', sql.Int, clientID)

        const result = await request.query(`
            SELECT
                A.AssignmentID,
                A.ProjectID,
                A.FreelancerID,
                P.ProjectTitle,
                A.Status
            FROM Assignment A
            INNER JOIN Project P ON A.ProjectID = P.ProjectID
            WHERE P.ClientID = @ClientID
            AND A.Status = 'COMPLETED'
            ORDER BY A.AssignmentID DESC
        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Client Assignments Error:', error.message)
        res.status(500).json({
            message: 'Failed to load completed assignments'
        })
    }
})

// Get User Notifications
app.get('/api/notifications/:userID/:userType', async (req, res) => {
    try {
        const { userID, userType } = req.params

        const request = new sql.Request()

        request.input('UserID', sql.Int, Number(userID))
        request.input('UserType', sql.VarChar(20), userType.toUpperCase())

        const result = await request.query(`
            SELECT *
            FROM Notification
            WHERE UserID = @UserID
            AND UserType = @UserType
            ORDER BY CreatedAt DESC
        `)

        res.json(result.recordset)

    } catch (error) {
        console.log('Notification Error:', error.message)
        res.status(500).json({
            message: 'Failed to load notifications'
        })
    }
})

// Mark Notification as Read
app.put('/api/notifications/:notificationID/read', async (req, res) => {
    try {
        const notificationID = Number(req.params.notificationID)

        if (!Number.isInteger(notificationID) || notificationID <= 0) {
            return res.status(400).json({
                message: 'Invalid Notification ID'
            })
        }

        const request = new sql.Request()

        request.input(
            'NotificationID',
            sql.Int,
            notificationID
        )

        await request.query(`
            UPDATE Notification
            SET IsRead = 1
            WHERE NotificationID = @NotificationID
        `)

        res.json({
            message: 'Notification marked as read'
        })

    } catch (error) {
        console.log('Mark Notification Error:', error.message)
        res.status(500).json({
            message: 'Failed to update notification'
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

