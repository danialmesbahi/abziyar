CREATE TABLE "feed_loan_returns" (
	"id" uuid PRIMARY KEY NOT NULL,
	"loan_id" uuid NOT NULL,
	"kg" numeric NOT NULL,
	"local_date" date NOT NULL,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"created_by_name" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "feed_loan_returns_kg_ck" CHECK ("feed_loan_returns"."kg" > 0)
);
--> statement-breakpoint
CREATE TABLE "feed_loans" (
	"id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"side" text NOT NULL,
	"peer_farm_id" uuid,
	"peer_name" text NOT NULL,
	"peer_phone" text,
	"farm_name" text NOT NULL,
	"item_id" uuid NOT NULL,
	"item_name" text NOT NULL,
	"bag_kg" numeric NOT NULL,
	"kg" numeric NOT NULL,
	"local_date" date NOT NULL,
	"due_on" date,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"created_by_name" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"arrived_at" timestamp with time zone,
	"arrived_kg" numeric,
	"arrived_by_name" text,
	"arrived_reason" text,
	"arrived_item_id" uuid,
	CONSTRAINT "feed_loans_kg_ck" CHECK ("feed_loans"."kg" > 0 and ("feed_loans"."arrived_kg" is null or "feed_loans"."arrived_kg" >= 0)),
	CONSTRAINT "feed_loans_peer_ck" CHECK ("feed_loans"."peer_farm_id" is null or ("feed_loans"."side" = 'gave' and "feed_loans"."peer_farm_id" <> "feed_loans"."farm_id")),
	CONSTRAINT "feed_loans_due_ck" CHECK ("feed_loans"."kind" = 'loan' or "feed_loans"."due_on" is null),
	CONSTRAINT "feed_loans_name_ck" CHECK (length(trim("feed_loans"."peer_name")) between 1 and 100)
);
--> statement-breakpoint
CREATE TABLE "feed_stock_photos" (
	"id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"entry_id" uuid NOT NULL,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"mime" text NOT NULL,
	"bytes" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "feed_stock_photos_mime_ck" CHECK ("feed_stock_photos"."mime" in ('image/jpeg','image/png','image/webp','image/heic','application/pdf')),
	CONSTRAINT "feed_stock_photos_size_ck" CHECK (octet_length("feed_stock_photos"."bytes") <= 6000000)
);
--> statement-breakpoint
ALTER TABLE "feed_stock_entries" DROP CONSTRAINT "feed_stock_kind_ck";--> statement-breakpoint
ALTER TABLE "feed_stock_entries" ADD COLUMN "loan_id" uuid;--> statement-breakpoint
ALTER TABLE "feed_loan_returns" ADD CONSTRAINT "feed_loan_returns_loan_id_feed_loans_id_fk" FOREIGN KEY ("loan_id") REFERENCES "public"."feed_loans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_loan_returns" ADD CONSTRAINT "feed_loan_returns_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_loans" ADD CONSTRAINT "feed_loans_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_loans" ADD CONSTRAINT "feed_loans_peer_farm_id_farms_id_fk" FOREIGN KEY ("peer_farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_loans" ADD CONSTRAINT "feed_loans_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_loans" ADD CONSTRAINT "feed_loans_farm_id_item_id_feed_items_farm_id_id_fk" FOREIGN KEY ("farm_id","item_id") REFERENCES "public"."feed_items"("farm_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_stock_photos" ADD CONSTRAINT "feed_stock_photos_entry_id_feed_stock_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."feed_stock_entries"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_stock_photos" ADD CONSTRAINT "feed_stock_photos_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "feed_loan_returns_loan_idx" ON "feed_loan_returns" USING btree ("loan_id");--> statement-breakpoint
CREATE INDEX "feed_loans_peer_idx" ON "feed_loans" USING btree ("peer_farm_id");--> statement-breakpoint
CREATE INDEX "feed_stock_photos_entry_idx" ON "feed_stock_photos" USING btree ("entry_id");--> statement-breakpoint
ALTER TABLE "feed_stock_entries" ADD CONSTRAINT "feed_stock_entries_loan_id_feed_loans_id_fk" FOREIGN KEY ("loan_id") REFERENCES "public"."feed_loans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_stock_entries" ADD CONSTRAINT "feed_stock_kind_ck" CHECK (("feed_stock_entries"."loan_id" is null and "feed_stock_entries"."counted_kg" is null and "feed_stock_entries"."received_kg" is not null and "feed_stock_entries"."received_kg" > 0 and "feed_stock_entries"."delta_kg" = "feed_stock_entries"."received_kg") or ("feed_stock_entries"."loan_id" is null and "feed_stock_entries"."received_kg" is null and "feed_stock_entries"."counted_kg" is not null and "feed_stock_entries"."counted_kg" >= 0 and "feed_stock_entries"."reason" is not null and length(trim("feed_stock_entries"."reason")) > 0) or ("feed_stock_entries"."loan_id" is not null and "feed_stock_entries"."received_kg" is null and "feed_stock_entries"."counted_kg" is null and "feed_stock_entries"."delta_kg" <> 0));--> statement-breakpoint
ALTER TABLE feed_loans ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE feed_loans FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE feed_loan_returns ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE feed_loan_returns FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
-- Both farms of a loan between two farms in Abziyar read it; every write goes through the functions below.
CREATE POLICY feed_loans_read ON feed_loans FOR SELECT
  USING (farm_id IN (SELECT app.user_farm_ids()) OR peer_farm_id IN (SELECT app.user_farm_ids()));
--> statement-breakpoint
CREATE POLICY feed_loan_returns_read ON feed_loan_returns FOR SELECT
  USING (EXISTS (SELECT 1 FROM feed_loans l WHERE l.id = feed_loan_returns.loan_id));
--> statement-breakpoint
GRANT SELECT ON feed_loans, feed_loan_returns TO abziyar_app;
--> statement-breakpoint
-- The store keeper of a farm, or its expert who also keeps the store (as for a stock count).
CREATE OR REPLACE FUNCTION app.can_keep_store(p_farm uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT EXISTS (SELECT 1 FROM memberships m WHERE m.farm_id = p_farm AND m.user_id = app.current_user_id()
    AND m.revoked_at IS NULL AND (m.role = 'storekeeper' OR (m.role = 'farm_expert' AND m.has_storekeeper_role)))
$$;
--> statement-breakpoint
-- ب۳-۱ «به مزرعه»: the other farms of this farm's owner. Other owners' farms wait for a product decision.
CREATE OR REPLACE FUNCTION app.feed_loan_peers(p_farm uuid) RETURNS TABLE (id uuid, name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT f.id, f.name FROM farms f
  WHERE f.id <> p_farm AND p_farm IN (SELECT app.user_farm_ids()) AND EXISTS (
    SELECT 1 FROM memberships o JOIN memberships mine ON mine.user_id = o.user_id
    WHERE o.farm_id = f.id AND o.role = 'owner' AND o.revoked_at IS NULL
      AND mine.farm_id = p_farm AND mine.role = 'owner' AND mine.revoked_at IS NULL)
  ORDER BY f.name
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION app.farm_day(p_farm uuid) RETURNS date
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT (now() AT TIME ZONE f.time_zone)::date FROM farms f WHERE f.id = p_farm
$$;
--> statement-breakpoint
-- ب۳-۱: the stock leaves (or, borrowed from outside Abziyar, comes in) at once.
CREATE OR REPLACE FUNCTION app.feed_loan_create(
  p_id uuid, p_farm uuid, p_kind text, p_side text, p_peer_farm uuid, p_peer_name text, p_peer_phone text,
  p_item uuid, p_kg numeric, p_day date, p_due date
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_item feed_items;
  v_peer text := trim(p_peer_name);
  v_who text := (SELECT full_name FROM users WHERE id = app.current_user_id());
BEGIN
  IF NOT app.can_keep_store(p_farm) THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
  IF p_day > app.farm_day(p_farm) THEN RAISE EXCEPTION 'day' USING ERRCODE = '22023'; END IF;
  SELECT * INTO v_item FROM feed_items WHERE farm_id = p_farm AND id = p_item;
  IF NOT FOUND THEN RAISE EXCEPTION 'item' USING ERRCODE = '22023'; END IF;
  IF p_peer_farm IS NOT NULL THEN
    SELECT name INTO v_peer FROM app.feed_loan_peers(p_farm) WHERE id = p_peer_farm;
    IF v_peer IS NULL THEN RAISE EXCEPTION 'peer' USING ERRCODE = '22023'; END IF;
  END IF;
  INSERT INTO feed_loans (id, farm_id, kind, side, peer_farm_id, peer_name, peer_phone, farm_name, item_id, item_name,
    bag_kg, kg, local_date, due_on, created_by_name)
  VALUES (p_id, p_farm, p_kind, p_side, p_peer_farm, v_peer, nullif(trim(p_peer_phone), ''),
    (SELECT name FROM farms WHERE id = p_farm), p_item, v_item.name, v_item.bag_kg, p_kg, p_day, p_due, v_who);
  INSERT INTO feed_stock_entries (id, farm_id, item_id, actor_id, local_date, delta_kg, reason, loan_id)
  VALUES (uuidv7(), p_farm, p_item, app.current_user_id(), p_day, CASE p_side WHEN 'gave' THEN -p_kg ELSE p_kg END,
    CASE WHEN p_side = 'took' THEN 'قرض از ' WHEN p_kind = 'loan' THEN 'قرض به ' ELSE 'انتقال به ' END || v_peer, p_id);
END
$$;
--> statement-breakpoint
-- ب۳-۲ «تأیید رسیدن» or «مقدار فرق دارد»: the farm it was sent to takes it into its store under the same feed name.
CREATE OR REPLACE FUNCTION app.feed_loan_arrive(p_loan uuid, p_kg numeric, p_reason text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v feed_loans;
  v_item uuid;
BEGIN
  SELECT * INTO v FROM feed_loans WHERE id = p_loan FOR UPDATE;
  IF NOT FOUND OR v.peer_farm_id IS NULL OR NOT app.can_keep_store(v.peer_farm_id) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF v.arrived_at IS NOT NULL THEN RAISE EXCEPTION 'arrived' USING ERRCODE = '23505'; END IF;
  SELECT id INTO v_item FROM feed_items WHERE farm_id = v.peer_farm_id AND name = v.item_name;
  IF v_item IS NULL THEN
    INSERT INTO feed_items (id, farm_id, name, bag_kg) VALUES (uuidv7(), v.peer_farm_id, v.item_name, v.bag_kg)
    RETURNING id INTO v_item;
  END IF;
  UPDATE feed_loans SET arrived_at = now(), arrived_kg = p_kg, arrived_item_id = v_item,
    arrived_reason = nullif(trim(p_reason), ''), arrived_by_name = (SELECT full_name FROM users WHERE id = app.current_user_id())
  WHERE id = p_loan;
  IF p_kg > 0 THEN
    INSERT INTO feed_stock_entries (id, farm_id, item_id, actor_id, local_date, delta_kg, reason, loan_id)
    VALUES (uuidv7(), v.peer_farm_id, v_item, app.current_user_id(), app.farm_day(v.peer_farm_id), p_kg,
      CASE v.kind WHEN 'loan' THEN 'قرض از ' ELSE 'انتقال از ' END || v.farm_name, p_loan);
  END IF;
END
$$;
--> statement-breakpoint
-- ب۳-۳ «ثبت برگشت»: the farm holding the feed records it. Between two farms in Abziyar both stores move at once.
CREATE OR REPLACE FUNCTION app.feed_loan_return(p_loan uuid, p_id uuid, p_kg numeric, p_day date) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v feed_loans;
  v_left numeric;
  v_who text := (SELECT full_name FROM users WHERE id = app.current_user_id());
BEGIN
  SELECT * INTO v FROM feed_loans WHERE id = p_loan FOR UPDATE;
  IF NOT FOUND OR v.kind <> 'loan' OR NOT app.can_keep_store(coalesce(v.peer_farm_id, v.farm_id)) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF v.peer_farm_id IS NOT NULL AND v.arrived_at IS NULL THEN RAISE EXCEPTION 'transit' USING ERRCODE = '22023'; END IF;
  IF p_day > app.farm_day(coalesce(v.peer_farm_id, v.farm_id)) OR p_day < v.local_date THEN
    RAISE EXCEPTION 'day' USING ERRCODE = '22023';
  END IF;
  v_left := coalesce(v.arrived_kg, v.kg) - coalesce((SELECT sum(kg) FROM feed_loan_returns WHERE loan_id = p_loan), 0);
  IF p_kg > v_left THEN RAISE EXCEPTION 'more' USING ERRCODE = '22023'; END IF;
  INSERT INTO feed_loan_returns (id, loan_id, kg, local_date, created_by_name) VALUES (p_id, p_loan, p_kg, p_day, v_who);
  IF v.peer_farm_id IS NOT NULL THEN
    INSERT INTO feed_stock_entries (id, farm_id, item_id, actor_id, local_date, delta_kg, reason, loan_id) VALUES
      (uuidv7(), v.peer_farm_id, v.arrived_item_id, app.current_user_id(), p_day, -p_kg, 'برگشت قرض به ' || v.farm_name, p_loan),
      (uuidv7(), v.farm_id, v.item_id, app.current_user_id(), p_day, p_kg, 'برگشت قرض از ' || v.peer_name, p_loan);
  ELSE
    INSERT INTO feed_stock_entries (id, farm_id, item_id, actor_id, local_date, delta_kg, reason, loan_id)
    VALUES (uuidv7(), v.farm_id, v.item_id, app.current_user_id(), p_day, CASE v.side WHEN 'gave' THEN p_kg ELSE -p_kg END,
      CASE v.side WHEN 'gave' THEN 'برگشت قرض از ' ELSE 'برگشت قرض به ' END || v.peer_name, p_loan);
  END IF;
END
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.can_keep_store(uuid), app.feed_loan_peers(uuid), app.farm_day(uuid),
  app.feed_loan_create(uuid, uuid, text, text, uuid, text, text, uuid, numeric, date, date),
  app.feed_loan_arrive(uuid, numeric, text), app.feed_loan_return(uuid, uuid, numeric, date) TO abziyar_app;
--> statement-breakpoint
-- A waybill belongs to its author's delivery on the same farm; it is never changed, only read.
ALTER TABLE feed_stock_photos ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE feed_stock_photos FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY feed_stock_photos_select ON feed_stock_photos FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
--> statement-breakpoint
CREATE POLICY feed_stock_photos_insert ON feed_stock_photos FOR INSERT WITH CHECK (
  created_by = app.current_user_id() AND EXISTS (SELECT 1 FROM feed_stock_entries e WHERE e.id = feed_stock_photos.entry_id
    AND e.farm_id = feed_stock_photos.farm_id AND e.actor_id = app.current_user_id() AND e.received_kg IS NOT NULL)
);
--> statement-breakpoint
GRANT SELECT, INSERT ON feed_stock_photos TO abziyar_app;
