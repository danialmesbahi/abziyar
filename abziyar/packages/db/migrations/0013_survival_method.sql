ALTER TABLE "survival_estimates" ADD COLUMN "method" text;--> statement-breakpoint
ALTER TABLE "survival_estimates" ADD CONSTRAINT "survival_method_ck" CHECK ("survival_estimates"."method" in ('cast_net','harvest_count','estimate'));
--> statement-breakpoint
GRANT UPDATE (method) ON survival_estimates TO abziyar_app;
