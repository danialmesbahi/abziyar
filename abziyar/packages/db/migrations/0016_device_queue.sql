ALTER TABLE "sessions" ADD COLUMN "queued" integer;--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "queued_at" timestamp with time zone;