-- DAN-23: the team's «ثبت پرداخت» applies once. Sent again with the same tracking number (a retry, a double tap, two
-- staff at once) it changes nothing and logs nothing; with another tracking number for a month already confirmed it is
-- refused, so a paid bill keeps its receipt. The ON CONFLICT ... WHERE re-reads the row after a concurrent confirmation
-- commits, so two at the same moment still confirm and log once.
CREATE OR REPLACE FUNCTION app.admin_bill_paid(p_farm uuid, p_month text, p_tracking text, p_paid_on date, p_amount int) RETURNS void
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE
  v_staff uuid := app.require_staff();
  v_tracking text;
BEGIN
  INSERT INTO subscription_payments (farm_id, month, tracking, paid_on, amount, submitted_by, confirmed_at)
  VALUES (p_farm, p_month, p_tracking, p_paid_on, p_amount, v_staff, now())
  ON CONFLICT (farm_id, month) DO UPDATE SET tracking = excluded.tracking, paid_on = excluded.paid_on, confirmed_at = now()
    WHERE subscription_payments.confirmed_at IS NULL;
  IF NOT FOUND THEN
    SELECT tracking INTO v_tracking FROM subscription_payments WHERE farm_id = p_farm AND month = p_month;
    IF v_tracking = p_tracking THEN RETURN; END IF;
    RAISE EXCEPTION 'bill % already paid', p_month USING ERRCODE = 'AB409';
  END IF;
  INSERT INTO team_log (staff_id, kind, farm_id, what) VALUES (v_staff, 'payment', p_farm, 'پرداخت اشتراک ' || p_month || ': ' || p_tracking);
END
$$;
