CREATE TABLE "note_photos" (
	"id" uuid PRIMARY KEY NOT NULL,
	"farm_id" uuid NOT NULL,
	"note_id" uuid NOT NULL,
	"created_by" uuid DEFAULT app.current_user_id() NOT NULL,
	"mime" text NOT NULL,
	"bytes" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "note_photos_mime_ck" CHECK ("note_photos"."mime" in ('image/jpeg','image/png','image/webp','image/heic')),
	CONSTRAINT "note_photos_size_ck" CHECK (octet_length("note_photos"."bytes") <= 6000000)
);
--> statement-breakpoint
CREATE TABLE "pond_notes" (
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
	"body" text NOT NULL,
	CONSTRAINT "pond_notes_body_ck" CHECK (length(trim("pond_notes"."body")) between 1 and 1000)
);
--> statement-breakpoint
ALTER TABLE "note_photos" ADD CONSTRAINT "note_photos_note_id_pond_notes_id_fk" FOREIGN KEY ("note_id") REFERENCES "public"."pond_notes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "note_photos" ADD CONSTRAINT "note_photos_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pond_notes" ADD CONSTRAINT "pond_notes_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pond_notes" ADD CONSTRAINT "pond_notes_cycle_fk" FOREIGN KEY ("farm_id","pond_id","cycle_id") REFERENCES "public"."pond_cycles"("farm_id","pond_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "note_photos_note_idx" ON "note_photos" USING btree ("note_id");--> statement-breakpoint
CREATE INDEX "pond_notes_farm_seq_idx" ON "pond_notes" USING btree ("farm_id","seq");--> statement-breakpoint

-- ک۴-۳: notes, like mortalities: members read; owner and expert write; the owner corrects within the edit window.
ALTER TABLE pond_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE pond_notes FORCE ROW LEVEL SECURITY;
CREATE POLICY pond_notes_select ON pond_notes FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY pond_notes_insert ON pond_notes FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_writer_farm_ids()) AND created_by = app.current_user_id()
);
CREATE POLICY pond_notes_insert_reviewed ON pond_notes FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_owner_farm_ids()) AND EXISTS (SELECT 1 FROM held_ops h WHERE h.farm_id = pond_notes.farm_id
    AND h.record_id = pond_notes.id AND h.user_id = pond_notes.created_by AND h.decision = 'approved' AND h.decided_by = app.current_user_id())
);
CREATE POLICY pond_notes_update ON pond_notes FOR UPDATE
  USING (farm_id IN (SELECT app.user_owner_farm_ids()) AND created_at > now() - app.owner_edit_window())
  WITH CHECK (farm_id IN (SELECT app.user_owner_farm_ids()));
GRANT SELECT, INSERT ON pond_notes TO abziyar_app;
GRANT UPDATE (body, version, seq, updated_at, deleted_at) ON pond_notes TO abziyar_app;
CREATE TRIGGER pond_notes_in_cycle BEFORE INSERT OR UPDATE ON pond_notes FOR EACH ROW EXECUTE FUNCTION app.check_record_in_cycle();
--> statement-breakpoint

-- A photo belongs to its author's note on the same farm; it is never changed, only read.
ALTER TABLE note_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE note_photos FORCE ROW LEVEL SECURITY;
CREATE POLICY note_photos_select ON note_photos FOR SELECT USING (farm_id IN (SELECT app.user_farm_ids()));
CREATE POLICY note_photos_insert ON note_photos FOR INSERT WITH CHECK (
  farm_id IN (SELECT app.user_writer_farm_ids()) AND created_by = app.current_user_id()
  AND EXISTS (SELECT 1 FROM pond_notes n WHERE n.id = note_photos.note_id AND n.farm_id = note_photos.farm_id
    AND n.created_by = app.current_user_id())
);
GRANT SELECT, INSERT ON note_photos TO abziyar_app;
