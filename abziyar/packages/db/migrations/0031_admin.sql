CREATE TABLE "team_log" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"staff_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"farm_id" uuid,
	"subject_id" uuid,
	"what" text NOT NULL,
	"reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "team_log_kind_ck" CHECK ("team_log"."kind" IN ('look', 'consultant', 'payment', 'payout', 'signout', 'block', 'customer')),
	CONSTRAINT "team_log_reason_ck" CHECK ("team_log"."kind" <> 'look' OR length(trim("team_log"."reason")) >= 3)
);
--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "app_version" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "blocked_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "blocked_reason" text;--> statement-breakpoint
ALTER TABLE "team_log" ADD CONSTRAINT "team_log_staff_id_users_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_log" ADD CONSTRAINT "team_log_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_log" ADD CONSTRAINT "team_log_subject_id_users_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "team_log_farm_idx" ON "team_log" USING btree ("farm_id");--> statement-breakpoint
-- Boards ت۱ to ت۵: the Abziyar team's panel. The team is no farm's member, so it reads through these functions only,
-- each checking is_platform_staff first. They return what support needs (counts, devices, bills, people) and never a
-- farm's records; looking at those asks a reason and is written to team_log, which the farm's owner can read.
ALTER TABLE "team_log" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "team_log" FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY team_log_owner_read ON team_log FOR SELECT TO abziyar_app
  USING (kind = 'look' AND farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
GRANT SELECT ON team_log TO abziyar_app;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION app.require_staff() RETURNS uuid
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v uuid := app.current_user_id();
BEGIN
  IF v IS NULL OR NOT EXISTS (SELECT 1 FROM users WHERE id = v AND is_platform_staff AND blocked_at IS NULL) THEN
    RAISE EXCEPTION 'staff only' USING ERRCODE = '42501';
  END IF;
  RETURN v;
END
$$;
--> statement-breakpoint
-- A blocked person cannot sign in again (ت۵-۱ «مسدود کردن»).
CREATE OR REPLACE FUNCTION app.mobile_can_sign_in(p_mobile text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT NOT EXISTS (SELECT 1 FROM users u WHERE u.mobile = p_mobile AND u.blocked_at IS NOT NULL) AND (EXISTS (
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
  ))
$$;
--> statement-breakpoint
-- ت۱-۱, ت۲-۱: every customer with its farms, each farm's cycles and subscription payments for the bills, and when its
-- last record arrived.
CREATE OR REPLACE FUNCTION app.admin_customers() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM app.require_staff();
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object(
    'id', a.id, 'name', a.name, 'mobile', a.owner_mobile, 'createdAt', a.created_at,
    'owner', (SELECT u.full_name FROM users u WHERE u.mobile = a.owner_mobile),
    'farms', coalesce((SELECT jsonb_agg(jsonb_build_object(
      'id', f.id, 'name', f.name, 'province', f.province, 'county', f.county,
      'joined', (f.created_at AT TIME ZONE f.time_zone)::date, 'today', (now() AT TIME ZONE f.time_zone)::date,
      'ponds', (SELECT count(*) FROM ponds p WHERE p.farm_id = f.id),
      'open', (SELECT count(DISTINCT c.pond_id) FROM pond_cycles c WHERE c.farm_id = f.id AND c.deleted_at IS NULL AND c.closed_on IS NULL),
      'lastRecordAt', (SELECT max(o.received_at) FROM sync_ops o WHERE o.farm_id = f.id AND o.status = 'applied'),
      'cycles', coalesce((SELECT jsonb_agg(jsonb_build_object('pondId', c.pond_id, 'label', p.label, 'from', c.stocked_on, 'to', c.closed_on))
        FROM pond_cycles c JOIN ponds p ON p.id = c.pond_id WHERE c.farm_id = f.id AND c.deleted_at IS NULL), '[]'),
      'payments', coalesce((SELECT jsonb_agg(jsonb_build_object('month', s.month, 'tracking', s.tracking, 'paidOn', s.paid_on,
        'submittedAt', s.submitted_at, 'confirmedAt', s.confirmed_at)) FROM subscription_payments s WHERE s.farm_id = f.id), '[]')
    ) ORDER BY f.created_at) FROM farms f WHERE f.account_id = a.id), '[]')
  ) ORDER BY a.created_at) FROM accounts a), '[]');
END
$$;
--> statement-breakpoint
-- ت۱-۲, ت۱-۳: a new customer, its farm and ponds, in one step. The owner signs in with the number given.
CREATE OR REPLACE FUNCTION app.admin_create_customer(p jsonb) RETURNS uuid
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_staff uuid := app.require_staff();
  v_user uuid;
  v_account uuid;
  v_farm uuid;
  v_pond jsonb;
BEGIN
  INSERT INTO users (mobile, full_name) VALUES (p->>'mobile', p->>'owner')
    ON CONFLICT (mobile) DO UPDATE SET full_name = coalesce(users.full_name, excluded.full_name) RETURNING id INTO v_user;
  INSERT INTO accounts (name, owner_mobile) VALUES (p->>'owner', p->>'mobile') RETURNING id INTO v_account;
  INSERT INTO farms (account_id, name, province, county) VALUES (v_account, p->>'farm', p->>'province', p->>'county') RETURNING id INTO v_farm;
  INSERT INTO memberships (farm_id, user_id, role) VALUES (v_farm, v_user, 'owner');
  INSERT INTO farm_sync (farm_id) VALUES (v_farm);
  FOR v_pond IN SELECT * FROM jsonb_array_elements(p->'ponds') LOOP
    INSERT INTO ponds (farm_id, label, area_m2, depth_m, sort_order)
    VALUES (v_farm, v_pond->>'label', (v_pond->>'area')::numeric, nullif(v_pond->>'depth', '')::numeric, (v_pond->>'order')::int);
  END LOOP;
  INSERT INTO team_log (staff_id, kind, farm_id, subject_id, what) VALUES (v_staff, 'customer', v_farm, v_user, 'مشتری تازه: ' || (p->>'farm'));
  RETURN v_farm;
END
$$;
--> statement-breakpoint
-- ت۲-۱ «ثبت پرداخت»: the team records a deposit it saw, or confirms the one the owner reported (ع۳-۲).
CREATE OR REPLACE FUNCTION app.admin_bill_paid(p_farm uuid, p_month text, p_tracking text, p_paid_on date, p_amount int) RETURNS void
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_staff uuid := app.require_staff();
BEGIN
  INSERT INTO subscription_payments (farm_id, month, tracking, paid_on, amount, submitted_by, confirmed_at)
  VALUES (p_farm, p_month, p_tracking, p_paid_on, p_amount, v_staff, now())
  ON CONFLICT (farm_id, month) DO UPDATE SET tracking = excluded.tracking, paid_on = excluded.paid_on, confirmed_at = now();
  INSERT INTO team_log (staff_id, kind, farm_id, what) VALUES (v_staff, 'payment', p_farm, 'پرداخت اشتراک ' || p_month || ': ' || p_tracking);
END
$$;
--> statement-breakpoint
-- ت۳-۱: each signed-in phone of a farm's people, from what the phone itself last reported.
CREATE OR REPLACE FUNCTION app.admin_devices() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM app.require_staff();
  RETURN coalesce((SELECT jsonb_agg(x ORDER BY x->>'sentAt' DESC NULLS LAST) FROM (
    SELECT jsonb_build_object('id', s.id, 'userId', u.id, 'name', u.full_name, 'mobile', u.mobile, 'device', s.device_label,
      'version', s.app_version, 'sentAt', s.queued_at, 'queued', s.queued, 'seenAt', s.last_seen_at,
      'farms', (SELECT jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name) ORDER BY f.name) FROM memberships m JOIN farms f ON f.id = m.farm_id
        WHERE m.user_id = u.id AND m.revoked_at IS NULL)) AS x
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.revoked_at IS NULL AND s.expires_at > now() AND coalesce(s.device_label, '') NOT LIKE 'وب%'
      AND EXISTS (SELECT 1 FROM memberships m WHERE m.user_id = u.id AND m.revoked_at IS NULL)) q), '[]');
END
$$;
--> statement-breakpoint
-- ت۳-۲, ت۳-۴: a look at one phone's queue. The reason is required and the look is logged for the farm's owner first.
CREATE OR REPLACE FUNCTION app.admin_look_queue(p_session uuid, p_farm uuid, p_reason text) RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_staff uuid := app.require_staff();
  v_user uuid;
  v_name text;
BEGIN
  SELECT s.user_id, u.full_name INTO v_user, v_name FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = p_session;
  IF v_user IS NULL OR NOT EXISTS (SELECT 1 FROM memberships WHERE user_id = v_user AND farm_id = p_farm) THEN
    RAISE EXCEPTION 'no such phone' USING ERRCODE = '42501';
  END IF;
  INSERT INTO team_log (staff_id, kind, farm_id, subject_id, what, reason)
  VALUES (v_staff, 'look', p_farm, v_user, 'صف گوشی ' || coalesce(v_name, ''), trim(p_reason));
  RETURN jsonb_build_object(
    'device', (SELECT jsonb_build_object('label', device_label, 'version', app_version, 'queued', queued, 'sentAt', queued_at, 'seenAt', last_seen_at)
      FROM sessions WHERE id = p_session),
    'ops', coalesce((SELECT jsonb_agg(jsonb_build_object('entity', o.entity, 'kind', o.kind, 'status', o.status, 'reason', o.reason, 'at', o.received_at)
      ORDER BY o.received_at DESC) FROM (SELECT * FROM sync_ops WHERE farm_id = p_farm AND user_id = v_user
        AND received_at > now() - interval '14 days' ORDER BY received_at DESC LIMIT 30) o), '[]'),
    'held', (SELECT count(*) FROM held_ops WHERE farm_id = p_farm AND user_id = v_user AND decision IS NULL));
END
$$;
--> statement-breakpoint
-- ت۳-۳: every look, newest first.
CREATE OR REPLACE FUNCTION app.admin_access_log() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM app.require_staff();
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', l.id, 'at', l.created_at, 'staff', u.full_name, 'farm', f.name, 'what', l.what, 'reason', l.reason)
    ORDER BY l.created_at DESC) FROM team_log l JOIN users u ON u.id = l.staff_id LEFT JOIN farms f ON f.id = l.farm_id WHERE l.kind = 'look'), '[]');
END
$$;
--> statement-breakpoint
-- ت۴-۱, ت۴-۳: consultants waiting for the team, verified, or sent back; with their documents' kinds.
CREATE OR REPLACE FUNCTION app.admin_consultants() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM app.require_staff();
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', c.user_id, 'name', c.full_name, 'city', c.city, 'specialty', c.specialty,
    'topics', c.topics, 'years', c.years, 'fee', c.fee_per_pond, 'feeProposed', c.fee_proposed, 'feeProposedAt', c.fee_proposed_at,
    'reviewState', c.review_state, 'reviewNote', c.review_note, 'submittedAt', c.submitted_at, 'verifiedAt', c.verified_at,
    'files', coalesce((SELECT jsonb_agg(jsonb_build_object('kind', x.kind, 'mime', x.mime, 'status', x.status)) FROM consultant_files x
      WHERE x.user_id = c.user_id AND x.kind <> 'photo'), '[]')) ORDER BY c.submitted_at DESC NULLS LAST) FROM consultants c), '[]');
END
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION app.admin_consultant_file(p_user uuid, p_kind text) RETURNS TABLE (mime text, bytes bytea)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM app.require_staff();
  RETURN QUERY SELECT f.mime, f.bytes FROM consultant_files f WHERE f.user_id = p_user AND f.kind = p_kind;
END
$$;
--> statement-breakpoint
-- ت۴-۱ «تأیید مشاور و هزینه» or «نیاز به اصلاح» (its note reaches the consultant). A new consultant enters the list
-- with the fee it proposed; a fee change replaces the shown fee.
CREATE OR REPLACE FUNCTION app.admin_consultant_decide(p_user uuid, p_approve boolean, p_note text) RETURNS void
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_staff uuid := app.require_staff();
  v_name text;
  v_verified boolean;
BEGIN
  SELECT full_name, verified_at IS NOT NULL INTO v_name, v_verified FROM consultants WHERE user_id = p_user FOR UPDATE;
  IF v_name IS NULL THEN RAISE EXCEPTION 'no such consultant' USING ERRCODE = '42501'; END IF;
  IF p_approve THEN
    UPDATE consultants SET fee_per_pond = coalesce(fee_proposed, fee_per_pond), fee_proposed = NULL, fee_proposed_at = NULL,
      verified_at = coalesce(verified_at, now()), review_state = NULL, review_note = NULL WHERE user_id = p_user;
    UPDATE consultant_files SET status = 'accepted' WHERE user_id = p_user;
  ELSIF v_verified THEN
    UPDATE consultants SET fee_proposed = NULL, fee_proposed_at = NULL, review_note = p_note WHERE user_id = p_user;
  ELSE
    UPDATE consultants SET review_state = 'fix', review_note = p_note WHERE user_id = p_user;
  END IF;
  INSERT INTO team_log (staff_id, kind, subject_id, what, reason)
  VALUES (v_staff, 'consultant', p_user, CASE WHEN p_approve THEN 'تأیید ' ELSE 'نیاز به اصلاح ' END || v_name, p_note);
END
$$;
--> statement-breakpoint
-- ت۴-۲: what each farm paid its consultant, by the month the cooperation's period ended in.
CREATE OR REPLACE FUNCTION app.admin_consult_payments() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM app.require_staff();
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'consultantId', r.consultant_id, 'consultant', c.full_name, 'farmId', p.farm_id,
    'amount', p.amount, 'status', p.status, 'periodTo', coalesce(p.period_to, p.due_at), 'paidAt', p.paid_at, 'payoutAt', p.payout_at,
    'payoutTracking', p.payout_tracking, 'iban', c.iban)) FROM consult_payments p JOIN consult_requests r ON r.id = p.request_id
    JOIN consultants c ON c.user_id = r.consultant_id WHERE p.status <> 'cancelled'), '[]');
END
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION app.admin_payout(p_ids uuid[], p_tracking text) RETURNS void
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_staff uuid := app.require_staff();
BEGIN
  UPDATE consult_payments SET payout_at = now(), payout_tracking = p_tracking
  WHERE id = ANY (p_ids) AND status = 'paid' AND payout_at IS NULL;
  INSERT INTO team_log (staff_id, kind, what, reason) VALUES (v_staff, 'payout', 'پرداخت به مشاور: ' || p_tracking, NULL);
END
$$;
--> statement-breakpoint
-- ت۵-۱: one row for each role in each farm, the consultants' cooperations included.
CREATE OR REPLACE FUNCTION app.admin_users() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  PERFORM app.require_staff();
  RETURN coalesce((SELECT jsonb_agg(x) FROM (
    SELECT jsonb_build_object('userId', u.id, 'name', u.full_name, 'mobile', u.mobile, 'role', m.role, 'keeper', m.has_storekeeper_role,
      'farm', f.name, 'farmId', f.id, 'revokedAt', m.revoked_at, 'until', NULL, 'blockedAt', u.blocked_at,
      'seenAt', (SELECT max(s.last_seen_at) FROM sessions s WHERE s.user_id = u.id)) AS x
    FROM memberships m JOIN users u ON u.id = m.user_id JOIN farms f ON f.id = m.farm_id
    UNION ALL
    SELECT jsonb_build_object('userId', u.id, 'name', coalesce(c.full_name, u.full_name), 'mobile', u.mobile, 'role', 'consultant', 'keeper', false,
      'farm', f.name, 'farmId', f.id, 'revokedAt', r.ended_at, 'until', r.ends_at, 'blockedAt', u.blocked_at,
      'seenAt', (SELECT max(s.last_seen_at) FROM sessions s WHERE s.user_id = u.id))
    FROM consult_requests r JOIN consultants c ON c.user_id = r.consultant_id JOIN users u ON u.id = c.user_id JOIN farms f ON f.id = r.farm_id
    WHERE r.status = 'active') q), '[]');
END
$$;
--> statement-breakpoint
-- ت۵-۱ menu: «ورود همه‌جا را ببند» for a lost phone, or «مسدود کردن» with its reason. Both are logged.
CREATE OR REPLACE FUNCTION app.admin_user_action(p_user uuid, p_block boolean, p_reason text) RETURNS void
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_staff uuid := app.require_staff();
  v_name text;
BEGIN
  SELECT coalesce(full_name, mobile) INTO v_name FROM users WHERE id = p_user;
  IF v_name IS NULL OR p_user = v_staff THEN RAISE EXCEPTION 'no such user' USING ERRCODE = '42501'; END IF;
  UPDATE sessions SET revoked_at = now() WHERE user_id = p_user AND revoked_at IS NULL;
  IF p_block THEN UPDATE users SET blocked_at = now(), blocked_reason = p_reason WHERE id = p_user; END IF;
  INSERT INTO team_log (staff_id, kind, subject_id, what, reason)
  VALUES (v_staff, CASE WHEN p_block THEN 'block' ELSE 'signout' END, p_user,
    CASE WHEN p_block THEN 'مسدود کردن ' ELSE 'بستن ورود همه‌جا: ' END || v_name, p_reason);
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.require_staff(), app.admin_customers(), app.admin_create_customer(jsonb), app.admin_bill_paid(uuid, text, text, date, int),
  app.admin_devices(), app.admin_look_queue(uuid, uuid, text), app.admin_access_log(), app.admin_consultants(), app.admin_consultant_file(uuid, text),
  app.admin_consultant_decide(uuid, boolean, text), app.admin_consult_payments(), app.admin_payout(uuid[], text), app.admin_users(),
  app.admin_user_action(uuid, boolean, text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.require_staff(), app.admin_customers(), app.admin_create_customer(jsonb), app.admin_bill_paid(uuid, text, text, date, int),
  app.admin_devices(), app.admin_look_queue(uuid, uuid, text), app.admin_access_log(), app.admin_consultants(), app.admin_consultant_file(uuid, text),
  app.admin_consultant_decide(uuid, boolean, text), app.admin_consult_payments(), app.admin_payout(uuid[], text), app.admin_users(),
  app.admin_user_action(uuid, boolean, text) TO abziyar_app;
