CREATE TABLE "farm_day_closures" (
	"farm_id" uuid NOT NULL,
	"day" date NOT NULL,
	"closed_by" uuid NOT NULL,
	"closed_at" timestamp with time zone NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"pending_ids" jsonb NOT NULL,
	CONSTRAINT "farm_day_closures_farm_id_day_pk" PRIMARY KEY("farm_id","day")
);
--> statement-breakpoint
CREATE TABLE "water_exchanges" (
	"id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"seq" bigint NOT NULL,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"pond_id" uuid NOT NULL,
	"cycle_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"percent" numeric NOT NULL,
	CONSTRAINT "water_exchange_pct_ck" CHECK ("water_exchanges"."percent" between 0 and 100)
);
--> statement-breakpoint
ALTER TABLE "farms" ADD COLUMN "mortality_threshold" integer;--> statement-breakpoint
ALTER TABLE "farm_day_closures" ADD CONSTRAINT "farm_day_closures_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "farm_day_closures" ADD CONSTRAINT "farm_day_closures_closed_by_users_id_fk" FOREIGN KEY ("closed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "water_exchanges" ADD CONSTRAINT "water_exchanges_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "water_exchanges" ADD CONSTRAINT "water_exchanges_cycle_fk" FOREIGN KEY ("farm_id","pond_id","cycle_id") REFERENCES "public"."pond_cycles"("farm_id","pond_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "water_exchanges_farm_seq_idx" ON "water_exchanges" USING btree ("farm_id","seq");
--> statement-breakpoint
ALTER TABLE farm_day_closures ENABLE ROW LEVEL SECURITY;
ALTER TABLE farm_day_closures FORCE ROW LEVEL SECURITY;
CREATE POLICY day_closure_select ON farm_day_closures FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY day_closure_insert ON farm_day_closures FOR INSERT WITH CHECK (farm_id IN (SELECT app.user_writer_farm_ids()) AND closed_by = app.current_user_id());
GRANT SELECT,INSERT ON farm_day_closures TO abziyar_app;
ALTER TABLE water_exchanges ENABLE ROW LEVEL SECURITY;
ALTER TABLE water_exchanges FORCE ROW LEVEL SECURITY;
CREATE POLICY exchange_select ON water_exchanges FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY exchange_insert ON water_exchanges FOR INSERT WITH CHECK (farm_id IN (SELECT app.user_writer_farm_ids()) AND created_by = app.current_user_id());
CREATE POLICY exchange_update ON water_exchanges FOR UPDATE USING (farm_id IN (SELECT app.user_owner_farm_ids()) AND created_at > now() - app.owner_edit_window())
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
GRANT SELECT, INSERT ON water_exchanges TO abziyar_app;
GRANT UPDATE (percent, version, seq, updated_at, deleted_at) ON water_exchanges TO abziyar_app;
CREATE TRIGGER water_exchanges_in_cycle BEFORE INSERT OR UPDATE ON water_exchanges FOR EACH ROW EXECUTE FUNCTION app.check_record_in_cycle();
