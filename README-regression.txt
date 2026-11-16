Stack Studio regression test (4 reference chimneys)
  1. Put stack-studio.html's engine script in _blk1.js (extract_engine.py does this).
  2. node regression.js            compare with saved baseline and with the reports
  3. node regression.js --update   save a new baseline after you have reviewed a change
DRIFT = tool value moved >0.5 % since the baseline.  OUT-OF-BAND = outside the tolerance vs the report.
GAP = known difference to the report that is being tracked (not failed).
Reports: Hyderabad (STAAD), HLL Bhuj, Haridwar, Sakshi Agro (Dynastac, IS 6533 Part 2).

Browser test: node e2e-ui-test.js path/to/stack-studio.html  (needs playwright-core, Chromium, three.min.js; set THREE_JS=path)

STAAD comparison (Hyderabad): node staad-compare.js  -> prints the table and writes staad-compare-hyderabad.html
