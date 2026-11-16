-- uuidv7(): time-ordered ids, so ids made on a phone offline and on the
-- server sort by creation time and index well. PostgreSQL 18 ships
-- pg_catalog.uuidv7(); on older servers we define an equivalent here.
-- Bytes 0-5: Unix ms timestamp; version nibble 7; RFC 9562 variant bits;
-- the rest comes from gen_random_uuid() (built in since PostgreSQL 13).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE p.proname = 'uuidv7' AND n.nspname = 'pg_catalog'
  ) THEN
    EXECUTE $fn$
      CREATE OR REPLACE FUNCTION public.uuidv7() RETURNS uuid
      LANGUAGE plpgsql VOLATILE PARALLEL SAFE AS $body$
      DECLARE
        b bytea;
      BEGIN
        b := substring(int8send((extract(epoch FROM clock_timestamp()) * 1000)::bigint) FROM 3)
             || substring(uuid_send(gen_random_uuid()) FROM 7);
        b := set_byte(b, 6, (get_byte(b, 6) & 15) | 112);
        b := set_byte(b, 8, (get_byte(b, 8) & 63) | 128);
        RETURN encode(b, 'hex')::uuid;
      END
      $body$
    $fn$;
  END IF;
END
$$;
