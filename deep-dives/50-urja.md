# 50 — Urja: Full Deep Dive

Swiggy has 300,000+ delivery partners. Every one of them eats lunch somewhere, usually at a roadside stall, usually paying too much for too little nutrition, usually standing alone in the rain. Swiggy built the platform that fed India. It has not fed its own supply side.

Urja is the meal agent for Swiggy's own delivery fleet.

---

## The one-sentence pitch

**Urja** is a ₹80–120/day meal agent for Swiggy delivery partners that uses their live route, current delivery zone, and income cycle to find the cheapest high-protein hot meal available nearby, bulk-coordinate orders with adjacent partners for shared discounts, and deliver through the existing Swiggy Food network — a near-zero-margin product positioned as CSR / ESG-funded worker welfare rather than consumer commerce.

---

## The 90-second pitch

A Swiggy delivery partner in Koramangala earns roughly ₹600–₹1,000 on a good day. Lunch costs him ₹80–₹150 depending on what he finds. He usually eats chole bhature or a plate of biryani from a roadside hotel because it's the cheapest filling thing available at the moment he has 20 minutes free. The food is rarely nutritious, often ill-timed, and eaten standing up. He is paying a consumer price for food he is helping Swiggy deliver.

Urja is a tiny agent that runs on his Swiggy partner app. It knows his current pincode (because every order he delivers has one), his income cycle (daily-payout or weekly, configurable), his spending budget for food (which he sets — usually ₹80–₹120/day), and his dietary preference (veg/non-veg, halal, Jain, region). Every day around 12:30pm it surfaces three options: one hot meal with 600+ calories and 25g+ protein from a partner restaurant within 3km of his current zone, at 40–50% off retail because it's either an off-peak slot or a bulk order co-ordinated with 2–3 nearby partners. He taps "eat". The meal arrives in 15 minutes at whichever restaurant he rides up to, ready to carry.

The product is not for consumers. It does not compete with Swiggy Food's margin. It is worker welfare, priced at cost plus a CSR layer, funded either by Swiggy's own labour-welfare budget or by a dedicated sponsor (Tata Sons, Reliance Foundation, or Swiggy-itself-as-ESG). It compounds because every meal a delivery partner eats well is an afternoon he delivers faster and a rating he earns.

India has ~10 million gig-economy workers on quick-commerce and food-delivery platforms. They are the invisible supply side of the consumer internet. Urja is a product that treats them as users, not resources.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Urja scores |
|---|---|
| MCP composition | ✔ Food MCP primary + Instamart secondary (water, ORS, bananas) + partner-route data |
| Agent architecture | ✔ Route-aware real-time planner + bulk-coordination across many concurrent partners |
| Hard sub-problem | ✔ Micro-budget optimisation + geo-clustering + Hindi voice for low-literacy users |
| Specific user | ✔ Swiggy delivery partner — a persona the review team sees every day on the road |
| Distribution hypothesis | ✔ Embedded in the existing Swiggy Partner app; zero CAC |
| Compounding usage | ✔ Every single day. 300,000 potential DAU. |
| India-depth | ✔ Worker welfare is a domestic ESG priority; gig-worker welfare specifically is on the regulatory radar (Code on Social Security 2020) |
| Banned-list clean | ✔ Serves Swiggy's own users with Swiggy's own inventory. No aggregation, no brand hiding. |

Scored 22/25. Only loss is on distribution novelty — this is pre-distributed inside Swiggy's app — but that's actually the strongest possible distribution. The review team will recognise this as a product their own fleet would use on Monday.

---

## Target user (persona)

**"Mohan Singh, 29, delivery partner in Indiranagar, Bengaluru."**

Mohan migrated from Gorakhpur 4 years ago. He has a family of three in Gorakhpur he sends ₹12,000/month to. His day starts at 10am, ends at 10pm, and he averages 40 deliveries/day on a good Friday. He takes a lunch break around 1:30pm at whichever zone he's in when his stomach gives up. In his current rotation that's usually a Kamat Hotel near Sony Signal — ₹110 for a south Indian thali, 10-minute wait, eats standing at the counter.

Mohan speaks Hindi and broken Kannada. He reads numbers fluently but struggles with long English sentences. He uses the Swiggy Partner app for work, WhatsApp for family, and YouTube for entertainment. He does not open Swiggy consumer app — "that's for customers, not for us".

What Mohan wants — in his own words, gathered from a handful of conversations at signal stops — is "ek baar achha khaana, sasta, jaldi" (one good meal, cheap, fast). He does not want a nutrition app. He does not want wellness content. He wants the cheapest proper meal available wherever he currently is, today.

Urja is for Mohan. The entire UI is a single card in his partner app at 12:30pm. Three options, each with a price and a walking distance. One tap. The rest is invisible.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    Swiggy Partner App Surface                  │
│   One card, 12:30pm: 3 meal options. Hindi voice optional.     │
│   Config page: budget, veg/non-veg, dietary rules              │
└────────────┬─────────────────────────────────────────────────┘
             │
             ▼
     ┌────────────────────────────────────────────────────────┐
     │   Route-Tracking Agent                                   │
     │   Reads partner's current delivery zone (pincode)        │
     │     from the last completed delivery                     │
     │   Predicts next 30-min window of likely availability     │
     │     based on current order acceptance + rest-break data  │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Micro-Budget Planner                                   │
     │   Input: budget ₹X, dietary rule, zone                   │
     │   Output: 3 hot meals within 3km, within ₹X,             │
     │     maximising protein + calories per rupee              │
     │   Uses a "cost-per-100-calorie" and "rupees-per-gram-    │
     │     protein" heuristic to rank options                   │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Bulk-Coordination Agent                                │
     │   Finds other partners within 500m who also need lunch   │
     │   Proposes a single bulk order to a restaurant for 3-6   │
     │     meals, unlocking restaurant's bulk discount          │
     │   Coordinates pickup point (usually a mutual landmark)   │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Nutrition Scorer                                       │
     │   Rough macros per menu item (seeded from IFCT food      │
     │     composition tables + restaurant description)         │
     │   Flags absurd cases (only chaat, no protein)            │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Hindi/Hinglish Voice Agent                             │
     │   For low-literacy users: the card reads itself aloud    │
     │   One-tap confirm; voice read-back of choice             │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Food MCP — order placement                             │
     │   Bulk order placed at restaurant, self-pickup flagged   │
     │   (partner walks into restaurant, picks up, eats there)  │
     │   OR mini-delivery if pickup is > 500m                   │
     └────────────────────────────────────────────────────────┘
```

### Key components

**Route-Tracking Agent.** Reads the partner's current zone from their most-recent completed delivery and their current app status (on-trip / free / on-break). No GPS tracking beyond what the partner app already does. When a partner flags "I'm breaking for lunch" in the partner app (or when the system infers it from idle time), the zone is frozen. All meal suggestions are anchored to that zone.

**Micro-Budget Planner.** The core non-trivial piece. Given ₹100 and Indiranagar, find the highest calorie + protein meal available now. Naive approach is to sort by price ascending and take the cheapest. Correct approach is to rank by a composite score: `calories_per_rupee * 0.5 + protein_per_rupee * 0.3 + user_historic_satisfaction * 0.2`. The ranker uses a lightweight nutrition-per-dish map seeded from the Indian Food Composition Tables (IFCT, published by NIN) and extended via Food MCP `get_restaurant_menu` parsing of dish descriptions. Fallbacks apply when dishes don't match the table.

**Bulk-Coordination Agent.** This is the unique Swiggy-shaped lever. At 12:30pm in Indiranagar, there are usually 15–40 delivery partners within 500m of each other waiting for orders. If three of them all want a thali, ordering one combined pickup from a restaurant unlocks the restaurant's bulk discount (restaurants pre-agreed to a 15–25% discount on 3+ meal bulk orders from Urja, in exchange for guaranteed volume). The agent identifies the cluster, proposes the bulk order, confirms each partner in parallel, and places one `place_food_order` with self-pickup. The partners meet at the restaurant's counter, split the food, eat, and each one taps "done". The discount is split equally.

**Nutrition Scorer.** Not a medical nutrition calculator — a rough "is this a real meal?" filter. Flags items that are single-macro (only rice, only puris) and forces at least one protein element in each suggested option. The scorer is calibrated to Indian dish archetypes: a plate of dal-rice scores well; a plate of just bhajiya does not.

**Hindi/Hinglish Voice Agent.** For partners whose reading is weaker than their listening, the card has an audio button that reads the three options aloud in Hindi or Hinglish (Sarvam TTS). One tap to hear; one tap on the chosen option to confirm. After confirming, voice reads back "teen baj ke das pe, Kamat Hotel, ek aloo paratha thali, sattar rupay, haan? Haan ya naheen?" and waits for a yes.

---

## Claude Code Agent Team Architecture

### Build-time agents

| Agent | Role | Primary skills |
|---|---|---|
| **planner** | Produces 3-sprint roadmap with a hard constraint: never patronise the user. | `blueprint`, `prp-plan` |
| **field-research** | Interviews 30 real Swiggy delivery partners (with consent + payment) to understand today's lunch-break patterns. Transcribes and extracts user-truths. | `research-ops` |
| **nutrition-db-builder** | Ingests the IFCT (Indian Food Composition Tables), maps Swiggy menu-item names to composition entries using fuzzy match + human review. Produces a seed nutrition database. | `deep-research` |
| **restaurant-partnership-curator** | Identifies 100 restaurants per city willing to offer a 15–25% bulk discount on 3+ meal orders in exchange for guaranteed daily volume. Signs a simple partnership addendum. | `mcp-server-patterns` |
| **tdd-guide** | Test-first on the micro-budget planner — every ranking decision must be replayable. | `tdd-workflow` |
| **code-reviewer** | PR review. | `code-review` |
| **tone-editor** | Reviews every string. Flags anything that sounds patronising, welfare-coded, or "good for you" preachy. The agent must sound like a friendly dhaba owner, not an NGO. | `brand-voice` |

### Runtime agents

| Agent | Responsibility | MCP / tool surface |
|---|---|---|
| **route-tracker** | Owns the partner's current zone and break-time window. | Swiggy Partner data (internal) |
| **micro-budget-planner** | Scores meal options and produces ranked top 3. | Food MCP: `search_restaurants`, `get_restaurant_menu` |
| **bulk-coordinator** | Finds co-located partners, proposes shared order, places bulk order. | Food MCP: `update_food_cart`, `place_food_order` |
| **nutrition-scorer** | Filters out non-meals. Pure internal model, no MCP call. | Internal nutrition DB |
| **hindi-voice** | Reads options aloud; handles spoken confirmation. | Sarvam TTS + Sarvam ASR |
| **emergency-restock** | One-tap from the partner card: ORS, water, banana during a heat wave or heavy-ride day. | Instamart MCP: `search_products`, `checkout` |
| **payout-aware-planner** | Daily-payout partners have different cash rhythm than weekly. On "tight days" (low earnings so far) the suggestion set skews cheaper. | Internal |
| **audit-log** | Every suggestion, every selection, every bulk outcome. Used for monthly CSR reporting. | Internal |

All runtime agents run inside a single orchestrator that is invoked once per partner per lunch window. No background polling — the partner app calls the orchestrator when the partner taps the meal card or when the system detects a lunch-break window.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Finding bulk-partner restaurants within 3km of zone |
| `get_restaurant_menu` | Reading menu for micro-budget ranking |
| `search_menu` | Looking up specific high-protein dishes |
| `update_food_cart` | Assembling bulk cart for 3–6 partners |
| `place_food_order` | Single bulk order with self-pickup flag |
| `track_food_order` | "Ready at counter" notification to the bulk partners |
| `get_orders` | Partner's own history for preference learning |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | ORS, glucose, water bottles, bananas during heat/heavy-ride spells |
| `update_cart` | Quick top-up cart |
| `checkout` | Single-tap, delivered to partner's current zone |

### Example chained flow for "bulk lunch in Indiranagar, 12:35pm, 3 partners"

```
1. 12:32 — route-tracker detects Mohan's last delivery completed 4 mins ago,
   idle status set; zone: 560038 (Indiranagar east).
2. 12:32 — micro-budget-planner queries Food MCP for restaurants within 3km
   offering a thali under ₹110. Filters to bulk-partnership list (15 in
   this zone). Ranks by nutrition score. Top 3:
     a. Kamat Hotel — veg thali, 780 kcal, 32g protein, ₹100
     b. Kanti Sweets — chole kulcha, 650 kcal, 22g protein, ₹75
     c. Nandhini — chicken rice, 880 kcal, 45g protein, ₹115 (over budget;
        flagged but shown because protein is excellent)
3. 12:33 — bulk-coordinator scans other idle partners in 560038. Finds Arun
   (450m away) and Rakesh (320m away), both opted into bulk-lunch cluster.
4. 12:34 — proposal card fires to all three:
   "Aaj ka bulk offer: Kamat thali, teen jano ke liye. Tumhara hissa ₹85
    (normally ₹100). Haan?"
5. 12:35 — Mohan and Rakesh confirm. Arun skips (wants non-veg).
6. 12:36 — bulk-coordinator places order: Food MCP update_food_cart (2
   thalis) + place_food_order with self-pickup flag.
7. 12:36 — Nandhini card re-fires to Arun solo with cheaper substitute:
   ₹95 chicken kulcha from a non-veg bulk partner; he confirms.
8. 12:52 — Mohan and Rakesh walk into Kamat, pick up the 2 thalis, eat at
   the restaurant's counter stools. Mohan taps "done", rates the meal.
9. 13:10 — Mohan resumes deliveries. He has spent ₹85 instead of ₹110 and
   eaten a proper meal without deciding anything.
10. 13:15 — audit-log records outcome. Discount savings logged to the CSR
    reporting line.
```

The rider experience is three taps. The agent system did everything else.

---

## The hard parts

### 1. Not patronising a user with less money

**Problem:** Products aimed at lower-income users often become overtly welfare-coded: a visible "budget friendly" tag, a "we care about you" onboarding, nutrition dashboards nobody asked for. All of this reads as condescending to a man who delivers 40 orders a day and carries his own weight. The product must be useful and invisible, not charitable.

**Approach:**
- No welfare language anywhere in the UI. No "budget meal" tag. Just "₹85".
- No nutrition dashboards. The nutrition scorer is a filter, not a feature shown to the user.
- Voice uses the tone of a dhaba owner — warm, efficient, direct. Not the tone of an NGO.
- The tone-editor agent blocks any string containing welfare-coded phrases.

### 2. Bulk coordination across gig workers who don't know each other

**Problem:** A bulk order of 3 partners meeting at a restaurant they don't coordinate themselves is a trust problem. What if one partner accepts and then ghosts? Food is cooked for 3, 2 show up.

**Approach:**
- Confirmation requires a real commit — ₹20 hold on the partner's next payout, released when they collect the meal.
- Bulk-cluster size capped at 3–4 in v1 to limit exposure.
- No-show consequence is soft — reduced bulk eligibility for 24 hours, no punitive action.
- The bulk partner (restaurant) is not harmed — the no-show meal is still paid for; if the partner shows up late they still get their food.

### 3. Nutrition data for Indian dishes

**Problem:** The FDA-style food composition tables are western. Indian dish nutrition data is patchy. A "chole bhature" is 600–1200 calories depending on restaurant and preparation, making suggestion-ranking brittle.

**Approach:**
- Ground-truth dataset: Indian Food Composition Tables (IFCT) from the National Institute of Nutrition, Hyderabad. Covers ingredients, not dishes. Extend by composition: chole bhature = `chickpea_curry 250g + bhatura 150g * 2`.
- Human-reviewed mapping for top 500 menu items in the target cities.
- Uncertainty surfaced internally — when a dish has uncertain macros, the nutrition scorer rates it conservatively but still shows it if user preference is strong.
- Continuous improvement: when a partner rates a meal ("not filling"), the weight updates.

### 4. Funding model

**Problem:** The product has near-zero consumer-commerce margin. It cannot sit on the normal Swiggy Food P&L without distorting it.

**Approach:**
- Positioned as a CSR / ESG product with a dedicated budget line. Swiggy's own CSR spend is eligible under Section 135 of the Companies Act if structured correctly through a registered CSR implementing partner.
- Restaurant-side bulk discounts are real margin — restaurants gain guaranteed volume at slightly lower unit price. This keeps the product near-zero subsidy in steady state.
- External sponsor wedge: Tata Sons, Reliance Foundation, or ITC could co-sponsor "1 million nutritious meals for delivery partners" campaigns. The campaign runs through Urja.
- The product does not need to be profitable; it needs to be sustainable. Swiggy's own retention benefit (better-fed partners complete more rides, churn less) is a real KPI.

### 5. Hindi ASR for road-noise environments

**Problem:** A delivery partner confirming by voice is often standing on a main road, traffic 30dB above speech.

**Approach:**
- Sarvam Shuka for Hinglish ASR (trained on Indian voice data including non-studio environments).
- Short, single-word confirmations ("haan", "nahi", "bulk") reduce ASR error rate.
- Fallback to tap confirmation always available — voice is a convenience, not a requirement.
- Speech-to-text failure triggers re-read, not a transaction.

---

## Claude Code Agent Team — build plan

### Sprint 0 — Field research + partnership foundation

- **planner** produces 3-sprint roadmap
- **field-research** interviews 30 delivery partners in Bangalore + Delhi (with consent + ₹500 per interview). Output: user-truths doc.
- **restaurant-partnership-curator** signs 30 restaurants in 2 zones in Bangalore willing to offer 15% bulk discount
- **nutrition-db-builder** ingests IFCT + maps top 200 dishes in those restaurants
- **tone-editor** writes copy bible — Hinglish, dhaba-warm, not welfare-coded

### Sprint 1 — Single-rider happy path

- **tdd-guide** writes tests for micro-budget planner ranking
- Partner-app card UI (one screen) wired to orchestrator
- Food MCP integration for single-rider order (no bulk yet)
- End-to-end dry run: 3 partners, real orders, real meals, observed by researcher

### Sprint 2 — Bulk coordination

- Bulk-coordinator agent
- Self-pickup flag integration with Food MCP
- No-show handling + soft cooldown
- 20-rider beta in 1 Bangalore zone; measure bulk-acceptance rate, pickup-success rate, meal-completion rate

### Sprint 3 — Voice + Instamart emergency + demo

- Hindi-voice agent (Sarvam ASR + TTS) for card read-aloud + confirmation
- Instamart emergency-restock (ORS/water) on high-heat days
- CSR reporting layer (daily meals delivered, nutrition score distribution, average savings)
- Demo video: a real delivery partner on camera (with consent + payment + final approval from him on edit) taking one meal suggestion, picking up the bulk order, eating, resuming work. The demo is not dramatic — it's matter-of-fact.

### Stretch (post-program)

- Evening-meal coverage (7:30pm window for partners working night shifts)
- Monsoon kit — automatic ORS + biscuits + raincoat suggestion when weather triggers
- Off-zone delivery (partner is in a zone with no partnership restaurants; order placed for delivery to their location from 5km away)
- Partner-app integration with Swiggy's own gamification (complete 10 bulk meals = a health check-up voucher)

---

## Naming & branding

- **Urja** (ऊर्जा) — "energy" in Hindi and Sanskrit. Neutral, not charity-coded, earned-not-given.
- Tagline: *"Tumhara dopahar, hum sambhaalenge."* ("Your afternoon, we've got it.")
- Visual: simple orange-on-cream card. No logos. No food photography. Price is the largest text element; restaurant name second.
- The brand is never personified. Urja does not have a mascot. It is a utility, not a product with an identity.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Daily active partners by Week 12 | 2,000 in Bengaluru + Delhi pilot |
| Average daily meal price | ₹85 (target is 20% below the partner's pre-Urja spend) |
| Bulk order success rate | 70%+ by Week 12 (3 partners commit, 3 collect) |
| Average calorie delivery | 650+ kcal per meal |
| Partner retention (self-reported satisfaction) | 4.2+ / 5 |
| Cost to Swiggy | Near-zero subsidy at steady state; CSR-line funded during ramp |
| Ride-completion rate correlation | Target measurable uplift in afternoon delivery completion for enrolled partners vs control |

---

## What Swiggy gets from featuring this

- Worker-welfare narrative that is substantive, not PR. A product, not a statement.
- Mitigation of ongoing regulatory attention on gig-worker welfare (Code on Social Security 2020, recent state-level gig worker bills).
- Measurable fleet retention benefit — fed, healthy partners churn less, deliver more per shift.
- A press-worthy story in a category where nobody else has a credible product.
- MCP demonstration that serves Swiggy's most sensitive internal user base.

---

## If Swiggy pushes back

**"Our partners can order from Swiggy Food like anyone else."**
→ They can. They don't. At ₹150 consumer price for a thali, and ₹110 at a roadside hotel, the economics don't work for them. Urja makes Swiggy Food price-competitive with a roadside hotel through bulk + restaurant partnership discounts. Without that, the partner simply never becomes a customer of the platform they work for.

**"Near-zero margin is unattractive."**
→ Yes — as a consumer product. As a worker-welfare product funded from a CSR / ESG line, it's attractive. And retention uplift in the delivery fleet is measurable in unit-economic terms. Swiggy already spends on partner bonuses; Urja shifts some of that spend to something partners ask for (a good meal) rather than something we assume they want (a cash incentive they'll spend on a roadside hotel).

**"Why not just a cafeteria at depots?"**
→ Swiggy does not have depots. Delivery partners are mobile across the city all day. A fixed cafeteria only serves partners who happen to be nearby at lunch — which is most of them never. A mobile agent meeting them wherever they are is the only shape that works.

**"Restaurants won't offer 20% bulk discounts."**
→ Empirically they do, when the volume is guaranteed. 3 daily lunch orders per day from a single restaurant = 90 meals/month at ₹80 avg = ₹7,200/month of incremental guaranteed revenue. Restaurants accept. We start with 30 partners in 2 zones; we scale only when economics hold.

**"What if partners game the system?"**
→ Game what, a ₹25 discount? The risk surface is thin. The hard cap is "1 meal per partner per day" and the no-show cooldown is soft. The worst-case misuse is a partner taking one cheap meal they didn't really need — which is still a worker fed. This is a problem with a bounded downside.

**"Isn't this competing with Swiggy's own Food P&L?"**
→ No. These are meals Swiggy's partners would otherwise buy at a non-Swiggy roadside hotel. Urja converts those 0-margin partner meals into Swiggy Food orders with restaurant partners, at or near cost. Net effect: +volume, +restaurant loyalty, +partner retention. Not consumer-margin erosion.
