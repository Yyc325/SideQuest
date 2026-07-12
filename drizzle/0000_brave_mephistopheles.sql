CREATE TABLE `profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`cohort_code` text NOT NULL,
	`pseudonym` text NOT NULL,
	`origin` text DEFAULT '' NOT NULL,
	`hobbies` text DEFAULT '' NOT NULL,
	`stream` text NOT NULL,
	`capstone` text DEFAULT '' NOT NULL,
	`disciplines_json` text DEFAULT '[]' NOT NULL,
	`interests_json` text DEFAULT '[]' NOT NULL,
	`interest_detail` text DEFAULT '' NOT NULL,
	`discovery_mode` text DEFAULT 'bridge' NOT NULL,
	`social_opt_in` integer DEFAULT true NOT NULL,
	`food_restrictions` text DEFAULT '' NOT NULL,
	`budget` text DEFAULT 'free' NOT NULL,
	`leaderboard_opt_in` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `progress` (
	`profile_id` text PRIMARY KEY NOT NULL,
	`xp` integer DEFAULT 30 NOT NULL,
	`rp` integer DEFAULT 2 NOT NULL,
	`completed` integer DEFAULT 2 NOT NULL,
	`place_xp` integer DEFAULT 20 NOT NULL,
	`people_xp` integer DEFAULT 10 NOT NULL,
	`puzzle_xp` integer DEFAULT 0 NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`profile_id`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE cascade
);
