-- Mahdi, 2026-12-09: the field weighs dead shrimp (kg) instead of counting them; the kg come off the biomass.
-- Older counted rows stay as they are. Daily mortality thresholds were shrimp counts and are now kg, so the old
-- values no longer mean anything: they are cleared and the owner sets them again in kg.
ALTER TABLE "mortalities" ALTER COLUMN "count" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "mortalities" ADD COLUMN "weight_kg" numeric;--> statement-breakpoint
ALTER TABLE "mortalities" ADD CONSTRAINT "mortalities_amount_ck" CHECK ("mortalities"."count" is not null or "mortalities"."weight_kg" is not null);--> statement-breakpoint
GRANT UPDATE (weight_kg) ON mortalities TO abziyar_app;--> statement-breakpoint
UPDATE "farms" SET "mortality_threshold" = NULL WHERE "mortality_threshold" IS NOT NULL;--> statement-breakpoint
UPDATE "ponds" SET "mortality_threshold" = NULL WHERE "mortality_threshold" IS NOT NULL;
--> statement-breakpoint
-- The advisor reads each day's loss in kg too (counted rows keep their count); it turns kg into shrimp at that day's weight.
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
    coalesce((SELECT jsonb_agg(jsonb_build_object('d', d, 'n', n, 'kg', kg) ORDER BY d) FROM (SELECT local_date::text AS d, sum(count)::int AS n,
      sum(weight_kg)::float8 AS kg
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
-- The consultant sees today's loss in kg, as the field records it.
CREATE OR REPLACE FUNCTION app.consult_farm_today(p_request uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r record; v_day date;
BEGIN
  SELECT * INTO r FROM consult_requests
  WHERE id = p_request AND consultant_id = app.current_user_id() AND status = 'active' AND (ends_at IS NULL OR ends_at > now());
  IF NOT FOUND THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501'; END IF;
  v_day := app.farm_day(r.farm_id);
  RETURN jsonb_build_object(
    'day', v_day,
    'closed', EXISTS (SELECT 1 FROM farm_day_closures c WHERE c.farm_id = r.farm_id AND c.day = v_day),
    'lastAt', (SELECT max(t.at) FROM (
        SELECT max(w.created_at) AS at FROM water_readings w WHERE w.farm_id = r.farm_id AND w.local_date = v_day
        UNION ALL SELECT max(x.created_at) FROM feedings x WHERE x.farm_id = r.farm_id AND x.local_date = v_day
        UNION ALL SELECT max(m.created_at) FROM mortalities m WHERE m.farm_id = r.farm_id AND m.local_date = v_day) t),
    'ponds', (SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', p.id, 'label', p.label,
      'threshold', coalesce(p.oxygen_threshold, f.oxygen_threshold, 4),
      'oxygen', CASE WHEN r.sections ? 'water' THEN (SELECT jsonb_build_object('value', w.oxygen_mg_l, 'at', w.occurred_at)
        FROM water_readings w WHERE w.pond_id = p.id AND w.local_date = v_day AND w.slot = 'morning' AND w.deleted_at IS NULL
          AND w.oxygen_mg_l IS NOT NULL ORDER BY w.occurred_at DESC LIMIT 1) END,
      'yesterday', CASE WHEN r.sections ? 'water' THEN (SELECT w.oxygen_mg_l FROM water_readings w WHERE w.pond_id = p.id
        AND w.local_date = v_day - 1 AND w.slot = 'morning' AND w.deleted_at IS NULL ORDER BY w.occurred_at DESC LIMIT 1) END,
      'recheck', CASE WHEN r.sections ? 'water' THEN (SELECT a.rechecks -> -1 FROM oxygen_alerts a WHERE a.pond_id = p.id
        AND a.farm_id = r.farm_id AND a.occurred_at >= now() - interval '1 day' AND jsonb_array_length(a.rechecks) > 0
        ORDER BY a.occurred_at DESC LIMIT 1) END,
      'feed', CASE WHEN r.sections ? 'feed' THEN (SELECT jsonb_build_object('kg', coalesce(sum(x.feed_kg), 0), 'meals', count(*),
          'held', min(x.meal) FILTER (WHERE x.skip_reason IS NOT NULL))
        FROM feedings x WHERE x.pond_id = p.id AND x.local_date = v_day AND x.deleted_at IS NULL) END,
      'mortality', CASE WHEN r.sections ? 'mortality' THEN (SELECT sum(m.weight_kg)::float8 FROM mortalities m WHERE m.pond_id = p.id
        AND m.local_date = v_day AND m.deleted_at IS NULL) END
    ) ORDER BY p.sort_order, p.label), '[]'::jsonb)
    FROM ponds p JOIN farms f ON f.id = p.farm_id
    WHERE p.id IN (SELECT x::uuid FROM jsonb_array_elements_text(r.pond_ids) x))
  );
END $$;
