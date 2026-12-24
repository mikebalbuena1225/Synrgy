# SYNRGY energy baseline QA checklist

This is a **manual browser acceptance checklist**, not evidence that these tests have passed.

## Baseline gating
1. Open `energy-costs.html`; leave quality selectors at **Not verified**. Load demo data. Expect model status **withheld**, equation/metrics cleared, quality status **Not ready for interpretation**.
2. Set billing alignment to **Aligned to calendar months** and meter coverage to **Same meter and usage scope throughout**. Expect demo baseline to fit (provided independent HDD/CDD variation and nonnegative coefficients).
3. Change alignment to **Utility billing cycles differ**. Expect fitted equation, R² and deviations to disappear immediately.
4. Change meter coverage to **Meter, fuel, or usage scope changed**. Expect results withheld.
5. Restore both verified selections; clear one kWh field. Expect no fit and no stale metrics.
6. Set a month to zero kWh while others are positive. Expect model withheld and quality warning.
7. Set all months to zero. Expect model withheld.
8. Enter a negative, nonnumeric, or excessively large value via imported CSV. Expect rejection; no partial import.
9. Enter a large but valid outlier (greater than 2.5× median). Expect **Review recommended**; a model may still fit but must not be interpreted as verified.
10. Enter constant HDD and CDD predictors. Expect singular regression to be withheld.
11. Enter constant kWh with varying weather. Expect model withheld.
12. Enter a dataset yielding negative fitted coefficients. Expect model withheld.
13. Load example data then export CSV, clear, and import it. Expect the same values and fitted baseline after verification.
14. Test malformed CSV, reordered months, duplicate months, extra columns, missing rows, and >20 KB file. Expect safe rejection.
15. Enter a ZIP and fetch 2025 weather. Confirm 365 daily temperatures, 12 monthly degree-day values, error handling for invalid ZIP, network failure, and no overwriting of kWh.
16. Verify all controls and tables on narrow mobile screens and with keyboard-only navigation.
17. Verify that live deployment serves `energy-quality.js`, `energy-impact.js`, and styles without 404 errors.
18. Confirm CSP/CORS and third-party privacy disclosures before production.

## Known limits
- Weather regression is an exploratory 12-point OLS fit; it is not a calibrated savings model.
- Quality warnings are heuristics and do not prove waste.
- Billing cycles must be aligned to weather periods before confirming readiness.
- No live end-to-end tests or production deployment verification are claimed here.
