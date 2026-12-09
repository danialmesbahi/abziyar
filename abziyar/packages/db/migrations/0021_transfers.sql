CREATE TABLE "transfers" (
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
	"to_pond_id" uuid NOT NULL,
	"to_cycle_id" uuid NOT NULL,
	"weight_kg" numeric NOT NULL,
	"count" integer NOT NULL,
	"avg_weight_g" numeric NOT NULL,
	"closes_source" boolean DEFAULT false NOT NULL,
	CONSTRAINT "transfers_amount_ck" CHECK ("transfers"."weight_kg" > 0 and "transfers"."count" > 0 and "transfers"."avg_weight_g" > 0),
	CONSTRAINT "transfers_other_pond_ck" CHECK ("transfers"."to_pond_id" <> "transfers"."pond_id")
);
--> statement-breakpoint
ALTER TABLE "pond_cycles" ADD COLUMN "source_cycle_id" uuid;--> statement-breakpoint
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_cycle_fk" FOREIGN KEY ("farm_id","pond_id","cycle_id") REFERENCES "public"."pond_cycles"("farm_id","pond_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_to_cycle_fk" FOREIGN KEY ("farm_id","to_pond_id","to_cycle_id") REFERENCES "public"."pond_cycles"("farm_id","pond_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "transfers_farm_seq_idx" ON "transfers" USING btree ("farm_id","seq");--> statement-breakpoint

-- ک۱۲: transfers, like harvests: members read; owner and expert record; the owner corrects within the edit window.
ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfers FORCE ROW LEVEL SECURITY;
CREATE POLICY transfers_select ON transfers FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY transfers_insert ON transfers FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_writer_farm_ids()) AND created_by = app.current_user_id()
);
CREATE POLICY transfers_insert_reviewed ON transfers FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_owner_farm_ids()) AND EXISTS (SELECT 1 FROM held_ops h WHERE h.farm_id = transfers.farm_id
    AND h.record_id = transfers.id AND h.user_id = transfers.created_by AND h.decision = 'approved' AND h.decided_by = app.current_user_id())
);
CREATE POLICY transfers_update ON transfers FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()) AND created_at > now() - app.owner_edit_window())
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
GRANT SELECT, INSERT ON transfers TO abziyar_app;
GRANT UPDATE (weight_kg, count, avg_weight_g, version, seq, updated_at, deleted_at) ON transfers TO abziyar_app;
CREATE TRIGGER transfers_in_cycle BEFORE INSERT OR UPDATE ON transfers FOR EACH ROW EXECUTE FUNCTION app.check_record_in_cycle();
--> statement-breakpoint

-- «همه نرسری» closes the source cycle on the transfer's day.
CREATE OR REPLACE FUNCTION app.close_cycle_on_transfer() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF NEW.closes_source AND NEW.deleted_at IS NULL THEN
    UPDATE pond_cycles SET closed_on = NEW.local_date, updated_at = now()
    WHERE id = NEW.cycle_id AND farm_id = NEW.farm_id AND closed_on IS NULL;
  END IF;
  RETURN NEW;
END
$$;
CREATE TRIGGER transfers_close_source AFTER INSERT ON transfers FOR EACH ROW EXECUTE FUNCTION app.close_cycle_on_transfer();
