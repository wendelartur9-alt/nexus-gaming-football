# NEXUS GAMING FOOTBALL

A mobile-first, installable football club management game prototype.

## Current prototype
- Responsive club dashboard with a premium dark sports interface.
- 10 divisions with 30 clubs each (300 clubs total).
- Champions League qualification: 36 clubs, selected as the top 3 from each division plus the 6 strongest fourth-place finishers.
- UEFA-inspired 36-club league phase: 8 matches per club; top 8 advance directly to the round of 16; places 9–24 enter playoffs; places 25–36 are eliminated.
- Original Legend player-card visual direction. Legend overall range remains 90–99, as specified in the original game brief.
- PWA manifest and service worker for installation and offline shell caching.
- GitHub Actions workflow for GitHub Pages deployment.

## Run locally
Open `index.html` in a browser, or serve this folder with a local static server.

## Publish
Enable GitHub Pages with **GitHub Actions** as the build/deployment source. The workflow in `.github/workflows/deploy.yml` deploys the repository root.

## Important
This is an early playable-interface prototype, not a finished 3D football simulator. Match simulation, transfers, player progression, save slots, and full competition seasons are planned for subsequent development.
