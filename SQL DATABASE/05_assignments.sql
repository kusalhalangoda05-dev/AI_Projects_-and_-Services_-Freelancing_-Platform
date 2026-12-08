USE [AIFreelancingDB]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Assignment](
	[AssignmentID] [int] IDENTITY(1,1) NOT NULL,
	[ProjectID] [int] NOT NULL,
	[FreelancerID] [int] NOT NULL,
	[AssignedDate] [date] NULL,
	[Status] [varchar](30) NULL,
PRIMARY KEY CLUSTERED 
(
	[AssignmentID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[AssignmentSubmission](
	[SubmissionID] [int] IDENTITY(1,1) NOT NULL,
	[AssignmentID] [int] NOT NULL,
	[SubmissionLink] [varchar](500) NOT NULL,
	[DeliveryMessage] [varchar](1000) NULL,
	[SubmittedDate] [datetime] NULL,
	[SubmissionStatus] [varchar](30) NULL,
	[DeliveryTitle] [nvarchar](200) NULL,
	[CompletedFeatures] [nvarchar](max) NULL,
	[TechnologiesUsed] [nvarchar](500) NULL,
	[AdditionalNotes] [nvarchar](1000) NULL,
	[ClientFeedback] [nvarchar](1000) NULL,
PRIMARY KEY CLUSTERED 
(
	[SubmissionID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
SET IDENTITY_INSERT [dbo].[Assignment] ON 

INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (1, 1, 1, CAST(N'2026-11-16' AS Date), N'COMPLETED')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (2, 2, 3, CAST(N'2026-11-16' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (3, 3, 2, CAST(N'2026-11-16' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (4, 4, 4, CAST(N'2026-11-17' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (5, 5, 5, CAST(N'2026-11-17' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (6, 6, 6, CAST(N'2026-11-17' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (7, 7, 7, CAST(N'2026-11-17' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (8, 8, 8, CAST(N'2026-11-17' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (9, 9, 9, CAST(N'2026-11-17' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (10, 10, 10, CAST(N'2026-11-17' AS Date), N'IN_PROGRESS')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (11, 1, 1, CAST(N'2026-11-17' AS Date), N'COMPLETED')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (12, 1013, 12, CAST(N'2026-11-21' AS Date), N'COMPLETED')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (13, 12, 12, CAST(N'2026-11-22' AS Date), N'COMPLETED')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (14, 1012, 12, CAST(N'2026-11-24' AS Date), N'COMPLETED')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (15, 1014, 12, CAST(N'2026-11-26' AS Date), N'COMPLETED')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (16, 1015, 12, CAST(N'2026-11-26' AS Date), N'COMPLETED')
INSERT [dbo].[Assignment] ([AssignmentID], [ProjectID], [FreelancerID], [AssignedDate], [Status]) VALUES (17, 1016, 14, CAST(N'2026-11-30' AS Date), N'IN_PROGRESS')
SET IDENTITY_INSERT [dbo].[Assignment] OFF
GO
SET IDENTITY_INSERT [dbo].[AssignmentSubmission] ON 

INSERT [dbo].[AssignmentSubmission] ([SubmissionID], [AssignmentID], [SubmissionLink], [DeliveryMessage], [SubmittedDate], [SubmissionStatus], [DeliveryTitle], [CompletedFeatures], [TechnologiesUsed], [AdditionalNotes], [ClientFeedback]) VALUES (1, 14, N'https://github.com/kusalhalangoda05-dev/-AR-Product-Showcase.git', N'you want to replace any probleme tell me', CAST(N'2026-11-25T00:22:27.140' AS DateTime), N'APPROVED', N'vehical managment em', N'completed all features', N'used advanced tech', N'kjdfskzfkfn', NULL)
INSERT [dbo].[AssignmentSubmission] ([SubmissionID], [AssignmentID], [SubmissionLink], [DeliveryMessage], [SubmittedDate], [SubmissionStatus], [DeliveryTitle], [CompletedFeatures], [TechnologiesUsed], [AdditionalNotes], [ClientFeedback]) VALUES (2, 13, N'https://github.com/kusalhalangoda05-dev/i-computers-frontend.git', NULL, CAST(N'2026-11-25T23:10:41.987' AS DateTime), N'APPROVED', N'dzfsdvz', N'srxgfggbx', N'bfg', NULL, NULL)
INSERT [dbo].[AssignmentSubmission] ([SubmissionID], [AssignmentID], [SubmissionLink], [DeliveryMessage], [SubmittedDate], [SubmissionStatus], [DeliveryTitle], [CompletedFeatures], [TechnologiesUsed], [AdditionalNotes], [ClientFeedback]) VALUES (3, 15, N'https://github.com/kusalhalangoda05-dev/-AR-Product-Showcase.git', N'sfagd', CAST(N'2026-11-26T15:00:24.820' AS DateTime), N'APPROVED', N'dajsdkjzbnkdbnd', N'sfafd', N'fdsfdseff', N'fsdagf', NULL)
INSERT [dbo].[AssignmentSubmission] ([SubmissionID], [AssignmentID], [SubmissionLink], [DeliveryMessage], [SubmittedDate], [SubmissionStatus], [DeliveryTitle], [CompletedFeatures], [TechnologiesUsed], [AdditionalNotes], [ClientFeedback]) VALUES (4, 16, N'https://github.com/kusalhalangoda05-dev/i-computers-backend.git', N'knknkn', CAST(N'2026-11-26T19:00:59.047' AS DateTime), N'APPROVED', N'hkukbh', N'jbkhkugku', N'jbjb,j', N'hlkkj,n', NULL)
SET IDENTITY_INSERT [dbo].[AssignmentSubmission] OFF
GO
ALTER TABLE [dbo].[Assignment] ADD  DEFAULT (getdate()) FOR [AssignedDate]
GO
ALTER TABLE [dbo].[Assignment] ADD  DEFAULT ('IN_PROGRESS') FOR [Status]
GO
ALTER TABLE [dbo].[AssignmentSubmission] ADD  DEFAULT (getdate()) FOR [SubmittedDate]
GO
ALTER TABLE [dbo].[AssignmentSubmission] ADD  DEFAULT ('SUBMITTED') FOR [SubmissionStatus]
GO
ALTER TABLE [dbo].[Assignment]  WITH CHECK ADD FOREIGN KEY([FreelancerID])
REFERENCES [dbo].[Freelancer] ([FreelancerID])
GO
ALTER TABLE [dbo].[Assignment]  WITH CHECK ADD FOREIGN KEY([ProjectID])
REFERENCES [dbo].[Project] ([ProjectID])
GO
ALTER TABLE [dbo].[AssignmentSubmission]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentSubmission_Assignment] FOREIGN KEY([AssignmentID])
REFERENCES [dbo].[Assignment] ([AssignmentID])
GO
ALTER TABLE [dbo].[AssignmentSubmission] CHECK CONSTRAINT [FK_AssignmentSubmission_Assignment]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[sp_GetFreelancerAssignments]
    @FreelancerID INT
AS
BEGIN
    SELECT
        F.FreelancerID,
        F.FullName,
        P.ProjectTitle,
        A.AssignmentID,
        A.AssignedDate,
        A.Status AS AssignmentStatus,
        PY.Amount,
        PY.PaymentStatus
    FROM Freelancer F
    INNER JOIN Assignment A
        ON F.FreelancerID = A.FreelancerID
    INNER JOIN Project P
        ON A.ProjectID = P.ProjectID
    LEFT JOIN Payment PY
        ON A.AssignmentID = PY.AssignmentID
    WHERE F.FreelancerID = @FreelancerID;
END;
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[trg_UpdateProjectStatus]
ON [dbo].[Assignment]
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE P
    SET P.Status =
        CASE
            WHEN EXISTS (
                SELECT 1
                FROM dbo.Assignment A
                WHERE A.ProjectID = P.ProjectID
                  AND UPPER(A.Status) <> 'COMPLETED'
            )
            THEN 'IN_PROGRESS'
            ELSE 'COMPLETED'
        END
    FROM dbo.Project P
    WHERE P.ProjectID IN (
        SELECT ProjectID FROM inserted
    );
END;
GO
ALTER TABLE [dbo].[Assignment] ENABLE TRIGGER [trg_UpdateProjectStatus]
GO
