ALTER TABLE "oxygen_alerts" ADD COLUMN "rechecks" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "oxygen_alerts" ADD COLUMN "resolved_at" timestamp with time zone;