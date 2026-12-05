CREATE TABLE "feed_items" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"farm_id" uuid NOT NULL,
	"name" text NOT NULL,
	"bag_kg" numeric NOT NULL,
	CONSTRAINT "feed_items_farm_id_uq" UNIQUE("farm_id","id"),
	CONSTRAINT "feed_items_name_uq" UNIQUE("farm_id","name"),
	CONSTRAINT "feed_items_bag_ck" CHECK ("feed_items"."bag_kg" > 0)
);
--> statement-breakpoint
CREATE TABLE "feed_stock_entries" (
	"id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"delta_kg" numeric NOT NULL,
	"received_kg" numeric,
	"counted_kg" numeric,
	"reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "feed_stock_kind_ck" CHECK (("feed_stock_entries"."counted_kg" is null and "feed_stock_entries"."received_kg" is not null and "feed_stock_entries"."received_kg" > 0 and "feed_stock_entries"."delta_kg" = "feed_stock_entries"."received_kg") or ("feed_stock_entries"."received_kg" is null and "feed_stock_entries"."counted_kg" is not null and "feed_stock_entries"."counted_kg" >= 0 and "feed_stock_entries"."reason" is not null and length(trim("feed_stock_entries"."reason")) > 0))
);
--> statement-breakpoint
ALTER TABLE "feedings" ADD COLUMN "feed_item_id" uuid;--> statement-breakpoint
ALTER TABLE "feed_items" ADD CONSTRAINT "feed_items_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_stock_entries" ADD CONSTRAINT "feed_stock_entries_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_stock_entries" ADD CONSTRAINT "feed_stock_entries_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feed_stock_entries" ADD CONSTRAINT "feed_stock_entries_farm_id_item_id_feed_items_farm_id_id_fk" FOREIGN KEY ("farm_id","item_id") REFERENCES "public"."feed_items"("farm_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "feed_stock_farm_item_idx" ON "feed_stock_entries" USING btree ("farm_id","item_id");--> statement-breakpoint
ALTER TABLE "feedings" ADD CONSTRAINT "feedings_farm_id_feed_item_id_feed_items_farm_id_id_fk" FOREIGN KEY ("farm_id","feed_item_id") REFERENCES "public"."feed_items"("farm_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE feed_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE feed_items FORCE ROW LEVEL SECURITY;
ALTER TABLE feed_stock_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE feed_stock_entries FORCE ROW LEVEL SECURITY;
CREATE POLICY feed_items_read ON feed_items FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY feed_entries_read ON feed_stock_entries FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY feed_items_create ON feed_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM memberships m WHERE m.farm_id = feed_items.farm_id AND m.user_id = app.current_user_id()
    AND m.revoked_at IS NULL AND m.role IN ('farm_expert','storekeeper'))
);
CREATE POLICY feed_entries_create ON feed_stock_entries FOR INSERT WITH CHECK (
  actor_id = app.current_user_id() AND EXISTS (SELECT 1 FROM memberships m
    WHERE m.farm_id = feed_stock_entries.farm_id AND m.user_id = app.current_user_id()
    AND m.revoked_at IS NULL AND (m.role = 'storekeeper' OR (m.role = 'farm_expert' AND counted_kg IS NULL)))
);
GRANT SELECT, INSERT ON feed_items, feed_stock_entries TO abziyar_app;
