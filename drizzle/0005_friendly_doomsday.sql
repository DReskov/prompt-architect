CREATE TABLE `cameraBodies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`brand` varchar(50) NOT NULL,
	`model` varchar(100) NOT NULL,
	`sensorType` varchar(50),
	`resolution` varchar(20),
	`bestFor` text,
	`keyFeatures` text,
	`promptSnippet` text NOT NULL,
	`isBuiltIn` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cameraBodies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lenses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`focalLength` varchar(50) NOT NULL,
	`maxAperture` varchar(20) NOT NULL,
	`lensType` varchar(50),
	`description` text,
	`characteristics` text,
	`bestFor` text,
	`apertureGuide` text,
	`promptSnippet` text NOT NULL,
	`isBuiltIn` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lenses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lightingSetups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`category` varchar(50) NOT NULL,
	`description` text,
	`equipment` text,
	`keyLightPosition` varchar(100),
	`fillLightPosition` varchar(100),
	`modifiers` text,
	`effectDescription` text,
	`bestFor` text,
	`promptSnippet` text NOT NULL,
	`difficulty` varchar(20),
	`isBuiltIn` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lightingSetups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `promptTemplatesGallery` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`category` varchar(100) NOT NULL,
	`subcategory` varchar(100),
	`description` text,
	`fullPrompt` text NOT NULL,
	`customizableFields` text,
	`difficulty` varchar(20),
	`estimatedQuality` int,
	`tags` text,
	`useCount` int NOT NULL DEFAULT 0,
	`isBuiltIn` int NOT NULL DEFAULT 1,
	`isFeatured` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `promptTemplatesGallery_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userFavoriteCameraLens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`cameraBodyId` int,
	`lensId` int,
	`combinationName` varchar(255),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userFavoriteCameraLens_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userFavoriteLighting` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`lightingSetupId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userFavoriteLighting_id` PRIMARY KEY(`id`)
);
