CREATE TABLE `library` (
	`learner` text NOT NULL,
	`course` text NOT NULL,
	`completed` text DEFAULT '[]' NOT NULL,
	PRIMARY KEY(`learner`, `course`)
);
--> statement-breakpoint
CREATE TABLE `studio` (
	`id` text PRIMARY KEY NOT NULL,
	`creator` text NOT NULL,
	`data` text NOT NULL,
	`archived` text
);
