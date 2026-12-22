# F1 Info

F1 Info is an unofficial Formula 1 fan project exploring history and statistics through visual stories. This repository contains a local, work-in-progress preview; the broader question-to-visual experience described in [PRD.md](PRD.md) is a direction, not a completed feature.

## What works in the preview

The homepage offers a small set of supported question patterns: career race-win comparisons, a completed season's win leader, and race winners who started outside the top ten in one completed season. It also links to fixed stories about Fangio versus Hamilton and the youngest winners record.

Search is bounded, not a general AI or arbitrary-question engine. Ambiguous names and likely spelling errors require a choice. Unsupported filters, missing data and upstream failures are shown rather than silently turned into results. For the outside-top-ten story, the threshold is P11 or lower; weather, constructor and combined conditions are not supported.

## Run locally

The preview and the tests were checked locally with Node.js v26.14.0; other versions have not been verified here. No package installation is needed for the current repository.

From the repository root, run `node server.mjs`, then open http://127.0.0.1:4173/ in a browser. Stop the server with Ctrl+C. The server listens on localhost and serves the homepage and local API. Live stories need an internet connection to Jolpica and can be affected by outages or rate limits.

## Test

From the repository root, run `node --test *.test.mjs`. The automated tests cover question matching, data validation and failure handling as well as the stories. For visual changes, also check the local preview at both desktop and phone widths.

## Repository layout

`homepage/` contains the preview pages, styles, client modules and fixed story data. `server.mjs` serves the local preview and API; `season.mjs` and `jolpica.mjs` handle season data and upstream requests. The root `*.test.mjs` files are automated tests. `f1info-coming-soon-page/` is the separate coming-soon page, and `PRD.md` describes the product direction.

## Data and attribution

Live race results use [Jolpica F1](https://github.com/jolpica/jolpica-f1), attributed in the preview as [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Fixed stories use adapted data from [F1DB v2025.24.0](https://github.com/f1db/f1db/releases/tag/v2025.24.0), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The story pages describe their sources, transformations and methods. Check source terms before reuse or deployment; the project's data sources have different terms.

## License

No code license has been specified in this repository. The third-party data licenses above do not automatically license this project's code.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for local checks and guidance on proposing changes.
