CREATE TABLE "held_ops" (
	"farm_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"op_id" uuid NOT NULL,
	"entity" text NOT NULL,
	"record_id" uuid NOT NULL,
	"data" jsonb NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"decision" text,
	"decided_by" uuid,
	"decided_at" timestamp with time zone,
	CONSTRAINT "held_ops_farm_id_user_id_op_id_pk" PRIMARY KEY("farm_id","user_id","op_id"),
	CONSTRAINT "held_ops_decision" CHECK (decision IS NULL OR decision IN ('approved', 'dismissed'))
);
--> statement-breakpoint
ALTER TABLE "held_ops" ADD CONSTRAINT "held_ops_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "held_ops" ADD CONSTRAINT "held_ops_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "held_ops" ADD CONSTRAINT "held_ops_decided_by_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "held_ops_farm_waiting_idx" ON "held_ops" USING btree ("farm_id") WHERE decision IS NULL;--> statement-breakpoint
-- Owners also see the names of colleagues whose access they revoked: م۵-۴ lists them and م۶ says whose records wait.
CREATE OR REPLACE FUNCTION app.visible_user_ids() RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT app.current_user_id()
  UNION
  SELECT m.user_id FROM memberships m
  WHERE m.revoked_at IS NULL AND m.farm_id IN (SELECT app.user_farm_ids())
  UNION
  SELECT m.user_id FROM memberships m WHERE m.farm_id IN (SELECT app.user_owner_farm_ids())
$$;
--> statement-breakpoint
-- Board م۶: what a phone sends after its user's access was revoked waits here for the owner.
ALTER TABLE held_ops ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE held_ops FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY held_ops_select ON held_ops FOR SELECT USING (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
CREATE POLICY held_ops_update ON held_ops FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()) AND decision IS NULL)
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()) AND decided_by = app.current_user_id());
--> statement-breakpoint
GRANT SELECT ON held_ops TO abziyar_app;
--> statement-breakpoint
GRANT UPDATE (decision, decided_by, decided_at) ON held_ops TO abziyar_app;
--> statement-breakpoint

-- The farm's sync epoch for a user whose access to it was revoked (and not given back); null for anyone else.
CREATE OR REPLACE FUNCTION app.revoked_farm_epoch(p_farm uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT s.epoch::text FROM farm_sync s
  WHERE s.farm_id = p_farm
    AND EXISTS (SELECT 1 FROM memberships m WHERE m.farm_id = p_farm AND m.user_id = app.current_user_id() AND m.revoked_at IS NOT NULL)
    AND NOT EXISTS (SELECT 1 FROM memberships m WHERE m.farm_id = p_farm AND m.user_id = app.current_user_id() AND m.revoked_at IS NULL)
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.revoked_farm_epoch(uuid) TO abziyar_app;
--> statement-breakpoint

-- Keeps one record from a revoked user's phone. Returns «held», or «repeat» when the same op came before;
-- «mismatch» when the op id was used for another record.
CREATE OR REPLACE FUNCTION app.hold_op(
  p_farm uuid, p_op uuid, p_entity text, p_record uuid, p_data jsonb, p_occurred timestamptz
) RETURNS text
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_user uuid := app.current_user_id();
  v_entity text;
  v_record uuid;
BEGIN
  IF app.revoked_farm_epoch(p_farm) IS NULL THEN
    RAISE EXCEPTION 'not a revoked member of farm %', p_farm USING ERRCODE = '42501';
  END IF;
  INSERT INTO held_ops (farm_id, user_id, op_id, entity, record_id, data, occurred_at)
  VALUES (p_farm, v_user, p_op, p_entity, p_record, p_data, p_occurred)
  ON CONFLICT DO NOTHING;
  IF FOUND THEN RETURN 'held'; END IF;
  SELECT entity, record_id INTO v_entity, v_record FROM held_ops WHERE farm_id = p_farm AND user_id = v_user AND op_id = p_op;
  RETURN CASE WHEN v_entity = p_entity AND v_record = p_record THEN 'repeat' ELSE 'mismatch' END;
END
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.hold_op(uuid, uuid, text, uuid, jsonb, timestamptz) TO abziyar_app;
--> statement-breakpoint

-- An approved held record is written by the owner under its author's name.
CREATE POLICY water_readings_insert_reviewed ON water_readings FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_owner_farm_ids()) AND EXISTS (SELECT 1 FROM held_ops h WHERE h.farm_id = water_readings.farm_id
    AND h.record_id = water_readings.id AND h.user_id = water_readings.created_by AND h.decision = 'approved' AND h.decided_by = app.current_user_id())
);
--> statement-breakpoint
CREATE POLICY feedings_insert_reviewed ON feedings FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_owner_farm_ids()) AND EXISTS (SELECT 1 FROM held_ops h WHERE h.farm_id = feedings.farm_id
    AND h.record_id = feedings.id AND h.user_id = feedings.created_by AND h.decision = 'approved' AND h.decided_by = app.current_user_id())
);
--> statement-breakpoint
CREATE POLICY water_exchanges_insert_reviewed ON water_exchanges FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_owner_farm_ids()) AND EXISTS (SELECT 1 FROM held_ops h WHERE h.farm_id = water_exchanges.farm_id
    AND h.record_id = water_exchanges.id AND h.user_id = water_exchanges.created_by AND h.decision = 'approved' AND h.decided_by = app.current_user_id())
);
--> statement-breakpoint
CREATE POLICY mortalities_insert_reviewed ON mortalities FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_owner_farm_ids()) AND EXISTS (SELECT 1 FROM held_ops h WHERE h.farm_id = mortalities.farm_id
    AND h.record_id = mortalities.id AND h.user_id = mortalities.created_by AND h.decision = 'approved' AND h.decided_by = app.current_user_id())
);
--> statement-breakpoint
CREATE POLICY biometries_insert_reviewed ON biometries FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_owner_farm_ids()) AND EXISTS (SELECT 1 FROM held_ops h WHERE h.farm_id = biometries.farm_id
    AND h.record_id = biometries.id AND h.user_id = biometries.created_by AND h.decision = 'approved' AND h.decided_by = app.current_user_id())
);
--> statement-breakpoint
CREATE POLICY survival_estimates_insert_reviewed ON survival_estimates FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_owner_farm_ids()) AND EXISTS (SELECT 1 FROM held_ops h WHERE h.farm_id = survival_estimates.farm_id
    AND h.record_id = survival_estimates.id AND h.user_id = survival_estimates.created_by AND h.decision = 'approved' AND h.decided_by = app.current_user_id())
);
