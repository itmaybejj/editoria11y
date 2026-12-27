# Copilot instructions

Editoria11y is an inline accessibility checker built on the Sa11y library.

## Code reviews

Focus code reviews on changes in `/src/js` and `/src/sa11y-js`, where the application and accessibility-checking logic live. Other folders primarily contain translations, tests, or distribution artifacts; review them when a change there is directly relevant, but do not treat them as the main review scope. Do not review changes to the `/dist` or `/src/lang` or `/src/sa11y-lang` folders.

## Development

- Run `npm run lint` to check source formatting and lint.
- Run `npm test` for the Playwright browser tests; these tests load built files, so run `npm run build` first when validating source changes.
- Keep generated files in `dist/` consistent with source changes when the project build or commit workflow requires it.
