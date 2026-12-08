USE [AIFreelancingDB]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[FreelancerService](
	[FreelancerID] [int] NOT NULL,
	[ServiceID] [int] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[FreelancerID] ASC,
	[ServiceID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[FreelancerSkill](
	[FreelancerID] [int] NOT NULL,
	[SkillID] [int] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[FreelancerID] ASC,
	[SkillID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (1, 1)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (1, 5)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (2, 2)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (2, 4)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (3, 2)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (3, 3)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (4, 1)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (5, 2)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (6, 3)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (7, 4)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (8, 5)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (9, 6)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (10, 7)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (12, 3)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (12, 5)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (12, 6)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (12, 7)
INSERT [dbo].[FreelancerService] ([FreelancerID], [ServiceID]) VALUES (12, 14)
GO
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (1, 1)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (1, 3)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (2, 1)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (2, 5)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (3, 2)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (3, 4)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (4, 1)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (5, 2)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (6, 3)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (7, 4)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (8, 5)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (9, 7)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (10, 8)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (14, 2)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (14, 3)
INSERT [dbo].[FreelancerSkill] ([FreelancerID], [SkillID]) VALUES (14, 5)
GO
ALTER TABLE [dbo].[FreelancerService]  WITH CHECK ADD FOREIGN KEY([FreelancerID])
REFERENCES [dbo].[Freelancer] ([FreelancerID])
GO
ALTER TABLE [dbo].[FreelancerService]  WITH CHECK ADD FOREIGN KEY([ServiceID])
REFERENCES [dbo].[AIService] ([ServiceID])
GO
ALTER TABLE [dbo].[FreelancerSkill]  WITH CHECK ADD FOREIGN KEY([FreelancerID])
REFERENCES [dbo].[Freelancer] ([FreelancerID])
GO
ALTER TABLE [dbo].[FreelancerSkill]  WITH CHECK ADD FOREIGN KEY([SkillID])
REFERENCES [dbo].[AISkill] ([SkillID])
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE VIEW [dbo].[vw_FreelancerDetails]
AS
SELECT
    F.FreelancerID,
    F.FullName,
    F.Email,
    S.SkillName,
    SV.ServiceName
FROM Freelancer F
LEFT JOIN FreelancerSkill FS
    ON F.FreelancerID = FS.FreelancerID
LEFT JOIN AISkill S
    ON FS.SkillID = S.SkillID
LEFT JOIN FreelancerService FSV
    ON F.FreelancerID = FSV.FreelancerID
LEFT JOIN AIService SV
    ON FSV.ServiceID = SV.ServiceID;
GO
