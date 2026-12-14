-- 未執行 i21-1440
UPDATE bookings SET paid_twd=paid_twd+7 WHERE booking_id=103 RETURNING booking_id,paid_twd;