
USE [AIFreelancingDB]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Project](
	[ProjectID] [int] IDENTITY(1,1) NOT NULL,
	[ClientID] [int] NOT NULL,
	[ProjectTitle] [varchar](150) NOT NULL,
	[Description] [varchar](1000) NULL,
	[Budget] [decimal](10, 2) NULL,
	[Deadline] [date] NULL,
	[Status] [varchar](30) NULL,
PRIMARY KEY CLUSTERED 
(
	[ProjectID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ProjectRequirement](
	[ProjectID] [int] NOT NULL,
	[SkillID] [int] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[ProjectID] ASC,
	[SkillID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Proposal](
	[ProposalID] [int] IDENTITY(1,1) NOT NULL,
	[ProjectID] [int] NOT NULL,
	[FreelancerID] [int] NOT NULL,
	[ProposedAmount] [decimal](10, 2) NOT NULL,
	[CoverLetter] [varchar](1000) NULL,
	[Status] [varchar](30) NULL,
PRIMARY KEY CLUSTERED 
(
	[ProposalID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
SET IDENTITY_INSERT [dbo].[Project] ON 

INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (1, 1, N'AI Chatbot Development', N'Develop an intelligent chatbot for customer support', CAST(50000.00 AS Decimal(10, 2)), CAST(N'2026-12-30' AS Date), N'COMPLETED')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (2, 2, N'Image Recognition System', N'Develop an AI system for image classification', CAST(75000.00 AS Decimal(10, 2)), CAST(N'2027-01-15' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (3, 3, N'Sales Prediction Model', N'Build a machine learning model to predict sales', CAST(60000.00 AS Decimal(10, 2)), CAST(N'2027-01-20' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (4, 4, N'AI Chatbot for Banking', N'Develop an AI chatbot for banking services', CAST(85000.00 AS Decimal(10, 2)), CAST(N'2027-02-10' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (5, 5, N'Image Recognition System', N'Build an image recognition application', CAST(95000.00 AS Decimal(10, 2)), CAST(N'2027-02-15' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (6, 6, N'Sales Prediction System', N'Predict future sales using machine learning', CAST(65000.00 AS Decimal(10, 2)), CAST(N'2027-02-20' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (7, 7, N'AI Recommendation System', N'Develop a product recommendation system', CAST(75000.00 AS Decimal(10, 2)), CAST(N'2027-02-25' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (8, 8, N'Customer Sentiment Analysis', N'Analyze customer feedback using NLP', CAST(55000.00 AS Decimal(10, 2)), CAST(N'2027-03-01' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (9, 9, N'Face Recognition System', N'Develop a computer vision solution', CAST(90000.00 AS Decimal(10, 2)), CAST(N'2027-03-05' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (10, 10, N'Data Analytics Dashboard', N'Create an AI-powered analytics dashboard', CAST(70000.00 AS Decimal(10, 2)), CAST(N'2027-03-10' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (11, 14, N'web cloth', N'cloth product', CAST(500.00 AS Decimal(10, 2)), CAST(N'2026-11-20' AS Date), N'OPEN')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (12, 14, N'grapich design', N'kjns jk fks s', CAST(1000.00 AS Decimal(10, 2)), CAST(N'2026-12-11' AS Date), N'COMPLETED')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (1012, 14, N'vehicel', N'ilsfnnn', CAST(100.00 AS Decimal(10, 2)), CAST(N'2026-12-12' AS Date), N'COMPLETED')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (1013, 14, N'phone shope web page', N'online perachers mobile accssories ', CAST(300.00 AS Decimal(10, 2)), CAST(N'2026-12-09' AS Date), N'COMPLETED')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (1014, 14, N'bag web', N'j dkjNkdjsn', CAST(7000.00 AS Decimal(10, 2)), CAST(N'2026-12-10' AS Date), N'COMPLETED')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (1015, 14, N'gym system', N'lsknkdnfkfn', CAST(2000.00 AS Decimal(10, 2)), CAST(N'2026-12-12' AS Date), N'COMPLETED')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (1016, 14, N'hardware website', N'all hadware equements enrrolls this site', CAST(5000.00 AS Decimal(10, 2)), CAST(N'2026-12-12' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Project] ([ProjectID], [ClientID], [ProjectTitle], [Description], [Budget], [Deadline], [Status]) VALUES (1017, 14, N'rsdgfasdgg', N'aregvsvgasvasvsfaf', CAST(5000.00 AS Decimal(10, 2)), CAST(N'2027-01-04' AS Date), N'OPEN')
SET IDENTITY_INSERT [dbo].[Project] OFF
GO
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (1, 1)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (1, 3)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (2, 2)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (2, 4)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (3, 1)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (3, 5)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (4, 7)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (5, 8)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (6, 9)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (7, 10)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (8, 11)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (9, 4)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (10, 5)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (1017, 1)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (1017, 7)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (1017, 8)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (1017, 9)
INSERT [dbo].[ProjectRequirement] ([ProjectID], [SkillID]) VALUES (1017, 11)
GO
SET IDENTITY_INSERT [dbo].[Proposal] ON 

INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (1, 1, 1, CAST(45000.00 AS Decimal(10, 2)), N'I can develop an intelligent customer support chatbot.', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (2, 2, 3, CAST(70000.00 AS Decimal(10, 2)), N'I can build an accurate image recognition system.', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (3, 3, 2, CAST(55000.00 AS Decimal(10, 2)), N'I can develop a sales prediction model using machine learning.', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (4, 4, 4, CAST(80000.00 AS Decimal(10, 2)), N'I can develop an AI chatbot for banking.', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (5, 5, 5, CAST(90000.00 AS Decimal(10, 2)), N'I have experience in image recognition.', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (6, 6, 6, CAST(60000.00 AS Decimal(10, 2)), N'I can build a sales prediction model.', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (7, 7, 7, CAST(70000.00 AS Decimal(10, 2)), N'I can create an AI recommendation system.', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (8, 8, 8, CAST(50000.00 AS Decimal(10, 2)), N'I have NLP and sentiment analysis skills.', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (9, 9, 9, CAST(85000.00 AS Decimal(10, 2)), N'I can develop a computer vision solution.', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (10, 10, 10, CAST(65000.00 AS Decimal(10, 2)), N'I can build a data analytics dashboard.', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (11, 11, 12, CAST(600.00 AS Decimal(10, 2)), N'hellohkfhgsxefvs', N'REJECTED')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (12, 2, 12, CAST(6000.01 AS Decimal(10, 2)), N'image genrate by me ', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (1012, 1013, 12, CAST(300.00 AS Decimal(10, 2)), N'i can collect best ', N'ACCEPTED')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (1013, 1, 12, CAST(4500.00 AS Decimal(10, 2)), N'mdkmlasd', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (1014, 1012, 12, CAST(900.00 AS Decimal(10, 2)), N'nkjkk jk', N'REJECTED')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (1015, 2, 12, CAST(990.00 AS Decimal(10, 2)), N'nkjnkjb', N'PENDING')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (1016, 12, 12, CAST(6000.00 AS Decimal(10, 2)), N'kdjas kjf kjwf ', N'ACCEPTED')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (1017, 1012, 12, CAST(8000.00 AS Decimal(10, 2)), N'i want complitly gerat project', N'ACCEPTED')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (1018, 1014, 12, CAST(10000.00 AS Decimal(10, 2)), N'skdbfdkfbkdzfkd', N'ACCEPTED')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (1019, 1015, 12, CAST(2000.00 AS Decimal(10, 2)), N'jjyvjjhvjhv', N'ACCEPTED')
INSERT [dbo].[Proposal] ([ProposalID], [ProjectID], [FreelancerID], [ProposedAmount], [CoverLetter], [Status]) VALUES (1020, 1016, 14, CAST(4500.00 AS Decimal(10, 2)), N'i created good one', N'ACCEPTED')
SET IDENTITY_INSERT [dbo].[Proposal] OFF
GO
ALTER TABLE [dbo].[Project] ADD  DEFAULT ('OPEN') FOR [Status]
GO
ALTER TABLE [dbo].[Proposal] ADD  DEFAULT ('PENDING') FOR [Status]
GO
ALTER TABLE [dbo].[Project]  WITH CHECK ADD FOREIGN KEY([ClientID])
REFERENCES [dbo].[Client] ([ClientID])
GO
ALTER TABLE [dbo].[ProjectRequirement]  WITH CHECK ADD FOREIGN KEY([ProjectID])
REFERENCES [dbo].[Project] ([ProjectID])
GO
ALTER TABLE [dbo].[ProjectRequirement]  WITH CHECK ADD FOREIGN KEY([SkillID])
REFERENCES [dbo].[AISkill] ([SkillID])
GO
ALTER TABLE [dbo].[Proposal]  WITH CHECK ADD FOREIGN KEY([FreelancerID])
REFERENCES [dbo].[Freelancer] ([FreelancerID])
GO
ALTER TABLE [dbo].[Proposal]  WITH CHECK ADD FOREIGN KEY([ProjectID])
REFERENCES [dbo].[Project] ([ProjectID])
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[fn_GetAverageProjectBudget]()
RETURNS DECIMAL(18,2)
AS
BEGIN
    DECLARE @AverageBudget DECIMAL(18,2);

    SELECT @AverageBudget = AVG(Budget)
    FROM Project;

    RETURN @AverageBudget;
END;
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE FUNCTION [dbo].[fn_GetClientProjectCount]
(
    @ClientID INT
)
RETURNS INT
AS
BEGIN
    DECLARE @TotalProjects INT;

    SELECT @TotalProjects = COUNT(*)
    FROM Project
    WHERE ClientID = @ClientID;

    RETURN @TotalProjects;
END;
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE VIEW [dbo].[vw_ProjectDetails]
AS
SELECT
    P.ProjectID,
    P.ProjectTitle,
    C.FullName AS ClientName,
    C.CompanyName,
    P.Budget,
    P.Deadline,
    P.Status
FROM Project P
INNER JOIN Client C
    ON P.ClientID = C.ClientID
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[sp_GetProjectsByClient]
    @ClientID INT
AS
BEGIN
    SELECT
        ProjectID,
        ProjectTitle,
        Budget,
        Deadline,
        Status
    FROM Project
    WHERE ClientID = @ClientID;
END;
GO
