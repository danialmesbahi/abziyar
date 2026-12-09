CREATE TABLE "subscription_payments" (
	"farm_id" uuid NOT NULL,
	"month" text NOT NULL,
	"tracking" text NOT NULL,
	"paid_on" date NOT NULL,
	"amount" integer NOT NULL,
	"submitted_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"confirmed_at" timestamp with time zone,
	CONSTRAINT "subscription_payments_farm_id_month_pk" PRIMARY KEY("farm_id","month"),
	CONSTRAINT "subscription_payments_month_ck" CHECK ("subscription_payments"."month" ~ '^[0-9]{4}-[0-9]{2}$'),
	CONSTRAINT "subscription_payments_tracking_ck" CHECK (length(trim("subscription_payments"."tracking")) between 3 and 40)
);
--> statement-breakpoint
ALTER TABLE "subscription_payments" ADD CONSTRAINT "subscription_payments_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscription_payments" ADD CONSTRAINT "subscription_payments_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE subscription_payments ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE subscription_payments FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY subscription_payments_owner ON subscription_payments FOR ALL
  USING (farm_id IN (SELECT app.user_owner_farm_ids())) WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
GRANT SELECT, INSERT ON subscription_payments TO abziyar_app;
--> statement-breakpoint
GRANT UPDATE (tracking, paid_on, amount, submitted_by, submitted_at) ON subscription_payments TO abziyar_app;
