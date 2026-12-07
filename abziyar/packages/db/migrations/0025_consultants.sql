CREATE TABLE "consult_invites" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"farm_id" uuid NOT NULL,
	"mobile" text NOT NULL,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "consult_payments" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"request_id" uuid NOT NULL,
	"farm_id" uuid NOT NULL,
	"month" integer NOT NULL,
	"amount" bigint NOT NULL,
	"period_from" timestamp with time zone,
	"period_to" timestamp with time zone,
	"due_at" timestamp with time zone NOT NULL,
	"paid_at" timestamp with time zone,
	"tracking" text,
	"status" text DEFAULT 'due' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "consult_requests" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"farm_id" uuid NOT NULL,
	"consultant_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"renews" uuid,
	"pond_ids" jsonb NOT NULL,
	"months" integer,
	"sections" jsonb NOT NULL,
	"message" text,
	"fee_per_pond" bigint NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	"responded_at" timestamp with time zone,
	"decline_reason" text,
	"pay_by" timestamp with time zone,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	CONSTRAINT "consult_requests_kind_ck" CHECK ("consult_requests"."kind" IN ('new', 'extra', 'renewal')),
	CONSTRAINT "consult_requests_months_ck" CHECK ("consult_requests"."months" IS NULL OR "consult_requests"."months" BETWEEN 1 AND 12),
	CONSTRAINT "consult_requests_message_ck" CHECK ("consult_requests"."message" IS NULL OR length("consult_requests"."message") <= 500)
);
--> statement-breakpoint
CREATE TABLE "consult_watches" (
	"farm_id" uuid NOT NULL,
	"consultant_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "consult_watches_farm_id_consultant_id_pk" PRIMARY KEY("farm_id","consultant_id")
);
--> statement-breakpoint
CREATE TABLE "consultants" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"full_name" text NOT NULL,
	"specialty" text NOT NULL,
	"topics" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"city" text NOT NULL,
	"years" integer,
	"bio" text,
	"fee_per_pond" bigint,
	"capacity" integer DEFAULT 0 NOT NULL,
	"accepts_extra" boolean DEFAULT false NOT NULL,
	"verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "consult_invites" ADD CONSTRAINT "consult_invites_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consult_invites" ADD CONSTRAINT "consult_invites_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consult_payments" ADD CONSTRAINT "consult_payments_request_id_consult_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."consult_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consult_payments" ADD CONSTRAINT "consult_payments_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consult_requests" ADD CONSTRAINT "consult_requests_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consult_requests" ADD CONSTRAINT "consult_requests_consultant_id_consultants_user_id_fk" FOREIGN KEY ("consultant_id") REFERENCES "public"."consultants"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consult_requests" ADD CONSTRAINT "consult_requests_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consult_watches" ADD CONSTRAINT "consult_watches_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consult_watches" ADD CONSTRAINT "consult_watches_consultant_id_consultants_user_id_fk" FOREIGN KEY ("consultant_id") REFERENCES "public"."consultants"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consultants" ADD CONSTRAINT "consultants_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "consult_invites_farm_mobile_uq" ON "consult_invites" USING btree ("farm_id","mobile");--> statement-breakpoint
CREATE UNIQUE INDEX "consult_payments_month_uq" ON "consult_payments" USING btree ("request_id","month");--> statement-breakpoint
CREATE INDEX "consult_payments_farm_idx" ON "consult_payments" USING btree ("farm_id");--> statement-breakpoint
CREATE INDEX "consult_requests_farm_idx" ON "consult_requests" USING btree ("farm_id");--> statement-breakpoint
CREATE INDEX "consult_requests_consultant_idx" ON "consult_requests" USING btree ("consultant_id");--> statement-breakpoint
ALTER TABLE consultants ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE consultants FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY consultants_read ON consultants FOR SELECT
  USING (verified_at IS NOT NULL OR user_id = app.current_user_id()
    OR user_id IN (SELECT r.consultant_id FROM consult_requests r WHERE r.farm_id IN (SELECT app.user_owner_farm_ids())));
--> statement-breakpoint
GRANT SELECT ON consultants TO abziyar_app;
--> statement-breakpoint
ALTER TABLE consult_requests ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE consult_requests FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY consult_requests_read ON consult_requests FOR SELECT
  USING (farm_id IN (SELECT app.user_owner_farm_ids()) OR consultant_id = app.current_user_id());
--> statement-breakpoint
CREATE POLICY consult_requests_insert ON consult_requests FOR INSERT
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()) AND created_by = app.current_user_id());
--> statement-breakpoint
CREATE POLICY consult_requests_update ON consult_requests FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()) OR consultant_id = app.current_user_id())
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()) OR consultant_id = app.current_user_id());
--> statement-breakpoint
GRANT SELECT, INSERT ON consult_requests TO abziyar_app;
--> statement-breakpoint
GRANT UPDATE (status, responded_at, decline_reason, pay_by, starts_at, ends_at, ended_at) ON consult_requests TO abziyar_app;
--> statement-breakpoint
ALTER TABLE consult_payments ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE consult_payments FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY consult_payments_read ON consult_payments FOR SELECT
  USING (farm_id IN (SELECT app.user_owner_farm_ids())
    OR request_id IN (SELECT r.id FROM consult_requests r WHERE r.consultant_id = app.current_user_id()));
--> statement-breakpoint
CREATE POLICY consult_payments_write ON consult_payments FOR INSERT
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids())
    OR request_id IN (SELECT r.id FROM consult_requests r WHERE r.consultant_id = app.current_user_id()));
--> statement-breakpoint
CREATE POLICY consult_payments_update ON consult_payments FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()))
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
GRANT SELECT, INSERT ON consult_payments TO abziyar_app;
--> statement-breakpoint
GRANT UPDATE (paid_at, tracking, status, period_from, period_to) ON consult_payments TO abziyar_app;
--> statement-breakpoint
ALTER TABLE consult_watches ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE consult_watches FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY consult_watches_own ON consult_watches FOR ALL
  USING (farm_id IN (SELECT app.user_owner_farm_ids())) WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
GRANT SELECT, INSERT, DELETE ON consult_watches TO abziyar_app;
--> statement-breakpoint
ALTER TABLE consult_invites ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE consult_invites FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY consult_invites_own ON consult_invites FOR ALL
  USING (farm_id IN (SELECT app.user_owner_farm_ids())) WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
GRANT SELECT, INSERT ON consult_invites TO abziyar_app;
--> statement-breakpoint
-- Boards م۷-۱ and م۷-۲: what the system counts for every verified consultant across all farms, which no owner may read
-- row by row. A pending request holds capacity for 3 days and an accepted one until its payment deadline.
CREATE OR REPLACE FUNCTION app.consultant_stats() RETURNS TABLE (
  consultant_id uuid, used integer, farms integer, active_farms integer, ponds integer, since timestamptz, response_hours numeric
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT c.user_id,
    coalesce((SELECT sum(jsonb_array_length(r.pond_ids))::int FROM consult_requests r
      WHERE r.consultant_id = c.user_id AND r.kind <> 'renewal' AND (
        r.status = 'active' AND (r.ends_at IS NULL OR r.ends_at > now())
        OR r.status = 'pending' AND r.sent_at > now() - interval '3 days'
        OR r.status = 'accepted' AND r.pay_by > now())), 0),
    (SELECT count(DISTINCT r.farm_id)::int FROM consult_requests r
      WHERE r.consultant_id = c.user_id AND r.status IN ('active', 'ended', 'completed')),
    (SELECT count(DISTINCT r.farm_id)::int FROM consult_requests r
      WHERE r.consultant_id = c.user_id AND r.status = 'active' AND (r.ends_at IS NULL OR r.ends_at > now())),
    coalesce((SELECT sum(jsonb_array_length(r.pond_ids))::int FROM consult_requests r
      WHERE r.consultant_id = c.user_id AND r.kind <> 'renewal' AND r.status IN ('active', 'ended', 'completed')), 0),
    (SELECT min(r.starts_at) FROM consult_requests r WHERE r.consultant_id = c.user_id AND r.starts_at IS NOT NULL),
    (SELECT round(avg(extract(epoch FROM r.responded_at - r.sent_at) / 3600)::numeric, 1) FROM consult_requests r
      WHERE r.consultant_id = c.user_id AND r.responded_at IS NOT NULL)
  FROM consultants c WHERE c.verified_at IS NOT NULL
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_stats() TO abziyar_app;
--> statement-breakpoint
-- A consultant has no farm of their own, so their profile row lets them sign in too.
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
  )
$$;
