# Baseline Audit & Reliability Roadmap (`todo-expo`)

*Audited 16 Dec 2026 · Root: `D:\WORK\Todo App\todo-expo`*

---

## 1. Baseline Audit Results (Before Hardening)

| Check | Result | Findings |
|---|---|---|
| `npx expo-doctor` | **17 / 20 passed** (3 failed) | 1. `app.json` top-level `"splash"` key not allowed in SDK 58 schema (use `expo-splash-screen` plugin).<br>2. Missing peer dependencies: `expo-font` (`@expo/vector-icons`) and `expo-asset` (`expo-audio`).<br>3. Patch mismatches: `expo` (`58.1.1` → `~58.1.3`), `expo-status-bar` (`58.0.5` → `~58.0.6`), `react-native` (`0.88.1` → `0.88.2`). |
| `npx expo export --platform ios` | **Passed** | Bundled `786 modules` (`2.2MB` `.hbc` + `19` icon font assets). |
| `npx tsc --noEmit` | **Passed** | `TSC_OK` (0 errors). |
| `npm test` (`tsx --test`) | **Passed** | **14 / 14** tests passing across 3 suites (`dates`, `importer`, `store`). |

---

## 2. Hardening & Reliability Actions (Implemented Now)
1. **Fix all `expo-doctor` issues:** Install `expo-font`, `expo-asset`, `expo-splash-screen`, `expo-file-system`, `expo-sharing`, and move `splash` config into the `expo-splash-screen` plugin in `app.json`.
2. **React `ErrorBoundary` (`App.tsx`):** Catch unexpected render errors with a friendly recovery screen instead of a white-screen crash.
3. **Bundled iPhone Completion Chime (`src/sound.ts` + `assets/complete.wav`):** Use `expo-audio` on iOS/Android alongside `expo-haptics` (keeping Web Audio chime on Web).
4. **Permanent Background Photo Storage (`ThemePickerModal.tsx`):** Copy picked images into `FileSystem.documentDirectory` on native so iOS cache purges never break list backgrounds.
5. **Schema-Versioned `AsyncStorage` Migration (`src/storeLogic.ts` + `src/store.tsx`):** Stamp `schemaVersion: 1` and run `migrateData(raw)` on load so future updates never lose or corrupt user tasks.
6. **1-Tap Export / Backup (JSON & CSV) (`src/exporter.ts` + `SettingsScreen.tsx`):** Download on Web, `expo-sharing` on iPhone.

---

## 3. Next Steps Toward App Store v1.0
1. **Alpha UX Polish:** Wire `SwipeSlider` task swipe (`TaskRow.tsx`) and chronological date sections in `Planned`.
2. **iPhone Simulator & TestFlight QA:** Add `ios-simulator` profile to `eas.json`, run `eas build -p ios --profile preview`, and execute `docs/alpha_test_plan.md` on physical iPhones.
3. **Differentiation & Launch:** Add color-coded Categories/Labels, privacy policy, App Store screenshots, and submit v1.0 ahead of Microsoft To Do's June 30, 2027 EOL.
