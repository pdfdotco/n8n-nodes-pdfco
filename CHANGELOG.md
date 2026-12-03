# Changelog

## 1.0.17 - 2026-12-03

### Added

- Convert to PDF: new **Markdown to PDF** convert type, backed by PDF.co's `/v1/pdf/convert/from/md` endpoint. Choose **Markdown Text** to convert Markdown passed in directly or from an expression, or **Markdown File URL** to convert a public UTF-8 `.md` file. To convert a binary file from a previous node, upload it with Upload File first and pass the returned URL.
- Markdown to PDF supports the File Name, Output Links Expiration and Webhook URL options. It does not show page size, orientation, margins or custom profiles, because the endpoint rejects them.
- The job result includes PDF.co's `warnings` list when present (for example `IMAGE_OMITTED` for an image with a relative path). Images in inline Markdown need absolute or data URLs.

## 1.0.16 - 2026-10-22

### Fixed

- Fill a PDF Form and Add Text/Images to PDF: field and annotation `text` values are now always sent to the API as strings. When an n8n expression resolved to a number (for example `{{ $json.zipCode }}` giving `12345`), the node sent a JSON number and the API rejected the request with `400 Text is invalid`. Values such as `0` and `false` are no longer dropped.
- The same string coercion is applied to the other user-supplied text parameters the API defines as strings: search and replace strings in Search & Replace Text or Delete, the barcode `value` in Barcode Generator, and the search strings in Split PDF and Search in PDF.
- Search & Replace Text or Delete: `searchStrings` and `replaceStrings` are now kept aligned by index, and an empty replacement is sent as `""` so the match is replaced with nothing. Previously an entry with an empty replacement pushed only its search string, shifting the remaining replacements onto the wrong search strings.
- Search in PDF and Convert from PDF (image output): the inline results JSON is no longer parsed twice. n8n's HTTP helper already parses the downloaded JSON, so `JSON.parse` failed with `Unexpected end of JSON input` on every inline Search in PDF run.

## 1.0.15 - 2026-09-09

### Fixed

- Resolved the findings from n8n's verification review of 1.0.13:
  - Both credential types now declare `icon` and `documentationUrl`.
  - The node class builds its description as a plain object literal (the old constructor argument was never passed by n8n), with `icon`, `subtitle`, and `usableAsTool` declared on it where the linter can see them.
  - Collection and fixed-collection options are alphabetized by display name. Entry contents are unchanged.
  - Dynamic-option descriptions use n8n's current wording and docs URL.
- Renamed two OAuth2-related internal constants (PKCE client ID, credential cache property) so the scanner no longer mistakes them for hardcoded secrets. No behavior change.

### Changed

- Bumped `eslint-plugin-n8n-nodes-base` to 1.16.7 (the version n8n's scanner uses), and repo lint now runs with `--no-inline-config`, matching how the scanner treats `eslint-disable` comments. Stale rule overrides were removed.

## 1.0.14 - 2026-09-09

### Changed

- Renamed the node from "PDF.co API" to "PDF.co" in the nodes panel and as the default node label.
- Refreshed the node and npm package descriptions to describe the OCR, AI invoice parsing, extraction, conversion, form filling, merge/split, and barcode capabilities ([#19](https://github.com/pdfdotco/n8n-nodes-pdfco/pull/19)).

## 1.0.13 - 2026-07-24

### Fixed

- Masked the OAuth2 client secret in the credential UI.
- Wrapped execution failures in n8n node-aware errors so they retain node context in the editor.

## 1.0.12 - 2026-07-23

### Changed

- Made OAuth2 the first and default authentication option for new PDF.co nodes; API Key authentication remains available.

## 1.0.11 - 2026-07-15

### Added

- Added PDF.co search aliases to improve node discoverability in n8n Connect.
- Added AI Agent tool support for the PDF.co node on n8n 1.71.0+; older instances require `N8N_COMMUNITY_PACKAGES_ALLOW_TOOL_USAGE=true` ([#12](https://github.com/pdfdotco/n8n-nodes-pdfco/pull/12)).

## 1.0.10 - 2026-07-07

### Fixed

- Updated PDF.co API requests to use n8n authenticated HTTP helpers instead of deprecated or manually authenticated request helpers.
- Replaced the deprecated OAuth2 request helper with `httpRequestWithAuthentication()` for OAuth user info lookups.
- Switched PDF.co job polling delay to n8n-workflow's `sleep` utility to avoid restricted globals.
- Wrapped inline secondary downloads in `NodeApiError` for node-aware n8n UI errors.
- Simplified the API key credential field label to `API Key`.

### Documentation

- Added an end-to-end PDF Information & Form Fields usage example to the README.
