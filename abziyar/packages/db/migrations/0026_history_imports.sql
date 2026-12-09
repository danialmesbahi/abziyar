CREATE TABLE "history_imports" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"farm_id" uuid NOT NULL,
	"file_name" text NOT NULL,
	"file_kind" text NOT NULL,
	"sheets" integer NOT NULL,
	"size_bytes" integer NOT NULL,
	"rows_ok" integer DEFAULT 0 NOT NULL,
	"rows_warn" integer DEFAULT 0 NOT NULL,
	"rows_skipped" integer DEFAULT 0 NOT NULL,
	"problems" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reverted_at" timestamp with time zone,
	CONSTRAINT "history_imports_kind_ck" CHECK ("history_imports"."file_kind" IN ('xlsx', 'csv'))
);
--> statement-breakpoint
CREATE TABLE "history_records" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"import_id" uuid NOT NULL,
	"farm_id" uuid NOT NULL,
	"pond_id" uuid,
	"kind" text NOT NULL,
	"local_date" date NOT NULL,
	"data" jsonb NOT NULL,
	"warning" text,
	CONSTRAINT "history_records_kind_ck" CHECK ("history_records"."kind" IN ('cycle', 'feeding', 'water', 'biometry', 'harvest', 'stock')),
	CONSTRAINT "history_records_pond_ck" CHECK (("history_records"."kind" = 'stock') = ("history_records"."pond_id" IS NULL))
);
--> statement-breakpoint
ALTER TABLE "history_imports" ADD CONSTRAINT "history_imports_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "history_imports" ADD CONSTRAINT "history_imports_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "history_records" ADD CONSTRAINT "history_records_import_id_history_imports_id_fk" FOREIGN KEY ("import_id") REFERENCES "public"."history_imports"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "history_records" ADD CONSTRAINT "history_records_farm_id_pond_id_ponds_farm_id_id_fk" FOREIGN KEY ("farm_id","pond_id") REFERENCES "public"."ponds"("farm_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "history_imports_farm_idx" ON "history_imports" USING btree ("farm_id","created_at");--> statement-breakpoint
CREATE INDEX "history_records_import_idx" ON "history_records" USING btree ("import_id");--> statement-breakpoint
CREATE INDEX "history_records_pond_idx" ON "history_records" USING btree ("farm_id","pond_id","local_date");--> statement-breakpoint
ALTER TABLE history_imports ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE history_imports FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY history_imports_owner ON history_imports FOR ALL
  USING (farm_id IN (SELECT app.user_owner_farm_ids())) WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
GRANT SELECT, INSERT ON history_imports TO abziyar_app;
--> statement-breakpoint
GRANT UPDATE (problems, rows_ok, rows_warn, reverted_at) ON history_imports TO abziyar_app;
--> statement-breakpoint
ALTER TABLE history_records ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE history_records FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY history_records_owner ON history_records FOR ALL
  USING (farm_id IN (SELECT app.user_owner_farm_ids())) WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
--> statement-breakpoint
GRANT SELECT, INSERT, DELETE ON history_records TO abziyar_app;
