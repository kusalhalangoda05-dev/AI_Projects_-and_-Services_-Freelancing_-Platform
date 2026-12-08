USE [AIFreelancingDB]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Notification](
	[NotificationID] [int] IDENTITY(1,1) NOT NULL,
	[UserID] [int] NOT NULL,
	[UserType] [varchar](20) NOT NULL,
	[Title] [varchar](150) NOT NULL,
	[Message] [varchar](500) NOT NULL,
	[IsRead] [bit] NOT NULL,
	[CreatedAt] [datetime] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[NotificationID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Payment](
	[PaymentID] [int] IDENTITY(1,1) NOT NULL,
	[AssignmentID] [int] NOT NULL,
	[Amount] [decimal](10, 2) NOT NULL,
	[PaymentDate] [date] NULL,
	[PaymentStatus] [varchar](30) NULL,
PRIMARY KEY CLUSTERED 
(
	[PaymentID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Review](
	[ReviewID] [int] IDENTITY(1,1) NOT NULL,
	[AssignmentID] [int] NOT NULL,
	[ReviewerType] [varchar](20) NOT NULL,
	[Rating] [int] NOT NULL,
	[Comment] [varchar](500) NULL,
	[ReviewDate] [date] NULL,
PRIMARY KEY CLUSTERED 
(
	[ReviewID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
SET IDENTITY_INSERT [dbo].[Notification] ON 

INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (1, 1, N'CLIENT', N'Welcome Notification', N'Your notification system is working successfully!', 0, CAST(N'2026-11-22T22:21:10.130' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (2, 14, N'CLIENT', N'Welcome Notification', N'Your notification system is working successfully!', 1, CAST(N'2026-11-22T22:23:21.760' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (3, 14, N'CLIENT', N'Welcome Notification', N'Your notification system is working successfully!', 1, CAST(N'2026-11-22T22:29:42.933' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (4, 12, N'FREELANCER', N'New Notification', N'This is a test notification for freelancer!', 1, CAST(N'2026-11-22T23:12:05.097' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (5, 1, N'CLIENT', N'New Proposal Received', N'A freelancer has submitted a proposal for your project: AI Chatbot Development', 0, CAST(N'2026-11-22T23:24:05.250' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (6, 14, N'CLIENT', N'New Proposal Received', N'A freelancer has submitted a proposal for your project: vehicel', 1, CAST(N'2026-11-22T23:29:15.220' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (7, 2, N'CLIENT', N'New Proposal Received', N'A freelancer has submitted a proposal for your project: Image Recognition System', 0, CAST(N'2026-11-22T23:30:39.570' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (8, 14, N'CLIENT', N'New Proposal Received', N'A freelancer has submitted a proposal for your project: grapich design', 1, CAST(N'2026-11-22T23:34:50.603' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (9, 12, N'FREELANCER', N'Proposal Accepted', N'Your proposal for grapich design has been accepted.', 1, CAST(N'2026-11-22T23:35:15.883' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (10, 12, N'FREELANCER', N'Proposal Rejected', N'Your proposal for vehicel has been rejected.', 1, CAST(N'2026-11-22T23:35:17.107' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (11, 12, N'FREELANCER', N'Payment Received', N'Your payment for phone shope web page has been completed.', 1, CAST(N'2026-11-24T19:39:00.540' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (12, 14, N'CLIENT', N'Payment Successful', N'Your payment for phone shope web page was completed successfully.', 1, CAST(N'2026-11-24T19:39:00.550' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (13, 14, N'CLIENT', N'New Proposal Received', N'A freelancer has submitted a proposal for your project: vehicel', 1, CAST(N'2026-11-24T22:11:28.250' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (14, 12, N'FREELANCER', N'Proposal Accepted', N'Your proposal for vehicel has been accepted.', 1, CAST(N'2026-11-24T22:14:15.447' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (15, 12, N'FREELANCER', N'Project Delivery Approved', N'Your project delivery has been approved by the client.', 1, CAST(N'2026-11-25T22:38:55.767' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (16, 12, N'FREELANCER', N'Project Delivery Approved', N'Your project delivery has been approved by the client.', 1, CAST(N'2026-11-25T23:14:49.220' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (17, 14, N'CLIENT', N'New Proposal Received', N'A freelancer has submitted a proposal for your project: bag web', 1, CAST(N'2026-11-26T14:58:34.577' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (18, 12, N'FREELANCER', N'Proposal Accepted', N'Your proposal for bag web has been accepted.', 1, CAST(N'2026-11-26T14:59:07.663' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (19, 12, N'FREELANCER', N'Project Delivery Approved', N'Your project delivery has been approved by the client.', 1, CAST(N'2026-11-26T15:02:46.350' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (20, 14, N'CLIENT', N'New Proposal Received', N'A freelancer has submitted a proposal for your project: gym system', 1, CAST(N'2026-11-26T18:59:03.053' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (21, 12, N'FREELANCER', N'Proposal Accepted', N'Your proposal for gym system has been accepted.', 1, CAST(N'2026-11-26T18:59:35.900' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (22, 12, N'FREELANCER', N'Project Delivery Approved', N'Your project delivery has been approved by the client.', 1, CAST(N'2026-11-26T19:01:51.660' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (23, 14, N'CLIENT', N'New Proposal Received', N'A freelancer has submitted a proposal for your project: hardware website', 1, CAST(N'2026-11-30T00:01:31.617' AS DateTime))
INSERT [dbo].[Notification] ([NotificationID], [UserID], [UserType], [Title], [Message], [IsRead], [CreatedAt]) VALUES (24, 14, N'FREELANCER', N'Proposal Accepted', N'Your proposal for hardware website has been accepted.', 0, CAST(N'2026-11-30T13:18:02.053' AS DateTime))
SET IDENTITY_INSERT [dbo].[Notification] OFF
GO
SET IDENTITY_INSERT [dbo].[Payment] ON 

INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (1, 1, CAST(45000.00 AS Decimal(10, 2)), NULL, N'PAID')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (2, 2, CAST(70000.00 AS Decimal(10, 2)), NULL, N'PENDING')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (3, 3, CAST(55000.00 AS Decimal(10, 2)), NULL, N'PENDING')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (4, 4, CAST(80000.00 AS Decimal(10, 2)), CAST(N'2026-11-17' AS Date), N'PENDING')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (5, 5, CAST(90000.00 AS Decimal(10, 2)), CAST(N'2026-11-17' AS Date), N'PENDING')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (6, 6, CAST(60000.00 AS Decimal(10, 2)), CAST(N'2026-11-17' AS Date), N'PENDING')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (7, 7, CAST(70000.00 AS Decimal(10, 2)), CAST(N'2026-11-17' AS Date), N'PENDING')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (8, 8, CAST(50000.00 AS Decimal(10, 2)), CAST(N'2026-11-17' AS Date), N'PENDING')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (9, 9, CAST(85000.00 AS Decimal(10, 2)), CAST(N'2026-11-17' AS Date), N'PENDING')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (10, 10, CAST(65000.00 AS Decimal(10, 2)), CAST(N'2026-11-17' AS Date), N'PENDING')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (18, 12, CAST(45000.00 AS Decimal(10, 2)), CAST(N'2026-11-24' AS Date), N'PAID')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (19, 11, CAST(45000.00 AS Decimal(10, 2)), CAST(N'2026-11-23' AS Date), N'PAID')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (20, 13, CAST(6000.00 AS Decimal(10, 2)), CAST(N'2026-11-26' AS Date), N'PAID')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (21, 14, CAST(8000.00 AS Decimal(10, 2)), CAST(N'2026-11-26' AS Date), N'PAID')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (22, 15, CAST(10000.00 AS Decimal(10, 2)), CAST(N'2026-11-26' AS Date), N'PAID')
INSERT [dbo].[Payment] ([PaymentID], [AssignmentID], [Amount], [PaymentDate], [PaymentStatus]) VALUES (23, 16, CAST(2000.00 AS Decimal(10, 2)), CAST(N'2026-11-26' AS Date), N'PAID')
SET IDENTITY_INSERT [dbo].[Payment] OFF
GO
SET IDENTITY_INSERT [dbo].[Review] ON 

INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (1, 1, N'CLIENT', 5, N'Excellent work and communication.', CAST(N'2026-11-16' AS Date))
INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (2, 2, N'CLIENT', 4, N'Good quality image recognition solution.', CAST(N'2026-11-16' AS Date))
INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (3, 3, N'CLIENT', 5, N'Very useful sales prediction model.', CAST(N'2026-11-16' AS Date))
INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (4, 4, N'CLIENT', 5, N'Excellent AI chatbot development.', CAST(N'2026-11-17' AS Date))
INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (5, 5, N'CLIENT', 4, N'Good image recognition solution.', CAST(N'2026-11-17' AS Date))
INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (6, 6, N'CLIENT', 5, N'Very accurate prediction model.', CAST(N'2026-11-17' AS Date))
INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (7, 7, N'CLIENT', 4, N'Good recommendation system.', CAST(N'2026-11-17' AS Date))
INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (8, 8, N'CLIENT', 5, N'Excellent NLP implementation.', CAST(N'2026-11-17' AS Date))
INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (9, 9, N'CLIENT', 4, N'Good computer vision project.', CAST(N'2026-11-17' AS Date))
INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (10, 10, N'CLIENT', 5, N'Excellent data analytics dashboard.', CAST(N'2026-11-17' AS Date))
INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (11, 12, N'CLIENT', 4, N'good work', CAST(N'2026-11-22' AS Date))
INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (12, 15, N'CLIENT', 5, N'good', CAST(N'2026-11-26' AS Date))
INSERT [dbo].[Review] ([ReviewID], [AssignmentID], [ReviewerType], [Rating], [Comment], [ReviewDate]) VALUES (13, 14, N'CLIENT', 5, N'good work', CAST(N'2026-11-26' AS Date))
SET IDENTITY_INSERT [dbo].[Review] OFF
GO

CREATE UNIQUE NONCLUSTERED INDEX [UX_Payment_AssignmentID] ON [dbo].[Payment]
(
	[AssignmentID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
ALTER TABLE [dbo].[Notification] ADD  DEFAULT ((0)) FOR [IsRead]
GO
ALTER TABLE [dbo].[Notification] ADD  DEFAULT (getdate()) FOR [CreatedAt]
GO
ALTER TABLE [dbo].[Payment] ADD  DEFAULT ('PENDING') FOR [PaymentStatus]
GO
ALTER TABLE [dbo].[Review] ADD  DEFAULT (getdate()) FOR [ReviewDate]
GO
ALTER TABLE [dbo].[Payment]  WITH CHECK ADD FOREIGN KEY([AssignmentID])
REFERENCES [dbo].[Assignment] ([AssignmentID])
GO
ALTER TABLE [dbo].[Review]  WITH CHECK ADD FOREIGN KEY([AssignmentID])
REFERENCES [dbo].[Assignment] ([AssignmentID])
GO
ALTER TABLE [dbo].[Review]  WITH CHECK ADD CHECK  (([Rating]>=(1) AND [Rating]<=(5)))
GO
ALTER TABLE [dbo].[Review]  WITH CHECK ADD CHECK  (([ReviewerType]='FREELANCER' OR [ReviewerType]='CLIENT'))
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TRIGGER [dbo].[trg_UpdateAssignmentStatus]
ON [dbo].[Payment]
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE A
    SET A.Status = 'COMPLETED'
    FROM dbo.Assignment A
    INNER JOIN inserted I
        ON A.AssignmentID = I.AssignmentID
    WHERE I.PaymentStatus = 'PAID';

    UPDATE P
    SET P.Status = 'COMPLETED'
    FROM dbo.Project P
    WHERE EXISTS (
        SELECT 1
        FROM inserted I
        INNER JOIN dbo.Assignment A
            ON I.AssignmentID = A.AssignmentID
        WHERE A.ProjectID = P.ProjectID
    )
    AND NOT EXISTS (
        SELECT 1
        FROM dbo.Assignment A
        WHERE A.ProjectID = P.ProjectID
        AND A.Status <> 'COMPLETED'
    );
END;
GO
ALTER TABLE [dbo].[Payment] ENABLE TRIGGER [trg_UpdateAssignmentStatus]
GO
