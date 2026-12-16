# Microsoft To Do vs. Our App (`todo-expo`) — Feature Comparison & Gap Analysis

*Prepared 15 Dec 2026 · Reference: Microsoft TechCommunity (4385790), Microsoft Support ("What's new in Microsoft To Do"), and Microsoft 365 To Do product overview.*

---

## 1. Strategic Context (Why This Comparison Matters)
Microsoft To Do is retiring on **June 30, 2027** (with work/school tasks shifting to Microsoft Planner starting Dec 2026 and **no direct replacement for personal Microsoft accounts**). Existing tasks and lists will not auto-migrate.

Our goal is to give those migrating users a **familiar, clutter-free replacement** that preserves everything they loved about Microsoft To Do on iPhone—while fixing Microsoft To Do's well-known gaps (such as missing mobile Categories parity and lack of simple 1-tap data export).

---

## 2. Feature-by-Feature Parity Matrix

Status legend:
- **Implemented** — Built and working in `D:\WORK\Todo App\todo-expo`
- **Partial** — Core works, missing advanced options
- **Missing (Expo-ready)** — Can be built in Expo/React Native without a Mac
- **Missing (Native/Cloud)** — Requires EAS Build native iOS extensions or a cloud backend

| Category | Feature | Microsoft To Do (iOS / Web / Desktop) | Our App (`todo-expo`) | Status |
|---|---|---|---|---|
| **Core Tasks** | Create, edit, complete, delete tasks | All platforms | `HomeScreen`, `ListScreen`, `TaskDetailScreen` | **Implemented** |
| | Notes on tasks | Rich/plain notes | Multiline note field in `TaskDetailScreen` | **Implemented** |
| | Steps (subtasks) | Add, complete, promote to task, delete | Add, inline edit, toggle, promote (`↗`), delete (`✕`) | **Implemented** |
| | Important (Star) | Star any task to pool into Important | `Star` component + `Important` smart list | **Implemented** |
| | Duplicate / Copy task | Varies by platform | `duplicateTask` in `TaskDetailScreen` | **Implemented** |
| | Move task to another list | Single move + bulk Edit → Move | Single move modal in `TaskDetailScreen` (no bulk select yet) | **Partial** |
| | Bulk Edit / Multi-select | Select multiple tasks to move/complete/delete | Not yet built | **Missing (Expo-ready)** |
| **Smart Lists** | **My Day** (daily reset + Suggestions) | Resets at midnight + lightbulb Suggestions | Auto-resets by `myDayDate` + collapsible Suggestions | **Implemented** |
| | **Important** | All starred tasks | `inSmart('important')` | **Implemented** |
| | **Planned** | Chronological sections (*Earlier, Today, Tomorrow, Next week*) | Flat list of tasks with due dates (no date-bucket headers yet) | **Partial** |
| | **Completed** | Collapsible section + Completed smart list | Both collapsible section & `Completed` smart list | **Implemented** |
| | **All tasks** & default **Tasks** list | Built-in | `All tasks` smart list + `Tasks` default list | **Implemented** |
| | Show/hide Smart Lists | Toggle in Settings | Toggleable in `SettingsScreen` | **Implemented** |
| | **Assigned to me** / **Flagged email** | Planner & Outlook M365 integrations | Deferred to Phase 2 (noted in UI) | **Missing (Native/Cloud)** |
| **Dates & Repeats** | Due dates | Date picker + overdue highlighting | `DateTimePickerField` (iOS/Android/Web) + overdue red text | **Implemented** |
| | Reminders (local push) | Date/time push notifications | `expo-notifications` (`syncTaskNotification`) + time picker | **Implemented** |
| | Recurring tasks | Daily, Weekdays, Weekly, Monthly, Yearly, Custom | Daily, Weekly, Monthly, Yearly (no Weekdays/Custom interval yet) | **Partial** |
| | Daily "My Day" morning reminder | Scheduled daily planning nudge | Not yet built | **Missing (Expo-ready)** |
| **Organization** | Custom lists & List Groups | Unlimited lists + collapsible groups | Unlimited lists + rename/delete/group modal in `HomeScreen` | **Implemented** |
| | List emoji/icon picker | Pick an emoji/icon per list | Fixed list icon (`list-outline`) | **Missing (Expo-ready)** |
| | Sorting per list | Importance, Due date, Added date, Alphabetical | `sortTasks` in `ListScreen` (all 4 + default) | **Implemented** |
| | Hide/Show completed per list | Toggle in `...` menu | `hideCompleted` toggle in `ListScreen` | **Implemented** |
| | Manual drag-and-drop reorder | Drag tasks to reorder | Not yet built | **Missing (Expo-ready)** |
| | **Categories (color-coded tags)** | **Web & New Outlook only; missing on iOS/Android** (TechCommunity 4385790) | Not yet built — **major opportunity to beat MS To Do** | **Missing (Expo-ready)** |
| | Search | Search across titles, notes, steps | Live search bar in `HomeScreen` (`searchTasks`) | **Implemented** |
| **Visuals & UX** | Vector icons | Fluent / SF Symbols | `@expo/vector-icons` (`Ionicons`) | **Implemented** |
| | List color themes & gradients | Solid colors & scenic backgrounds | **20 color/gradient themes** (`LIST_COLORS`) | **Implemented** |
| | Custom background images | Curated photography (e.g., Berlin tower) | **Upload any background photo + live app preview** (`ThemePickerModal`) | **Implemented** |
| | Dark Mode | System / manual toggle | `darkMode` toggle in `SettingsScreen` + `getPalette` | **Implemented** |
| | Completion sound & haptics | Signature chime on check-off | Web Audio chime + `expo-haptics` + Settings toggle | **Implemented** |
| | App icon badge count | My Day or Due today count | `syncBadgeCount` + `badgeMode` in `SettingsScreen` | **Implemented** |
| **Files & Data** | File attachments | Up to 25 MB per attachment | `expo-document-picker` + **100 MB default (slider up to 1 GB)** | **Implemented** |
| | Print list | `...` → Print list | Not yet built (`expo-print` available) | **Missing (Expo-ready)** |
| | **Export / Backup (CSV / JSON)** | **Weak in MS To Do** (requires Classic Outlook or Graph) | Not yet built — **major differentiator for EOL users** | **Missing (Expo-ready)** |
| | **Import from Microsoft To Do** | N/A | **`ImportScreen` (JSON / CSV / Markdown)** | **Implemented** |
| **iOS System** | Home & Lock Screen Widgets | Small/Medium/Large + Lock Screen | Requires native WidgetKit extension (EAS Build) | **Missing (Native/Cloud)** |
| | Siri Shortcuts & Share Sheet | Voice capture + share from other apps | Requires native App Intents / Share Extension (EAS Build) | **Missing (Native/Cloud)** |
| **Collaboration** | Multi-device cloud sync | Microsoft account sync | Local `AsyncStorage` only (Phase 2: Supabase/Firebase) | **Missing (Native/Cloud)** |
| | Shared lists & assignments | Real-time sharing + activity alerts | Deferred to Phase 2 | **Missing (Native/Cloud)** |

---

## 3. Summary: Where We Stand Today
- **Implemented (~80% of single-user iPhone daily workflow):** Lists, groups, My Day (reset + suggestions), Important, Planned, Completed, All tasks, search, sort, hide completed, steps (add/edit/promote/delete), due dates, local push reminders, repeats (Daily/Weekly/Monthly/Yearly), file attachments, duplicate/move task, gradient themes, dark mode, completion chime/haptics, and app badge count.
- **Highest-value gaps we can close right in Expo (no Mac needed):**
  1. **Microsoft To Do Importer + 1-Tap Export (CSV/JSON):** Essential for users fleeing the June 30, 2027 EOL—and fixes Microsoft To Do's biggest data-lock-in pain point.
  2. **Color-coded Categories / Tags (on mobile!):** Directly solves the Web-vs-Mobile parity gap discussed in Microsoft TechCommunity #4385790.
  3. **Planned view date sections** (*Overdue, Today, Tomorrow, Next week, Later*), **Bulk Edit / Multi-select**, **Custom Repeat intervals** (weekdays / every N days), **Print list** (`expo-print`), and **Drag-to-reorder**.
- **Deferred intentionally:**
  - *Widgets, Siri, Share Sheet* → Require native iOS extensions configured via **EAS Build** (Prompt 2 sets up `eas.json` and `app.json` for this path).
  - *Multi-device sync, Shared lists, Assigned to me, Flagged email* → Phase 2 (requires cloud backend).
