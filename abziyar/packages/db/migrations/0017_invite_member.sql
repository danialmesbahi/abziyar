-- Board م۵-۲: an owner invites a colleague by mobile. The colleague may not
-- have a users row yet, and an owner cannot write another person's row through
-- RLS, so the invitation runs here after checking the caller owns the farm.
-- Returns 'invited', or 'member' when the number already has active access.
CREATE OR REPLACE FUNCTION app.invite_member(
  p_farm uuid, p_mobile text, p_name text, p_role membership_role, p_storekeeper boolean
) RETURNS TABLE (member_id uuid, status text)
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_user uuid;
  v_active boolean;
BEGIN
  IF p_farm NOT IN (SELECT app.user_owner_farm_ids()) THEN
    RAISE EXCEPTION 'only the farm owner invites' USING ERRCODE = '42501';
  END IF;
  IF p_role = 'owner' OR (p_storekeeper AND p_role <> 'farm_expert') THEN
    RAISE EXCEPTION 'invalid invitation role' USING ERRCODE = '22023';
  END IF;
  IF p_mobile !~ '^\+989[0-9]{9}$' THEN
    RAISE EXCEPTION 'invalid Iranian mobile in E.164: %', p_mobile USING ERRCODE = '22023';
  END IF;
  INSERT INTO users (mobile) VALUES (p_mobile)
  ON CONFLICT (mobile) DO UPDATE SET mobile = EXCLUDED.mobile
  RETURNING id INTO v_user;
  IF nullif(btrim(p_name), '') IS NOT NULL THEN
    UPDATE users SET full_name = btrim(p_name) WHERE id = v_user AND full_name IS NULL;
  END IF;
  SELECT m.revoked_at IS NULL INTO v_active FROM memberships m WHERE m.farm_id = p_farm AND m.user_id = v_user;
  IF v_active THEN
    RETURN QUERY SELECT v_user, 'member'::text;
    RETURN;
  END IF;
  INSERT INTO memberships (farm_id, user_id, role, has_storekeeper_role)
  VALUES (p_farm, v_user, p_role, p_storekeeper)
  ON CONFLICT (farm_id, user_id) DO UPDATE
    SET role = EXCLUDED.role, has_storekeeper_role = EXCLUDED.has_storekeeper_role,
        revoked_at = NULL, created_at = now();
  RETURN QUERY SELECT v_user, 'invited'::text;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.invite_member(uuid, text, text, membership_role, boolean) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.invite_member(uuid, text, text, membership_role, boolean) TO abziyar_app;
