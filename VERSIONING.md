# Versioning Policy (`VERSIONING.md`)

Starting with **OrbitUI 1.0.0**, `@lybkov/orbitui` strictly follows **Semantic Versioning 2.0.0** (`MAJOR.MINOR.PATCH`).

## 1. Version Format

- **MAJOR (`X.0.0`)**: Breaking changes to the documented Public API (`PUBLIC_API.md`), removal of public components/props/exports, or incompatible changes to default behavior or CSS token contracts.
- **MINOR (`1.X.0`)**: Backward-compatible new components, new optional props, new design tokens, or non-breaking visual/accessibility enhancements (e.g., `1.1.0`).
- **PATCH (`1.0.X`)**: Backward-compatible bug fixes, positioning/contrast/keyboard fixes, dependency security patches, and documentation updates (e.g., `1.0.1`).

## 2. Deprecation & Removal Policy

1. Any public component, prop, or utility scheduled for removal MUST first be marked `@deprecated` in JSDoc/TypeScript and documented in `CHANGELOG.md` in a `MINOR` release.
2. Deprecated APIs remain supported throughout the current `MAJOR` (`1.x.x`) line and may only be removed in the next `MAJOR` (`2.0.0`) release.
3. Every `MAJOR` release MUST ship with a dedicated `MIGRATION_<major>.0.md` guide.

## 3. Public API Contract

- Only symbols exported from `@lybkov/orbitui`, `@lybkov/orbitui/styles.css`, and `@lybkov/orbitui/debug` (plus static HTML assets `./error-page.html` and `./error-page-template.html`) are part of the Public API.
- Deep imports into `@lybkov/orbitui/dist/*` or internal modules are unsupported and not covered by SemVer guarantees.
- `public-api.snapshot.json` records the machine-readable symbol surface of `1.0.0` for automated compatibility checks.
