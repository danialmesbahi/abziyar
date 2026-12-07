CREATE TABLE "advisor_forecasts" (
	"farm_id" uuid NOT NULL,
	"cycle_id" uuid NOT NULL,
	"pond_id" uuid NOT NULL,
	"made_on" date NOT NULL,
	"for_day" date NOT NULL,
	"weight_g" numeric NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "advisor_forecasts_farm_id_cycle_id_made_on_pk" PRIMARY KEY("farm_id","cycle_id","made_on")
);
--> statement-breakpoint
CREATE TABLE "advisor_plans" (
	"farm_id" uuid NOT NULL,
	"day" date NOT NULL,
	"pond_id" uuid NOT NULL,
	"cycle_id" uuid NOT NULL,
	"kg" numeric NOT NULL,
	"meals" integer NOT NULL,
	"today_kg" numeric NOT NULL,
	"oxygen_min" numeric NOT NULL,
	"aerator_from" text NOT NULL,
	"aerator_to" text NOT NULL,
	"extra_hours" integer DEFAULT 0 NOT NULL,
	"confidence" text NOT NULL,
	"basis_days" integer NOT NULL,
	"basis_bio" date,
	"reasons" jsonb NOT NULL,
	"important" boolean DEFAULT false NOT NULL,
	"owner_kg" numeric,
	"owner_reason" text,
	"changed_by" uuid,
	"changed_by_name" text,
	"changed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "advisor_plans_farm_id_day_pond_id_pk" PRIMARY KEY("farm_id","day","pond_id"),
	CONSTRAINT "advisor_plans_kg_ck" CHECK ("advisor_plans"."kg" >= 0 and "advisor_plans"."kg" <= 5000 and ("advisor_plans"."owner_kg" is null or ("advisor_plans"."owner_kg" >= 0 and "advisor_plans"."owner_kg" <= 5000))),
	CONSTRAINT "advisor_plans_meals_ck" CHECK ("advisor_plans"."meals" between 1 and 12),
	CONSTRAINT "advisor_plans_reason_ck" CHECK (("advisor_plans"."owner_kg" is null) = ("advisor_plans"."owner_reason" is null) and ("advisor_plans"."owner_reason" is null or length(trim("advisor_plans"."owner_reason")) between 1 and 250))
);
--> statement-breakpoint
CREATE TABLE "advisor_scenarios" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"farm_id" uuid NOT NULL,
	"pond_id" uuid NOT NULL,
	"cycle_id" uuid NOT NULL,
	"levers" jsonb NOT NULL,
	"result" jsonb NOT NULL,
	"applied" boolean DEFAULT false NOT NULL,
	"ends_on" date,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "advisor_forecasts" ADD CONSTRAINT "advisor_forecasts_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "advisor_plans" ADD CONSTRAINT "advisor_plans_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "advisor_plans" ADD CONSTRAINT "advisor_plans_changed_by_users_id_fk" FOREIGN KEY ("changed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "advisor_scenarios" ADD CONSTRAINT "advisor_scenarios_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "advisor_scenarios" ADD CONSTRAINT "advisor_scenarios_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "advisor_forecasts_for_idx" ON "advisor_forecasts" USING btree ("farm_id","for_day");--> statement-breakpoint
CREATE INDEX "advisor_scenarios_farm_idx" ON "advisor_scenarios" USING btree ("farm_id","created_at");--> statement-breakpoint
ALTER TABLE advisor_plans ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE advisor_plans FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
-- د۱: everyone on the farm reads the plan, and the first of them to open it after 19:00 stores it; only the owner changes it.
CREATE POLICY advisor_plans_select ON advisor_plans FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
--> statement-breakpoint
CREATE POLICY advisor_plans_insert ON advisor_plans FOR INSERT WITH CHECK (farm_id IN (SELECT app.user_farm_ids()) AND owner_kg IS NULL);
--> statement-breakpoint
CREATE POLICY advisor_plans_update ON advisor_plans FOR UPDATE USING (farm_id IN (SELECT app.user_owner_farm_ids()))
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
GRANT SELECT, INSERT ON advisor_plans TO abziyar_app;
--> statement-breakpoint
GRANT UPDATE (owner_kg, owner_reason, changed_by, changed_by_name, changed_at) ON advisor_plans TO abziyar_app;
--> statement-breakpoint
ALTER TABLE advisor_forecasts ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE advisor_forecasts FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY advisor_forecasts_select ON advisor_forecasts FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
--> statement-breakpoint
CREATE POLICY advisor_forecasts_insert ON advisor_forecasts FOR INSERT WITH CHECK (farm_id IN (SELECT app.user_farm_ids()));
--> statement-breakpoint
GRANT SELECT, INSERT ON advisor_forecasts TO abziyar_app;
--> statement-breakpoint
ALTER TABLE advisor_scenarios ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE advisor_scenarios FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY advisor_scenarios_select ON advisor_scenarios FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
--> statement-breakpoint
CREATE POLICY advisor_scenarios_insert ON advisor_scenarios FOR INSERT
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()) AND created_by = app.current_user_id());
--> statement-breakpoint
CREATE POLICY advisor_scenarios_update ON advisor_scenarios FOR UPDATE USING (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
GRANT SELECT, INSERT ON advisor_scenarios TO abziyar_app;
--> statement-breakpoint
GRANT UPDATE (applied, ends_on) ON advisor_scenarios TO abziyar_app;
--> statement-breakpoint
-- What the advisor reads for a farm's ponds (all, or only p_ponds): the open cycle's last three weeks, every biometry and
-- survival estimate, the harvests so far and today's planned feed. Runs with the caller's rights, so a member sees their farm.
CREATE OR REPLACE FUNCTION app.advisor_input(p_farm uuid, p_ponds uuid[] DEFAULT NULL)
RETURNS TABLE ("pondId" text, label text, "areaM2" float8, threshold float8, "cycleId" text, "stockedOn" text, "stockedCount" int,
  feed jsonb, "feedTotal" float8, oxygen jsonb, temp jsonb, bio jsonb, survival jsonb, deaths jsonb, "hCount" float8, "hKg" float8,
  planned float8)
LANGUAGE sql STABLE SET search_path = public, pg_temp AS $$
  WITH f AS (SELECT id, time_zone, oxygen_threshold, (now() AT TIME ZONE time_zone)::date AS today FROM farms WHERE id = p_farm)
  SELECT p.id::text, p.label, p.area_m2::float8,
    coalesce(p.oxygen_threshold, f.oxygen_threshold, 4)::float8,
    c.id::text, c.stocked_on::text, c.stocked_count,
    coalesce((SELECT jsonb_agg(jsonb_build_object('d', d, 'kg', kg, 'meals', meals) ORDER BY d) FROM (
      SELECT local_date::text AS d, sum(feed_kg)::float8 AS kg, (count(*) FILTER (WHERE feed_kg > 0))::int AS meals FROM feedings
      WHERE farm_id = f.id AND cycle_id = c.id AND deleted_at IS NULL AND local_date > f.today - 21 GROUP BY local_date) x), '[]'),
    coalesce((SELECT sum(feed_kg) FROM feedings WHERE farm_id = f.id AND cycle_id = c.id AND deleted_at IS NULL), 0)::float8,
    coalesce((SELECT jsonb_agg(jsonb_build_object('d', local_date, 'v', oxygen_mg_l,
        'at', to_char(occurred_at AT TIME ZONE f.time_zone, 'FMHH24:MI')) ORDER BY local_date) FROM water_readings
      WHERE farm_id = f.id AND cycle_id = c.id AND slot = 'morning' AND oxygen_mg_l IS NOT NULL AND deleted_at IS NULL
        AND local_date > f.today - 21), '[]'),
    coalesce((SELECT jsonb_agg(jsonb_build_object('d', local_date, 'v', temp_c) ORDER BY local_date) FROM water_readings
      WHERE farm_id = f.id AND cycle_id = c.id AND slot = 'morning' AND temp_c IS NOT NULL AND deleted_at IS NULL
        AND local_date > f.today - 21), '[]'),
    coalesce((SELECT jsonb_agg(jsonb_build_object('d', local_date, 'g', avg_weight_g) ORDER BY local_date) FROM biometries
      WHERE farm_id = f.id AND cycle_id = c.id AND deleted_at IS NULL), '[]'),
    coalesce((SELECT jsonb_agg(jsonb_build_object('d', local_date, 'p', survival_pct) ORDER BY local_date) FROM survival_estimates
      WHERE farm_id = f.id AND cycle_id = c.id AND deleted_at IS NULL), '[]'),
    coalesce((SELECT jsonb_agg(jsonb_build_object('d', d, 'n', n) ORDER BY d) FROM (SELECT local_date::text AS d, sum(count)::int AS n
      FROM mortalities WHERE farm_id = f.id AND cycle_id = c.id AND deleted_at IS NULL AND local_date > f.today - 21
      GROUP BY local_date) x), '[]'),
    coalesce((SELECT sum(weight_kg * coalesce(count_per_kg, 1000 / avg_weight_g)) FROM harvests
      WHERE farm_id = f.id AND cycle_id = c.id AND deleted_at IS NULL), 0)::float8,
    coalesce((SELECT sum(weight_kg) FROM harvests WHERE farm_id = f.id AND cycle_id = c.id AND deleted_at IS NULL), 0)::float8,
    (SELECT coalesce(owner_kg, kg)::float8 FROM advisor_plans WHERE farm_id = f.id AND day = f.today AND pond_id = p.id)
  FROM ponds p CROSS JOIN f
    LEFT JOIN pond_cycles c ON c.pond_id = p.id AND c.farm_id = p.farm_id AND c.closed_on IS NULL AND c.deleted_at IS NULL
  WHERE p.farm_id = f.id AND (p_ponds IS NULL OR p.id = ANY (p_ponds))
  ORDER BY p.sort_order, p.label
$$;
--> statement-breakpoint
-- ش۱-۴ note 3: a consultant reads the advisor for the ponds the owner allowed, while the collaboration runs and only when
-- the owner shared oxygen and losses, which the forecast is made from. Never writes anything.
CREATE OR REPLACE FUNCTION app.consult_advisor(p_request uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r record; v_ponds uuid[]; v_today date; v_tomorrow date;
BEGIN
  SELECT * INTO r FROM consult_requests
  WHERE id = p_request AND consultant_id = app.current_user_id() AND status = 'active' AND (ends_at IS NULL OR ends_at > now());
  IF NOT FOUND OR NOT (r.sections ? 'water' AND r.sections ? 'mortality') THEN
    RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
  END IF;
  v_ponds := ARRAY(SELECT x::uuid FROM jsonb_array_elements_text(r.pond_ids) x);
  v_today := app.farm_day(r.farm_id);
  v_tomorrow := v_today + 1;
  RETURN (SELECT jsonb_build_object(
    'farmId', f.id, 'name', f.name, 'today', v_today::text, 'clock', to_char(now() AT TIME ZONE f.time_zone, 'HH24:MI'),
    'updatedAt', (SELECT to_char(max(w.submitted_at) AT TIME ZONE f.time_zone, 'FMHH24:MI') FROM water_readings w
      WHERE w.farm_id = f.id AND w.pond_id = ANY (v_ponds) AND w.slot = 'morning' AND w.deleted_at IS NULL AND w.local_date = v_today),
    'ponds', (SELECT coalesce(jsonb_agg(to_jsonb(i)), '[]') FROM app.advisor_input(f.id, v_ponds) i),
    'plans', (SELECT coalesce(jsonb_agg(jsonb_build_object(
        'day', a.day::text, 'pondId', a.pond_id::text, 'label', p.label, 'cycleId', a.cycle_id::text, 'kg', a.kg::float8, 'meals', a.meals,
        'todayKg', a.today_kg::float8, 'oxygenMin', a.oxygen_min::float8, 'aeratorFrom', a.aerator_from, 'aeratorTo', a.aerator_to,
        'extraHours', a.extra_hours, 'confidence', a.confidence, 'basisDays', a.basis_days, 'basisBio', a.basis_bio::text,
        'reasons', a.reasons, 'important', a.important, 'ownerKg', a.owner_kg::float8, 'ownerReason', a.owner_reason,
        'changedBy', a.changed_by_name,
        'started', EXISTS (SELECT 1 FROM feedings g WHERE g.farm_id = a.farm_id AND g.cycle_id = a.cycle_id AND g.local_date = a.day
          AND g.deleted_at IS NULL)) ORDER BY a.important DESC, p.sort_order, p.label), '[]')
      FROM advisor_plans a JOIN ponds p ON p.id = a.pond_id AND p.farm_id = a.farm_id
      WHERE a.farm_id = f.id AND a.pond_id = ANY (v_ponds) AND a.day IN (v_today, v_tomorrow)))
  FROM farms f WHERE f.id = r.farm_id);
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.consult_advisor(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.advisor_input(uuid, uuid[]) TO abziyar_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consult_advisor(uuid) TO abziyar_app;
