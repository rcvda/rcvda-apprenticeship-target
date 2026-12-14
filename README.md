# rcvda-apprenticeship-target

WordPress plugin rendering RCVDA's public sector apprenticeship target dashboard for fifteen Tees Valley public
institutions via the `[rcvda_apprenticeship_target]` shortcode: KPI tiles, an inline-SVG chart of the
2017–21 cumulative rate against the 2.3% target, a year-by-year table and England benchmarks. No external
JavaScript libraries.

Data is read live from [`rcvda/tees-valley-public-sector-apprenticeship-target`](https://github.com/rcvda/tees-valley-public-sector-apprenticeship-target)
over jsDelivr, with a bundled copy inside the plugin as fallback.

## Layout

- `plugin/rcvda-apprenticeship-target/`: the plugin (PHP shortcode, `assets/css/at.css`, `assets/js/at.js`,
  bundled `assets/data/`).
- `build/build.sh`: refresh the bundled payload from the data repo, then package the zip.
- `dist/`: build output (git-ignored; CI rebuilds on release).

## Release

Releases are built by GitHub Actions on a `vX.Y.Z` tag. A version bump is not shipped until its tag exists.
Pushing `main` only advertises it.
