CREATE TABLE "notification_state" (
	"user_id" uuid PRIMARY KEY DEFAULT app.current_user_id() NOT NULL,
	"read_before" timestamp with time zone,
	"read_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"prefs" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "notification_state" ADD CONSTRAINT "notification_state_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE notification_state ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE notification_state FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY notification_state_own ON notification_state FOR ALL
  USING (user_id = app.current_user_id()) WITH CHECK (user_id = app.current_user_id());
--> statement-breakpoint
GRANT SELECT, INSERT ON notification_state TO abziyar_app;
--> statement-breakpoint
GRANT UPDATE (read_before, read_ids, prefs, updated_at) ON notification_state TO abziyar_app;
