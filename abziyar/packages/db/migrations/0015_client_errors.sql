CREATE TABLE "client_errors" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"occurred_at" timestamp with time zone,
	"app_version" text NOT NULL,
	"build" text,
	"platform" text NOT NULL,
	"route" text,
	"message" text NOT NULL,
	"stack" text,
	CONSTRAINT "client_errors_size_ck" CHECK (length("client_errors"."message") <= 500 and length(coalesce("client_errors"."stack", '')) <= 4000)
);
--> statement-breakpoint
CREATE INDEX "client_errors_received_idx" ON "client_errors" USING btree ("received_at");
--> statement-breakpoint
-- The app may file a report but never read one back (so no INSERT ... RETURNING:
-- the API makes the id). People on support read reports with the owner role,
-- which bypasses RLS; see handoff/support/runbook.fa.md.
ALTER TABLE client_errors ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_errors FORCE ROW LEVEL SECURITY;
CREATE POLICY client_errors_insert ON client_errors FOR INSERT TO abziyar_app WITH CHECK (true);
GRANT INSERT ON client_errors TO abziyar_app;