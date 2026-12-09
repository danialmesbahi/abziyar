-- Mahdi, 2026-12-09: the farm workbook («غذادهی روزانه») runs on a few numbers the Abziyar team sets for each cycle,
-- not the field: the feeding FCR of the day (H), a typed FCR (G), a typed feeding percent (I) or weight forecast (K),
-- and a growth target (O grams in P days). A row holds the values set from that day on; a blank keeps the one before
-- (the feeding FCR) or the formula (the rest). The owner or Abziyar staff set them; everyone on the farm reads them.
CREATE TABLE "feed_sheet_inputs" (
	"farm_id" uuid NOT NULL,
	"cycle_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"feeding_fcr" numeric,
	"fcr" numeric,
	"feeding_pct" numeric,
	"next_weight_g" numeric,
	"target_gain_g" numeric,
	"target_days" integer,
	"set_by" uuid NOT NULL,
	"set_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "feed_sheet_inputs_pk" PRIMARY KEY("farm_id","cycle_id","local_date"),
	CONSTRAINT "feed_sheet_inputs_ck" CHECK (("feed_sheet_inputs"."feeding_fcr" is null or "feed_sheet_inputs"."feeding_fcr" between 0.3 and 5)
		and ("feed_sheet_inputs"."fcr" is null or "feed_sheet_inputs"."fcr" between 0.3 and 5) and ("feed_sheet_inputs"."feeding_pct" is null or "feed_sheet_inputs"."feeding_pct" between 0 and 100)
		and ("feed_sheet_inputs"."next_weight_g" is null or "feed_sheet_inputs"."next_weight_g" between 0 and 200)
		and (("feed_sheet_inputs"."target_gain_g" is null) = ("feed_sheet_inputs"."target_days" is null)) and ("feed_sheet_inputs"."target_days" is null or "feed_sheet_inputs"."target_days" between 1 and 120)
		and ("feed_sheet_inputs"."target_gain_g" is null or "feed_sheet_inputs"."target_gain_g" > 0))
);
--> statement-breakpoint
ALTER TABLE "feed_sheet_inputs" ADD CONSTRAINT "feed_sheet_inputs_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_sheet_inputs" ADD CONSTRAINT "feed_sheet_inputs_set_by_users_id_fk" FOREIGN KEY ("set_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE feed_sheet_inputs ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE feed_sheet_inputs FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY feed_sheet_inputs_select ON feed_sheet_inputs FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
--> statement-breakpoint
GRANT SELECT ON feed_sheet_inputs TO abziyar_app;
--> statement-breakpoint
-- Writes go through here: the farm's owner or Abziyar staff. All-null values clear the day.
CREATE OR REPLACE FUNCTION app.set_feed_sheet_input(p_farm uuid, p_cycle uuid, p_day date, p jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v uuid := app.current_user_id();
BEGIN
  IF v IS NULL OR NOT (p_farm IN (SELECT app.user_owner_farm_ids())
      OR EXISTS (SELECT 1 FROM users WHERE id = v AND is_platform_staff AND blocked_at IS NULL)) THEN
    RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pond_cycles WHERE id = p_cycle AND farm_id = p_farm AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'no such cycle' USING ERRCODE = 'P0002';
  END IF;
  IF coalesce(p->>'feedingFcr', p->>'fcr', p->>'feedingPct', p->>'nextWeightG', p->>'targetGainG') IS NULL THEN
    DELETE FROM feed_sheet_inputs WHERE farm_id = p_farm AND cycle_id = p_cycle AND local_date = p_day;
    RETURN;
  END IF;
  INSERT INTO feed_sheet_inputs AS f (farm_id, cycle_id, local_date, feeding_fcr, fcr, feeding_pct, next_weight_g, target_gain_g,
    target_days, set_by)
  VALUES (p_farm, p_cycle, p_day, (p->>'feedingFcr')::numeric, (p->>'fcr')::numeric, (p->>'feedingPct')::numeric,
    (p->>'nextWeightG')::numeric, (p->>'targetGainG')::numeric, (p->>'targetDays')::int, v)
  ON CONFLICT (farm_id, cycle_id, local_date) DO UPDATE SET feeding_fcr = excluded.feeding_fcr, fcr = excluded.fcr,
    feeding_pct = excluded.feeding_pct, next_weight_g = excluded.next_weight_g, target_gain_g = excluded.target_gain_g,
    target_days = excluded.target_days, set_by = v, set_at = now();
END
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.set_feed_sheet_input(uuid, uuid, date, jsonb) TO abziyar_app;
