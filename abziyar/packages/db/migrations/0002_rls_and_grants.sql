-- Tenant isolation. The API connects as abziyar_app (NOBYPASSRLS) and sets
-- app.user_id per transaction (see src/with-user.ts). Every farm-scoped
-- table has FORCE ROW LEVEL SECURITY, so even the table owner is filtered
-- unless it has BYPASSRLS. Helper functions are SECURITY DEFINER, owned by
-- the migration role, so policies never recurse into memberships' own RLS.

CREATE SCHEMA IF NOT EXISTS app;
--> statement-breakpoint

CREATE OR REPLACE FUNCTION app.current_user_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT nullif(current_setting('app.user_id', true), '')::uuid
$$;
--> statement-breakpoint

CREATE OR REPLACE FUNCTION app.user_farm_ids() RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT m.farm_id FROM memberships m
  WHERE m.user_id = app.current_user_id() AND m.revoked_at IS NULL
$$;
--> statement-breakpoint

CREATE OR REPLACE FUNCTION app.user_owner_farm_ids() RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT m.farm_id FROM memberships m
  WHERE m.user_id = app.current_user_id() AND m.revoked_at IS NULL AND m.role = 'owner'
$$;
--> statement-breakpoint

-- Users who share at least one active farm with the current user (and the user).
CREATE OR REPLACE FUNCTION app.visible_user_ids() RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT app.current_user_id()
  UNION
  SELECT m.user_id FROM memberships m
  WHERE m.revoked_at IS NULL AND m.farm_id IN (SELECT app.user_farm_ids())
$$;
--> statement-breakpoint

-- Login: find or create the user for a verified mobile. Called by the auth
-- service before any app.user_id exists, so it cannot go through RLS.
CREATE OR REPLACE FUNCTION app.upsert_user_by_mobile(p_mobile text) RETURNS uuid
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_id uuid;
BEGIN
  IF p_mobile !~ '^\+989[0-9]{9}$' THEN
    RAISE EXCEPTION 'invalid Iranian mobile in E.164: %', p_mobile USING ERRCODE = '22023';
  END IF;
  INSERT INTO users (mobile) VALUES (p_mobile)
  ON CONFLICT (mobile) DO UPDATE SET mobile = EXCLUDED.mobile
  RETURNING id INTO v_id;
  RETURN v_id;
END
$$;
--> statement-breakpoint

-- Login is by invitation only (design ک1-2): a number may ask for a code
-- when it has an active membership, owns an account the company opened, or
-- belongs to Abziyar staff. Runs before sign-in, so it bypasses RLS.
CREATE OR REPLACE FUNCTION app.mobile_can_sign_in(p_mobile text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT EXISTS (
    SELECT 1 FROM users u JOIN memberships m ON m.user_id = u.id
    WHERE u.mobile = p_mobile AND m.revoked_at IS NULL
  ) OR EXISTS (
    SELECT 1 FROM accounts a WHERE a.owner_mobile = p_mobile AND a.status = 'active'
  ) OR EXISTS (
    SELECT 1 FROM users u WHERE u.mobile = p_mobile AND u.is_platform_staff
  )
$$;
--> statement-breakpoint

-- Creating a farm needs an owner membership that RLS would otherwise refuse
-- (you are not a member of a farm that does not exist yet).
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
  RETURN v_farm;
END
$$;
--> statement-breakpoint

ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts FORCE ROW LEVEL SECURITY;
ALTER TABLE farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE farms FORCE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships FORCE ROW LEVEL SECURITY;
ALTER TABLE ponds ENABLE ROW LEVEL SECURITY;
ALTER TABLE ponds FORCE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE users FORCE ROW LEVEL SECURITY;
--> statement-breakpoint

-- accounts: visible to members of any of its farms; changed only by platform tooling.
CREATE POLICY accounts_select ON accounts FOR SELECT
  USING (id IN (SELECT f.account_id FROM farms f WHERE f.id IN (SELECT app.user_farm_ids())));
--> statement-breakpoint

-- farms: members read; owners update. Created only through create_farm_with_owner.
CREATE POLICY farms_select ON farms FOR SELECT USING (id IN (SELECT app.user_farm_ids()));
CREATE POLICY farms_update ON farms FOR UPDATE
  USING (id IN (SELECT app.user_owner_farm_ids()))
  WITH CHECK (id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint

-- memberships: members see the farm's team; only owners add, change or revoke.
CREATE POLICY memberships_select ON memberships FOR SELECT
  USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY memberships_insert ON memberships FOR INSERT
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
CREATE POLICY memberships_update ON memberships FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()))
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint

-- ponds: members read; owners create and edit (the pond list is farm setup).
CREATE POLICY ponds_select ON ponds FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY ponds_insert ON ponds FOR INSERT WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
CREATE POLICY ponds_update ON ponds FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()))
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint

-- users: you see yourself and your teammates; you edit only yourself.
CREATE POLICY users_select ON users FOR SELECT USING (id IN (SELECT app.visible_user_ids()));
CREATE POLICY users_update ON users FOR UPDATE
  USING (id = app.current_user_id()) WITH CHECK (id = app.current_user_id());
--> statement-breakpoint

-- Grants. No DELETE on farm data: records are never hard-deleted by the app
-- (revocation and tombstones instead). otp_challenges and sessions are
-- auth-service tables without farm scope.
GRANT USAGE ON SCHEMA public, app TO abziyar_app;
GRANT SELECT ON accounts TO abziyar_app;
GRANT SELECT, UPDATE ON farms, users TO abziyar_app;
GRANT SELECT, INSERT, UPDATE ON memberships, ponds TO abziyar_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON otp_challenges, sessions TO abziyar_app;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA app FROM PUBLIC;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA app TO abziyar_app;
