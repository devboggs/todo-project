# Task Manager / To-Do List Apps on iPhone
## Market Analysis, Feature Feasibility, Cost Model & 5-Phase Release Plan
*Prepared 4 Dec 2026 · Research report (8 pages)*

> [!IMPORTANT]
> **Data-quality note.** Ratings, review counts and prices below come from web research summaries of Apple App Store listings and review sites. Revenue figures for private companies (Doist, Cultured Code, Appest, Any.do) are **public statements or third-party estimates, not audited sales**. Figures marked **(est.)** are my own calculations. Before committing capital, buy a Sensor Tower or Appfigures subscription to confirm download/revenue per app. Re-check all numbers; App Store data changes daily.

---

# Page 1 — Executive Summary

**Question:** Is there a viable market for a new iPhone task manager, and how should it be built?

**Key findings**
1. **The category is mature but still growing.** Third-party estimates put the global to-do/task-management app market at roughly **\$1.6B–\$3.1B**, growing about **9.5–10.4% CAGR**. The range depends on whether work-management tools (Asana, Notion) are counted.
2. **A small number of leaders win.** Todoist, TickTick, Things 3, Microsoft To Do and Any.do hold the top positions with 4.6–4.9★ ratings. User expectations are therefore high.
3. **Three business models coexist and all work:** subscription (Todoist, TickTick, Any.do), one-time purchase (Things 3: \$9.99 iPhone), and free ecosystem-subsidised (Microsoft To Do).
4. **Revenue evidence:** Todoist reportedly has about 300K+ paying subscribers and **\$20–26M ARR**, with more than \$100M lifetime revenue, while staying bootstrapped and profitable. Things 3 is a small team (about 12–15 people) that is profitable from upfront sales.
5. **Opportunity is in niches and differentiation, not in cloning.** Candidate gaps: on-device AI task capture with privacy, a simpler "calm" alternative to bloated TickTick, and a native Apple-first app with a fairer price.

**Recommendation:** Build a native SwiftUI app. Launch an offline-first MVP (Phase 1) at near-zero recurring cost. Add sync, then smart capture, then integrations. Price as a freemium subscription with an optional lifetime unlock. The 5 phases are in Page 8.

---

# Page 2 — The Top 5 Apps: App Store Metrics

| Rank* | App (Developer) | App Store rating | Ratings count | iPhone pricing | Model |
|---|---|---|---|---|---|
| 1 | **Todoist** (Doist) | 4.8 ★ | ~131K | Free; Pro \$60/yr (\$5/mo annual, \$7 monthly); Business \$8/user/mo | Freemium subscription |
| 2 | **TickTick** (Appest) | 4.9 ★ | ~47K | Free; Premium about \$35.99–\$49.99/yr (\$4.99 monthly) | Freemium subscription |
| 3 | **Things 3** (Cultured Code) | 4.8 ★ | ~28K | \$9.99 iPhone (+\$19.99 iPad, \$49.99 Mac) | Paid upfront, per platform |
| 4 | **Microsoft To Do** | not retrieved | not retrieved | Free | Free (M365 ecosystem) |
| 5 | **Any.do** | 4.6 ★ | ~51K | Free; Premium \$4.99/mo annual (~\$60/yr), \$7.99 monthly | Freemium subscription |

\*Ranking reflects editorial consensus in recent roundups, not a live chart position. Live charts shift daily. Microsoft To Do's rating/review figures were not captured and should be verified.

### Interpretation
- **Ratings 4.6–4.9 across the board** means the quality bar is very high. Crashes, sync bugs or sluggish UI will be punished.
- **Ratings volume tracks age and reach.** Todoist's ~131K ratings is nearly 5× Things 3's ~28K. Ratings are a proxy for installed base.
- **Price anchors:** annual subscriptions cluster at **\$36–\$60/yr**. A new entrant priced above \$60 needs a clear differentiator.
- **Things 3 proves a one-time \$9.99 price can sustain a company.** That is a useful reference point for a lifetime-unlock tier.

### Positioning map (strengths)
| App | Signature strength | Common complaint |
|---|---|---|
| Todoist | Natural-language input, integrations, cross-platform | Free tier limits (5 projects); key features paywalled |
| TickTick | All-in-one: calendar, habits, Pomodoro, Eisenhower matrix | Feels bloated |
| Things 3 | Best-in-class design, no subscription | Apple-only, no NLP, no collaboration |
| Microsoft To Do | Free, "My Day", Outlook integration | Too basic for power users |
| Any.do | Daily planning ritual, calendar hybrid, WhatsApp reminders | Premium is pricey; restrictive free tier |

---

# Page 3 — Feature & Function Inventory

Features found across the five apps, grouped by type.

**Core (all five)**
- Create / edit / complete / delete tasks; lists
- Due dates, priorities, notes
- Reminders & notifications
- Sub-tasks, projects, tags/labels

**Planning & organisation**
- "Today" / "Upcoming" smart views (Things 3, To Do's "My Day", Any.do Moment)
- Recurring tasks
- Filters / saved searches (Todoist, TickTick)
- Eisenhower matrix, kanban/board views (TickTick, Todoist)

**Capture & automation**
- Natural-language date parsing (Todoist's flagship feature)
- Siri / Shortcuts / share-sheet / Action extensions
- Home-screen & Lock-screen widgets
- Email-to-task / flagged-email integration (Microsoft To Do + Outlook)
- WhatsApp reminders (Any.do)

**Platform reach**
- Apple Watch app (Things 3, Todoist, TickTick)
- iPad / Mac / web / Android / Windows clients (all except Things 3)
- Real-time cloud sync (Todoist, TickTick, Any.do, MS To Do); iCloud-style sync (Things Cloud)

**Productivity extras**
- Habit tracker, Pomodoro / focus timer, white noise (TickTick)
- Calendar view and two-way calendar sync (TickTick, Any.do)

**Collaboration & business**
- Shared projects, assignments, comments, team plans (Todoist Business)
- Third-party integrations (Todoist: large ecosystem)

---

# Page 4 — Implementation Difficulty Ranking (Easiest → Hardest)

Effort estimates are **my engineering estimates (est.)** for one experienced iOS developer using SwiftUI + SwiftData/CloudKit, and exclude design and QA. Complexity score: 1 = trivial, 10 = very hard.

| # | Feature | Score | Est. effort | Why |
|---|---|---|---|---|
| 1 | Task CRUD, lists, completion, local storage | 1 | 1–2 wks | Standard SwiftUI + SwiftData |
| 2 | Due dates, priorities, notes | 2 | 3–5 days | Simple model fields and pickers |
| 3 | Local reminders / notifications | 2 | 3–5 days | `UNUserNotificationCenter`; permission UX |
| 4 | Projects, tags, sub-tasks | 3 | 1–2 wks | Relationships and nested UI |
| 5 | Today / Upcoming smart views, search | 3 | 1 wk | Queries and predicates |
| 6 | Home & Lock-screen widgets | 4 | 1 wk | WidgetKit; shared app group data |
| 7 | Recurring tasks | 5 | 1–2 wks | Edge cases: completion, skipping, time zones, DST |
| 8 | Siri / Shortcuts / share extension | 4 | 1–2 wks | App Intents framework |
| 9 | Pomodoro / focus timer, basic habits | 4 | 1–2 wks | Timers, Live Activities, background limits |
| 10 | Calendar integration (read/write) | 5 | 2 wks | EventKit; permissions; mapping of tasks to events |
| 11 | Natural-language date/task parsing | 6 | 2–4 wks | On-device: `NSDataDetector` or Apple on-device model; custom grammar for repeat rules |
| 12 | iCloud sync (CloudKit) – Apple-only | 7 | 3–5 wks | Conflict resolution, schema migration, offline testing |
| 13 | Apple Watch app | 6 | 2–4 wks | WatchConnectivity, complications |
| 14 | Filters, board / matrix views | 6 | 2–3 wks | Complex UI and query builder |
| 15 | Shared projects / collaboration | 9 | 8–12 wks | Needs custom backend, identities, permissions, real-time conflict handling |
| 16 | Cross-platform (web/Android) sync | 9 | 3–6 months | Backend API, auth, multiple clients |
| 17 | Third-party integrations / email-to-task / WhatsApp | 8 | 4–8 wks each | External APIs, OAuth, server relay, policy compliance |

**Takeaway:** Features 1–10 are inexpensive and deliver the MVP. Sync (12) is the first "hard" step. Collaboration and cross-platform are **an order of magnitude harder** and are what turn a solo project into a company.

---

# Page 5 — Cost Analysis

## 5.1 Fixed & platform costs
| Item | Cost | Notes |
|---|---|---|
| Apple Developer Program | **\$99 / yr** | Required to publish |
| Apple commission | **30%**, or **15%** under the App Store Small Business Program (<\$1M proceeds/yr); subscriptions drop to 15% after a subscriber's first year | Applies to IAP/subscription revenue |
| Design (icon, UI kit, marketing assets) | \$2K–\$10K (est.) | Freelance; polish is a differentiator in this category |
| Legal (privacy policy, terms) | \$500–\$2K (est.) | Templates reduce cost |
| Subscription tooling (RevenueCat) | Free until about \$2.5K monthly tracked revenue, then ~1% (verify current terms) | Optional; StoreKit 2 is free alone |

## 5.2 Per-feature recurring costs
| Feature | Incremental cost? | Estimated amount |
|---|---|---|
| Local tasks, reminders, widgets, Siri/Shortcuts, Watch, Calendar (EventKit) | **None** (Apple frameworks) | \$0 |
| Push notifications (APNs) | Free | \$0 |
| iCloud (CloudKit) sync | Free within user's own iCloud quota; developer pays only for public DB overage | ~\$0 |
| On-device NLP parsing | None | \$0 |
| Cloud LLM-based task parsing / AI planning | **Yes** – per-token API | ~\$0.001–\$0.01 per request (est.); \$50–\$1,500/mo at 10K–100K MAU depending on usage |
| Custom backend (Supabase/Firebase/AWS) for cross-platform + collaboration | **Yes** | \$25–\$300/mo early; scales with MAU (est.) |
| Auth (Sign in with Apple, email) | Mostly free at small scale | \$0–\$100/mo |
| Email-to-task | Yes – inbound email service | \$20–\$100/mo (est.) |
| WhatsApp reminders | Yes – per-conversation Meta fees plus provider | Variable; risky economics on a freemium user base |
| Error monitoring / analytics | Free tiers usually | \$0–\$100/mo |
| Customer support tooling | Optional | \$0–\$100/mo |

## 5.3 Development cost scenarios (est.)
| Scenario | Scope | Cost |
|---|---|---|
| Solo founder-developer | Phases 1–3 | Time only + ~\$5K out-of-pocket |
| Freelance / small agency | Phases 1–2 | \$40K–\$90K |
| Agency | Phases 1–5 | \$200K–\$450K |

## 5.4 Unit economics example (est.)
- Price: \$39.99/yr. Apple at 15% (Small Business) → **\$34.00 net**.
- Server/AI cost per paying user: ~\$1–\$3/yr for cloud-synced tier.
- Gross margin ≈ **90%+**. Margin falls if heavy LLM features are given to free users.
- Break-even example: \$60K Phase 1–2 build + \$12K/yr running ≈ **2,100 paying subscribers** in year 1 to recoup within 12 months.

> [!WARNING]
> Biggest hidden cost is **customer acquisition**. Category incumbents bid on "to do list" keywords. Budget for ASO, content/SEO and a referral loop rather than assuming organic discovery.

---

# Page 6 — Market Opportunity & Sales Evidence

## 6.1 Market size
| Source type | Estimate | CAGR |
|---|---|---|
| Market research firms (broad definition) | ~\$3.1B | ~10.4% |
| Market research firms (narrow definition) | ~\$1.57B | ~9.5% |

*Third-party market reports vary widely in method; treat as an order of magnitude, not exact.*

## 6.2 Actual-revenue evidence
| Company | Evidence | Implication |
|---|---|---|
| **Doist (Todoist)** | ~300K+ paying subs; **\$20–26M ARR**; >\$100M cumulative; bootstrapped, profitable; 50M+ downloads/registrations | Subscription at \$60/yr × 300K ≈ \$18M, which is consistent with the stated ARR. Paid conversion is about 0.6% of 50M, so there is large upside even with low conversion. |
| **Cultured Code (Things 3)** | Private; ~12–15 staff; "millions annually" (no disclosed figure) | One-time \$9.99 iPhone + \$19.99 iPad + \$49.99 Mac gives ~\$80 per full-ecosystem user. A team that size implies annual sales of roughly \$3M–\$10M (est.). |
| **TickTick (Appest)** | Private; tens of millions of downloads | Low price (\$36–\$50) and high volume |
| **Any.do** | Private; ~51K iOS ratings | Mid-size niche with premium upsell |
| **Microsoft To Do** | Free | Monetised indirectly through M365; sets floor for "free" expectations |

## 6.3 Serviceable market model (est.)
Assumptions: 10M active iPhone users in the category within reach in the target segment, 2% reach after 3 years, 5% conversion to paid, \$40/yr.

| Year | Active users | Paid (5%) | Gross revenue | Net after Apple 15% |
|---|---|---|---|---|
| 1 | 20,000 | 1,000 | \$40K | \$34K |
| 2 | 100,000 | 5,000 | \$200K | \$170K |
| 3 | 200,000 | 10,000 | \$400K | \$340K |

For comparison, Todoist's real-world conversion is far lower than 5% but its base is massive. A niche app should focus on **conversion and retention rather than raw scale**.

## 6.4 Where the opportunity is
1. **Privacy-first on-device AI capture.** Apple's on-device models avoid API costs and appeal to privacy-minded users.
2. **Simplicity with power underneath.** The gap between Things 3 (no NLP, Apple-only) and TickTick (bloated).
3. **Fair pricing.** Lifetime option or low annual price versus \$60/yr leaders.
4. **Verticals.** Students, ADHD-friendly planning, freelancers, parents/families.

## 6.5 Risks
- Strong incumbents and a crowded top charts (mitigate by niche positioning).
- Apple built-in Reminders improves each iOS release and Apple Intelligence features may absorb basic use cases.
- Subscription fatigue.
- Sync reliability is the top cause of one-star reviews in this category.

---

# Page 7 — Release Plan Rationale & Pricing Strategy

## 7.1 Phase-planning principles
1. **Ship the cheapest, highest-value features first** (ranking from Page 4).
2. **Delay recurring server costs** until the revenue exists to pay them.
3. **Gate hard features behind the paid tier.** They are also the costly ones.
4. **Each phase must be releasable** and justify a marketing push (App Store "What's New", press, Product Hunt).

## 7.2 Proposed pricing
| Tier | Price | Includes |
|---|---|---|
| Free | \$0 | Unlimited tasks, lists, reminders, 1 widget |
| Plus | \$3.99/mo or **\$29.99–\$39.99/yr** | Sync, all widgets, Calendar, NLP, Watch, focus timer |
| Lifetime (optional) | \$79–\$99 one-time | Plus features; limit cloud/AI usage with fair-use policy |
| Teams (Phase 5) | \$6/user/mo | Shared projects, assignments |

Rationale: undercuts Todoist (\$60) and Any.do (\$60) while remaining near TickTick. The lifetime option borrows from Things 3's proven one-time model and gives cash flow early.

## 7.3 Success metrics per phase
| Metric | Target |
|---|---|
| Crash-free sessions | >99.5% |
| App Store rating | ≥4.7 |
| Day-1 / Day-30 retention | 40% / 12% (typical productivity benchmarks, est.) |
| Free → paid conversion | 3–5% |
| Annual plan share of subs | >60% |

## 7.4 Key technical choices
- **Stack:** Swift 6, SwiftUI, SwiftData (or GRDB), CloudKit, WidgetKit, App Intents, StoreKit 2.
- **Offline-first** with a clean sync-ready data model (UUIDs, `updatedAt`, tombstones) from day one so Phase 2 sync is not a rewrite.
- **Accessibility** (Dynamic Type, VoiceOver) from the start. It helps App Store editorial features.

---

# Page 8 — 5-Stage Release Plan

| Phase | Name | Timeline (solo dev, est.) | Features | Added recurring cost |
|---|---|---|---|---|
| **1** | **MVP: "Capture & Do"** | Weeks 1–8 | Task CRUD, lists, due dates, priorities, notes, local reminders, projects/tags/sub-tasks, Today/Upcoming views, search, one widget, dark mode, onboarding, free tier + StoreKit paywall scaffold | **\$99/yr** only |
| **2** | **"Everywhere" – Sync & Widgets** | Weeks 9–18 | Recurring tasks, full widget set + Lock Screen, Siri/Shortcuts/share extension, **iCloud (CloudKit) sync** across iPhone/iPad, Plus subscription launch | ~\$0 (CloudKit) + RevenueCat optional |
| **3** | **"Smart" – Capture & Planning** | Weeks 19–28 | Natural-language parsing (on-device), Calendar integration, focus/Pomodoro timer, basic habits, filters, board/matrix views | \$0 (on-device) — or \$50–\$500/mo if cloud LLM used |
| **4** | **"Companion" – Watch & Insights** | Weeks 29–38 | Apple Watch app + complications, Live Activities, Mac/iPad polish (Catalyst or native), productivity stats, themes, optional AI daily-plan suggestions | Minor; optional LLM cost |
| **5** | **"Together" – Collaboration & Platform** | Months 10–18 | Shared projects, assignments, comments, notifications, custom backend, web client (Android later), email-to-task and select integrations, Teams plan | **\$300–\$2K+/mo** backend, auth, email, support |

### Phase gates (go / no-go)
- **After Phase 1:** ≥1,000 installs, ≥4.5★, crash-free >99%. If not, fix before building more.
- **After Phase 2:** ≥3% paid conversion and sync-related support tickets <2% of users.
- **After Phase 3:** retention at Day-30 ≥12%; NLP used by ≥40% of new tasks.
- **Before Phase 5:** ≥\$15K MRR, because collaboration and cross-platform require real infrastructure and a team.

### Budget summary (est.)
| Phase | Dev effort | Out-of-pocket (excl. salary) |
|---|---|---|
| 1 | 8 wks | ~\$5K–\$10K (design, legal, Apple fee) |
| 2 | 10 wks | ~\$1K |
| 3 | 10 wks | ~\$1K–\$6K (if cloud AI) |
| 4 | 10 wks | ~\$1K–\$3K |
| 5 | 8–9 mo | \$15K–\$60K infra/year + contractors |

### Conclusion
The to-do category has proven revenue (Todoist at ~\$20–26M ARR; Things 3 sustaining a profitable studio on one-time sales) and steady ~10% growth. It is also crowded and quality-sensitive. The lowest-risk route is a **focused native iPhone MVP with near-zero fixed cost, monetised via a fair-priced Plus tier, with the expensive collaboration/cross-platform work deferred until revenue proves demand.**

**Next steps:** (1) pull verified download and revenue data from Sensor Tower/Appfigures for the 5 apps; (2) run 15–20 user interviews on the chosen niche; (3) build a clickable prototype and test pricing; (4) begin Phase 1.
