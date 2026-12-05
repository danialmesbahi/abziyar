ALTER TABLE "memberships" ADD COLUMN "has_storekeeper_role" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "memberships" ADD CONSTRAINT "secondary_storekeeper_requires_expert" CHECK (not "memberships"."has_storekeeper_role" or "memberships"."role" = 'farm_expert');
--> statement-breakpoint
GRANT UPDATE (has_storekeeper_role) ON memberships TO abziyar_app;
--> statement-breakpoint
ALTER POLICY feed_entries_create ON feed_stock_entries WITH CHECK (
  actor_id = app.current_user_id() AND EXISTS (
    SELECT 1 FROM memberships m
    WHERE m.farm_id = feed_stock_entries.farm_id AND m.user_id = app.current_user_id()
      AND m.revoked_at IS NULL AND (m.role = 'storekeeper'
        OR (m.role = 'farm_expert' AND (counted_kg IS NULL OR m.has_storekeeper_role)))
  )
);
