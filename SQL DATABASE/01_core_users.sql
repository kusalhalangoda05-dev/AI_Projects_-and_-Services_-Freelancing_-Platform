/* =====================================================================
   01_core_users.sql   |  Owner: Member 1
   Contains : Tables Freelancer, Client, Admin + sample data
   Run after: 00
   Order    : 00 -> 01 -> 02 -> 03 -> 04 -> 05 -> 06
   ===================================================================== */
USE [AIFreelancingDB]
GO
/****** Object:  Table [dbo].[Freelancer]    Script Date: 12/3/2026 6:27:25 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Freelancer](
	[FreelancerID] [int] IDENTITY(1,1) NOT NULL,
	[FullName] [varchar](100) NOT NULL,
	[Email] [varchar](100) NOT NULL,
	[Password] [varchar](255) NOT NULL,
	[Bio] [varchar](500) NULL,
	[ProfilePicture] [varchar](500) NULL,
PRIMARY KEY CLUSTERED 
(
	[FreelancerID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Client]    Script Date: 12/3/2026 6:27:25 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Client](
	[ClientID] [int] IDENTITY(1,1) NOT NULL,
	[FullName] [varchar](100) NOT NULL,
	[Email] [varchar](100) NOT NULL,
	[Password] [varchar](255) NOT NULL,
	[CompanyName] [varchar](100) NULL,
PRIMARY KEY CLUSTERED 
(
	[ClientID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Admin]    Script Date: 12/3/2026 6:27:25 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Admin](
	[AdminID] [int] IDENTITY(1,1) NOT NULL,
	[FullName] [varchar](100) NOT NULL,
	[Email] [varchar](100) NOT NULL,
	[Password] [varchar](255) NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[AdminID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
SET IDENTITY_INSERT [dbo].[Admin] ON 

INSERT [dbo].[Admin] ([AdminID], [FullName], [Email], [Password]) VALUES (1, N'System Administrator', N'admin@gmail.com', N'$2b$10$1M1JWmeSjr/PjQLKO.g5qevrLro2bDTDjDW5aNC6L5CR1ZRlwPJ/y')
SET IDENTITY_INSERT [dbo].[Admin] OFF
GO
SET IDENTITY_INSERT [dbo].[Client] ON 

INSERT [dbo].[Client] ([ClientID], [FullName], [Email], [Password], [CompanyName]) VALUES (1, N'Updated Test Client', N'updatedclient@example.com', N'$2b$10$83BmV0m8OBDEtdH.kyTaZ.bA4OgCAaBzVHzm2FSfm3IijhcDj9o0i', N'Updated Test Company')
INSERT [dbo].[Client] ([ClientID], [FullName], [Email], [Password], [CompanyName]) VALUES (2, N'Kasun Silva', N'kasun@egmail.com', N'$2b$10$3xcnME4hk31W2OU.B3Dt/uWiEWWI/nG4GASWW5.6ZZCn9s53BddVm', N'Digital Innovations')
INSERT [dbo].[Client] ([ClientID], [FullName], [Email], [Password], [CompanyName]) VALUES (3, N'Tharushi Fernando', N'tharushi@gmail.com', N'$2b$10$3yw7sNrc49Co07VcksYMnOyhnFgLWAVAOo7s98LJRelANStgm7WIy', N'Smart Technologies')
INSERT [dbo].[Client] ([ClientID], [FullName], [Email], [Password], [CompanyName]) VALUES (4, N'Nimal Perera', N'nimalp@gmail.com', N'$2b$10$JLOQDcdpdrK0a8.M3gYAUOS8Pd0Xa6KfNARelc.bBf4LODYu98lci', N'AI Solutions')
INSERT [dbo].[Client] ([ClientID], [FullName], [Email], [Password], [CompanyName]) VALUES (5, N'Amaya Silva', N'amaya@gmail.com', N'$2b$10$X1YRq3xK4Pjmr8XBMAJX/u3LIOVe2LD.sSEy3gunS4UZ1htqr/5Oa', N'Future Tech')
INSERT [dbo].[Client] ([ClientID], [FullName], [Email], [Password], [CompanyName]) VALUES (6, N'Ruwan Fernando', N'ruwan@gmail.com', N'$2b$10$Ud5M3DhVwVzdUCb3SLFuvOEMgKLXPk6v8SUOC9uRa3Qj93iNXAGsK', N'Digital Lanka')
INSERT [dbo].[Client] ([ClientID], [FullName], [Email], [Password], [CompanyName]) VALUES (7, N'Sanduni Perera', N'sanduni@gmail.com', N'$2b$10$5Mu/N0akbJVBo4KxuUpvEebtbknc7JjzHR9wIsfBPhfOyR8hCG0Hq', N'Smart Systems')
INSERT [dbo].[Client] ([ClientID], [FullName], [Email], [Password], [CompanyName]) VALUES (8, N'Chamath Jayasuriya', N'chamath@gmail.com', N'$2b$10$sBmcR8MsKvbWiFTWIz6OW.IHXyfkMipX3molDtu9Fq8crhkPbl8xi', N'Cloud Innovations')
INSERT [dbo].[Client] ([ClientID], [FullName], [Email], [Password], [CompanyName]) VALUES (9, N'Hasini Kumari', N'hasini@gmail.com', N'$2b$10$LGjQcsfwlG69P555T33NOeAH4cSCPv4hwAgSGZPp.UAWvgT25TPwa', N'Data Vision')
INSERT [dbo].[Client] ([ClientID], [FullName], [Email], [Password], [CompanyName]) VALUES (10, N'Dinesh Bandara', N'dinesh@gmail.com', N'$2b$10$djKfmRgGd941PGKt4h0.oOaCS5q793R1np/Cqudtu4VK0YJdtOV7C', N'Tech World')
INSERT [dbo].[Client] ([ClientID], [FullName], [Email], [Password], [CompanyName]) VALUES (14, N'ranjith', N'kk@gmail.com', N'$2b$10$4v2FsLHA.StoBGyYrgjWM.chsoYhUkm3nosUvGdTNaDORWbG.2/aK', NULL)
SET IDENTITY_INSERT [dbo].[Client] OFF
GO
SET IDENTITY_INSERT [dbo].[Freelancer] ON 

INSERT [dbo].[Freelancer] ([FreelancerID], [FullName], [Email], [Password], [Bio], [ProfilePicture]) VALUES (1, N'Amal Perera', N'amal@gmail.com', N'$2b$10$E0X1imvfZAFZz7XrU342Iu3GqMFKHZ9/jESMhzfzOTKDh2WnoGtwq', N'AI and Machine Learning Developer', NULL)
INSERT [dbo].[Freelancer] ([FreelancerID], [FullName], [Email], [Password], [Bio], [ProfilePicture]) VALUES (2, N'Nimal Silva', N'nimal@gmail.com', N'$2b$10$zgbSLTQk7MD.azroZ82hKelGCz5Mn.iNE2SmKZurXtaiq0LWz6ECu', N'Python and Data Science Developer', NULL)
INSERT [dbo].[Freelancer] ([FreelancerID], [FullName], [Email], [Password], [Bio], [ProfilePicture]) VALUES (3, N'Kamal Fernando', N'kamal@gmail.com', N'$2b$10$GqDwAzfBD.VoBQuBqa3SleZ5ffL2MMHlQQhbQbPszFzqq2hkgNBpi', N'Deep Learning Specialist', NULL)
INSERT [dbo].[Freelancer] ([FreelancerID], [FullName], [Email], [Password], [Bio], [ProfilePicture]) VALUES (4, N'Kasun Perera', N'kasun@gmail.com', N'$2b$10$ED40cu0mDrhENpG4eJH3gO7kyqk9hCUa7TPDVeQSSUax1VRLkrBDa', N'AI Developer', NULL)
INSERT [dbo].[Freelancer] ([FreelancerID], [FullName], [Email], [Password], [Bio], [ProfilePicture]) VALUES (5, N'Tharindu Silva', N'tharindu@gmail.com', N'$2b$10$stEzNaI/.Muxu5w1WQ4d0ePYbqw28ysRE3fpV.WrvWVdKliPJF4aa', N'Machine Learning Engineer', NULL)
INSERT [dbo].[Freelancer] ([FreelancerID], [FullName], [Email], [Password], [Bio], [ProfilePicture]) VALUES (6, N'Dilshan Fernando', N'dilshan@gmail.com', N'$2b$10$pDFasBKvw25ux8GkFJbWi.sAJVPvO1n.cK64BEnRilapphAtnOpm6', N'Data Scientist', NULL)
INSERT [dbo].[Freelancer] ([FreelancerID], [FullName], [Email], [Password], [Bio], [ProfilePicture]) VALUES (7, N'Nuwan Jayasuriya', N'nuwan@gmail.com', N'$2b$10$vn.tFoyVp7wgDeTRIajFL.d4mtGnGloxAR5rdDRCGVabzUO7CDhb6', N'Python Developer', NULL)
INSERT [dbo].[Freelancer] ([FreelancerID], [FullName], [Email], [Password], [Bio], [ProfilePicture]) VALUES (8, N'Ravindu Kumara', N'ravindu@gmail.com', N'$2b$10$Ovmvn5GAwTzNvVDAkmZrkepVjO3UszyvDSQabqFWuKhawsLOi8Vpi', N'Computer Vision Developer', NULL)
INSERT [dbo].[Freelancer] ([FreelancerID], [FullName], [Email], [Password], [Bio], [ProfilePicture]) VALUES (9, N'Isuru Bandara', N'isuru@gmail.com', N'$2b$10$yD3jfX/0uh/nivryv.Ique2WHqWmm735ZrXLNFqmIzWzjTdCXVlBi', N'NLP Developer', NULL)
INSERT [dbo].[Freelancer] ([FreelancerID], [FullName], [Email], [Password], [Bio], [ProfilePicture]) VALUES (10, N'Sahan Perera', N'sahan@gmail.com', N'$2b$10$LaDUpW.mcXWPB6hvXo6Spu2WLZkOQzhZCccMbqbMk/LU8imNOyA.e', N'Deep Learning Developer', NULL)
INSERT [dbo].[Freelancer] ([FreelancerID], [FullName], [Email], [Password], [Bio], [ProfilePicture]) VALUES (12, N'K.K.Halangoda', N'kusal.halangoda05@gmail.com', N'$2b$10$sVnzY9cB6mq/Mno4UtG9/..4SkrciDwKD2pGUV2lnVO/WSd18s.WC', N'good', NULL)
INSERT [dbo].[Freelancer] ([FreelancerID], [FullName], [Email], [Password], [Bio], [ProfilePicture]) VALUES (14, N'Rehan', N'rehan@gmail.com', N'$2b$10$.fUGZkdT3r1p63Riy.4fxOfS0bqnMqTILyzY21csNX56o3LeUpksa', N'i am best man', N'/uploads/profiles/1795891130577-262510434.jpg')
SET IDENTITY_INSERT [dbo].[Freelancer] OFF
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [UQ__Admin__A9D10534661E1667]    Script Date: 12/3/2026 6:27:25 PM ******/
ALTER TABLE [dbo].[Admin] ADD UNIQUE NONCLUSTERED 
(
	[Email] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [UQ__Client__A9D1053406F74176]    Script Date: 12/3/2026 6:27:25 PM ******/
ALTER TABLE [dbo].[Client] ADD UNIQUE NONCLUSTERED 
(
	[Email] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [UQ__Freelanc__A9D10534022E32EB]    Script Date: 12/3/2026 6:27:25 PM ******/
ALTER TABLE [dbo].[Freelancer] ADD UNIQUE NONCLUSTERED 
(
	[Email] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
