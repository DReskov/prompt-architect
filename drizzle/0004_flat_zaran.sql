CREATE TABLE `brandKits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`primaryColor` varchar(20),
	`secondaryColor` varchar(20),
	`accentColor` varchar(20),
	`colorPalette` text,
	`photographyStyle` varchar(100),
	`moodKeywords` text,
	`lightingPreference` varchar(255),
	`brandTone` varchar(100),
	`targetAudience` varchar(255),
	`isDefault` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `brandKits_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cameraAngles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`promptSnippet` text NOT NULL,
	`category` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cameraAngles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `characterDNA` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`faceShape` varchar(100),
	`skinTone` varchar(100),
	`eyeColor` varchar(50),
	`eyeShape` varchar(100),
	`hairColor` varchar(100),
	`hairStyle` varchar(255),
	`hairLength` varchar(100),
	`bodyType` varchar(100),
	`height` varchar(50),
	`distinctiveFeatures` text,
	`primaryImageUrl` varchar(512),
	`additionalImages` text,
	`generatedDNAClause` text,
	`isDefault` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `characterDNA_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `expressions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`promptSnippet` text NOT NULL,
	`intensity` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `expressions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `favoritePoses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`poseId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `favoritePoses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `negativePrompts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`category` varchar(100),
	`content` text NOT NULL,
	`isBuiltIn` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `negativePrompts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `outfitLibrary` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`category` varchar(100),
	`description` text NOT NULL,
	`topDescription` text,
	`bottomDescription` text,
	`footwear` text,
	`accessories` text,
	`season` varchar(50),
	`occasion` varchar(100),
	`colorScheme` varchar(255),
	`isFavorite` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `outfitLibrary_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scheduledPosts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`promptId` int,
	`storySceneId` int,
	`scheduledFor` timestamp NOT NULL,
	`platform` varchar(50),
	`caption` text,
	`status` enum('scheduled','posted','cancelled') NOT NULL DEFAULT 'scheduled',
	`postedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `scheduledPosts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`characterDNAId` int,
	`brandKitId` int,
	`storyArc` text,
	`settingDescription` text,
	`timeframe` varchar(100),
	`status` enum('draft','active','completed') NOT NULL DEFAULT 'draft',
	`sceneCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `storyScenes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`storyId` int NOT NULL,
	`sceneNumber` int NOT NULL,
	`title` varchar(255),
	`description` text,
	`location` varchar(255),
	`timeOfDay` varchar(50),
	`mood` varchar(100),
	`outfit` text,
	`pose` varchar(100),
	`generatedPrompt` text,
	`generatedImageUrl` varchar(512),
	`consistencyScore` int,
	`consistencyNotes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `storyScenes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stylePresets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`category` varchar(50) NOT NULL,
	`description` text,
	`lightingStyle` text,
	`colorGrading` text,
	`moodKeywords` text,
	`technicalSettings` text,
	`examplePromptSnippet` text,
	`isBuiltIn` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stylePresets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tutorialProgress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`tutorialId` varchar(100) NOT NULL,
	`stepCompleted` int NOT NULL DEFAULT 0,
	`totalSteps` int NOT NULL,
	`isCompleted` int NOT NULL DEFAULT 0,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tutorialProgress_id` PRIMARY KEY(`id`)
);
