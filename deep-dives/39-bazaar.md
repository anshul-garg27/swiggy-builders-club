# 39 — Bazaar: Full Deep Dive

The first revolutionary-tier pick. Swiggy stops being an app; Swiggy becomes the rails. Every other Indian super-app embeds the button. This is Stripe for Indian commerce.

---

## The one-sentence pitch

**Bazaar** is a thin developer SDK — three functions, one button, zero checkout redirect — that lets any Indian app (PhonePe, Cred, NetMeds, Paytm, HDFC, WhatsApp Business, BYJU'S) place Swiggy Food and Instamart orders inside its own UI, making Swiggy the commerce layer for everyone else's distribution.

---

## The 90-second pitch

Every serious Indian app eventually builds a "buy X" flow: PhonePe wants users paying through them to also order dinner, Cred wants reward members to redeem points against groceries, NetMeds wants chronic patients to get food alongside medicine, BYJU'S wants parents to order school-day tiffin for kids. Today each one either copies Swiggy's catalog (violates TOS), builds a competing marketplace from scratch (takes 3 years and fails), or embeds a WebView that kicks users out of their UX into the Swiggy app.

Bazaar is the fourth option: an SDK that lets these apps show Swiggy as a first-class button in their own UI, with orders placed through MCP, delivery tracked through MCP, refunds through MCP — while the partner app's users never leave the partner app. For the user, ordering dinner from inside Cred looks like a Cred feature. For Swiggy, every partner becomes a new distribution channel with effectively zero CAC.

This is a revolutionary inversion. Swiggy's current model: own the app, earn distribution one install at a time. Bazaar's model: own the rails, let Cred/PhonePe/HDFC earn the install, take a margin on every order that flows through. One app becomes thousands of apps.

The MCP foundation is what makes this newly possible. Before MCP, embedding Swiggy required brittle REST integrations and per-partner account plumbing. With MCP, the same protocol layer Claude uses to talk to Swiggy can be wrapped as a partner-facing SDK. You ship once; every partner consumes the same rails.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Bazaar scores |
|---|---|
| MCP composition | ✔ All three servers exposed as a unified SDK surface |
| Agent architecture | ✔ Per-partner tenant agent + partner-app routing agent |
| Hard sub-problem | ✔ Multi-tenant OAuth, sandbox parity, SDK design |
| Specific user | ✔ Indian app developers at partner orgs (PhonePe/Cred PM-engineers) |
| Distribution hypothesis | ✔ 10 partners × 50M MAU each = 500M reachable users via SDK adoption |
| Compounding usage | ✔ Every partner integration compounds; partner retention tracks Swiggy GMV |
| India-depth | ✔ UPI-native, Hinglish-ready, regional-partner-aware (banking + health + edu) |
| Banned-list clean | ✔ Not aggregation, not brand-hiding (Swiggy is *always* credited), not scraping |

Note on brand-hiding: the SDK renders a mandatory "Powered by Swiggy" badge and Swiggy branding on every surface. The partner owns the outer UX; Swiggy owns the commerce badge. This is the Stripe model, not the Segment model.

---

## Target user (persona)

**"Rohan Malhotra, 29, Bangalore"** — Staff Product Engineer at Cred. His PM just pushed a Q2 roadmap line item: "let Cred members redeem coins against real-world essentials — groceries, food, household." The options on his desk: (a) build a Cred-branded marketplace (12 engineers, 18 months, likely flop), (b) embed a Blinkit WebView (kicks users out, kills conversion), (c) sign a custom integration with Swiggy (6-month legal + eng). Bazaar is option (d) — he installs the SDK on a Monday, ships a working Instamart-inside-Cred experience by Friday.

Rohan is not the end user. The Bazaar product has *two* users: the partner-app developer (Rohan) and, downstream, the partner-app's user (a 34-year-old Cred member in Mumbai who orders groceries while paying her credit card bill). The SDK design obsesses over the first; the UX obsesses over the second.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                   Partner Apps (thousands)                    │
│  PhonePe │ Cred │ NetMeds │ Paytm │ HDFC │ WhatsApp Biz │...  │
│  Each embeds <BazaarButton/> in their own UI                  │
└────────────────────────────┬─────────────────────────────────┘
                             │
                             ▼
              ┌──────────────────────────────────┐
              │      Bazaar SDK (client)          │
              │  iOS · Android · Web · RN · Flutter│
              │  <BazaarButton sku="..."/>        │
              │  <BazaarOrderSheet/>              │
              │  bazaar.track(orderId)            │
              └────────────────┬─────────────────┘
                               │
                               ▼
              ┌──────────────────────────────────┐
              │    Bazaar Edge (Cloudflare)       │
              │  Partner OAuth · rate-limit       │
              │  Per-partner key + webhook routing│
              └────────────────┬─────────────────┘
                               │
                               ▼
              ┌──────────────────────────────────┐
              │    Tenant Agent Runtime           │
              │  One agent instance per partner   │
              │  Claude Sonnet 4.6 + MCP          │
              │  Partner-scoped memory & policy   │
              └──────┬───────────┬───────────┬───┘
                     │           │           │
                     ▼           ▼           ▼
           ┌─────────────┐ ┌──────────┐ ┌──────────┐
           │Swiggy Food  │ │ Instamart│ │ Dineout  │
           │    MCP      │ │   MCP    │ │   MCP    │
           └─────────────┘ └──────────┘ └──────────┘

         Sandbox mirror: mock-mcp.bazaar.dev (for partner testing)
         Observability: OTEL → Honeycomb, per-partner dashboards
```

### Key components

**Bazaar SDK (client).** Platform-native packages — `@bazaar/ios`, `@bazaar/android`, `@bazaar/react`, `@bazaar/flutter`. Three primitives: `<BazaarButton/>` (launches order sheet), `<BazaarOrderSheet/>` (embedded checkout UI with Swiggy branding), `bazaar.track(orderId)` (delivery status callback). SDK ships with no required server code on the partner side — auth is delegated via OAuth.

**Bazaar Edge.** Cloudflare Workers in `ap-south-1` affinity. Terminates partner API keys, enforces rate limits per partner tier, routes webhooks back to partner origin (for delivery status, refunds). Zero cold-start matters because order latency is user-visible.

**Tenant Agent Runtime.** One logical agent per partner — so Cred's agent learns Cred-user preferences without leaking into PhonePe's agent. Same Sonnet 4.6 weights, partition by tenant in the prompt + memory layer. Agent handles intent interpretation ("reorder last Sunday's grocery") inside the partner's context.

**Mock MCP Sandbox.** `mock-mcp.bazaar.dev` returns deterministic fake responses for every Swiggy MCP tool, seeded with realistic Indian test data. Partner developers hit the mock during build; flip one env var to promote to production. This is how Stripe won — developers can test without real money moving.

---

## MCP tool usage plan

Bazaar re-exports every Swiggy MCP tool through the SDK, but prefixed with the partner-scope policy layer. Three servers; the SDK picks which to invoke based on the partner's product category.

### Swiggy Food MCP (exposed via `bazaar.food.*`)

| Tool | SDK surface | Partner use case |
|---|---|---|
| `search_restaurants` | `bazaar.food.search(q)` | HDFC shows lunch options at cardholder's pincode |
| `get_restaurant_menu` | `bazaar.food.menu(id)` | BYJU'S shows tiffin options for after-class snack |
| `update_food_cart` | `bazaar.food.addToCart(items)` | Paytm mini-app builds cart inside wallet |
| `place_food_order` | `bazaar.food.checkout({paymentToken})` | PhonePe pays with UPI, Swiggy fulfils |
| `track_food_order` | `bazaar.food.track(orderId)` | Cred shows live delivery inside Cred UI |

### Swiggy Instamart MCP (exposed via `bazaar.instamart.*`)

| Tool | SDK surface | Partner use case |
|---|---|---|
| `search_products` | `bazaar.instamart.search(q)` | NetMeds suggests groceries alongside med reorder |
| `update_cart` | `bazaar.instamart.addToCart(items)` | HDFC rewards auto-build essentials cart |
| `checkout` | `bazaar.instamart.checkout({paymentToken})` | Paytm wallet-funded grocery run |
| `track_order` | `bazaar.instamart.track(orderId)` | WhatsApp Business auto-replies status |

### Swiggy Dineout MCP (exposed via `bazaar.dineout.*`)

| Tool | SDK surface | Partner use case |
|---|---|---|
| `search_restaurants_dineout` | `bazaar.dineout.search(q)` | HDFC cardholder dinner booking with card-linked offers |
| `book_table` | `bazaar.dineout.book({slot})` | Cred event-night concierge |

### Example chained flow — NetMeds re-order (health + food)

A chronic diabetic in Chennai finishes refilling her monthly insulin on NetMeds. The Bazaar-powered post-purchase screen appears:

```
1. NetMeds calls bazaar.recommend({userProfile: {condition: "diabetes-II"}})
2. Bazaar tenant agent reads condition, calls Instamart MCP:
   search_products(query="diabetic-friendly", filter="low-GI")
3. Agent composes 6-item cart: steel-cut oats, millets, unsweetened yogurt,
   almonds, green tea, palak.
4. NetMeds UI renders Swiggy-branded sheet with cart preview.
5. User taps "Also send food tonight" — Food MCP called in same session:
   search_restaurants(cuisine="south-indian", diet="diabetic")
6. Agent returns 3 restaurant suggestions; user picks one;
   place_food_order + checkout (Instamart) both execute in one confirmation.
7. NetMeds receives webhook with both order IDs; renders tracking cards
   inside NetMeds's own delivery-status screen.
```

Three MCP servers potentially chained in a single partner-initiated session, all behind a 12-line SDK integration on the partner side. This is the "single intent, multi-server, multi-tenant" flow.

---

## The hard parts

### 1. Multi-tenant OAuth and scope isolation

**Problem:** Partner A (Cred) and Partner B (PhonePe) both issue Swiggy orders on behalf of user Priya — who is a member of both. Her Cred preferences should not leak into her PhonePe session. Her payment token at Cred should not be spendable at PhonePe.

**Approach:**
- Dual-key OAuth: Bazaar issues per-partner API keys + per-user access tokens. Every MCP call is signed with both.
- Memory layer is `(partnerId, swiggyUserId)` keyed. Priya-at-Cred and Priya-at-PhonePe are different rows even if same `swiggyUserId`.
- Payment tokens are scoped per-partner per-session; re-consented on every checkout. Zero long-lived auth.

### 2. Sandbox parity

**Problem:** Partners won't ship if they can't test. But Swiggy can't allow real test orders at partner scale — thousands of dev orders/day would flood restaurants.

**Approach:**
- `mock-mcp.bazaar.dev` mirrors every tool with realistic fake data (seeded Bangalore/Delhi/Mumbai catalogs). No real money, no real delivery.
- Property tests: every SDK release runs a parity suite proving mock responses match production schema bit-for-bit.
- One-env-var promotion: `BAZAAR_ENV=sandbox|production`. Nothing else changes.

### 3. SDK surface design — less is more

**Problem:** A 40-method SDK is abandoned. A 3-method SDK is loved. Every API shape we pick we're stuck with for years.

**Approach:**
- Three primitives only (`Button`, `OrderSheet`, `track`). Everything else is a property on those.
- Deliberately refuse to expose "power features" in v1. Partners who need more get escalation to custom integration.
- Reference implementations for five partner verticals (banking, health, education, messaging, rewards) shipped *alongside* the SDK so developers copy-paste working code.

### 4. Partner abuse and reputational risk

**Problem:** A sketchy partner app could show Swiggy's brand next to content Swiggy wouldn't endorse. One bad partner can drag the whole program.

**Approach:**
- Partner onboarding is gated. Each partner signs a Bazaar MSA with content/brand clauses.
- SDK self-reports partner domain/bundle-ID on every call; backend blocks unregistered origins.
- Kill-switch: Bazaar backend can disable a partner key in <60s. Rendered in the SDK as a graceful "temporarily unavailable" state.

### 5. Latency budget

**Problem:** Partner UX requires <800ms between "Order dinner" tap and order sheet render. Any spinner over 1s kills embedding conversion.

**Approach:**
- Cloudflare edge close to `ap-south-1` Swiggy origin.
- Aggressive caching of `search_restaurants` results for 60s per pincode.
- Agent pre-warms the likely next tool call using interleaved thinking while the user scrolls the order sheet.

---

## Claude Code Agent Team Architecture

This section replaces the traditional week-by-week build plan. Bazaar is built by a team of Claude Code subagents running in parallel; once live, it is *operated* by a different fleet of runtime agents per partner.

### Build-time agents (4 weeks, parallel)

All six agents run as Claude Code subagents in a single monorepo. They coordinate via a shared `spec/bazaar-contract.md` document that specifies the SDK surface and MCP mapping. Each agent owns its directory and opens PRs into a main branch; a human reviewer (the applicant) approves daily.

| Agent | Role | Output by Week 4 |
|---|---|---|
| **sdk-core-agent** | Implements `@bazaar/core`, `@bazaar/react`, `@bazaar/ios`, `@bazaar/android`. Writes the three primitives, test suites, TypeScript types, and platform packaging. | Five SDK packages published to internal registry; 90% unit coverage |
| **edge-runtime-agent** | Builds Cloudflare Workers layer: auth, rate-limit, webhook routing, tenant memory, OTEL. | Deployed at `edge.bazaar.dev`; <80ms p99 |
| **reference-impl-agent** | Ships five reference partner apps — fake "Cred-like", "PhonePe-like", "NetMeds-like", "BYJU'S-like", "WhatsApp-Biz-like" demos. Each is a real React/Flutter app consuming the SDK. | Five standalone demo apps, each with a 60-sec Loom |
| **docs-agent** | Writes developer docs site (Docusaurus), API reference, quickstart, 20+ recipes. Runs a markdown-linter + link-checker on every PR. | `docs.bazaar.dev` live, readable in 10 minutes |
| **sandbox-mock-mcp-agent** | Builds `mock-mcp.bazaar.dev` — a full MCP server that mirrors Swiggy's tool surfaces with deterministic fake data. Includes property-based parity tests. | Mock server passes parity suite against real MCP staging |
| **evaluator-agent** | The Claude-Design-style evaluator. Every SDK PR triggers this agent: it integrates the PR into a demo app, screenshots the checkout flow on three devices, critiques visual quality + latency + error handling, and files blocker issues if anything regresses. | Runs on every PR; catches 4+ real regressions before human review |

Six parallel agents ship in 4 weeks what a solo dev would ship in 4 months. Each agent's output is code-reviewed by the evaluator-agent before merge — the generator-evaluator loop at team scale.

### Runtime agents (production)

Bazaar's production fleet is not one agent — it's a per-partner tenant agent plus shared-infrastructure agents.

| Agent | Scope | Responsibilities |
|---|---|---|
| **tenant-agent** | One instance per partner (Cred, PhonePe, ...) | Interpret partner-user intents in partner's context. Hold per-partner memory and preference patterns. Enforce partner-scoped policy (e.g., "Cred always uses coin-redemption payment path"). |
| **session-agent** | One per active user session | Ephemeral. Spans the ~5-minute window of a single order. Chains MCP calls within that session. Terminates on checkout or timeout. |
| **fraud-agent** | Shared across all partners | Watches cross-partner patterns (same card at 10 partners in 60s = fraud). Can flag, never auto-decline; escalates to human in <30s. |
| **health-agent** | Shared | Monitors MCP response times, SDK version adoption, partner webhook failures. Auto-opens incidents in Linear. |
| **evaluator-agent (runtime)** | Shared | Samples 1% of orders. Replays them in staging against the latest SDK build to detect drift. Same agent that ran at build time, now running continuously. |

### Shared state + handoff protocol

- **State store:** Postgres partitioned by `partnerId`, pgvector for per-partner preference embeddings. Every row carries `(partnerId, userId, sessionId)`.
- **Handoff:** `session-agent` hands off to `tenant-agent` via a structured JSON blob at session-end (never mid-session, to avoid memory poisoning). `tenant-agent` is the only one with write access to long-lived partner memory.
- **Isolation guarantee:** no agent can read across `partnerId` boundaries except `fraud-agent` and `health-agent`, both of which operate on anonymised signals.

### Evaluator/quality loop

Following the Claude Design generator-evaluator pattern, the evaluator-agent runs in two modes:

1. **Build-time:** on every PR, spin up the five reference apps, screenshot three critical flows (search, cart, checkout) on iOS/Android/Web, run Lighthouse, measure latency, write a critique. Block merge on regressions.
2. **Runtime:** sample production orders, replay in sandbox, flag any partner whose integration has drifted from spec.

This is what makes Bazaar's output feel production-grade in week 4 — not because the applicant is faster, but because the loop is automated.

---

## Naming & branding

- **Bazaar** (बाज़ार) — the Indian marketplace. Evokes scale, commerce, many vendors under one roof. Works in Hindi/Urdu/Farsi/Bengali. Pronounceable globally.
- Tagline candidate: *"Har app, ek Bazaar."* ("Every app, one Bazaar.")
- Alternate: *"Commerce, delivered by Swiggy."* (for developer-facing pitch)
- Mandatory "Powered by Swiggy" badge is a brand *asset*, not a disclaimer. Goes on every checkout surface.

---

## Metrics Swiggy will ask about

| Metric | Target (Year 1 of program) |
|---|---|
| Partners integrated in live pilot | 3 (a bank, a health app, a rewards app) |
| Partner-sourced GMV as % of Swiggy total | 0.5% by month 6, 2% by month 12 |
| SDK install → first-order latency | <7 days for 50% of partners |
| Per-partner conversion lift | +18% vs WebView baseline |
| Developer NPS | ≥60 (measured quarterly) |
| Fraud rate | <0.08% of partner-sourced orders |

---

## What Swiggy gets from featuring this

- **New distribution primitive.** Every new Indian consumer app becomes a Swiggy order origin. The app wars stop being about installs; they start being about infrastructure.
- **CAC collapse.** A PhonePe integration puts Swiggy in front of 500M users at zero marginal cost per user.
- **Defensive moat.** Once Cred/PhonePe/HDFC ship Bazaar, switching to a competitor is a months-long developer migration, not a toggle.
- **Margin per order, not margin per user.** The partner owns the user relationship; Swiggy owns the commerce margin. This is the Stripe/Shopify economic pattern applied to food.
- **Strategic narrative.** Swiggy isn't an app anymore; Swiggy is India's commerce layer. That story reframes the valuation from "food delivery company" to "infrastructure company."

---

## If Swiggy pushes back

**"This competes with our own app. We'll cannibalise our DAU."**
→ The SDK addresses users the app will never reach — people who open Cred or PhonePe six times a day and Swiggy once a month. Every Bazaar order is incremental. For heavy Swiggy users, the app remains the preferred surface because it has discovery, offers, and loyalty features the SDK deliberately doesn't expose. Bazaar captures the long tail; the app keeps the head.

**"Brand dilution — partners will bury Swiggy."**
→ Mandatory "Powered by Swiggy" badge with minimum size, placement, and contrast rules — enforced in SDK code at render time. Partners who remove it fail MSA compliance and get killed. Stripe enforces this and has done fine.

**"We can't open full MCP access to third parties. Abuse risk."**
→ Bazaar doesn't expose raw MCP. It wraps MCP behind a thin SDK surface with policy enforcement at the edge. Partners can only call what Bazaar exposes. The SDK is the policy.

**"Why would PhonePe integrate with us instead of building their own?"**
→ Building a restaurant marketplace takes three years, costs ₹50Cr+, requires 10,000 restaurant partnerships, and usually fails. Bazaar is a 12-line install. The build-vs-buy math is inverted.

**"Scope is enormous for a single developer."**
→ The Claude Code agent team is the answer. Six parallel subagents ship the SDK + edge + five reference apps + docs + mock server + evaluator loop in 4 weeks. This is precisely the kind of parallelism that Anthropic's own Applied AI team uses. The application demonstrates the same pattern Swiggy will want on its own internal builds.
