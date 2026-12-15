=== RCVDA Public Sector Apprenticeship Target ===
Contributors: RCVDA
Requires at least: 6.0
Tested up to: 6.6
Stable tag: 0.1.2
License: GPLv2 or later

A living dashboard of public sector apprenticeship target achievement for fifteen Tees Valley public bodies, with Tees Valley academy trusts and apprenticeship starts.

== Description ==
Renders the public sector apprenticeship target (2.3% of staff as new apprenticeship starts) for fifteen Tees Valley
public bodies (local authorities, fire and rescue services, Cleveland Police, NHS trusts and a CCG, the Tees Valley Combined Authority and Teesside University), via the
[rcvda_apprenticeship_target] shortcode: KPI tiles, an SVG chart of cumulative 2017–21 achievement against the
target, a year-by-year table from 2017/18 to 2021/22, and England benchmarks.

Data is read live from the public open-data repo rcvda/tees-valley-public-sector-apprenticeship-target over the
jsDelivr CDN, with a bundled copy inside the plugin as an automatic fallback. No external JavaScript libraries.

== Shortcode ==
[rcvda_apprenticeship_target]                   — the Tees Valley dashboard, live
[rcvda_apprenticeship_target source="bundled"]  — self-contained from the bundled copy
[rcvda_apprenticeship_target ref="v0.1.0"]      — pin live data to a specific git ref
[rcvda_apprenticeship_target title="none"]      — suppress the masthead heading

== Changelog ==

= 0.1.2 =
No-data treatment: the starts chart shows a faint hollow dashed stub with an em dash instead of the word "missing"; the table shows an em dash for no data and "excluded" (with a tooltip) for a DfE-excluded return. Matches the Suspensions dashboard house pattern.

= 0.1.1 =
Fix: rate-by-year chart — the nine-bodies line is now Analysis Function dark pink instead of brand yellow (low-contrast as a thin line on white); the "Target 2.3%" label no longer overlaps the end-of-line labels.

= 0.1.0 =
Initial release. KPI tiles; cumulative 2017–21 chart with hover figures; merged year-by-year table coloured green, amber and red, with starts and headcount; rate-by-year chart for nine bodies with a return in every year; Tees Valley starts by delivery and residence; school trusts table; requests and notes. Read live from rcvda/tees-valley-public-sector-apprenticeship-target with a bundled fallback.
