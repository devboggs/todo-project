# Phase 1 MVP: A "Microsoft To Do" Replacement for iPhone

## 1. Why now (verified)
Per Microsoft's announcement (via web summaries; please confirm on microsoft.com):
- **Dec 2026:** Planner's new "My tasks" rolls out for work/school accounts.
- **30 Jun 2027:** To Do apps retire on iOS, Android, Windows, Mac and web.
- **Personal Microsoft accounts get no Planner replacement**, and tasks will not auto-migrate. This is your opening: consumers who loved the simple, free To Do experience.
- The To Do service and API shut down later, with no date given.

> [!WARNING]
> Don't build on the Microsoft To Do / Graph API. It is being retired, so any sync or import built on it has a short life. Offer a **one-time import** (CSV / JSON / checklist) while users migrate, and treat that as an onboarding feature, not a foundation.

## 2. Prototype
Three screens of a working HTML prototype in an iPhone frame: Lists home, My Day, Task detail.

![Prototype screenshots](/D:/WORK/Todo%20App/docs/prototype.png)

- Open it yourself: `D:\WORK\Todo App\todo-mvp-prototype\index.html` ([file](file:///D:/WORK/Todo%20App/todo-mvp-prototype/index.html)). It's interactive. Add tasks and lists, complete tasks, star, add steps, toggle My Day, reminder, due date and repeat, and edit notes.
- **It is not an iOS Simulator.** Apple's iOS Simulator only runs on macOS. With our **Expo / React Native** stack, we develop on Windows/Ubuntu, preview in a browser (`expo start --web`), and test on a real iPhone via **Expo Go** and **EAS Build + TestFlight**.

## 3. Feature parity: what "ALL features" means
| # | Microsoft To Do feature | In `todo-expo` | Difficulty (1–10) | Est. effort (solo + AI) |
|---|---|---|---|---|
| 1 | Custom lists (unlimited) + list groups | Yes | 1 | 2 days |
| 2 | Tasks: add, complete, delete, duplicate, move, notes | Yes | 1 | 2 days |
| 3 | Important (star) + Completed + All tasks smart lists | Yes | 2 | 1 day |
| 4 | Steps (add, edit, toggle, promote, delete) | Yes | 2 | 2 days |
| 5 | Due dates + Planned smart list | Yes | 3 | 3 days |
| 6 | My Day (daily reset) + Suggestions | Yes | 4 | 4 days |
| 7 | Reminders (local push) + time picker | Yes (`expo-notifications`) | 3 | 3 days |
| 8 | Recurring tasks (Daily, Weekly, Monthly, Yearly) | Yes | 5 | 5 days |
| 9 | Sort, hide completed, 20 list themes + custom photo backgrounds, Dark Mode, sound/badge | Yes | 3 | 4 days |
| 10 | File attachments (configurable 100 MB–1 GB limit) | Yes (`expo-document-picker` + slider) | 5 | 1 wk |
| 11 | One-time Import (CSV / MS To Do JSON / checklist) | Yes (`ImportScreen`) | 5 | 4 days |
| 12 | Widgets (My Day, quick add) & Siri / Share Sheet | Deferred (needs EAS native extensions) | 6 | 1–2 wks |
| 13 | Multi-device cloud sync (Supabase / Firebase) | Phase 2 (Expo has no CloudKit) | 7 | 3–4 wks |
| 14 | Shared lists + activity notifications | Phase 2 | 9 | 4–6 wks |
| 15 | Flagged email (Outlook) / Assigned to me (Planner) | Phase 2 (subject to MS Graph API) | 8 | 2–3 wks |

## 4. Build plan (one person + AI on Ubuntu/Windows)
Stack: **Expo (React Native + TypeScript), AsyncStorage (Phase 1 local), `expo-notifications`, `@react-native-community/datetimepicker`, `expo-document-picker`, `expo-linear-gradient`, `@expo/vector-icons`, EAS Build**.

| Sprint | Weeks | Status | Deliverables |
|---|---|---|---|
| 0. Setup | 0.5 | **Done** | Ubuntu/Windows + Node.js, Expo scaffold, GitHub repo, design tokens from prototype |
| 1. Core | 1–2 | **Done** | Lists, list groups, tasks, steps (`X of Y` + independent state), notes, star, completion, `AsyncStorage` persistence |
| 2. Smart lists & UX | 3 | **Done** | `SMART LISTS` (My Day + Suggestions, Important, Planned, Completed, All tasks), search, sort, 20 themes + photo backgrounds, Dark Mode |
| 3. Time & Files | 4–5 | **Done** | Date/time pickers, `expo-notifications` reminders, repeats, file attachments (100 MB–1 GB policy), chime/haptics/badge |
| 4. Migration & Build | 6 | **Done** | Microsoft To Do / CSV importer, `app.json` + `eas.json`, `SwipeSlider` component |
| 5. Beta & Polish | 7–8 | **Next** | EAS Build preview on TestFlight (20–50 users), App Store assets, privacy policy, submission |
| Phase 2 (Post-MVP) | 9–16 | **Planned** | Supabase/Firebase cloud sync, shared lists, task swipe gestures, native Widgets/Siri, Web/Desktop 3-pane |

**Timeline: ~8 weeks to a TestFlight-ready single-user iPhone MVP on Windows/Ubuntu.** Cloud sync and shared lists defer to Phase 2 once demand is validated.

## 5. What you need
| Need | Detail | Cost |
|---|---|---|
| **Ubuntu or Windows PC** | Existing laptop — no Mac purchase required | **\$0** |
| Apple Developer Program | Required for EAS Build iOS signing, TestFlight, and App Store | **\$99/yr** |
| Expo EAS Build | Cloud macOS builds; generous free tier, or Production plan if building heavily | **\$0** (free tier) or ~\$19/mo |
| iPhone for testing | Expo Go (free) for dev; TestFlight for release candidates | Have one |
| AI coding assistant | Your Gemini account + Antigravity for code, tests, and refactors | Included in your plan |
| Design & Legal | Vector icons + gradient themes built-in; privacy policy template | \$0–\$500 |
| Backend | None for Phase 1 (local `AsyncStorage`); Supabase/Firebase in Phase 2 | **\$0** in Phase 1 |
| **Total cash (Phase 1)** | | **~\$99–\$600** (no Mac hardware needed) |

### Where AI helps (and doesn't)
| AI does well | You must do |
|---|---|
| React Native / Expo UI, state reducers, unit tests (`tsx --test`), importers | Test on your real iPhone via Expo Go & TestFlight |
| Configure `app.json`, `eas.json`, notification scheduling, dark mode themes | Own Apple Developer account, EAS login, and App Store Connect submission |
| Draft ASO copy, privacy policy, release notes | Make product/design calls and handle App Store review feedback |

## 6. Monetisation consistent with "simple like To Do"
Microsoft To Do was **free**, and users expect that. Suggested model:
- **Free:** Full single-user local app (unlimited lists, My Day, reminders, repeats, themes, attachments, import/export).
- **Plus (~\$19.99/yr or \$29.99 lifetime):** Phase 2 multi-device cloud sync, shared lists, and widgets.

Start in the Apple Small Business Program (15% commission).

## 7. Next steps
1. Test the updated `todo-expo` app on your iPhone via Expo Go.
2. Run `eas build -p ios --profile preview` to test a standalone build via TestFlight.
3. Gather feedback from 10–20 migrating Microsoft To Do users before starting Phase 2 cloud sync.
