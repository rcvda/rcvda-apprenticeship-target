# Changelog

## 0.1.9

- Footprint RAG now applies to every counted body, not just academy trusts: three anchor bodies that span beyond Tees Valley are marked — Tees Esk and Wear Valleys NHS FT (red), County Durham & Darlington NHS FT and Fire & Rescue (amber) — the rest green. Each institution carries a stored footprint classification; the key is relabelled "Footprint".

## 0.1.8

- The Year by year panel now carries its own prominent key box (cell-colour RAG and the academy-trust footprint dots), so the table is self-explanatory without scrolling up to the chart legend.

## 0.1.7

- Academy trusts carry a footprint RAG dot (green = all schools in Tees Valley, amber = predominantly here, red = majority outside), on the counted rows and in the coverage note, with a legend.

## 0.1.6

- Dark mode now also carries the `@media (prefers-color-scheme:dark)` fallback (`html:not([data-theme])`) that the sibling dashboards use, so it matches the family standard even when no explicit theme is set.
- The year-by-year table is now grouped by sector — local authorities, combined authority, health, university, emergency services, and academy trusts — each with a group header and a subtotal row. Builds on the academy-trusts block from 0.1.5 so every sector is totalled.

## 0.1.5

- Count academy trusts as the public bodies they are. The 23 Tees Valley academy trusts in the DfE 2021/22 public sector file are now folded into the counted bodies (18 with a 2017-21 cumulative rate), shown as their own "Academy trusts (schools)" block with a subtotal in the table and an aggregate bar in the cumulative chart (combined 0.9%, well below the 2.3% target). The old footprint table is replaced by a coverage note for the 20 trusts not in the DfE file. Figures pulled from DfE underlying-app-pubsec-organisations-2022 and verified against source. New-starts total 2017-21 rises 3,674 to 4,063.

## 0.1.4

- Dark-mode correctness: chart text, axis labels and the "Target 2.3%" titles were painted with a fixed dark ink and vanished on the dark page. The chart JS now reads the theme CSS tokens and uses the DESIGN.md dark-mode colour variants (AF dark pink #CC5E8F, AF dark grey #BFBFBF, Tees Valley navy #7D8CC0, England #C8CED6), matching the family dashboards, and re-renders on a live theme toggle. RAG table cells revert to the standard light badge (lighter fill, dark text) instead of the over-saturated inverted fills shipped in 0.1.3.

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
