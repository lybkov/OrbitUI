# Migration Guide: OrbitUI 0.37.x → 1.0.0

**OrbitUI 1.0.0** is **100% backward compatible** with `0.37.1`. No breaking changes were introduced to any public component, hook, CSS token, or export path.

## 1. Upgrading

```bash
npm install @lybkov/orbitui@^1.0.0
```

Or in `package.json` (GitHub tag):

```json
"@lybkov/orbitui": "github:lybkov/OrbitUI#v1.0.0"
```

## 2. Changes in 1.0.0

- **Public API frozen & documented:** See [PUBLIC_API.md](./PUBLIC_API.md) and `public-api.snapshot.json`.
- **`PopoverArrow` exported from root:** `PopoverArrow` is now exported directly from `@lybkov/orbitui` alongside `Popover` and `PopoverProps`.
- **SemVer policy active:** All future `1.x.x` releases guarantee backward compatibility per [VERSIONING.md](./VERSIONING.md).

## 3. Recommended Verification

1. Run `tsc --noEmit` and your test suite.
2. Verify `@lybkov/orbitui/styles.css` is imported once at your app entry point.
3. Ensure no deep imports from `@lybkov/orbitui/dist/*` or `@lybkov/orbitui/src/*` exist.
