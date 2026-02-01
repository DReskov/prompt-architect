CREATE TABLE `poses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(50) NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `poses_id` PRIMARY KEY(`id`),
	CONSTRAINT `poses_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `promptShares` (
	`id` int AUTO_INCREMENT NOT NULL,
	`promptId` int NOT NULL,
	`userId` int,
	`platform` varchar(50),
	`shareUrl` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `promptShares_id` PRIMARY KEY(`id`),
	CONSTRAINT `promptShares_shareUrl_unique` UNIQUE(`shareUrl`)
);
--> statement-breakpoint
CREATE TABLE `templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`category` varchar(50) NOT NULL,
	`description` text,
	`sceneTemplate` text NOT NULL,
	`outfitTemplate` text,
	`lightingTemplate` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trendingPrompts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`promptId` int NOT NULL,
	`userId` int,
	`viewCount` int NOT NULL DEFAULT 0,
	`shareCount` int NOT NULL DEFAULT 0,
	`shareUrl` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trendingPrompts_id` PRIMARY KEY(`id`),
	CONSTRAINT `trendingPrompts_shareUrl_unique` UNIQUE(`shareUrl`)
);
