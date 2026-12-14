-- 木刻版畫 · Inés ⟡
SELECT title, capacity, (SELECT COUNT(*) FROM confirmed_roster) AS confirmed
FROM capacity_report;
-- 待複查  