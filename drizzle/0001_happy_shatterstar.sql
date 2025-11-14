CREATE TABLE `companies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`logoUrl` text,
	`website` text,
	`contactEmail` varchar(320),
	`phoneWhatsapp` varchar(50),
	`streetAddress` text,
	`city` varchar(255),
	`postalCode` varchar(20),
	`country` varchar(100),
	`latitude` double,
	`longitude` double,
	`facebookUrl` text,
	`instagramUrl` text,
	`tiktokUrl` text,
	`youtubeUrl` text,
	`offeredActivities` text,
	`offeredServices` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `contactMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`subject` varchar(500) NOT NULL,
	`message` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `contactMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `favorites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`jobId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `favorites_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jobActivities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobId` int NOT NULL,
	`activity` varchar(100) NOT NULL,
	CONSTRAINT `jobActivities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jobLanguages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobId` int NOT NULL,
	`language` varchar(50) NOT NULL,
	CONSTRAINT `jobLanguages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jobOccupationalAreas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobId` int NOT NULL,
	`area` varchar(100) NOT NULL,
	CONSTRAINT `jobOccupationalAreas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`jobType` varchar(50),
	`experienceLevel` varchar(50),
	`startDate` timestamp,
	`country` varchar(100) NOT NULL,
	`city` varchar(255),
	`salaryBenefits` text,
	`qualifications` text,
	`imageUrl` text,
	`pdfUrl` text,
	`status` enum('active','inactive','draft') NOT NULL DEFAULT 'active',
	`viewCount` int NOT NULL DEFAULT 0,
	`slug` varchar(255) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `jobs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `resumes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`fileUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `resumes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','recruiter','applicant') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `companyName` text;--> statement-breakpoint
ALTER TABLE `users` ADD `timezone` varchar(64) DEFAULT 'UTC';