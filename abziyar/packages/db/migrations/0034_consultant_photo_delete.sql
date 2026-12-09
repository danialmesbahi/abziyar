-- ش۴-۶: the consultant may take the profile photo away (it is optional). Only the photo: a document is
-- replaced, never removed, so the team's review keeps what it was sent.
CREATE OR REPLACE FUNCTION app.consultant_photo_delete() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF app.consultant_state() IS NULL THEN
    RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
  END IF;
  DELETE FROM consultant_files WHERE user_id = app.current_user_id() AND kind = 'photo';
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.consultant_photo_delete() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consultant_photo_delete() TO abziyar_app;
