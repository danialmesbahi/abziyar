ALTER TABLE "water_readings" DROP CONSTRAINT "water_readings_any_ck";--> statement-breakpoint
ALTER TABLE "sync_ops" DROP CONSTRAINT "sync_ops_pkey";--> statement-breakpoint
ALTER TABLE "sync_ops" ADD CONSTRAINT "sync_ops_farm_id_user_id_op_id_pk" PRIMARY KEY("farm_id","user_id","op_id");--> statement-breakpoint
ALTER TABLE "farms" ADD COLUMN "daily_schedule" jsonb;--> statement-breakpoint
ALTER TABLE "farms" ADD COLUMN "oxygen_threshold" numeric;--> statement-breakpoint
ALTER TABLE "ponds" ADD COLUMN "oxygen_threshold" numeric;--> statement-breakpoint
ALTER TABLE "water_readings" ADD COLUMN "round_id" uuid;--> statement-breakpoint
ALTER TABLE "water_readings" ADD COLUMN "submitted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "water_readings" ADD COLUMN "skip_reason" text;--> statement-breakpoint
ALTER TABLE "water_readings" ADD COLUMN "skip_note" text;--> statement-breakpoint
ALTER TABLE "water_readings" ADD COLUMN "aerator_started_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "water_readings_round_idx" ON "water_readings" USING btree ("farm_id","round_id") WHERE "water_readings"."round_id" is not null;--> statement-breakpoint
ALTER TABLE "water_readings" ADD CONSTRAINT "water_readings_any_ck" CHECK (
      case when "water_readings"."round_id" is null then
        "water_readings"."submitted_at" is null and "water_readings"."skip_reason" is null and "water_readings"."skip_note" is null
        and "water_readings"."aerator_started_at" is null and ("water_readings"."oxygen_mg_l" is not null or "water_readings"."temp_c" is not null)
      else
        "water_readings"."submitted_at" is not null and "water_readings"."occurred_at" <= "water_readings"."submitted_at"
        and case when "water_readings"."skip_reason" is null then
          "water_readings"."oxygen_mg_l" is not null and "water_readings"."oxygen_mg_l" between 0 and 20
          and "water_readings"."temp_c" is not null and "water_readings"."temp_c" between 5 and 45 and "water_readings"."skip_note" is null
          and ("water_readings"."aerator_started_at" is null or "water_readings"."aerator_started_at" between "water_readings"."occurred_at" and "water_readings"."submitted_at")
        else "water_readings"."oxygen_mg_l" is null and "water_readings"."temp_c" is null and "water_readings"."aerator_started_at" is null
          and "water_readings"."skip_reason" in ('empty_pond','equipment_failure','inaccessible','other')
          and case when "water_readings"."skip_reason" = 'other' then "water_readings"."skip_note" is not null and length(trim("water_readings"."skip_note")) between 4 and 250 else "water_readings"."skip_note" is null end
        end
      end);