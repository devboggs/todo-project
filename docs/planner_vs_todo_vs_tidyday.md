# Feature Comparison: Microsoft Planner vs. Microsoft To Do vs. TidyDay

*Prepared 15 Dec 2026 · Sources: Microsoft Planner Training (`support.microsoft.com`), Microsoft To Do (`microsoft.com`), and `D:\WORK\Todo App\todo-expo`.*

---

## 1. Side-by-Side Feature Matrix

| Feature / Capability | Microsoft Planner | Microsoft To Do (EOL Jun 2027) | TidyDay (`todo-expo`) |
|---|---|---|---|
| **Target Audience** | Work & school teams (M365) | Personal + M365 individuals | Personal & Apple-first users (Phase 1); teams/sync in Phase 2 |
| **Personal Microsoft Account Support** | **No** (not available for Personal/Family) | Yes (until Jun 30, 2027) | **Yes** (no account required in Phase 1) |
| **Core Tasks, Notes & Subtasks** | Tasks + **Checklists** + Notes | Tasks + **Steps** + Notes | Tasks + **Steps** (`X of Y`, independent state, promote `↗`) + Notes |
| **My Day (Daily Reset + Suggestions)** | No | **Yes** | **Yes** |
| **Smart Lists (Important, Planned, Completed)** | "My Tasks" / "Assigned to me" | **Yes** (plus Flagged email) | **Yes** (toggleable in Settings) |
| **Custom Lists & List Groups** | Plans + **Buckets** (columns) | Lists + collapsible **Groups** | Lists + collapsible **Groups** |
| **Kanban Boards** | **Yes** (default drag-and-drop columns) | No | No (intentionally kept list-first) |
| **Charts & Workload Dashboards** | **Yes** (status & member workload) | No | No |
| **Schedule / Calendar Grid** | **Yes** (plus Gantt Timeline in premium) | Planned list only | Planned list + Date/Time pickers |
| **Color-Coded Labels / Categories** | **Yes** (up to 25 labels) | Web & New Outlook only (missing on mobile) | Planned (high-value differentiator) |
| **Reminders & Recurring Tasks** | Basic dates; limited personal reminders | **Yes** (push reminders + repeats) | **Yes** (`expo-notifications` + Daily/Weekly/Monthly/Yearly) |
| **Attachments** | Yes (SharePoint/M365) | Up to **25 MB** | **100 MB default, configurable up to 1 GB** |
| **Themes & Custom Backgrounds** | Basic plan backgrounds | Colors + curated scenic photos | **20 gradient themes + custom photo upload w/ live preview + Dark Mode** |
| **Team Assignments & `@mention` Comments** | **Yes** (core strength) | Shared lists (no task chat) | Phase 2 |
| **Import from Microsoft To Do** | No auto-migration | N/A | **Yes** (JSON / CSV / Markdown Importer) |

---

## 2. What Is the Same vs. Different

### Same Between Microsoft Planner and Microsoft To Do
- Both break tasks down into subtasks (**Checklists** in Planner, **Steps** in To Do).
- Both support due dates, attachments, priority/importance, and M365 task assignments (*Assigned to me*).

### Different Between Microsoft Planner and Microsoft To Do
- **Planner is team- & project-centric:** It adds **Kanban Boards**, **Buckets**, **Charts** (progress/workload graphs), **Schedule/Gantt grids**, **25 Labels**, and **`@mention` task comments**.
- **To Do is personal- & habit-centric:** It has **My Day** (daily reset + Suggestions), lightweight **List Groups**, **completion chimes**, **scenic list themes**, and **free personal accounts**—all of which Planner lacks.

### How TidyDay Compares to Both
- **Closest to Microsoft To Do—by design:** TidyDay preserves the exact personal, happy-to-use workflow that personal Microsoft To Do users are losing on **June 30, 2027**, and adds **20 themes + custom photo upload with live preview**, **100 MB–1 GB attachments**, and a **built-in Microsoft To Do / CSV / JSON importer**.
- **Where TidyDay stays simpler than Planner:** TidyDay intentionally skips heavy team features (Kanban Boards, Workload Charts, `@mention` task chat) in Phase 1 so the iPhone app stays fast and uncluttered.
- **Best Planner idea worth borrowing next:** **Color-coded Labels / Categories** (which Planner has and Microsoft To Do famously lacked on mobile) and an optional **Board / Bucket view** later in Phase 2.
