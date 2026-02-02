CREATE TABLE `featureAccess` (
	`id` int AUTO_INCREMENT NOT NULL,
	`featureName` varchar(100) NOT NULL,
	`freeLimit` int,
	`proLimit` int,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `featureAccess_id` PRIMARY KEY(`id`),
	CONSTRAINT `featureAccess_featureName_unique` UNIQUE(`featureName`)
);
--> statement-breakpoint
CREATE TABLE `presetCombos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`lightingSetupId` int,
	`cameraBodyId` int,
	`lensId` int,
	`stylePresetId` int,
	`cameraAngleId` int,
	`expressionId` int,
	`poseId` int,
	`aperture` varchar(20),
	`aspectRatio` varchar(20),
	`isPublic` int NOT NULL DEFAULT 0,
	`useCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `presetCombos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subscriptionHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`previousTier` varchar(20) NOT NULL,
	`newTier` varchar(20) NOT NULL,
	`reason` varchar(100),
	`stripePaymentId` varchar(255),
	`amount` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `subscriptionHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `usageAnalytics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`actionType` varchar(50) NOT NULL,
	`lightingSetupId` int,
	`cameraBodyId` int,
	`lensId` int,
	`stylePresetId` int,
	`templateId` int,
	`presetComboId` int,
	`success` int NOT NULL DEFAULT 1,
	`promptLength` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `usageAnalytics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `subscriptionTier` enum('free','pro','owner') DEFAULT 'free' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `promptsUsedThisMonth` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `monthlyResetDate` timestamp DEFAULT (now()) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `subscriptionExpiresAt` timestamp;--> statement-breakpoint
ALTER TABLE `users` ADD `stripeCustomerId` varchar(255);