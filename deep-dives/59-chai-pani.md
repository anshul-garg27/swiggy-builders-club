# 59 — Chai Pani: Full Deep Dive

Restaurant food-cost intelligence for every Swiggy restaurant partner, powered by Instamart prices as a live wholesale proxy and a team of agents that watch, compare, and nudge menu repricing when input costs shift.

---

## The one-sentence pitch

**Chai Pani** is a B2B analytics agent team that runs one per Swiggy restaurant: it watches Instamart's city-level ingredient prices as a near-perfect wholesale proxy, compares them to the restaurant's likely cost structure, and suggests menu repricing — or flags shock events across regions — before a dal-tadka becomes a loss leader overnight.

---

## The 90-second pitch

Every restaurant on Swiggy buys ingredients somewhere. Onion, tomato, potato, atta, refined oil, paneer, chicken, mutton, rice, dal. The wholesale price they pay swings month to month, week to week, sometimes day to day — and it swings hardest for exactly the ingredients that matter most to Indian food economics. Onion doubles. Tomato triples. Oil jumps 18% after a PMEAC import-duty change. A typical Tier-2 restaurant owner notices three weeks later, after the month-end close shows margin erosion, and adjusts the menu if they adjust it at all. Most don't. They eat the margin until something snaps.

Instamart is sitting on a live, high-frequency wholesale-price feed for every city in India. Retail markup over wholesale is a well-understood 10–15% band. That means Instamart's price for 1kg tomato in Hyderabad today — divided by 1.12 — is a strong estimator of what a Hyderabad biryani restaurant is paying their *mandi* supplier tomorrow.

Chai Pani turns that signal into operator intelligence. One agent per restaurant watches the Instamart catalog for the 20–40 ingredients that appear in that restaurant's menu, models cost-per-dish using a BOM (bill of materials) inferred from dish names and a public recipe knowledge base, and flags when the cost of a dal-tadka has moved more than 12% while the menu price hasn't moved at all. Regional agents detect state-wide trends — tomato crash in Maharashtra, onion shortage in Nashik, mustard-oil spike in Bengal — and cascade those alerts to every restaurant in the region. A Swiggy-wide commodity-shock agent catches the really big ones: edible-oil duty change, wheat MSP revision, LPG-subsidy shift.

This is not a consumer product. It is the first B2B analytics surface Swiggy ships via MCP — and it compounds because every new menu item, every new restaurant, every week of price history makes the model sharper.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Chai Pani scores |
|---|---|
| MCP composition | ✔ Instamart read-heavy + Food menu introspection + Restaurant Partner API |
| Agent architecture | ✔ Per-restaurant agents + regional coordinators + Swiggy-wide shock detector |
| Hard sub-problem | ✔ Menu-to-BOM inference, retail-to-wholesale proxy, commodity-shock classifier |
| Specific user | ✔ The Swiggy-listed restaurant owner/operator in Tier-1, 2, 3 |
| Distribution hypothesis | ✔ Ships inside the Swiggy Partner app — zero marketing burden |
| Compounding usage | ✔ Price history compounds; new restaurants inherit regional models |
| India-depth | ✔ Onion-tomato-potato volatility is an Indian commodity fact of life |
| Banned-list clean | ✔ No competitive intel, no scraping, no brand-hiding — this is *inside* Swiggy |

---

## Target user (persona)

**"Rafiq bhai, 46, Nagpur."** Owns Al-Madina Biryani, a 22-seat casual dining restaurant plus a growing Swiggy-only kitchen. His menu has 34 items. He knows three of them cold: the chicken biryani (bestseller, 28% of revenue), the paneer tikka masala (highest-margin when paneer is cheap), and the mutton kaleji (signature item his father put on the menu in 1994). He does not have a BOM for any dish. He buys ingredients from a fixed rotation of five vendors and one wholesale market trip every Tuesday.

Rafiq knows something is wrong in September: his profit is down 14% but order volume is steady. He spends two weeks figuring out the culprit is onion (tripled from ₹18 to ₹54/kg after unseasonal rain in Maharashtra) — every gravy-based dish on his menu now costs 22% more to cook but the menu price hasn't moved. He ends up raising biryani by ₹30 across the board, which erodes conversion on Swiggy, which eats further into profit. It takes five weeks to stabilise.

Chai Pani would have told him in week one: *"Onion price in your city has moved +62% over 14 days. Three dishes on your menu are now at <18% gross margin. Suggested reprice for chicken gravy: +₹25. For paneer masala: +₹18. For biryani: keep — onion is not the dominant cost here."*

The second persona is Swiggy itself — the central analytics team that wants to detect shocks early, advise partner restaurants at scale, and protect the unit-economics of the marketplace.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                Restaurant Partner Dashboard                       │
│     Swiggy Partner App embed · Web dashboard · WhatsApp nudges    │
└───────────────────────────┬──────────────────────────────────────┘
                            │
                            ▼
            ┌──────────────────────────────────────────┐
            │        Agent Orchestration Layer          │
            │   Assigns per-restaurant agent instances  │
            │   Routes regional & Swiggy-wide events    │
            └──────────────────┬───────────────────────┘
                               │
        ┌──────────────────────┼───────────────────────────┐
        │                      │                           │
        ▼                      ▼                           ▼
 ┌────────────────┐   ┌────────────────┐        ┌───────────────────┐
 │ Per-Restaurant │   │ Regional       │        │ Swiggy-wide       │
 │ Cost-Tracker   │   │ Trend-Detector │        │ Commodity-Shock   │
 │ Agent × N      │   │ Agent × 36     │        │ Alerter (single)  │
 │ (1 per rest.)  │   │ (1 per state/  │        │                   │
 │                │   │  metro region) │        │                   │
 └───────┬────────┘   └────────┬───────┘        └─────────┬─────────┘
         │                     │                          │
         ├──────────┬──────────┴──────────┬───────────────┤
         │          │                     │               │
         ▼          ▼                     ▼               ▼
┌────────────┐ ┌─────────────┐ ┌──────────────────┐ ┌───────────────┐
│ Pricing-   │ │ Menu-BOM    │ │ Menu-Publisher   │ │ Shock-News    │
│ Suggestion │ │ Inferencer  │ │ Agent            │ │ Ingestor      │
│ Agent      │ │ (LLM+KB)    │ │ (auth + review)  │ │ (IMD, PIB)    │
└────────────┘ └─────────────┘ └──────────────────┘ └───────────────┘
         │          │                     │               │
         └──────────┴──────────┬──────────┴───────────────┘
                               ▼
               ┌──────────────────────────────────┐
               │      Shared Memory Layer          │
               │  Postgres + pgvector + Timescale  │
               │  (price series, menu, BOM, audit) │
               └──────────────────┬───────────────┘
                                  │
                                  ▼
               ┌──────────────────────────────────┐
               │        MCP Client Layer           │
               │    Anthropic Claude Agent SDK     │
               └──────────┬──────────────┬────────┘
                          │              │
                          ▼              ▼
                 ┌────────────────┐ ┌────────────────┐
                 │ Swiggy         │ │ Swiggy Food /  │
                 │ Instamart MCP  │ │ Partner MCP    │
                 │ (price catalog)│ │ (menu+orders)  │
                 └────────────────┘ └────────────────┘
```

---

## Claude Code Agent Team Architecture

The product is agent parallelism. One restaurant ≠ one order; one restaurant = one long-lived agent that lives for years, learns that specific kitchen, and produces a weekly pricing report. Chai Pani is at its core a fleet:

### 1. Per-Restaurant Cost-Tracker Agent *(one per Swiggy restaurant)*

Spawned the moment a restaurant opts in. Persists for the restaurant's lifetime on Swiggy. Runs on a nightly schedule plus event-driven triggers (price shock, new menu item, new dish review).

Responsibilities:

- Maintain a private **Bill of Materials (BOM)** for every menu item in its restaurant — inferred, then refined over time via dish reviews, waste logs, and operator feedback.
- Track the restaurant's effective ingredient basket (top 20–40 ingredients by cost share).
- Sync Instamart prices for that city daily via `instamart.search_products` + `get_product_details`.
- Compute cost-per-dish and gross-margin-per-dish using `(retail_price / 1.13) × quantity_in_BOM` as the wholesale proxy.
- Emit `COST_SHIFT` events when any dish's margin crosses configured thresholds.
- Emit `BOM_LEARNED` events when operator confirms or corrects an inferred BOM.

Writes to: `restaurant_bom`, `restaurant_cost_history`, `restaurant_margin_snapshot` tables.

### 2. Regional Trend-Detector Agent *(~36 — one per state/metro region)*

Reads the aggregated price series across all cities in a region. Uses Timescale continuous aggregates for rolling 7/14/30-day deltas. When an ingredient breaches a regional volatility band (e.g. tomato +40% WoW across 80% of Maharashtra cities), emits a `REGIONAL_TREND` event that fans out to every Per-Restaurant Cost-Tracker in that region.

Responsibilities:

- Detect seasonal vs structural shifts (monsoon is not an onion shortage).
- Cross-reference with Shock-News Ingestor signals — "this is the Nashik APMC flood story from IMD yesterday."
- Suppress duplicate alerts during ongoing shock events (shock deduplication).

Shares state with other regional agents — a Bengal mustard-oil spike is correlated with West Bengal's palm-oil import dependence, which the agent learns over months.

### 3. Pricing-Suggestion Agent *(invoked per cost-shift event)*

Short-lived. Takes a restaurant's menu, current BOM, current cost basis, the restaurant's competitive cluster (similar cuisine × similar price band × similar city tier), and produces:

- Per-dish suggested new price (with confidence interval)
- Expected conversion impact (using Swiggy's elasticity model)
- Expected margin recovery
- Rationale text in Hindi + English ("onion up 62%, paneer up 11%, rice flat — your paneer items carry the reprice better than biryani")

This is the dish-by-dish reasoning agent. It chains Instamart price lookups with Food menu reads and the Partner MCP for competitive-cluster stats.

### 4. Menu-Publisher Agent *(human-in-the-loop executor)*

After a restaurant operator approves a pricing suggestion (one tap in WhatsApp / Partner app), the Menu-Publisher agent executes the change via the Partner MCP's `update_menu_item_price` tool. Always human-confirmed — this is money-moving.

Responsibilities:

- Apply the price update.
- Log the diff (old price, new price, effective timestamp, suggesting-agent trace ID).
- Schedule a 14-day review — did volume drop? Did margin recover?
- Rollback on request.

### 5. Swiggy-Wide Commodity-Shock Alerter *(one instance)*

The top of the hierarchy. Watches:

- All regional agents for correlated signals (is this just Maharashtra, or is tomato spiking in 9 states?)
- PIB / Ministry of Agriculture / IMD feeds (Shock-News Ingestor)
- APMC (Agricultural Produce Market Committee) wholesale indices when available

Emits `NATIONAL_SHOCK` events to a Slack/ops channel for Swiggy's own partner-success team. Example output: *"Edible-oil duty change announced at 14:20 IST. Expected 9–12% wholesale impact across states within 72h. 412K restaurants on Swiggy have ≥1 dish with oil as top-3 cost driver. Recommended partner advisory: raise oil-heavy dishes by ₹8–14 over next 7 days."*

### 6. Menu-BOM Inferencer Agent *(sub-agent of Cost-Tracker)*

The hardest technical piece. Given a dish name ("Dal Makhani", "Kadai Paneer", "Mutton Rogan Josh") and a photo if available, infers a plausible BOM to ±8% accuracy:

- Parses dish name into canonical recipe via a curated Indian-dish knowledge base (~12K dishes across cuisines).
- Estimates ingredient quantities per serving (230g dal, 45g butter, 12g cream, etc.).
- Adjusts based on regional conventions (Punjabi dal makhani has more cream than Delhi-style).
- Refines with feedback loops: operator flags "too much ghee in the estimate," BOM updates, regional cohort benefits.

This is the compounding moat. After 18 months, Chai Pani has inferred BOMs across 2M+ dishes that no Bay Area team can build without Indian cuisine knowledge.

### 7. Shock-News Ingestor *(background sub-agent)*

Reads PIB, Ministry of Consumer Affairs, IMD, APMC portals. Summarises events into structured shock signals (`commodity=tomato`, `region=Maharashtra`, `driver=unseasonal_rain`, `expected_impact=high`, `duration=14–21d`). Feeds into Regional Trend-Detectors as prior knowledge.

---

## How the agent team coordinates

Event bus (Redis Streams, one stream per region, one national stream):

```
INSTAMART_PRICE_TICK → Regional Trend-Detector (batch) → REGIONAL_TREND
REGIONAL_TREND → fan-out → N × Per-Restaurant Cost-Tracker → COST_SHIFT
COST_SHIFT → Pricing-Suggestion Agent → SUGGEST_PRICE
SUGGEST_PRICE → WhatsApp to operator → (wait for approval)
APPROVED → Menu-Publisher Agent → update_menu_item_price (MCP)
APPROVED → Timescale log → 14-day follow-up task
```

Agents run isolated contexts but share the Postgres+Timescale data plane. Each agent has a bounded cost budget (Haiku for the bulk of per-restaurant work, Sonnet for the Pricing-Suggestion Agent which requires dish-level reasoning, Opus reserved for the Swiggy-Wide Shock Alerter which is high-stakes low-frequency).

---

## MCP tool usage plan

### Swiggy Instamart MCP

| Tool | Agent | Frequency |
|---|---|---|
| `search_products` | Cost-Tracker (daily sync) | 20–40 calls/restaurant/day |
| `get_product_details` | Cost-Tracker (for size/SKU variants) | as needed |
| `get_city_catalog_delta` | Regional Trend-Detector | 1/city/day |

### Swiggy Food / Partner MCP

| Tool | Agent |
|---|---|
| `get_restaurant_menu` | Cost-Tracker (onboarding + change detection) |
| `get_menu_item_details` | Menu-BOM Inferencer |
| `update_menu_item_price` | Menu-Publisher (human-approved only) |
| `get_orders_summary` | Pricing-Suggestion (elasticity model input) |
| `get_competitive_cluster_stats` | Pricing-Suggestion |

### Example cascade: tomato crash in Nashik

```
1. Instamart price tick: Nashik tomato 1kg ₹54 → ₹28 over 9 days
2. Regional Trend-Detector (Maharashtra): detects -48% in <10d, emits REGIONAL_TREND
3. Fan-out to 18,400 Per-Restaurant Cost-Trackers in Maharashtra
4. Each Cost-Tracker: recomputes dish margins. 74% of dishes now over-priced vs new cost.
5. Dishes where tomato is top-3 cost driver (chicken curry, paneer butter masala, tomato saar,
   shorba, rasam) flagged as OPTIONAL_REPRICE_DOWN. Not urgent — reprice-up alerts are urgent.
6. Pricing-Suggestion Agent sends weekly digest: "You could drop 5 dishes by ₹5–10 to gain
   conversion. Margin impact neutral. Recommended if order volume has softened."
7. Operator opens WhatsApp digest, taps approve on 3 dishes. Menu-Publisher commits.
```

The reverse scenario (spike) is higher priority and more frequent in India.

---

## The hard parts

### 1. Menu-to-BOM inference

**Problem:** There is no public BOM dataset for Indian dishes. "Dal Makhani" in Delhi is 60g urad + 20g rajma + 40g butter + 15g cream + spices. In Amritsar it's 45g urad + 25g rajma + 55g butter. Mumbai uses less butter, more tomato. A single agent cannot guess without priors.

**Approach:**
- Curate a seed knowledge base of ~2K canonical dishes × 3–5 regional variants each. Scraped from open recipe corpora + Indian cookbook partnerships (Tarla Dalal archive, Sanjeev Kapoor open content).
- LLM (Sonnet 4.6) extracts candidate BOM given dish name + menu description + price point + city.
- Human-in-loop refinement: operator reviews 5 dishes on onboarding, corrections update regional priors.
- Continuous refinement: operator can correct any BOM in the dashboard; correction propagates to regional cohort.

### 2. Retail-to-wholesale proxy accuracy

**Problem:** Instamart retail markup isn't a flat 13%. It varies by category (staples 8–10%, vegetables 15–22%, meat 18–30%, perishables wider) and by supply state (scarcity widens the band).

**Approach:**
- Category-level markup priors calibrated quarterly against APMC wholesale indices where public.
- Per-city adjustment based on Instamart's own pricing metadata (if available via Partner API).
- Confidence-interval output: "Onion wholesale estimate ₹38–₹46/kg (85% CI)." Operators make decisions on intervals, not points.
- Explicit un-certainty for categories Instamart doesn't carry directly (live fish, specialty Bengali vegetables).

### 3. Avoiding the suggest-too-often trap

**Problem:** If the agent pings every restaurant every day with price suggestions, it becomes noise. Operators will mute WhatsApp within a week.

**Approach:**
- Dish-level dead-band: no suggestion unless margin has moved >8% AND the dish is in the restaurant's top 50% by revenue.
- Restaurant-level digest cadence: weekly summary by default; real-time only for `SHOCK` severity.
- Alert fatigue detector: if a restaurant ignores 3 consecutive suggestions, agent downgrades its alerting weight for 21 days.

### 4. Menu-publisher safety

**Problem:** Auto-changing menu prices is money-moving. A hallucinated +₹400 reprice would destroy a restaurant's conversion.

**Approach:**
- Never auto-publish. Always human-confirm via WhatsApp one-tap approve.
- Single-change cap: ±15% per suggestion, ±25% cumulative per dish per 30 days.
- Operator can configure auto-approve only for ≤±5% nudges (opt-in).
- Full audit trail with rollback for 30 days.

### 5. Cost control of the fleet

**Problem:** 2M+ restaurants × daily runs × Sonnet inference = hypothetical bankruptcy.

**Approach:**
- Haiku 4.5 for 95% of Cost-Tracker work (price sync, threshold checks, simple deltas).
- Sonnet 4.6 reserved for Pricing-Suggestion (dish-level reasoning, ~2× month per active restaurant).
- Opus 4.7 only for the single Swiggy-Wide Shock Alerter.
- Aggressive prompt caching: each restaurant's BOM + menu + recent history cached across calls.

---

## 4-week solo-dev demo plan

### Week 1 — Foundation + Instamart price spine
- [ ] Next.js + Postgres + Timescale on Neon
- [ ] Swiggy OAuth wired (placeholder)
- [ ] Instamart MCP client, catalog sync for 1 city (Nagpur)
- [ ] Price-tick schema + 14-day history backfill via synthetic seeds

### Week 2 — Single-restaurant Cost-Tracker agent
- [ ] Food/Partner MCP connected, pull one restaurant's menu
- [ ] Menu-BOM Inferencer v1 (seed KB of 60 canonical Indian dishes)
- [ ] Compute per-dish cost + margin snapshot
- [ ] WhatsApp digest template

### Week 3 — Regional Trend-Detector + Pricing-Suggestion
- [ ] One regional agent (Maharashtra) watches 5 cities
- [ ] Tomato-crash simulation + cascade to 3 demo restaurants
- [ ] Pricing-Suggestion output with rationale in Hindi + English
- [ ] Menu-Publisher with human-approve flow

### Week 4 — Multi-agent demo + video
- [ ] 5 live restaurants, 2 cities, 4 weeks of real Instamart price history
- [ ] Recorded demo: operator gets shock alert in WhatsApp at 09:12, approves a ₹18 reprice on paneer tikka at 09:14, menu updates at 09:14:18
- [ ] Architecture one-pager for Swiggy review

### Stretch (v2, post-acceptance)
- Auto-integration with accounting (Zoho, Tally) for true COGS validation
- Competitor-cluster repricing (not banned — this is *internal* Swiggy cluster, not cross-platform)
- Seasonal forecasting: "tomato peak usually hits in 3 weeks; consider locking price contracts now"

---

## Naming & branding

- **Chai Pani** (चाय पानी) — the Hindi expression for routine operating expenses, the small ongoing costs of running anything. A restaurant owner in Nagpur will hear the name and instantly understand: "this is the thing that watches my chai-pani."
- Tagline candidate: *"Aapka bhav sahi rakhe."* ("Keeps your pricing right.")
- Positioned as an operational ally, not a surveillance tool. The dashboard speaks in Hindi-English hybrid by default.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target active restaurants by Week 12 | 200 in Maharashtra pilot |
| Avg pricing suggestions per restaurant per month | 3–5 |
| Acceptance rate target | ≥ 35% for nudges, ≥ 70% for shock-alerts |
| Margin recovery per accepted suggestion | ₹1,400–₹3,800/month (depends on dish mix) |
| Agent cost per restaurant per month | < ₹12 at Haiku-heavy routing |
| Retention hypothesis | Restaurants don't churn once BOM is trained — switching cost is real |

---

## What Swiggy gets from featuring this

- A B2B intelligence surface that strengthens partner economics, directly protecting marketplace health.
- A story: *"Al-Madina Biryani recovered ₹28,000/month in margin by acting on shock alerts six weeks before they'd have noticed manually."*
- A data asset — the inferred BOM × 2M restaurants — that compounds and is genuinely hard to replicate.
- The only agent-team architecture in the Builders Club cohort that demonstrates fleet-scale parallelism.

---

## If Swiggy pushes back

**"Isn't this what Swiggy's own analytics team already does?"**
→ Swiggy's analytics team is 50 people watching aggregate trends. Chai Pani is 2M agents watching 2M menus at dish-level granularity. Different scale, different surface.

**"Is the Instamart price as wholesale proxy too noisy?"**
→ Confidence intervals, not point estimates. Category-level markup calibration. Validated quarterly against APMC indices. Directionally right is enough for reprice decisions.

**"Restaurants won't trust an AI to touch their menu prices."**
→ We never touch prices. We suggest. Operator approves in one tap. Every change has a 30-day rollback. The trust is built on transparency, not autonomy.

**"What about the banned list — isn't this competitive intelligence?"**
→ No external platform is observed. This is Swiggy's Instamart prices used to help Swiggy's Food restaurants. Entirely within the Swiggy ecosystem. Nothing cross-platform is read, stored, or compared.

**"How do you prevent the cost-tracker from leaking one restaurant's BOM to another?"**
→ BOMs are tenant-scoped with row-level security. Regional priors are aggregated and anonymised before they propagate. The architecture treats each restaurant as a sovereign tenant with a shared analytics spine, not shared data.
