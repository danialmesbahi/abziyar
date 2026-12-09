-- Custom SQL migration file, put your code below! --
-- ع۱-۲: whether another account already signs in with this number (the app role cannot see strangers).
CREATE OR REPLACE FUNCTION app.mobile_in_use(p_mobile text, p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT EXISTS (SELECT 1 FROM users WHERE mobile = p_mobile AND id <> p_user)
$$;
--> statement-breakpoint
-- ع۱-۲: moves sign-in to a confirmed new number; returns the old one so it can be told.
CREATE OR REPLACE FUNCTION app.change_user_mobile(p_user uuid, p_mobile text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_old text;
BEGIN
  IF EXISTS (SELECT 1 FROM users WHERE mobile = p_mobile AND id <> p_user) THEN
    RAISE EXCEPTION 'mobile_taken' USING ERRCODE = '23505';
  END IF;
  SELECT mobile INTO v_old FROM users WHERE id = p_user FOR UPDATE;
  UPDATE users SET mobile = p_mobile WHERE id = p_user;
  RETURN v_old;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.mobile_in_use(text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION app.change_user_mobile(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.mobile_in_use(text, uuid) TO abziyar_app;
GRANT EXECUTE ON FUNCTION app.change_user_mobile(uuid, text) TO abziyar_app;
