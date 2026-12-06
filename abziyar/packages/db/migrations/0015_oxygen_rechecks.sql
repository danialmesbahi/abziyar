ALTER TABLE "oxygen_alerts" ADD COLUMN "rechecks" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "oxygen_alerts" ADD COLUMN "resolved_at" timestamp with time zone;--> statement-breakpoint
GRANT UPDATE (rechecks, resolved_at) ON "oxygen_alerts" TO abziyar_app;
