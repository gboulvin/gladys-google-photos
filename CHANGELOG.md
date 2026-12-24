# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- A Google server that never answers no longer blocks the integration for up to five minutes: every request now gives up after 15 seconds (30 seconds for a photo download).

## [1.1.0] - 2026-12-05

### Added

- First version of the Google Photos integration (cloud): slideshow of your Google Photos pictures on the dashboard.
- `Google Photos` camera device carrying the current photo, rotating every configurable interval (album or whole library, random order).
- `Photo slideshow` dashboard widget with a "Next photo" button.
- `Photo changed` scene trigger and `Show the next photo` scene action.
- "Test the connection" button in the configuration.
- Manifest texts and documentation in English, French, German and Spanish.

### Removed

- The template demo devices, weather driver, example scene entries and widget.

[Unreleased]: https://github.com/gboulvin/gladys-google-photos/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-google-photos/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-google-photos/releases/tag/v1.1.0
