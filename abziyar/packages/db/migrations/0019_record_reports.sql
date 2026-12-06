CREATE TABLE "record_corrections" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"farm_id" uuid NOT NULL,
	"entity" text NOT NULL,
	"record_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"before" jsonb NOT NULL,
	"after" jsonb NOT NULL,
	"reason" text NOT NULL,
	"report_id" uuid,
	"actor_id" uuid DEFAULT app.current_user_id() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "record_corrections_reason_ck" CHECK (length(trim("record_corrections"."reason")) between 1 and 250)
);
--> statement-breakpoint
CREATE TABLE "record_reports" (
	"id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"author_id" uuid DEFAULT app.current_user_id() NOT NULL,
	"entity" text NOT NULL,
	"record_id" uuid NOT NULL,
	"proposed" jsonb,
	"note" text NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolution" text,
	"resolved_by" uuid,
	"resolved_at" timestamp with time zone,
	CONSTRAINT "record_reports_note_ck" CHECK (length(trim("record_reports"."note")) between 1 and 250),
	CONSTRAINT "record_reports_resolution_ck" CHECK (resolution IS NULL OR resolution IN ('kept', 'corrected'))
);
--> statement-breakpoint
ALTER TABLE "record_corrections" ADD CONSTRAINT "record_corrections_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "record_corrections" ADD CONSTRAINT "record_corrections_report_id_record_reports_id_fk" FOREIGN KEY ("report_id") REFERENCES "public"."record_reports"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "record_corrections" ADD CONSTRAINT "record_corrections_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "record_reports" ADD CONSTRAINT "record_reports_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "record_reports" ADD CONSTRAINT "record_reports_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "record_reports" ADD CONSTRAINT "record_reports_resolved_by_users_id_fk" FOREIGN KEY ("resolved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "record_corrections_record_idx" ON "record_corrections" USING btree ("record_id");--> statement-breakpoint
CREATE INDEX "record_reports_farm_open_idx" ON "record_reports" USING btree ("farm_id") WHERE resolution IS NULL;--> statement-breakpoint
CREATE INDEX "record_reports_record_idx" ON "record_reports" USING btree ("record_id");--> statement-breakpoint
-- The ORM names every column of an insert (DEFAULT for the rest), so inserts are granted on the whole table and the
-- policies below hold the rules.
-- Board ک۶-۳: a member reports a record under their own name; they see their reports, the owner sees all and decides.
ALTER TABLE record_reports ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE record_reports FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY record_reports_select ON record_reports FOR SELECT USING (
  (farm_id IN (SELECT app.user_farm_ids()) AND author_id = app.current_user_id()) OR farm_id IN (SELECT app.user_owner_farm_ids())
);
--> statement-breakpoint
CREATE POLICY record_reports_insert ON record_reports FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_farm_ids()) AND author_id = app.current_user_id()
  AND resolution IS NULL AND resolved_by IS NULL AND resolved_at IS NULL
);
--> statement-breakpoint
CREATE POLICY record_reports_update ON record_reports FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()) AND resolution IS NULL)
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()) AND resolved_by = app.current_user_id());
--> statement-breakpoint
GRANT SELECT ON record_reports TO abziyar_app;
--> statement-breakpoint
GRANT INSERT ON record_reports TO abziyar_app;
--> statement-breakpoint
GRANT UPDATE (resolution, resolved_by, resolved_at) ON record_reports TO abziyar_app;
--> statement-breakpoint
-- Board ک۶-۴: every member of the farm reads a record's history; only the owner writes it, as themselves.
ALTER TABLE record_corrections ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE record_corrections FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY record_corrections_select ON record_corrections FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
--> statement-breakpoint
CREATE POLICY record_corrections_insert ON record_corrections FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_owner_farm_ids()) AND actor_id = app.current_user_id()
);
--> statement-breakpoint
GRANT SELECT ON record_corrections TO abziyar_app;
--> statement-breakpoint
GRANT INSERT ON record_corrections TO abziyar_app;
