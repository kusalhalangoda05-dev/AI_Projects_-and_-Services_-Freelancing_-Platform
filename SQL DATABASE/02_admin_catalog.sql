USE [AIFreelancingDB]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[AISkill](
	[SkillID] [int] IDENTITY(1,1) NOT NULL,
	[SkillName] [varchar](100) NOT NULL,
	[Description] [varchar](500) NULL,
PRIMARY KEY CLUSTERED 
(
	[SkillID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[AIService](
	[ServiceID] [int] IDENTITY(1,1) NOT NULL,
	[ServiceName] [varchar](100) NOT NULL,
	[Description] [varchar](500) NULL,
PRIMARY KEY CLUSTERED 
(
	[ServiceID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ActivityLog](
	[ActivityID] [int] IDENTITY(1,1) NOT NULL,
	[AdminID] [int] NULL,
	[ActionType] [varchar](50) NOT NULL,
	[Description] [varchar](500) NOT NULL,
	[CreatedAt] [datetime] NULL,
PRIMARY KEY CLUSTERED 
(
	[ActivityID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
SET IDENTITY_INSERT [dbo].[ActivityLog] ON 

INSERT [dbo].[ActivityLog] ([ActivityID], [AdminID], [ActionType], [Description], [CreatedAt]) VALUES (1, 1, N'ADD SERVICE', N'Added new AI Service: AI Testing Service', CAST(N'2026-12-01T13:51:48.083' AS DateTime))
INSERT [dbo].[ActivityLog] ([ActivityID], [AdminID], [ActionType], [Description], [CreatedAt]) VALUES (2, 1, N'ADD SKILL', N'Added new AI Skill: jbjhchc', CAST(N'2026-12-01T14:02:40.153' AS DateTime))
INSERT [dbo].[ActivityLog] ([ActivityID], [AdminID], [ActionType], [Description], [CreatedAt]) VALUES (3, 1, N'DELETE SKILL', N'Deleted AI Skill ID: 14', CAST(N'2026-12-01T14:10:32.903' AS DateTime))
INSERT [dbo].[ActivityLog] ([ActivityID], [AdminID], [ActionType], [Description], [CreatedAt]) VALUES (4, 1, N'UPDATE SERVICE', N'Updated AI Service: Updated AI Service', CAST(N'2026-12-01T22:56:23.897' AS DateTime))
INSERT [dbo].[ActivityLog] ([ActivityID], [AdminID], [ActionType], [Description], [CreatedAt]) VALUES (5, 1, N'DELETE SERVICE', N'Deleted AI Service ID: 8', CAST(N'2026-12-01T23:03:32.307' AS DateTime))
INSERT [dbo].[ActivityLog] ([ActivityID], [AdminID], [ActionType], [Description], [CreatedAt]) VALUES (6, 1, N'UPDATE USER', N'Updated client user ID: 1', CAST(N'2026-12-01T23:07:13.227' AS DateTime))
INSERT [dbo].[ActivityLog] ([ActivityID], [AdminID], [ActionType], [Description], [CreatedAt]) VALUES (7, 1, N'DELETE USER', N'Deleted freelancer user ID: 13', CAST(N'2026-12-01T23:13:17.550' AS DateTime))
SET IDENTITY_INSERT [dbo].[ActivityLog] OFF
GO
SET IDENTITY_INSERT [dbo].[AIService] ON 

INSERT [dbo].[AIService] ([ServiceID], [ServiceName], [Description]) VALUES (1, N'Updated AI Service', N'Updated service description')
INSERT [dbo].[AIService] ([ServiceID], [ServiceName], [Description]) VALUES (2, N'AI Model Development', N'Creating and training AI models')
INSERT [dbo].[AIService] ([ServiceID], [ServiceName], [Description]) VALUES (3, N'Image Recognition', N'Developing image recognition solutions')
INSERT [dbo].[AIService] ([ServiceID], [ServiceName], [Description]) VALUES (4, N'Data Analytics', N'Analyzing data and generating insights')
INSERT [dbo].[AIService] ([ServiceID], [ServiceName], [Description]) VALUES (5, N'AI Automation', N'Automating tasks using artificial intelligence')
INSERT [dbo].[AIService] ([ServiceID], [ServiceName], [Description]) VALUES (6, N'AI Voice Assistant', N'Developing intelligent voice assistants')
INSERT [dbo].[AIService] ([ServiceID], [ServiceName], [Description]) VALUES (7, N'Predictive Maintenance', N'Predicting equipment maintenance needs')
INSERT [dbo].[AIService] ([ServiceID], [ServiceName], [Description]) VALUES (9, N'Text Summarization', N'Automatically summarizing text documents')
INSERT [dbo].[AIService] ([ServiceID], [ServiceName], [Description]) VALUES (10, N'Fraud Detection', N'Detecting suspicious activities using AI')
INSERT [dbo].[AIService] ([ServiceID], [ServiceName], [Description]) VALUES (12, N'AI photo Processing', N'Processing and managing data using AI technologies')
INSERT [dbo].[AIService] ([ServiceID], [ServiceName], [Description]) VALUES (14, N'AI Testing Service', N'Testing Activity Log feature')
SET IDENTITY_INSERT [dbo].[AIService] OFF
GO
SET IDENTITY_INSERT [dbo].[AISkill] ON 

INSERT [dbo].[AISkill] ([SkillID], [SkillName], [Description]) VALUES (1, N'Machine Learning', N'Developing machine learning models and algorithms')
INSERT [dbo].[AISkill] ([SkillID], [SkillName], [Description]) VALUES (2, N'Deep Learning', N'Building deep neural networks')
INSERT [dbo].[AISkill] ([SkillID], [SkillName], [Description]) VALUES (3, N'Natural Language Processing', N'Processing and understanding human language')
INSERT [dbo].[AISkill] ([SkillID], [SkillName], [Description]) VALUES (4, N'Computer Vision', N'Image and video recognition')
INSERT [dbo].[AISkill] ([SkillID], [SkillName], [Description]) VALUES (5, N'Data Science', N'Data analysis and predictive modelling')
INSERT [dbo].[AISkill] ([SkillID], [SkillName], [Description]) VALUES (7, N'Reinforcement Learning', N'Training AI agents using rewards')
INSERT [dbo].[AISkill] ([SkillID], [SkillName], [Description]) VALUES (8, N'Robotics', N'Developing intelligent robotic systems')
INSERT [dbo].[AISkill] ([SkillID], [SkillName], [Description]) VALUES (9, N'Speech Recognition', N'Converting speech into text')
INSERT [dbo].[AISkill] ([SkillID], [SkillName], [Description]) VALUES (10, N'Predictive Analytics', N'Predicting future trends using data')
INSERT [dbo].[AISkill] ([SkillID], [SkillName], [Description]) VALUES (11, N'Generative AI', NULL)
SET IDENTITY_INSERT [dbo].[AISkill] OFF
GO
SET ANSI_PADDING ON
GO

ALTER TABLE [dbo].[AIService] ADD UNIQUE NONCLUSTERED 
(
	[ServiceName] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO

ALTER TABLE [dbo].[AISkill] ADD UNIQUE NONCLUSTERED 
(
	[SkillName] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
ALTER TABLE [dbo].[ActivityLog] ADD  DEFAULT (getdate()) FOR [CreatedAt]
GO
