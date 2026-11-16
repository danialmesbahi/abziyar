-- Offline sync: who may write which farm records, how changes are ordered,
-- and which columns an edit may touch. See docs/sync.md.

-- Members who record farm data (owner and farm expert; not storekeeper).
CREATE OR REPLACE FUNCTION app.user_writer_farm_ids() RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT m.farm_id FROM memberships m
  WHERE m.user_id = app.current_user_id() AND m.revoked_at IS NULL
    AND m.role IN ('owner', 'farm_expert')
$$;
--> statement-breakpoint

-- How long after creation the owner may still edit or delete a daily record.
-- Experts never edit their own records; they are checked at entry instead.
CREATE OR REPLACE FUNCTION app.owner_edit_window() RETURNS interval
LANGUAGE sql IMMUTABLE AS $$ SELECT interval '48 hours' $$;
--> statement-breakpoint

-- The farm's next change number. The UPDATE locks the farm_sync row until
-- the calling transaction ends, so writes to one farm are numbered in commit
-- order: a reader can never see seq 11 while seq 10 is still uncommitted.
CREATE OR REPLACE FUNCTION app.next_sync_seq(p_farm uuid) RETURNS bigint
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_seq bigint;
BEGIN
  IF p_farm IS NULL OR p_farm NOT IN (SELECT app.user_writer_farm_ids()) THEN
    RAISE EXCEPTION 'not a writer on farm %', p_farm USING ERRCODE = '42501';
  END IF;
  UPDATE farm_sync SET seq = seq + 1 WHERE farm_id = p_farm RETURNING seq INTO v_seq;
  IF v_seq IS NULL THEN
    RAISE EXCEPTION 'farm % has no sync state', p_farm USING ERRCODE = '55000';
  END IF;
  RETURN v_seq;
END
$$;
--> statement-breakpoint

-- Every farm gets its sync state when it is created.
CREATE OR REPLACE FUNCTION app.create_farm_with_owner(
  p_account_name text, p_farm_name text, p_province text DEFAULT NULL, p_county text DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_user uuid := app.current_user_id();
  v_mobile text;
  v_account uuid;
  v_farm uuid;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'app.user_id is not set' USING ERRCODE = '42501';
  END IF;
  SELECT mobile INTO v_mobile FROM users WHERE id = v_user;
  IF v_mobile IS NULL THEN
    RAISE EXCEPTION 'unknown user %', v_user USING ERRCODE = '42501';
  END IF;
  INSERT INTO accounts (name, owner_mobile) VALUES (p_account_name, v_mobile) RETURNING id INTO v_account;
  INSERT INTO farms (account_id, name, province, county)
  VALUES (v_account, p_farm_name, p_province, p_county) RETURNING id INTO v_farm;
  INSERT INTO memberships (farm_id, user_id, role) VALUES (v_farm, v_user, 'owner');
  INSERT INTO farm_sync (farm_id) VALUES (v_farm);
  RETURN v_farm;
END
$$;
--> statement-breakpoint

INSERT INTO farm_sync (farm_id) SELECT id FROM farms ON CONFLICT DO NOTHING;
--> statement-breakpoint

-- A daily record must fall inside its cycle: not before stocking, not after
-- the cycle was closed. Rejected with a code the phone shows to the expert.
CREATE OR REPLACE FUNCTION app.check_record_in_cycle() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_stocked date;
  v_closed date;
BEGIN
  SELECT stocked_on, closed_on INTO v_stocked, v_closed
  FROM pond_cycles WHERE id = NEW.cycle_id AND farm_id = NEW.farm_id AND pond_id = NEW.pond_id;
  IF NOT FOUND THEN
    RETURN NEW; -- the foreign key reports it
  END IF;
  IF NEW.local_date < v_stocked THEN
    RAISE EXCEPTION 'before_stocking' USING ERRCODE = '22023';
  END IF;
  IF v_closed IS NOT NULL AND NEW.local_date > v_closed THEN
    RAISE EXCEPTION 'cycle_closed' USING ERRCODE = '22023';
  END IF;
  RETURN NEW;
END
$$;
--> statement-breakpoint

CREATE TRIGGER water_readings_in_cycle BEFORE INSERT OR UPDATE ON water_readings
  FOR EACH ROW EXECUTE FUNCTION app.check_record_in_cycle();
CREATE TRIGGER feedings_in_cycle BEFORE INSERT OR UPDATE ON feedings
  FOR EACH ROW EXECUTE FUNCTION app.check_record_in_cycle();
CREATE TRIGGER mortalities_in_cycle BEFORE INSERT OR UPDATE ON mortalities
  FOR EACH ROW EXECUTE FUNCTION app.check_record_in_cycle();
CREATE TRIGGER biometries_in_cycle BEFORE INSERT OR UPDATE ON biometries
  FOR EACH ROW EXECUTE FUNCTION app.check_record_in_cycle();
CREATE TRIGGER survival_estimates_in_cycle BEFORE INSERT OR UPDATE ON survival_estimates
  FOR EACH ROW EXECUTE FUNCTION app.check_record_in_cycle();
--> statement-breakpoint

ALTER TABLE farm_sync ENABLE ROW LEVEL SECURITY;
ALTER TABLE farm_sync FORCE ROW LEVEL SECURITY;
ALTER TABLE sync_ops ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_ops FORCE ROW LEVEL SECURITY;
ALTER TABLE pond_cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pond_cycles FORCE ROW LEVEL SECURITY;
ALTER TABLE water_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE water_readings FORCE ROW LEVEL SECURITY;
ALTER TABLE feedings ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedings FORCE ROW LEVEL SECURITY;
ALTER TABLE mortalities ENABLE ROW LEVEL SECURITY;
ALTER TABLE mortalities FORCE ROW LEVEL SECURITY;
ALTER TABLE biometries ENABLE ROW LEVEL SECURITY;
ALTER TABLE biometries FORCE ROW LEVEL SECURITY;
ALTER TABLE survival_estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE survival_estimates FORCE ROW LEVEL SECURITY;
--> statement-breakpoint

-- farm_sync: members read the counter and epoch; only next_sync_seq changes it.
CREATE POLICY farm_sync_select ON farm_sync FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
--> statement-breakpoint

-- sync_ops: writers log their own ops; each member sees their own, owners see the farm's.
CREATE POLICY sync_ops_select ON sync_ops FOR SELECT USING (
  farm_id IN (SELECT app.user_farm_ids())
  AND (user_id = app.current_user_id() OR farm_id IN (SELECT app.user_owner_farm_ids()))
);
CREATE POLICY sync_ops_insert ON sync_ops FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_writer_farm_ids()) AND user_id = app.current_user_id()
);
--> statement-breakpoint

-- pond_cycles: members read; owners start, edit and close cycles.
CREATE POLICY pond_cycles_select ON pond_cycles FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY pond_cycles_insert ON pond_cycles FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_owner_farm_ids()) AND created_by = app.current_user_id()
);
CREATE POLICY pond_cycles_update ON pond_cycles FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()))
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint

-- Daily records: members read; owner and expert record as themselves; only
-- the owner edits or deletes, and only within the edit window.
CREATE POLICY water_readings_select ON water_readings FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY water_readings_insert ON water_readings FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_writer_farm_ids()) AND created_by = app.current_user_id()
);
CREATE POLICY water_readings_update ON water_readings FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()) AND created_at > now() - app.owner_edit_window())
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
CREATE POLICY feedings_select ON feedings FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY feedings_insert ON feedings FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_writer_farm_ids()) AND created_by = app.current_user_id()
);
CREATE POLICY feedings_update ON feedings FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()) AND created_at > now() - app.owner_edit_window())
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
CREATE POLICY mortalities_select ON mortalities FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY mortalities_insert ON mortalities FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_writer_farm_ids()) AND created_by = app.current_user_id()
);
CREATE POLICY mortalities_update ON mortalities FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()) AND created_at > now() - app.owner_edit_window())
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
CREATE POLICY biometries_select ON biometries FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY biometries_insert ON biometries FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_writer_farm_ids()) AND created_by = app.current_user_id()
);
CREATE POLICY biometries_update ON biometries FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()) AND created_at > now() - app.owner_edit_window())
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
CREATE POLICY survival_estimates_select ON survival_estimates FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY survival_estimates_insert ON survival_estimates FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_writer_farm_ids()) AND created_by = app.current_user_id()
);
CREATE POLICY survival_estimates_update ON survival_estimates FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()) AND created_at > now() - app.owner_edit_window())
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint

-- Grants. No DELETE anywhere (tombstones). UPDATE only on the record's values
-- and its sync bookkeeping; never on id, farm, pond, cycle, day, author or times.
GRANT SELECT ON farm_sync TO abziyar_app;
GRANT SELECT, INSERT ON sync_ops TO abziyar_app;
GRANT SELECT, INSERT ON pond_cycles, water_readings, feedings, mortalities, biometries, survival_estimates TO abziyar_app;
GRANT UPDATE (stocked_on, stocked_count, target_harvest_g, closed_on, version, seq, updated_at, deleted_at) ON pond_cycles TO abziyar_app;
GRANT UPDATE (oxygen_mg_l, temp_c, version, seq, updated_at, deleted_at) ON water_readings TO abziyar_app;
GRANT UPDATE (feed_kg, version, seq, updated_at, deleted_at) ON feedings TO abziyar_app;
GRANT UPDATE (count, version, seq, updated_at, deleted_at) ON mortalities TO abziyar_app;
GRANT UPDATE (sample_count, avg_weight_g, version, seq, updated_at, deleted_at) ON biometries TO abziyar_app;
GRANT UPDATE (survival_pct, version, seq, updated_at, deleted_at) ON survival_estimates TO abziyar_app;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA app FROM PUBLIC;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA app TO abziyar_app;
