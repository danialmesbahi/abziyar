CREATE TYPE "public"."reading_slot" AS ENUM('morning', 'evening');--> statement-breakpoint
CREATE TYPE "public"."sync_op_status" AS ENUM('applied', 'rejected', 'conflict');--> statement-breakpoint
CREATE TABLE "biometries" (
	"id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"seq" bigint NOT NULL,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"pond_id" uuid NOT NULL,
	"cycle_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"sample_count" integer NOT NULL,
	"avg_weight_g" numeric NOT NULL
);
--> statement-breakpoint
CREATE TABLE "farm_sync" (
	"farm_id" uuid PRIMARY KEY NOT NULL,
	"seq" bigint DEFAULT 0 NOT NULL,
	"epoch" uuid DEFAULT uuidv7() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "feedings" (
	"id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"seq" bigint NOT NULL,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"pond_id" uuid NOT NULL,
	"cycle_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"meal" integer NOT NULL,
	"feed_kg" numeric NOT NULL,
	CONSTRAINT "feedings_meal_ck" CHECK ("feedings"."meal" between 1 and 12)
);
--> statement-breakpoint
CREATE TABLE "mortalities" (
	"id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"seq" bigint NOT NULL,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"pond_id" uuid NOT NULL,
	"cycle_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"count" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pond_cycles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"seq" bigint NOT NULL,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"pond_id" uuid NOT NULL,
	"stocked_on" date NOT NULL,
	"stocked_count" integer NOT NULL,
	"target_harvest_g" numeric,
	"closed_on" date,
	CONSTRAINT "pond_cycles_farm_pond_id_uq" UNIQUE("farm_id","pond_id","id"),
	CONSTRAINT "pond_cycles_count_ck" CHECK ("pond_cycles"."stocked_count" > 0),
	CONSTRAINT "pond_cycles_closed_ck" CHECK ("pond_cycles"."closed_on" is null or "pond_cycles"."closed_on" >= "pond_cycles"."stocked_on")
);
--> statement-breakpoint
CREATE TABLE "survival_estimates" (
	"id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"seq" bigint NOT NULL,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"pond_id" uuid NOT NULL,
	"cycle_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"survival_pct" numeric NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sync_ops" (
	"op_id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"entity" text NOT NULL,
	"record_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"status" "sync_op_status" NOT NULL,
	"reason" text,
	"seq" bigint,
	"version" integer,
	"base_version" integer,
	"proposed" jsonb,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "water_readings" (
	"id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"seq" bigint NOT NULL,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"pond_id" uuid NOT NULL,
	"cycle_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"slot" "reading_slot" NOT NULL,
	"oxygen_mg_l" numeric,
	"temp_c" numeric,
	CONSTRAINT "water_readings_any_ck" CHECK ("water_readings"."oxygen_mg_l" is not null or "water_readings"."temp_c" is not null)
);
--> statement-breakpoint
ALTER TABLE "biometries" ADD CONSTRAINT "biometries_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "biometries" ADD CONSTRAINT "biometries_cycle_fk" FOREIGN KEY ("farm_id","pond_id","cycle_id") REFERENCES "public"."pond_cycles"("farm_id","pond_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "farm_sync" ADD CONSTRAINT "farm_sync_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feedings" ADD CONSTRAINT "feedings_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feedings" ADD CONSTRAINT "feedings_cycle_fk" FOREIGN KEY ("farm_id","pond_id","cycle_id") REFERENCES "public"."pond_cycles"("farm_id","pond_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mortalities" ADD CONSTRAINT "mortalities_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mortalities" ADD CONSTRAINT "mortalities_cycle_fk" FOREIGN KEY ("farm_id","pond_id","cycle_id") REFERENCES "public"."pond_cycles"("farm_id","pond_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pond_cycles" ADD CONSTRAINT "pond_cycles_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pond_cycles" ADD CONSTRAINT "pond_cycles_farm_id_pond_id_ponds_farm_id_id_fk" FOREIGN KEY ("farm_id","pond_id") REFERENCES "public"."ponds"("farm_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "survival_estimates" ADD CONSTRAINT "survival_estimates_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "survival_estimates" ADD CONSTRAINT "survival_estimates_cycle_fk" FOREIGN KEY ("farm_id","pond_id","cycle_id") REFERENCES "public"."pond_cycles"("farm_id","pond_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sync_ops" ADD CONSTRAINT "sync_ops_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sync_ops" ADD CONSTRAINT "sync_ops_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "water_readings" ADD CONSTRAINT "water_readings_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "water_readings" ADD CONSTRAINT "water_readings_cycle_fk" FOREIGN KEY ("farm_id","pond_id","cycle_id") REFERENCES "public"."pond_cycles"("farm_id","pond_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "biometries_farm_seq_idx" ON "biometries" USING btree ("farm_id","seq");--> statement-breakpoint
CREATE UNIQUE INDEX "biometries_day_uq" ON "biometries" USING btree ("cycle_id","local_date") WHERE "biometries"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "feedings_farm_seq_idx" ON "feedings" USING btree ("farm_id","seq");--> statement-breakpoint
CREATE UNIQUE INDEX "feedings_meal_uq" ON "feedings" USING btree ("cycle_id","local_date","meal") WHERE "feedings"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "mortalities_farm_seq_idx" ON "mortalities" USING btree ("farm_id","seq");--> statement-breakpoint
CREATE INDEX "pond_cycles_farm_seq_idx" ON "pond_cycles" USING btree ("farm_id","seq");--> statement-breakpoint
CREATE INDEX "survival_estimates_farm_seq_idx" ON "survival_estimates" USING btree ("farm_id","seq");--> statement-breakpoint
CREATE UNIQUE INDEX "survival_estimates_day_uq" ON "survival_estimates" USING btree ("cycle_id","local_date") WHERE "survival_estimates"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "sync_ops_farm_status_idx" ON "sync_ops" USING btree ("farm_id","status");--> statement-breakpoint
CREATE INDEX "water_readings_farm_seq_idx" ON "water_readings" USING btree ("farm_id","seq");--> statement-breakpoint
CREATE UNIQUE INDEX "water_readings_slot_uq" ON "water_readings" USING btree ("cycle_id","local_date","slot") WHERE "water_readings"."deleted_at" is null;