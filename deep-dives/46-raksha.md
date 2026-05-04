# 46 — Raksha: Full Deep Dive

India eats 1.8 billion restaurant meals a month through delivery apps. 17% of those are from kitchens that have never been inspected. 0.4% cause symptomatic food poisoning — that's 7 million food-safety incidents a month, almost all invisible because the data layer that would expose them has never been built. Raksha is that data layer.

---

## The one-sentence pitch

**Raksha** is a food-safety forensic intelligence agent that cross-references FSSAI inspection records, Swiggy rating-distribution anomalies, delivery-partner kitchen-floor observations, and local news for food-poisoning incidents — warning users *before* a risky order and running symptom-check-ins *after* — while feeding aggregated anonymised signals into the first public-health dataset for India's informal-sector food economy.

---

## The 90-second pitch

Food poisoning in India is statistically invisible. Hospital admissions aren't reported to a central registry; insurance claims aren't aggregated; social media complaints evaporate; FSSAI inspections cover less than 4% of active kitchens per year. A user who gets sick on Tuesday from a biryani ordered Monday night has no way to check whether the restaurant has had other complaints that week. The restaurant keeps its rating because individual negative reviews are swamped by volume. The kitchen keeps operating because nobody sees the pattern.

This is not a Swiggy problem — it is India's informal-sector problem that Swiggy has unique visibility into. Swiggy sees 10 million ratings a week, 1.5 million delivery partners who physically walk into kitchens daily, and order-clustering patterns that would reveal a bad batch before a human epidemiologist could. None of this signal is wired into a food-safety layer today.

Raksha is that layer. Before ordering, a user sees a simple safety score (Green / Amber / Red) that composes: (1) FSSAI license status and last inspection outcome, (2) a rating-distribution anomaly score from Swiggy (bimodal ratings are a warning sign even at high averages), (3) an aggregated delivery-partner observation score (hygiene cues collected optionally and anonymously during pickup), (4) a local-news watcher that flags kitchens mentioned in food-poisoning news within the last 30 days. After ordering, Raksha sends one gentle check-in at 6 hours: "feeling okay?" Symptom reports feed back into the anomaly detector, and aggregated anonymised data flows into a public dataset that health authorities, academics, and FSSAI can use.

Revolutionary because no food-safety intelligence layer for India's informal food economy has ever existed. The primitives to build it exist only at the intersection of Swiggy + FSSAI + on-the-ground delivery labor — which means Swiggy is the only company that can build it.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Raksha scores |
|---|---|
| MCP composition | ✔ Food MCP (pre-order warn + post-order check) + FSSAI + news ingestion |
| Agent architecture | ✔ Multi-agent ingestion team + anomaly detector + symptom checker |
| Hard sub-problem | ✔ Anomaly detection on noisy rating distributions + symptom NLP + public-health aggregation |
| Specific user | ✔ Every Swiggy Food user — but especially parents, pregnant women, immunocompromised |
| Distribution hypothesis | ✔ Embedded in the existing order flow — zero-acquisition |
| Compounding usage | ✔ Every order strengthens the dataset; classic data flywheel |
| India-depth | ✔ FSSAI schema + NCRB data + Indian local-news NLP + delivery-partner insight — not reproducible elsewhere |
| Banned-list clean | ✔ Not competitive intel — safety layer for Swiggy's own platform |

Scored 21/25. Stronger-than-average on eng signal (the anomaly-detection work is real ML) and MCP composition (Food pre + post). Positions as an ESG + trust story Swiggy can market.

---

## Target user (persona)

**Primary — "Kavya, 31, Hyderabad, mother of a 4-year-old."** She orders Swiggy 2-3x a week, and for the past year she's developed a private ritual: before hitting order, she Googles the restaurant name + "food poisoning" and scrolls Twitter for recent complaints. She's done this 80+ times. Once, she found a Reddit thread about a kitchen that had changed hands — she cancelled the order. For her, food-safety is a foreground concern, and the current toolset is "manual open-source investigation, performed at every order, by the mother." Raksha is the agent that replaces the ritual with one glance at a safety score.

**Secondary — pregnant women, elderly users, immunocompromised patients, users feeding young children.** For them, food safety isn't a risk-management concern; it's a stakes-asymmetric one.

**Tertiary — Swiggy itself.** Raksha protects the platform's long-term trust. A single viral food-poisoning incident costs more brand equity than a decade of marketing builds. Raksha is an insurance policy.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                    Surfaces                                       │
│  Swiggy app (inline safety badge)   WhatsApp post-order check    │
│  Public health API (raksha.health.gov.in — future)               │
└──────────────────────────────┬───────────────────────────────────┘
                               │
                               ▼
       ┌──────────────────────────────────────────────────────┐
       │     Signal Ingestion Team                             │
       │  ┌──────────────┐ ┌────────────┐ ┌──────────────┐     │
       │  │ FSSAI / Data │ │ Rating-    │ │ Delivery-    │     │
       │  │ Ingestion    │ │ Anomaly    │ │ Partner      │     │
       │  │ Agent        │ │ Agent      │ │ Signal Agent │     │
       │  └──────────────┘ └────────────┘ └──────────────┘     │
       │  ┌──────────────┐                                      │
       │  │ News-Watcher │                                      │
       │  │ Agent        │                                      │
       │  └──────────────┘                                      │
       └───────────────────────┬──────────────────────────────┘
                               │
                               ▼
       ┌──────────────────────────────────────────────────────┐
       │     Safety Score Engine                               │
       │  Fuses 4 signals → Green/Amber/Red + confidence       │
       │  ClickHouse time-series + Postgres reference          │
       └───────────────────────┬──────────────────────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          ▼                    ▼                    ▼
┌─────────────────┐  ┌──────────────────┐  ┌─────────────────┐
│ Pre-Order       │  │ Symptom          │  │ Public-Health   │
│ Warn Agent      │  │ Check-In Agent   │  │ Aggregator      │
│ (Swiggy Food    │  │ (WhatsApp 6h)    │  │ Agent           │
│ MCP integrate)  │  │                  │  │ (anonymised     │
└─────────────────┘  └──────────────────┘  │  open dataset)  │
                                           └─────────────────┘
```

### Key components

**FSSAI / Data Ingestion Agent.** Pulls FSSAI license data from `foscos.fssai.gov.in`, inspection history (where publicly available), and registered complaints. Keeps a per-kitchen state: license valid/expired, last inspection date, open non-conformances. This is an ETL agent, not a reasoning agent — Haiku 4.5 cost-routed.

**Rating-Anomaly Agent.** The interesting one. Reads Swiggy rating distributions via MCP (`get_restaurant_details`). A kitchen with 4.2 average could be (a) genuinely good with some noise, or (b) 70% 5-star + 20% 1-star — a bimodal pattern indicating occasional bad batches. The latter is far more dangerous. Agent computes distribution-shape features (modality, skew, recent-week delta) and scores anomaly likelihood. Uses Sonnet 4.6 with structured-output constraint.

**Delivery-Partner Signal Agent.** Swiggy's delivery partners walk into the kitchen for pickup. They see things Kavya never will — a hand-washing station, a hot-hold temperature cue, a fly, a raw-chicken-next-to-cooked-rice setup. Delivery partners opt in to an optional 15-second hygiene observation UI at pickup — just 3 taps (✓/✗/skip for each of: hand-washing visible, clean prep surfaces, obvious hygiene concern). Aggregated over hundreds of observations per kitchen per month, the signal is statistically powerful. Stored anonymously — no partner is individually identifiable, no kitchen sees who observed what.

**News-Watcher Agent.** Subscribes to Google News + regional-language news RSS + NCRB (National Crime Records Bureau) food-adulteration databases. Uses Sonnet 4.6 to extract kitchen-name mentions in food-poisoning / adulteration / raid stories. Fuzzy-matches to Swiggy catalog. Flags with a 30-day decay.

**Safety Score Engine.** Fuses the four signal streams into a calibrated Green/Amber/Red + confidence. Calibration via historical ground truth — post-order symptom reports are the labels, the 4-signal score is the feature vector. Retrains weekly on TimescaleDB.

**Pre-Order Warn Agent.** Sits inline in the Swiggy Food MCP flow. When a user is about to `place_food_order` on an Amber/Red kitchen, it injects a soft warning ("this kitchen has 3 recent symptom reports; order anyway?"). Never blocks — always informs. Clicking through is one tap.

**Symptom Check-In Agent.** Sends a single WhatsApp message at T+6h after delivery: "all good? 👍 / 🤒 / later". If 🤒, an NLP conversation elicits symptom type, severity, onset time — validated against medically-meaningful patterns of food-borne illness (vomiting + diarrhea within 2-12h = suspected bacterial; headache + GI 24-48h = suspected viral). Never provides medical advice. Triages severe reports (bloody, high fever, dehydration) to a "please call your doctor / 108" nudge.

**Public-Health Aggregator Agent.** Takes the symptom reports + kitchen anomaly scores, strips every PII layer (user, address, order ID, timing beyond day-level), and publishes a monthly public dataset. This is the most important long-term layer — India has never had a public-health signal at this resolution for the informal food economy.

---

## Claude Code Agent Team Architecture

Raksha has two complexities that justify multi-agent: (1) signal ingestion fans across disparate sources, (2) the final fusion must be auditable. Claude Code agent teams are ideal.

### Build-time agents (4-week sprint)

| Build agent | Role | Sprint ownership |
|---|---|---|
| **Planner** | Owns the sprint plan + signal-source catalog + Safety Score calibration approach. Opus 4.7. | Week 0 |
| **Ingestion Generators (x4)** | Four parallel Generators each own one signal source (FSSAI, Rating-Anomaly, Delivery-Partner, News). Sonnet 4.6. | Week 1-2 |
| **Score Engine Generator** | Ships the fusion layer + ClickHouse schema + weekly retrain job. | Week 2-3 |
| **Pre-Order Integration Generator** | Weaves the Warn Agent into the Swiggy Food MCP flow. | Week 3 |
| **Symptom NLP Generator** | Ships the WhatsApp post-order flow + symptom extraction + medical-escalation triage. | Week 3 |
| **Public Dataset Generator** | PII stripper + monthly export + open API skeleton. | Week 4 |
| **Evaluator** | Grades every sprint; runs calibration evals against labelled historical data. Opus 4.7. | Every sprint |
| **Medical Safety Reviewer** | Special role — gates every commit that touches symptom classification or medical triage. Opus 4.7, with explicit instruction to defer to "consult a doctor" on any ambiguity. | Every sprint touching medical |
| **Privacy / DPDP Reviewer** | Gates every commit involving anonymisation + public-dataset release. Ensures no re-identification vectors. | Every sprint |

### Runtime agents (in-production)

| Runtime agent | Model | Rate |
|---|---|---|
| FSSAI / Data Ingestion | Haiku 4.5 | Nightly batch |
| Rating-Anomaly | Sonnet 4.6 | Hourly incremental per active kitchen |
| Delivery-Partner Signal | Haiku 4.5 | Real-time on observation submission |
| News-Watcher | Sonnet 4.6 | 30-min polling + event-driven on keyword match |
| Safety Score Fuser | Haiku 4.5 | On-demand (inline with order flow) |
| Pre-Order Warn | Sonnet 4.6 (fast mode) | Per-order inline |
| Symptom Check-In | Sonnet 4.6 | One turn at T+6h, optional continuation |
| Public-Health Aggregator | Sonnet 4.6 | Monthly |
| Medical Triage (escalation only) | Opus 4.7 | Only when symptom severity crosses threshold |

### Shared state

- `kitchens.reference` — canonical Swiggy-FSSAI kitchen join (Postgres).
- `kitchens.signals.{kitchen_id}` — time-series feature stream (ClickHouse).
- `kitchens.score.{kitchen_id}` — current score + confidence + explanation.
- `symptom.reports` — privacy-scoped log; only aggregated form leaves.
- `public.dataset.monthly` — pre-redaction draft; reviewed by Privacy Reviewer before release.

### Evaluator loop

The critical loop is calibration. Every week, the Evaluator agent samples 500 recent orders with symptom outcomes and measures Safety Score prediction accuracy. Drift triggers a Planner-escalation. False-positive rate on Green-scored kitchens is the gate; if > 0.8% any given week, stop rolling out Warn-Agent nudges until recalibrated.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `get_restaurant_details` | Rating-Anomaly Agent pulls distribution hourly per active kitchen |
| `search_restaurants` | Pre-Order Warn Agent contextualises alternatives when user sees an Amber/Red |
| `place_food_order` | Pre-Order Warn wraps the call with a confirmation injection on Amber/Red |
| `track_food_order` | Used to schedule the T+6h symptom check-in |
| `get_orders` | Symptom report correlation layer |

### Example pre-order flow: Amber warning

```
1. User adds 2 biryanis from "Nizami Handi" to cart
2. Pre-Order Warn Agent queries Safety Score Engine
3. Score = Amber: rating bimodality 2.4σ elevated + 1 news mention 12 days ago
4. Injection: "Nizami Handi has a recent safety signal — see details?"
5. User taps → sees 2-sentence explanation, alternative similar restaurants
6. User either (a) orders anyway — logged with explicit consent, or
                (b) switches to alternative — score engine logs choice
7. On delivery, Symptom Check-In Agent schedules T+6h WhatsApp
```

### Example post-order flow

```
1. T+6h: "aaj biryani theek tha?" / "was the biryani okay?"
2. User: "pet thoda kharab hai" / "a little upset"
3. Symptom NLP parses: GI symptom, onset ~5h, mild
4. Agent: "sorry to hear. how severe? (mild / moderate / doctor-worthy)"
5. User: "mild"
6. Agent: logs anonymised report + thanks user
7. If user had said "blood in stool" → Medical Triage escalates: "please call 108 now"
8. Score engine incorporates report; kitchen anomaly score updates
```

---

## The hard parts

### 1. Not crying wolf

**Problem:** A safety layer that flags everything is useless. A safety layer that never flags is worse than useless.

**Approach:** Calibrated score, not binary. Green is default (zero friction), Amber is informational (soft warning), Red requires a conscious tap. Weekly calibration against symptom-report ground truth. Public score-quality metrics published quarterly.

### 2. Not libeling restaurants

**Problem:** A false Red on a good restaurant is a defamation-lawsuit invitation. A public Raksha score could destroy businesses.

**Approach:** Raksha is never public restaurant-by-restaurant — only aggregated public-health data is. Per-kitchen scores are surfaced only to users about to order there, with conservative thresholds. News-mention flags are always date-scoped and human-validated before influencing score. Every score has an "appeal" path for restaurants.

### 3. Anonymisation that survives adversarial re-identification

**Problem:** A public dataset with kitchen × day × symptom could be re-identified by cross-referencing Zomato/Google reviews.

**Approach:** K-anonymity (k ≥ 20) enforced before release. Kitchens with < 20 monthly orders are excluded. Day-level is aggregated to 7-day rolling. Geographic resolution is pincode-level, not lat/lng. Privacy Reviewer agent runs formal re-identification red-teaming before every monthly release.

### 4. Delivery-partner UX without burden

**Problem:** Delivery partners are under time pressure. A hygiene-observation UI must take < 10 seconds and feel non-punitive.

**Approach:** Three-tap UI (hand-washing / surfaces / concerns). Opt-in per pickup. Gamified with a hygiene-watch badge program with small earnings bonus. Partners never identified; kitchens never see who observed.

### 5. Medical-advice liability

**Problem:** If Raksha tells someone "you're fine" and they were actually septic, that's a real harm.

**Approach:** Raksha never diagnoses. Severity thresholds route to "please call your doctor / 108." Medical Safety Reviewer agent gates every model output touching severity interpretation. Explicit disclaimers in every symptom conversation.

---

## 4-week Claude Code build timeline

### Week 1 — Foundation + Ingestion
- Planner writes sprint contracts + signal-source catalog
- 4 parallel Ingestion Generators build FSSAI + Rating + Partner + News ingestion (Claude Code parallel-agent pattern)
- Shared state schemas: Postgres + ClickHouse + TimescaleDB

### Week 2 — Score Engine + Pre-Order Integration
- Score Engine Generator: fusion model + calibration loop
- Pre-Order Integration Generator: Warn-Agent inline in Food MCP flow
- Evaluator runs first accuracy assessment against labelled historical data

### Week 3 — Symptom Check-In
- Symptom NLP Generator builds the T+6h flow
- Medical Safety Reviewer gates the severity-triage logic
- WhatsApp Cloud API integration for post-order messaging

### Week 4 — Public Dataset + Demo
- Public Dataset Generator: PII stripping + K-anonymity + monthly draft
- Privacy Reviewer red-teams the dataset
- Demo capture: Hyderabad pilot — 500 real orders, live Safety Scores, 3 symptom reports resolved
- Evaluator: full end-to-end scoring

---

## Naming & branding

- **Raksha** (रक्षा) — "protection" in Sanskrit, Hindi, and most Indian languages. Associated with care, watchfulness, and the Raksha Bandhan protective-thread ritual.
- Tagline candidate: *"Safe khaana, roz ka vaada."* ("Safe food, a daily promise.")
- Visual language: calm, trust-building, never alarmist. Green/Amber/Red badges are subtle.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target pilot cities | Hyderabad + Bangalore + Mumbai |
| Target order coverage | ≥ 95% of Food orders with a surfaced score by Week 10 |
| Green false-positive rate | ≤ 0.8% (Green + symptomatic) |
| Amber/Red true-positive rate | ≥ 72% on clinical criteria |
| Symptom check-in response rate | 18-22% (benchmarked to e-commerce post-order surveys) |
| Public dataset release | Quarterly after Q3 of operation |
| Monetisation intent | No direct revenue. Long-term: FSSAI partnership for public-health data exchange. |

---

## What Swiggy gets from featuring this

- A trust narrative — Swiggy as the first food platform with a formal safety-intelligence layer.
- A public-health story — India's first informal-sector food-safety dataset, credited to Swiggy.
- Regulatory goodwill with FSSAI — Swiggy as a partner, not a target.
- Defence against the one viral food-poisoning crisis that otherwise erases a decade of brand trust.
- A demo reel: a mother in Hyderabad glances at a Green score and orders confidently.

---

## If Swiggy pushes back

**"Isn't this negative messaging — warnings alongside orders?"**
→ Green is default; zero friction for 92-95% of orders. Amber is informational (soft), Red requires a tap. Most users never see a warning. Those who do are grateful.

**"Delivery-partner observations will slow pickups."**
→ 3-tap UI, < 10 sec, opt-in. Partners who observe earn a small hygiene-watch bonus — a positive hook.

**"FSSAI won't like a non-government actor publishing safety data."**
→ Raksha ships a partnership conversation, not a rogue dataset. The v1 public release happens after FSSAI-government alignment. Until then, data stays internal.

**"What if a restaurant sues us for a Red badge?"**
→ Never a public Red. Per-kitchen score surfaces only to users at the moment of order, with a clear appeal path and conservative thresholds. Aggregate statistics only in public datasets.

**"Medical-advice liability."**
→ No diagnosis ever. Severity triage routes to 108 / doctor. Every agent output touching medical content passes through the Medical Safety Reviewer's gated commit path. Disclaimers baked in.
