-- Row policies decide WHICH rows a user may change; these grants decide
-- WHICH columns. Without them a user could set users.is_platform_staff or
-- users.mobile on their own row, an owner could move a farm to another
-- account, a pond to another farm, or a membership to another person.
-- Identity, ownership and keys are changed only by SECURITY DEFINER
-- functions or platform tooling.

REVOKE UPDATE ON farms, users, memberships, ponds FROM abziyar_app;
--> statement-breakpoint
GRANT UPDATE (name, province, county, time_zone) ON farms TO abziyar_app;
--> statement-breakpoint
GRANT UPDATE (full_name) ON users TO abziyar_app;
--> statement-breakpoint
GRANT UPDATE (role, revoked_at) ON memberships TO abziyar_app;
--> statement-breakpoint
GRANT UPDATE (label, sort_order, area_m2, depth_m, type) ON ponds TO abziyar_app;
