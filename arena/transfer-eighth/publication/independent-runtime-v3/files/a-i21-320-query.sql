-- 未執行 i21-320
UPDATE bookings SET paid_twd=paid_twd+7 WHERE booking_id=103 RETURNING booking_id,paid_twd;