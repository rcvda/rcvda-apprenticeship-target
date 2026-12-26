# Changelog

## 0.1.3

- Dark-mode support: panels, KPI tiles, tables and RAG cells now follow the page theme via a `[data-theme="dark"]` token block (previously light-only, so the dashboard showed white panels on the dark CLR page). Dark values taken from the suspensions/apprenticeships house CSS; the 2.3% target reference line lightened for dark.

## 0.1.2

- No-data treatment aligned to the Suspensions dashboard house pattern: starts chart draws a faint hollow dashed stub with an em dash for a missing bar (was the word "missing"); year-by-year table shows an em dash for no data and "excluded" (tooltip: DfE excluded this return) for a DfE-excluded return, keeping the two distinct.

## 0.1.1

- Rate-by-year chart: the nine-bodies line is now Analysis Function dark pink (#801650) instead of brand yellow, which was low-contrast as a thin line on white (DESIGN.md §212).
- Rate-by-year chart: the "Target 2.3%" label no longer overlaps the end-of-line value labels.

## 0.1.0

Initial release. Shortcode `[rcvda_apprenticeship_target]` renders:

- KPI tiles for bodies with DfE figures, bodies at or above 2.3% over 2017–21, the England rate and the identified bodies' 2017–21 starts.
- A cumulative 2017–21 chart against the 2.3% target, with a hover figure for each bar.
- A merged year-by-year table: percentages coloured green (at or above 2.3%), amber (below 2.3% but at or above England), or red (below England), with starts and prior-year headcount beneath each figure.
- A rate-by-year chart comparing nine bodies that have a return in every year with England.
- A Tees Valley starts chart by delivery and by residence, with the identified public bodies' starts alongside.
- A school trusts table showing each academy trust's Tees school count and footprint.
- Requests for further data and notes on the figures.

Reads `rcvda/tees-valley-public-sector-apprenticeship-target` over jsDelivr, with a bundled fallback.
