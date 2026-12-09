-- Mahdi, 2026-12-09: an owner may remove a threshold set before, the farm-wide one included (back to «تعیین نشده»).
-- Removing is the owner's alone; the farm expert still sets and changes values.
CREATE OR REPLACE FUNCTION app.set_threshold(p_farm uuid, p_pond uuid, p_field text, p_value numeric) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF p_farm IS NULL OR p_farm NOT IN (SELECT app.user_writer_farm_ids()) THEN
    RAISE EXCEPTION 'not_allowed' USING ERRCODE = '42501';
  END IF;
  IF p_value IS NULL AND p_farm NOT IN (SELECT app.user_owner_farm_ids()) THEN
    RAISE EXCEPTION 'not_allowed' USING ERRCODE = '42501';
  END IF;
  IF p_field = 'oxygen' AND p_value IS NOT NULL AND (p_value < 2 OR p_value > 8) THEN
    RAISE EXCEPTION 'out_of_range' USING ERRCODE = '22023';
  END IF;
  IF p_field = 'mortality' AND p_value IS NOT NULL AND (p_value < 1 OR p_value > 1000000 OR p_value <> round(p_value)) THEN
    RAISE EXCEPTION 'out_of_range' USING ERRCODE = '22023';
  END IF;
  IF p_pond IS NULL THEN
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
