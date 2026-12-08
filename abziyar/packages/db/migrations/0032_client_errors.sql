CREATE TABLE "client_error_alerts" (
	"fingerprint" text NOT NULL,
	"day" date NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"alerted_at" timestamp with time zone,
	CONSTRAINT "client_error_alerts_fingerprint_day_pk" PRIMARY KEY("fingerprint","day")
);
--> statement-breakpoint
CREATE TABLE "client_errors" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"occurred_at" timestamp with time zone,
	"app_version" text NOT NULL,
	"build" text,
	"platform" text NOT NULL,
	"route" text,
	"message" text NOT NULL,
	"stack" text,
	"fingerprint" text,
	CONSTRAINT "client_errors_size_ck" CHECK (length("client_errors"."message") <= 500 and length(coalesce("client_errors"."stack", '')) <= 4000)
);
--> statement-breakpoint
CREATE INDEX "client_errors_received_idx" ON "client_errors" USING btree ("received_at");
--> statement-breakpoint
-- The app may file a report but never read one back (so no INSERT ... RETURNING:
-- the API makes the id). People on support read reports with the owner role,
-- which bypasses RLS; see handoff/support/runbook.fa.md.
ALTER TABLE client_errors ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_errors FORCE ROW LEVEL SECURITY;
CREATE POLICY client_errors_insert ON client_errors FOR INSERT TO abziyar_app WITH CHECK (true);
GRANT INSERT ON client_errors TO abziyar_app;
--> statement-breakpoint
-- Only the functions below read or write this table; the app role has no grants on it.
ALTER TABLE client_error_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_error_alerts FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
-- Counts one report of an error for today (Tehran) and, when p_claim is set,
-- claims today's single notice for it. o_alert is true for exactly one caller
-- per fingerprint and day, even when reports arrive at the same moment.
CREATE OR REPLACE FUNCTION app.note_client_error(p_fingerprint text, p_claim boolean)
RETURNS TABLE (o_day date, o_count integer, o_alert boolean)
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_day date := (now() AT TIME ZONE 'Asia/Tehran')::date;
BEGIN
  IF p_fingerprint IS NULL OR length(p_fingerprint) NOT BETWEEN 8 AND 128 THEN
    RAISE EXCEPTION 'invalid fingerprint' USING ERRCODE = '22023';
  END IF;
  INSERT INTO client_error_alerts AS a (fingerprint, day, count) VALUES (p_fingerprint, v_day, 1)
  ON CONFLICT (fingerprint, day) DO UPDATE SET count = a.count + 1
  RETURNING a.day, a.count INTO o_day, o_count;
  o_alert := false;
  IF p_claim THEN
    UPDATE client_error_alerts a SET alerted_at = now()
    WHERE a.fingerprint = p_fingerprint AND a.day = v_day AND a.alerted_at IS NULL;
    o_alert := FOUND;
  END IF;
  RETURN NEXT;
END
$$;
--> statement-breakpoint
-- The notice could not be sent: let the next report of the same error try again.
CREATE OR REPLACE FUNCTION app.release_client_error_alert(p_fingerprint text, p_day date) RETURNS void
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  UPDATE client_error_alerts SET alerted_at = NULL WHERE fingerprint = p_fingerprint AND day = p_day
$$;
--> statement-breakpoint
-- Retention: reports and daily counts are kept for 90 days. Fixed here, not a
-- parameter, so the app role cannot delete newer reports.
CREATE OR REPLACE FUNCTION app.prune_client_errors() RETURNS integer
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_deleted integer;
BEGIN
  DELETE FROM client_errors WHERE received_at < now() - interval '90 days';
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  DELETE FROM client_error_alerts WHERE day < (now() AT TIME ZONE 'Asia/Tehran')::date - 90;
  RETURN v_deleted;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.note_client_error(text, boolean), app.release_client_error_alert(text, date), app.prune_client_errors() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.note_client_error(text, boolean), app.release_client_error_alert(text, date), app.prune_client_errors() TO abziyar_app;
