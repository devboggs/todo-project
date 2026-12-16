# Alpha QA Test Plan (iPhone Simulator & Physical Device)

*Build target: `todo-expo` (Phase 1 Alpha) · Profiles: `ios-simulator` and `preview` (TestFlight / internal).*

---

## 1. Launch, Persistence & Recovery
- [ ] Cold launch on iPhone (notch / Dynamic Island): Safe Area padding is clean, no status-bar overlap.
- [ ] Kill app completely and reopen: all lists, tasks, steps, settings, and custom background photos persist (`AsyncStorage` + `Paths.document`).
- [ ] Dark Mode toggle (`Settings → Dark mode`): status bar text, cards, modals, and text inputs all remain legible.

## 2. Home, Search & List Management
- [ ] `SMART LISTS` heading and `Add a List` input appear cleanly; iOS keyboard does not cover `Add a List` (`KeyboardAvoidingView`).
- [ ] Create, rename, assign to a Group (`Home`), recolor, and delete a list (confirm last remaining list cannot be deleted).
- [ ] Global Search finds matches across task titles, notes, and step text.

## 3. Tasks, Swipe Gestures & Steps
- [ ] Swipe right on an open task row → marks task complete, plays `complete.wav` chime + haptic tap, and moves to `Completed`.
- [ ] Swipe left on a completed task row → marks task incomplete.
- [ ] Add/edit/toggle/promote (`↗`)/delete steps; verify `1 of 3` counter updates and step completion state is preserved when parent task is toggled complete/incomplete.
- [ ] `Duplicate task` creates a clean copy; `List: ...` moves task to another list.

## 4. Smart Lists, Dates, Reminders & Repeats
- [ ] **My Day:** Verify tasks added today appear; verify **Suggestions** shows overdue/due-today tasks not in My Day; verify `myDayDate` resets on date change.
- [ ] **Planned:** Verify tasks group into `OVERDUE`, `TODAY`, `TOMORROW`, `NEXT 7 DAYS`, and `LATER`.
- [ ] **Reminders (`expo-notifications`):** Grant permission, set due date + time 2 minutes ahead, background the app, and confirm push notification fires; verify completing or deleting the task cancels the notification.
- [ ] **Repeats:** Complete a `Daily`, `Weekly`, `Monthly`, and `Yearly` task and confirm the next occurrence spawns with unchecked steps.
- [ ] **App Badge:** Verify icon badge count matches `Settings → App badge count` (`My Day`, `Due today`, `Off`).

## 5. Checklist Mode, Themes & Photos
- [ ] Enable `Checklist mode` in `⋯` menu: verify square checkboxes, `X of Y checked` subtitle, `Reset all checks`, and `Add to My Day as task`.
- [ ] Open `Theme & background image`: preview multiple themes from the 20-color palette, upload a photo from Photo Library, verify live mini-preview, tap **Apply theme**, and confirm photo persists after app restart.

## 6. Attachments, Import & Export
- [ ] Set `Max attachment size` slider in Settings (`100 MB` default, test `10 MB` and `1 GB`); verify files above the limit are rejected with an alert and smaller files attach.
- [ ] **Import (`Settings → Import`):** Import a sample CSV, Microsoft To Do JSON, and Markdown checklist; verify lists and tasks merge cleanly.
- [ ] **Export (`Settings → Export`):** Export both **JSON** and **CSV** via iOS Share Sheet, then re-import the exported CSV to verify round-trip integrity.
