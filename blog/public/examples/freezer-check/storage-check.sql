SELECT
  checks.lot AS "lot",
  checks.alert_freezer AS "alert_freezer",
  checks.recorded_freezer AS "recorded_freezer",
  checks.present AS "present"
FROM storage_checks AS checks
ORDER BY
  checks.lot NULLS LAST,
  checks.alert_freezer NULLS LAST,
  checks.recorded_freezer NULLS LAST,
  checks.present NULLS LAST
LIMIT 100
