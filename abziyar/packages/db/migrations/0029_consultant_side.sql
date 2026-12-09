CREATE TABLE "consult_notes" (
	"id" uuid PRIMARY KEY NOT NULL,
	"request_id" uuid NOT NULL,
	"farm_id" uuid NOT NULL,
	"pond_id" uuid NOT NULL,
	"consultant_id" uuid NOT NULL,
	"consultant_name" text NOT NULL,
	"body" text NOT NULL,
	"valid_until" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"seen_at" timestamp with time zone,
	"seen_by" uuid,
	"seen_by_name" text,
	CONSTRAINT "consult_notes_body_ck" CHECK (length("consult_notes"."body") BETWEEN 1 AND 1000)
);
--> statement-breakpoint
CREATE TABLE "consultant_files" (
	"user_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"mime" text NOT NULL,
	"bytes" "bytea" NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "consultant_files_user_id_kind_pk" PRIMARY KEY("user_id","kind"),
	CONSTRAINT "consultant_files_kind_ck" CHECK ("consultant_files"."kind" IN ('photo', 'id_front', 'id_back', 'degree', 'experience')),
	CONSTRAINT "consultant_files_status_ck" CHECK ("consultant_files"."status" IN ('pending', 'accepted', 'fix'))
);
--> statement-breakpoint
ALTER TABLE "consult_payments" ADD COLUMN "payout_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "consult_payments" ADD COLUMN "payout_tracking" text;--> statement-breakpoint
ALTER TABLE "consultants" ADD COLUMN "max_farms" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "consultants" ADD COLUMN "listed" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "consultants" ADD COLUMN "iban" text;--> statement-breakpoint
ALTER TABLE "consultants" ADD COLUMN "fee_proposed" bigint;--> statement-breakpoint
ALTER TABLE "consultants" ADD COLUMN "fee_proposed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "consultants" ADD COLUMN "review_state" text;--> statement-breakpoint
ALTER TABLE "consultants" ADD COLUMN "review_note" text;--> statement-breakpoint
ALTER TABLE "consultants" ADD COLUMN "submitted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "consult_notes" ADD CONSTRAINT "consult_notes_request_id_consult_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."consult_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consult_notes" ADD CONSTRAINT "consult_notes_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consult_notes" ADD CONSTRAINT "consult_notes_pond_id_ponds_id_fk" FOREIGN KEY ("pond_id") REFERENCES "public"."ponds"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consult_notes" ADD CONSTRAINT "consult_notes_consultant_id_consultants_user_id_fk" FOREIGN KEY ("consultant_id") REFERENCES "public"."consultants"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consult_notes" ADD CONSTRAINT "consult_notes_seen_by_users_id_fk" FOREIGN KEY ("seen_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consultant_files" ADD CONSTRAINT "consultant_files_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "consult_notes_farm_idx" ON "consult_notes" USING btree ("farm_id");--> statement-breakpoint
CREATE INDEX "consult_notes_consultant_idx" ON "consult_notes" USING btree ("consultant_id");--> statement-breakpoint
ALTER TABLE "consultants" ADD CONSTRAINT "consultants_review_ck" CHECK ("consultants"."review_state" IS NULL OR "consultants"."review_state" IN ('review', 'fix'));--> statement-breakpoint
ALTER TABLE consultant_files ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE consultant_files FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
-- ش۴-۲: the documents are the consultant's and the team's only; owners never read them.
CREATE POLICY consultant_files_own ON consultant_files FOR SELECT USING (user_id = app.current_user_id());
--> statement-breakpoint
GRANT SELECT (user_id, kind, mime, status, created_at) ON consultant_files TO abziyar_app;
--> statement-breakpoint
ALTER TABLE consult_notes ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE consult_notes FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY consult_notes_read ON consult_notes FOR SELECT
  USING (consultant_id = app.current_user_id() OR farm_id IN (SELECT app.user_farm_ids()));
--> statement-breakpoint
GRANT SELECT ON consult_notes TO abziyar_app;
--> statement-breakpoint
-- An invited number signs in to fill the consultant profile (ش۴-۱); the owner gave it as 09… (م۷-۱).
CREATE OR REPLACE FUNCTION app.mobile_can_sign_in(p_mobile text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT EXISTS (
    SELECT 1 FROM users u JOIN memberships m ON m.user_id = u.id
    WHERE u.mobile = p_mobile AND m.revoked_at IS NULL
  ) OR EXISTS (
    SELECT 1 FROM accounts a WHERE a.owner_mobile = p_mobile AND a.status = 'active'
  ) OR EXISTS (
    SELECT 1 FROM users u WHERE u.mobile = p_mobile AND u.is_platform_staff
  ) OR EXISTS (
    SELECT 1 FROM users u JOIN consultants c ON c.user_id = u.id WHERE u.mobile = p_mobile
  ) OR EXISTS (
    SELECT 1 FROM consult_invites i WHERE '+98' || substr(i.mobile, 2) = p_mobile
  )
$$;
--> statement-breakpoint
-- new (invited, no profile yet) | review | fix | verified, or null for someone who is not a consultant.
CREATE OR REPLACE FUNCTION app.consultant_state() RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT coalesce(
    (SELECT CASE WHEN c.review_state IS NOT NULL THEN c.review_state WHEN c.verified_at IS NOT NULL THEN 'verified' ELSE 'review' END
      FROM consultants c WHERE c.user_id = app.current_user_id()),
    (SELECT 'new' FROM users u JOIN consult_invites i ON '+98' || substr(i.mobile, 2) = u.mobile
      WHERE u.id = app.current_user_id() LIMIT 1))
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_state() TO abziyar_app;
--> statement-breakpoint
-- ش۴-۴: who invited this number, waiting until the team verifies the profile.
CREATE OR REPLACE FUNCTION app.consultant_invited_by() RETURNS TABLE (owner text, farm text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT o.full_name, f.name FROM users u
    JOIN consult_invites i ON '+98' || substr(i.mobile, 2) = u.mobile
    JOIN farms f ON f.id = i.farm_id
    LEFT JOIN users o ON o.id = i.created_by
  WHERE u.id = app.current_user_id() ORDER BY i.created_at
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_invited_by() TO abziyar_app;
--> statement-breakpoint
-- ش۴-۱, ش۴-۲, ش۴-۵: a file can be added before the profile is sent, and again when the team asked for a fix.
CREATE OR REPLACE FUNCTION app.consultant_file_put(p_kind text, p_mime text, p_bytes bytea) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_state text := app.consultant_state();
BEGIN
  IF v_state IS NULL OR (p_kind <> 'photo' AND v_state NOT IN ('new', 'fix')) THEN
    RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
  END IF;
  IF p_mime NOT IN ('image/jpeg', 'image/png', 'image/webp', 'application/pdf') OR p_kind = 'photo' AND p_mime = 'application/pdf'
    OR octet_length(p_bytes) > 6000000 THEN
    RAISE EXCEPTION 'bad file' USING ERRCODE = '22023';
  END IF;
  INSERT INTO consultant_files (user_id, kind, mime, bytes) VALUES (app.current_user_id(), p_kind, p_mime, p_bytes)
  ON CONFLICT (user_id, kind) DO UPDATE SET mime = excluded.mime, bytes = excluded.bytes, status = 'pending', created_at = now();
END $$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_file_put(text, text, bytea) TO abziyar_app;
--> statement-breakpoint
-- ش۴-۳: everything goes to the team's queue (ت۴-۱) at once; the fee waits there too.
CREATE OR REPLACE FUNCTION app.consultant_submit(
  p_full_name text, p_city text, p_topics jsonb, p_years integer, p_bio text, p_max_ponds integer, p_max_farms integer,
  p_fee bigint, p_iban text
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_state text := app.consultant_state();
BEGIN
  IF v_state IS DISTINCT FROM 'new' THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501'; END IF;
  IF (SELECT count(*) FROM consultant_files WHERE user_id = app.current_user_id() AND kind IN ('id_front', 'id_back', 'degree')) < 3
    OR jsonb_array_length(p_topics) = 0 OR p_max_ponds < 1 OR p_max_farms < 1 OR p_fee < 1 THEN
    RAISE EXCEPTION 'incomplete' USING ERRCODE = '22023';
  END IF;
  INSERT INTO consultants (user_id, full_name, specialty, topics, city, years, bio, capacity, max_farms, iban, fee_proposed,
    fee_proposed_at, review_state, submitted_at)
  VALUES (app.current_user_id(), p_full_name,
    (SELECT string_agg(t, ' و ') FROM jsonb_array_elements_text(p_topics) t), p_topics, p_city, p_years, nullif(p_bio, ''),
    p_max_ponds, p_max_farms, p_iban, p_fee, now(), 'review', now());
  UPDATE users SET full_name = p_full_name WHERE id = app.current_user_id() AND full_name IS NULL;
END $$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_submit(text, text, jsonb, integer, text, integer, integer, bigint, text) TO abziyar_app;
--> statement-breakpoint
-- ش۴-۵: once the files the team asked for are uploaded again, the profile goes back to the queue.
CREATE OR REPLACE FUNCTION app.consultant_resubmit() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF app.consultant_state() IS DISTINCT FROM 'fix' THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501'; END IF;
  IF EXISTS (SELECT 1 FROM consultant_files WHERE user_id = app.current_user_id() AND status = 'fix') THEN
    RAISE EXCEPTION 'still to fix' USING ERRCODE = '22023';
  END IF;
  UPDATE consultants SET review_state = 'review', submitted_at = now() WHERE user_id = app.current_user_id();
END $$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_resubmit() TO abziyar_app;
--> statement-breakpoint
-- What a consultant has taken on: active collaborations and accepted ones waiting for the owner's first payment.
CREATE OR REPLACE FUNCTION app.consultant_load(p_consultant uuid) RETURNS TABLE (ponds integer, farms integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT coalesce(sum(jsonb_array_length(r.pond_ids)), 0)::int, count(DISTINCT r.farm_id)::int FROM consult_requests r
  WHERE r.consultant_id = p_consultant AND r.kind <> 'renewal'
    AND (r.status = 'active' AND (r.ends_at IS NULL OR r.ends_at > now()) OR r.status = 'accepted' AND r.pay_by > now())
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_load(uuid) TO abziyar_app;
--> statement-breakpoint
-- ش۱-۱: the two maxima never go under the current work; the two switches.
CREATE OR REPLACE FUNCTION app.consultant_settings(p_max_ponds integer, p_max_farms integer, p_accepts_extra boolean, p_listed boolean)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_load record;
BEGIN
  IF app.consultant_state() IS DISTINCT FROM 'verified' THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501'; END IF;
  SELECT * INTO v_load FROM app.consultant_load(app.current_user_id());
  IF p_max_ponds < greatest(v_load.ponds, 1) OR p_max_farms < greatest(v_load.farms, 1) THEN
    RAISE EXCEPTION 'under current work' USING ERRCODE = '22023';
  END IF;
  UPDATE consultants SET capacity = p_max_ponds, max_farms = p_max_farms, accepts_extra = p_accepts_extra, listed = p_listed
  WHERE user_id = app.current_user_id();
END $$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_settings(integer, integer, boolean, boolean) TO abziyar_app;
--> statement-breakpoint
-- ش۱-۶, ش۱-۷: a new fee for the team (ت۴-۱), or null to take the proposal back.
CREATE OR REPLACE FUNCTION app.consultant_propose_fee(p_fee bigint) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF app.consultant_state() IS DISTINCT FROM 'verified' THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501'; END IF;
  IF p_fee IS NOT NULL AND (p_fee < 1 OR p_fee > 1000000000) THEN RAISE EXCEPTION 'bad fee' USING ERRCODE = '22023'; END IF;
  UPDATE consultants SET fee_proposed = p_fee, fee_proposed_at = CASE WHEN p_fee IS NULL THEN NULL ELSE now() END
  WHERE user_id = app.current_user_id();
END $$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_propose_fee(bigint) TO abziyar_app;
--> statement-breakpoint
-- ش۱-۳: accepting more than the capacity raises it to the work it brings, and only upward.
CREATE OR REPLACE FUNCTION app.consultant_raise_capacity(p_ponds integer, p_farms integer) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$
  UPDATE consultants SET capacity = greatest(capacity, p_ponds), max_farms = greatest(max_farms, p_farms)
  WHERE user_id = app.current_user_id() AND verified_at IS NOT NULL
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_raise_capacity(integer, integer) TO abziyar_app;
--> statement-breakpoint
-- ش۱-۲: a consultant's requests with what the consultant may know of the farm before accepting: names, city, pond
-- labels. Deadlines that the owner's reads settle (م۷) are read here as they will be.
CREATE OR REPLACE FUNCTION app.consultant_requests() RETURNS TABLE (
  id uuid, kind text, status text, farm_id uuid, farm text, city text, owner text, pond_ids jsonb, ponds jsonb, months integer,
  sections jsonb, message text, fee bigint, sent_at timestamptz, answer_by timestamptz, pay_by timestamptz, starts_at timestamptz,
  ends_at timestamptz
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT r.id, r.kind,
    CASE
      WHEN r.status = 'pending' AND r.sent_at <= now() - interval '3 days' THEN 'no_response'
      WHEN r.status = 'accepted' AND r.pay_by <= now() THEN 'payment_expired'
      WHEN r.status = 'active' AND r.ends_at <= now() THEN 'completed'
      ELSE r.status END,
    r.farm_id, f.name, coalesce(f.county, f.province), o.full_name, r.pond_ids,
    (SELECT coalesce(jsonb_agg(p.label ORDER BY p.sort_order, p.label), '[]'::jsonb) FROM ponds p
      WHERE p.id IN (SELECT x::uuid FROM jsonb_array_elements_text(r.pond_ids) x)),
    r.months, r.sections, r.message, r.fee_per_pond, r.sent_at, r.sent_at + interval '3 days', r.pay_by, r.starts_at, r.ends_at
  FROM consult_requests r JOIN farms f ON f.id = r.farm_id LEFT JOIN users o ON o.id = r.created_by
  WHERE r.consultant_id = app.current_user_id()
  ORDER BY r.sent_at DESC
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_requests() TO abziyar_app;
--> statement-breakpoint
-- ش۱-۴: the farm's day for the ponds and sections the owner allowed, read only, while the collaboration runs.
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
      'mortality', CASE WHEN r.sections ? 'mortality' THEN (SELECT sum(m.count) FROM mortalities m WHERE m.pond_id = p.id
        AND m.local_date = v_day AND m.deleted_at IS NULL) END
    ) ORDER BY p.sort_order, p.label), '[]'::jsonb)
    FROM ponds p JOIN farms f ON f.id = p.farm_id
    WHERE p.id IN (SELECT x::uuid FROM jsonb_array_elements_text(r.pond_ids) x))
  );
END $$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consult_farm_today(uuid) TO abziyar_app;
--> statement-breakpoint
-- ش۲-۱: a note for one of the allowed ponds while the collaboration runs. Sent once; never edited (ش۲-۳).
CREATE OR REPLACE FUNCTION app.consult_note_add(p_id uuid, p_request uuid, p_pond uuid, p_body text, p_valid_until date)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE r record;
BEGIN
  IF EXISTS (SELECT 1 FROM consult_notes WHERE id = p_id AND consultant_id = app.current_user_id()) THEN RETURN; END IF;
  SELECT * INTO r FROM consult_requests
  WHERE id = p_request AND consultant_id = app.current_user_id() AND status = 'active' AND (ends_at IS NULL OR ends_at > now())
    AND pond_ids ? p_pond::text;
  IF NOT FOUND THEN RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501'; END IF;
  IF length(trim(p_body)) = 0 OR length(p_body) > 1000 OR p_valid_until < app.farm_day(r.farm_id) THEN
    RAISE EXCEPTION 'bad note' USING ERRCODE = '22023';
  END IF;
  INSERT INTO consult_notes (id, request_id, farm_id, pond_id, consultant_id, consultant_name, body, valid_until)
  SELECT p_id, r.id, r.farm_id, p_pond, r.consultant_id, c.full_name, trim(p_body), p_valid_until
  FROM consultants c WHERE c.user_id = r.consultant_id;
END $$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consult_note_add(uuid, uuid, uuid, text, date) TO abziyar_app;
--> statement-breakpoint
-- ش۲-۳: the consultant's notes with the pond and farm names, which the consultant cannot read otherwise.
CREATE OR REPLACE FUNCTION app.consultant_notes() RETURNS TABLE (
  id uuid, request_id uuid, farm_id uuid, farm text, pond_id uuid, pond text, body text, valid_until date, created_at timestamptz,
  seen_at timestamptz, seen_by text
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT n.id, n.request_id, n.farm_id, f.name, n.pond_id, p.label, n.body, n.valid_until, n.created_at, n.seen_at, n.seen_by_name
  FROM consult_notes n JOIN farms f ON f.id = n.farm_id JOIN ponds p ON p.id = n.pond_id
  WHERE n.consultant_id = app.current_user_id() ORDER BY n.created_at DESC
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_notes() TO abziyar_app;
--> statement-breakpoint
-- ش۲-۲: the farm's expert (or owner) taps «دیدم»; the consultant sees who and when.
CREATE OR REPLACE FUNCTION app.consult_note_seen(p_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM consult_notes WHERE id = p_id AND farm_id IN (SELECT app.user_farm_ids())) THEN
    RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
  END IF;
  UPDATE consult_notes n SET seen_at = now(), seen_by = u.id, seen_by_name = u.full_name
  FROM users u WHERE n.id = p_id AND n.seen_at IS NULL AND u.id = app.current_user_id();
END $$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consult_note_seen(uuid) TO abziyar_app;
--> statement-breakpoint
-- Consultants verified before ش۱-۱ had one capacity number; their farm limit starts there (0 means not set).
UPDATE consultants SET max_farms = capacity WHERE max_farms = 0;
