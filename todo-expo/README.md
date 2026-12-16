# Simple To Do (Expo / React Native) – Phase 1 MVP

Microsoft To Do-style iPhone app. Develop on Windows or Ubuntu, preview in a browser or **Expo Go**, and compile iOS builds in the cloud with **EAS Build** (no Mac required).

## Run Locally
```bash
npm install
npx expo start          # scan the QR code with iPhone Camera -> opens in Expo Go
npx expo start --web    # quick preview in a browser (http://localhost:8081)
npm test                # run unit tests (dates, storeLogic, importer)
npx tsc --noEmit        # TypeScript check
```
Phone and computer must be on the same Wi-Fi (or use `npx expo start --tunnel`).

## Structure
- `App.tsx` – providers + route state (`home` / `list` / `task` / `settings` / `import`)
- `src/types.ts` – data model (`Task`, `Step`, `Attachment`, `TaskList`, `AppSettings`)
- `src/storeLogic.ts` & `src/store.tsx` – pure reducer, `AsyncStorage` persistence, smart lists, sorting, repeat-on-complete, notification & badge sync
- `src/dates.ts` – date helpers (`Daily`, `Weekly`, `Monthly`, `Yearly`, labels)
- `src/notifications.ts` – local push reminders (`expo-notifications`) + app icon badge count
- `src/importer.ts` – Microsoft To Do JSON, Outlook CSV, and Markdown checklist parser
- `src/sound.ts` – completion chime + `expo-haptics`
- `src/screens/` – `HomeScreen`, `ListScreen`, `TaskDetailScreen`, `SettingsScreen`, `ImportScreen`
- `src/components/` – `TaskRow`, `DateTimePickerField`, `SwipeSlider`, `ThemePickerModal`
- `tests/` – unit tests (`dates.test.ts`, `store.test.ts`, `importer.test.ts`)

## Working Now
- **Home & Smart Lists:** `SMART LISTS` section (My Day with daily reset + Suggestions, Important, Planned, Completed, All tasks), `MY LISTS` + collapsible List Groups, global search, and `Add a List` input
- **Lists & Themes:** Create, rename, group, delete lists; **20 color/gradient themes** + **custom background image upload with live app preview** (`ThemePickerModal`); sort (Default, Importance, Due date, Added date, Alphabetical) & hide/show completed
- **Tasks & Steps:** Steps (`X of Y` progress in list & detail views, independent completion state across parent toggles, inline edit, promote to task `↗`, delete), notes, file attachments (`expo-document-picker`) with **configurable 100 MB–1 GB size policy**, duplicate, move to list
- **Dates, Repeats & Alerts:** Date & time pickers, local push notifications (`expo-notifications`), Daily/Weekly/Monthly/Yearly repeats, completion chime + `expo-haptics`
- **Settings & Migration:** Dark Mode, completion sound toggle, app icon badge count (`My Day`, `Due today`, `Off`), attachment size limit slider (`SwipeSlider`), smart-list visibility toggles, and one-time **Import from Microsoft To Do / CSV / Markdown** (`Settings → Import`)

---

## Building & Testing on iPhone via EAS Build (No Mac Required)

### Prerequisites
1. **Expo account** (free at https://expo.dev).
2. **Apple Developer Program** (\$99/yr at https://developer.apple.com) — required for real-device iOS builds, TestFlight, and App Store submission.
3. **Your iPhone** with the **TestFlight** app installed from the App Store.

### Step-by-Step Checklist
1. **Install EAS CLI & log in:**
   ```bash
   npm install -g eas-cli
   eas login
   ```
2. **Link the project to your Expo account (first time only):**
   ```bash
   cd "D:\WORK\Todo App\todo-expo"
   eas init
   ```
   *(This adds `extra.eas.projectId` to `app.json`.)*
3. **Verify `app.json` & `eas.json`:**
   - Confirm `expo.ios.bundleIdentifier` (`com.devboggs.simpletodo`) is unique to your Apple Developer account.
   - `eas.json` is pre-configured with `development`, `preview` (internal/TestFlight), and `production` profiles.
4. **Register your iPhone (for `preview` / `development` ad-hoc builds):**
   ```bash
   eas device:create
   ```
   Open the generated URL on your iPhone to register its UDID.
5. **Build the iOS preview in the cloud:**
   ```bash
   eas build -p ios --profile preview
   ```
   EAS will prompt you to sign in to your Apple Developer account and automatically create/manage your Distribution Certificate and Provisioning Profile. When finished, scan the QR code on your iPhone to install.
6. **Build & submit to TestFlight / App Store (`production`):**
   ```bash
   eas build -p ios --profile production
   eas submit -p ios --latest
   ```
   Once processed in App Store Connect, add yourself (and beta testers) in **TestFlight** to test notifications, badges, and offline persistence on a real iPhone.
