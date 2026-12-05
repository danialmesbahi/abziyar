CREATE TABLE "oxygen_alerts" (
	"id" uuid NOT NULL,
	"farm_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"pond_id" uuid NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"oxygen" numeric NOT NULL,
	"threshold" numeric NOT NULL,
	"action_at" timestamp with time zone,
	"closed_at" timestamp with time zone,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "oxygen_alerts_farm_id_author_id_id_pk" PRIMARY KEY("farm_id","author_id","id"),
	CONSTRAINT "oxygen_alerts_range_ck" CHECK ("oxygen_alerts"."oxygen" >= 0 AND "oxygen_alerts"."oxygen" < "oxygen_alerts"."threshold" AND "oxygen_alerts"."threshold" <= 20)
);
--> statement-breakpoint
ALTER TABLE "farms" ADD COLUMN "critical_steps" jsonb;--> statement-breakpoint
ALTER TABLE "oxygen_alerts" ADD CONSTRAINT "oxygen_alerts_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "oxygen_alerts" ADD CONSTRAINT "oxygen_alerts_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "oxygen_alerts" ADD CONSTRAINT "oxygen_alerts_farm_id_pond_id_ponds_farm_id_id_fk" FOREIGN KEY ("farm_id","pond_id") REFERENCES "public"."ponds"("farm_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "oxygen_alerts_farm_time_idx" ON "oxygen_alerts" USING btree ("farm_id","occurred_at");
--> statement-breakpoint
ALTER TABLE oxygen_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE oxygen_alerts FORCE ROW LEVEL SECURITY;
CREATE POLICY oxygen_alerts_read ON oxygen_alerts FOR SELECT USING (
  farm_id IN (SELECT app.user_owner_farm_ids())
  OR (author_id = app.current_user_id() AND farm_id IN (SELECT app.user_writer_farm_ids()))
);
CREATE POLICY oxygen_alerts_insert ON oxygen_alerts FOR INSERT WITH CHECK (
  author_id = app.current_user_id() AND farm_id IN (SELECT app.user_writer_farm_ids())
);
CREATE POLICY oxygen_alerts_update ON oxygen_alerts FOR UPDATE USING (
  author_id = app.current_user_id() AND farm_id IN (SELECT app.user_writer_farm_ids())
) WITH CHECK (author_id = app.current_user_id() AND farm_id IN (SELECT app.user_writer_farm_ids()));
GRANT SELECT, INSERT ON oxygen_alerts TO abziyar_app;
GRANT UPDATE (action_at, closed_at) ON oxygen_alerts TO abziyar_app;
GRANT UPDATE (critical_steps) ON farms TO abziyar_app;
