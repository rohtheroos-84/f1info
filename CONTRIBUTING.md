# Contributing

F1 Info is a work in progress. Start with [README.md](README.md) for the current scope and local setup, and [PRD.md](PRD.md) for the broader direction.

## Making a change

Keep changes focused and describe the problem and expected behavior. Preserve explicit handling for unsupported questions, ambiguous names, missing data and upstream errors. Do not invent data to fill gaps.

Run `node --test *.test.mjs` from the repository root. For interface changes, run the local preview as described in the README and check both desktop and phone widths. Add or update tests where behavior changes; include failure and boundary cases where relevant.

When proposing a change, summarize what changed, how it was tested and any known limitations. If visual behavior changed, include screenshots or steps to reproduce it. Report the Node version and any failing checks.

## Data and licensing

Identify and attribute any new data source, document transformations and check its terms before adding data or deploying. Do not commit credentials or personal local configuration. No code license has been specified in this repository; third-party data has its own terms.
