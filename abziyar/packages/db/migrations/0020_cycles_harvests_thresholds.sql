CREATE TABLE "harvests" (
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
	"kind" text NOT NULL,
	"weight_kg" numeric NOT NULL,
	"avg_weight_g" numeric,
	"count_per_kg" numeric,
	"buyer" text,
	"price_per_kg" numeric,
	CONSTRAINT "harvests_kind_ck" CHECK ("harvests"."kind" in ('partial','final')),
	CONSTRAINT "harvests_weight_ck" CHECK ("harvests"."weight_kg" > 0),
	CONSTRAINT "harvests_size_ck" CHECK ("harvests"."avg_weight_g" is not null or "harvests"."count_per_kg" is not null)
);
--> statement-breakpoint
CREATE TABLE "threshold_changes" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"farm_id" uuid NOT NULL,
	"pond_id" uuid,
	"field" text NOT NULL,
	"value" numeric,
	"actor_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pond_cycles" ADD COLUMN "hatchery" text;--> statement-breakpoint
ALTER TABLE "pond_cycles" ADD COLUMN "batch" text;--> statement-breakpoint
ALTER TABLE "pond_cycles" ADD COLUMN "initial_weight_mg" numeric;--> statement-breakpoint
ALTER TABLE "ponds" ADD COLUMN "mortality_threshold" integer;--> statement-breakpoint
ALTER TABLE "harvests" ADD CONSTRAINT "harvests_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "harvests" ADD CONSTRAINT "harvests_cycle_fk" FOREIGN KEY ("farm_id","pond_id","cycle_id") REFERENCES "public"."pond_cycles"("farm_id","pond_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "threshold_changes" ADD CONSTRAINT "threshold_changes_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "threshold_changes" ADD CONSTRAINT "threshold_changes_pond_id_ponds_id_fk" FOREIGN KEY ("pond_id") REFERENCES "public"."ponds"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "threshold_changes" ADD CONSTRAINT "threshold_changes_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "harvests_farm_seq_idx" ON "harvests" USING btree ("farm_id","seq");--> statement-breakpoint
CREATE INDEX "threshold_changes_farm_idx" ON "threshold_changes" USING btree ("farm_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "pond_cycles_open_uq" ON "pond_cycles" USING btree ("pond_id") WHERE "pond_cycles"."closed_on" is null and "pond_cycles"."deleted_at" is null;--> statement-breakpoint

-- ک۹-۱: the farm expert starts a cycle as well as the owner; only the owner edits or closes one by hand.
DROP POLICY pond_cycles_insert ON pond_cycles;
CREATE POLICY pond_cycles_insert ON pond_cycles FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_writer_farm_ids()) AND created_by = app.current_user_id()
);
GRANT UPDATE (hatchery, batch, initial_weight_mg) ON pond_cycles TO abziyar_app;
--> statement-breakpoint

-- Harvests: members read; owner and expert record; the owner corrects within the edit window.
ALTER TABLE harvests ENABLE ROW LEVEL SECURITY;
ALTER TABLE harvests FORCE ROW LEVEL SECURITY;
CREATE POLICY harvests_select ON harvests FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY harvests_insert ON harvests FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_writer_farm_ids()) AND created_by = app.current_user_id()
);
CREATE POLICY harvests_insert_reviewed ON harvests FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_owner_farm_ids()) AND EXISTS (SELECT 1 FROM held_ops h WHERE h.farm_id = harvests.farm_id
    AND h.record_id = harvests.id AND h.user_id = harvests.created_by AND h.decision = 'approved' AND h.decided_by = app.current_user_id())
);
CREATE POLICY harvests_update ON harvests FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()) AND created_at > now() - app.owner_edit_window())
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
GRANT SELECT, INSERT ON harvests TO abziyar_app;
GRANT UPDATE (weight_kg, avg_weight_g, count_per_kg, buyer, price_per_kg, version, seq, updated_at, deleted_at) ON harvests TO abziyar_app;
CREATE TRIGGER harvests_in_cycle BEFORE INSERT OR UPDATE ON harvests FOR EACH ROW EXECUTE FUNCTION app.check_record_in_cycle();
--> statement-breakpoint

-- A final harvest closes its cycle on its day; the pond leaves today's rounds.
CREATE OR REPLACE FUNCTION app.close_cycle_on_final_harvest() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF NEW.kind = 'final' AND NEW.deleted_at IS NULL THEN
    UPDATE pond_cycles SET closed_on = NEW.local_date, updated_at = now()
    WHERE id = NEW.cycle_id AND farm_id = NEW.farm_id AND closed_on IS NULL;
  END IF;
  RETURN NEW;
END
$$;
CREATE TRIGGER harvests_close_cycle AFTER INSERT ON harvests FOR EACH ROW EXECUTE FUNCTION app.close_cycle_on_final_harvest();
--> statement-breakpoint

-- ک۱۱: thresholds are set by the owner or the farm expert, through these functions only, and each change is logged.
ALTER TABLE threshold_changes ENABLE ROW LEVEL SECURITY;
ALTER TABLE threshold_changes FORCE ROW LEVEL SECURITY;
CREATE POLICY threshold_changes_select ON threshold_changes FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
GRANT SELECT ON threshold_changes TO abziyar_app;
CREATE OR REPLACE FUNCTION app.set_threshold(p_farm uuid, p_pond uuid, p_field text, p_value numeric) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF p_farm IS NULL OR p_farm NOT IN (SELECT app.user_writer_farm_ids()) THEN
    RAISE EXCEPTION 'not_allowed' USING ERRCODE = '42501';
  END IF;
  IF p_field = 'oxygen' AND p_value IS NOT NULL AND (p_value < 2 OR p_value > 8) THEN
    RAISE EXCEPTION 'out_of_range' USING ERRCODE = '22023';
  END IF;
  IF p_field = 'mortality' AND p_value IS NOT NULL AND (p_value < 1 OR p_value > 1000000 OR p_value <> round(p_value)) THEN
    RAISE EXCEPTION 'out_of_range' USING ERRCODE = '22023';
  END IF;
  IF p_pond IS NULL THEN
    IF p_value IS NULL THEN RAISE EXCEPTION 'out_of_range' USING ERRCODE = '22023'; END IF;
    IF p_field = 'oxygen' THEN UPDATE farms SET oxygen_threshold = p_value WHERE id = p_farm;
    ELSE UPDATE farms SET mortality_threshold = p_value WHERE id = p_farm; END IF;
  ELSE
    IF p_field = 'oxygen' THEN UPDATE ponds SET oxygen_threshold = p_value WHERE id = p_pond AND farm_id = p_farm;
    ELSE UPDATE ponds SET mortality_threshold = p_value WHERE id = p_pond AND farm_id = p_farm; END IF;
    IF NOT FOUND THEN RAISE EXCEPTION 'not_found' USING ERRCODE = '22023'; END IF;
  END IF;
  INSERT INTO threshold_changes (farm_id, pond_id, field, value, actor_id) VALUES (p_farm, p_pond, p_field, p_value, app.current_user_id());
END
$$;
REVOKE ALL ON FUNCTION app.set_threshold(uuid, uuid, text, numeric) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.set_threshold(uuid, uuid, text, numeric) TO abziyar_app;
