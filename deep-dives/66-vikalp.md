# 66 — Vikalp: Full Deep Dive

Personal restaurant-discovery agents at population scale. Every Swiggy user gets their own scout agent that actively explores **new** restaurants for them — not Swiggy's global ranking, not trending cards, but a weekly one-to-one recommendation with a rationale, delivered on WhatsApp, that a user can trust because it knows their last six months of order history better than they do.

---

## The one-sentence pitch

**Vikalp** (विकल्प — "choice, alternative") is a per-user scout agent that runs weekly for every Swiggy user, using a taste-model agent built on embeddings of their real order history to discover one new restaurant they haven't tried, a neighborhood-scanner agent to surface fresh openings within delivery radius, and a rationale-generator agent that sends a WhatsApp pick like *"Bengali place near HSR, fish-curry-forward, matches your spice tolerance, none of your last 30 orders were Bengali."*

---

## The 90-second pitch

Swiggy's homepage shows you the same popular places. The global ranking is optimized across 100M users and cannot know that this week you're mildly curious about Bengali food, that last Friday you ordered mutter paneer from three different places trying to beat the last one, that you never order dessert on weekdays but always on Sundays. Your discoverability is flattened to the mean.

Long-tail restaurants — the genuinely good place that hasn't cracked city-wide popularity, the newly-opened place whose algorithm weight is still low, the place with a signature dish that matches your specific taste — are invisible to a ranking that doesn't know you individually.

Vikalp gives every user their own scout. The scout doesn't show you the homepage; it sends you one pick per week, on WhatsApp, with a sentence of rationale that reads like a friend who knows your taste. "There's a new Andhra place in Indiranagar. Your last five biryanis show you like 7+ on spice. Their special is Gongura mutton biryani. Free delivery in a week of them opening. Want to try?"

100M users means 100M scouts. The engineering problem is making per-user reasoning cheap enough to run at that scale every week. The taste model is the hero of the architecture.

---

## Why this wins the review

| Signal Swiggy rewards | How Vikalp scores |
|---|---|
| Agent architecture | Per-user persistent scout; five-role team (scout, taste model, scanner, rationale, delivery, feedback); long memory |
| MCP composition | Food primary + Dineout (for restaurants with sit-down option) |
| Hard sub-problem | Taste-embedding model + retrieval + rationale generation at population scale |
| Specific user | Every Swiggy user, but especially the 30M+ power users ordering 10+ times a month who've plateaued on discovery |
| Distribution hypothesis | Opt-in from within Swiggy; one WhatsApp share per power user → viral in their friend group |
| Compounding usage | Weekly cadence, always-fresh picks; ordering one recommendation creates a signal that improves the next |
| India-depth | Understands regional cuisine codes, spice tolerance, Jain/veg filters, dessert-weekday correlations |
| Banned-list clean | Recommendation + discovery, always on Swiggy's catalog, always named "Swiggy" |

Key business appeal: Vikalp is Swiggy's long-tail restaurant discovery lever. New onboards have a much higher probability of first-order discovery via a 100M-parallel scout program than via homepage placement.

---

## Target user (persona)

**"Arjun, 29, HSR Layout Bangalore"** — product designer, orders 14 times a month, 70% on Swiggy. Has about 40 "regular" places he rotates through. Every Thursday he opens Swiggy and scrolls for seven minutes trying to find "something different" and ends up ordering from one of his 40. Has definitely ordered from the same biryani place seven times this month. Hasn't tried a new restaurant in three months despite 12 new openings within 3km of him.

Secondary persona: **"Priya, 42, Koramangala Bangalore"** — busy, orders 6 times a month, has very specific preferences (vegetarian, no paneer overdose, medium spice), does not have time to browse. Today she mostly defaults to the same two places because they're safe. Vikalp's weekly pick is the only push notification she'd enable.

---

## The agent team (the hero section)

Per-user, the team is five agents + one shared taste-model backbone. The per-user instantiation is lightweight because most of the cost sits in the taste model and the retrieval index, which are shared infrastructure.

### 1. Scout Agent (per-user, persistent)

The user's "agent-of-record." Has a persistent identity per user. Runs weekly on a rolling schedule. Composes the other agents into a recommendation.

**Memory:**
- Last 180 days of order history (pulled via Food MCP `get_orders`)
- Derived preferences (computed by the taste model): spice level distribution, cuisine diversity index, price bands, meal-timing patterns, dessert behavior, frequency of revisits
- Feedback history: which past Vikalp picks did the user order from, which did they ignore, which did they thumbs-down, which did they save
- Explicit preferences the user has declared in chat ("I don't like dhaba food"; "I'm off biryani for a month"; "no garlic")

**Claude model:** Sonnet 4.6 for composition; Haiku 4.5 for light weekly runs where the taste model has high confidence. A cost-routing heuristic decides per-run.

### 2. Taste-Model Agent (shared, the hero)

This is the architecturally load-bearing piece of Vikalp. It converts order history into a taste vector and retrieves candidate restaurants by cosine similarity, adjusted for novelty.

**Architecture:**

```
┌────────────────────────────────────────────────────────────────┐
│                     Taste-Model Agent                          │
│                                                                │
│  Input: user's last 180 days of orders                         │
│    [ {restaurant_id, items, price, timestamp, rating}, ... ]   │
│                                                                │
│  ▼                                                             │
│                                                                │
│  Dish/menu embedder                                            │
│    — open-source model: BAAI/bge-large-en-v1.5 for English     │
│    — Indic-aware variant: Sarvam's open embeddings for Hindi   │
│      transliterated menu items ("dal makhni," "भुनी खिचड़ी")    │
│    — output: 1024-dim vectors per dish                         │
│                                                                │
│  ▼                                                             │
│                                                                │
│  Per-user taste vector (weighted mean with recency decay):     │
│    user_vec = Σ (dish_vec × weight_ij × recency_decay_ij)      │
│    where weight_ij reflects:                                   │
│      — how often they ordered this item                        │
│      — how they rated it (if rated)                            │
│      — whether they reordered within 30 days                   │
│    recency_decay: half-life = 60 days                          │
│                                                                │
│  ▼                                                             │
│                                                                │
│  Separate taste dimensions (learned, not hand-rolled):         │
│    — spice (from item metadata + regional patterns)            │
│    — richness (paneer-heavy vs dal-heavy)                      │
│    — cuisine mix (how diverse the last 90 days was)            │
│    — dessert propensity                                         │
│    — price band distribution                                   │
│    — meal-timing pattern                                        │
│                                                                │
│  ▼                                                             │
│                                                                │
│  Retrieval index (pgvector or Qdrant):                         │
│    — all restaurants in user's delivery radius, embedded       │
│      by their menu centroid                                    │
│    — approximate kNN over 4-8 candidates                       │
│                                                                │
│  ▼                                                             │
│                                                                │
│  Novelty filter:                                               │
│    — drop restaurants user has ordered from in last 180 days   │
│    — drop restaurants in cuisines dominating last 30 days      │
│    — boost new openings (≤30 days) and category-new (user has  │
│      never ordered this cuisine)                               │
│                                                                │
│  Output: top 3 candidate restaurants + dish suggestions        │
└────────────────────────────────────────────────────────────────┘
```

**Cost discipline:** Embeddings cached. User vector recomputed weekly only (not per query). Retrieval is a single approximate kNN call per user. Typical weekly cost per user: sub-₹0.10 for the taste model layer. That's the unlock for 100M scale.

**Model choice:** BGE-large-v1.5 for embeddings (open, self-hostable, high on MTEB). Indic variants via Sarvam or AI4Bharat where needed. The agent that actually *calls* these models is a thin wrapper; most of the logic is retrieval engineering.

**Why it's an "agent," not just a service:** it makes choices. It decides how aggressively to push novelty vs match this week based on the user's feedback signal trajectory. It adjusts retrieval parameters based on the scout's brief. It explains its own choices to the rationale-generator in structured form. That's agent-shape behavior, not just RAG.

### 3. Neighborhood-Scanner Agent (shared)

A city-level agent that runs daily and pre-computes, per pincode:

- New restaurant openings in the last 30 days
- Seasonal specials (monsoon-only menus, festival platters)
- Time-of-day availability (breakfast-only places, late-night options)
- Quality signals: first-week rating distribution, order-volume ramp
- Delivery fee/feasibility at this moment

**Why separate:** the scout for Arjun and the scout for Priya are both asking "what's new and good in HSR/Koramangala this week." The scanner produces the answer once per pincode per day; both scouts consume it.

### 4. Rationale-Generator Agent (per-user, light)

The prose layer. Takes the top candidate from the taste model + neighborhood context and writes the one-sentence rationale in the user's preferred language. Claude Haiku 4.5 — cheap, fast, good at constrained writing.

**Input schema:**
```
{
  user_taste: {
    dominant_cuisines_90d: ["North Indian", "Biryani places"],
    spice_tolerance: 7/10,
    richness: "medium",
    recent_gaps: ["no Bengali", "no Andhra", "no Kerala"]
  },
  candidate: {
    name: "Sonar Bangla",
    cuisine: "Bengali",
    delivery_km: 2.3,
    signature_dish: "Kosha Mangsho",
    opened: "2026-03-14",
    first_50_reviews_spice_mentions_median: 7
  },
  recent_feedback: { last_5_picks_ordered: 2, skipped: 3, thumbed_down: 0 }
}
```

**Output:**
> "Bengali place near HSR that opened last month. Your last 30 orders haven't touched Bengali. Their Kosha Mangsho is their signature — rich mutton with onion-forward gravy, and reviewers mention the spice level matches what you order. Free delivery in their opening week. Try?"

**Style constraints:** one 2-3 sentence rationale. No clichés. No "hidden gem." Must name the dish. Must name the distance (or "near you") for trust. Must have one verifiable fact from the scanner.

### 5. Delivery Agent (shared, per-platform)

Runs the outbound channels. Primary: WhatsApp Business broadcast on Thursday 5pm local. Secondary: push notification via Swiggy app as fallback. Tertiary (phase 2): email digest for users who opt in.

**WhatsApp template (deep-linked to Swiggy):**
```
Hi Arjun 👋
This week's pick: Sonar Bangla (Bengali, 2.3km from home)

[rationale sentence]

Tap to open in Swiggy → [deep_link]

Not feeling it? 👎
Love this pick? ❤️
```

The two reactions (❤️ / 👎) are the feedback channel. One-tap reactions close the loop with zero friction.

### 6. Feedback-Learner Agent (per-user, light)

Watches what happens post-recommendation. Did the user order from it in the next 7 days? Did they thumbs-up? Did they ignore? Did they order, rate 5 stars, reorder? Updates the user's taste vector with the signal.

**Feedback weighting:**
- Ordered + high rating: strong positive
- Ordered + low rating: strong negative (signals a retrieval miss)
- Ordered + no rating: weak positive
- Thumbs-up without order: ambient positive
- Thumbs-down: route the signal to "what did we get wrong" — distance? price? cuisine? — and adjust next week's retrieval parameters
- Ignored: weak-to-no signal (don't over-interpret)

**Why separate:** keeps the scout agent stateless about feedback handling. The feedback learner is also the agent that decides when to bring back a previously-ignored recommendation (sometimes users just weren't ready).

### Orchestration diagram

```
                    ┌──────────────────────────────────────┐
                    │    Weekly Scheduler (Thu 5pm local)  │
                    │    Fans out per-user scout runs       │
                    └───────────────┬──────────────────────┘
                                    │
                                    ▼
                    ┌──────────────────────────────────────┐
                    │      Scout Agent (per user)           │
                    │      Sonnet/Haiku routed              │
                    └─────────────┬────────────────────────┘
                                  │
              ┌───────────────────┼────────────────────┐
              ▼                   ▼                    ▼
     ┌────────────────┐  ┌────────────────┐  ┌────────────────┐
     │  Taste-Model   │  │  Neighborhood  │  │   Rationale    │
     │   (shared)     │  │   Scanner      │  │  Generator     │
     │  Embeddings+   │  │  (per pincode, │  │  (Haiku)       │
     │  retrieval+    │  │   daily)       │  │                │
     │  novelty       │  │                │  │                │
     └────────┬───────┘  └────────┬───────┘  └────────┬───────┘
              │                   │                    │
              └───────────────────┼────────────────────┘
                                  │
                                  ▼
                       ┌──────────────────────┐
                       │   Delivery Agent     │
                       │  (WhatsApp primary)  │
                       └──────────┬───────────┘
                                  │
                                  ▼
                       ┌──────────────────────┐
                       │    User reacts /      │
                       │    orders / ignores   │
                       └──────────┬───────────┘
                                  │
                                  ▼
                       ┌──────────────────────┐
                       │  Feedback Learner    │
                       │  updates taste vec   │
                       └──────────────────────┘
```

---

## MCP tool usage plan

### Swiggy Food MCP — central

| Tool | Usage |
|---|---|
| `get_orders` | Pull last 180 days to build taste vector |
| `search_restaurants` | Neighborhood scanner: new openings by pincode |
| `get_restaurant_menu` | Embed restaurant menus for taste-retrieval |
| `search_menu` | Retrieval validates candidate dishes exist and are available |

### Swiggy Dineout MCP — secondary

| Tool | Usage |
|---|---|
| `search_restaurants_dineout` | If the user has dineout history, suggest sit-down alternatives occasionally |

Instamart MCP is not used directly; Vikalp is a food-delivery discovery product.

### Example weekly flow for one user

```
Thursday 4pm — Scheduler fires for Bangalore-HSR cohort.
4:00pm — User's taste vector last refreshed 7 days ago; recompute triggered.
4:01pm — Taste model:
  - Pull get_orders(180d) for Arjun
  - Embed each item in the history
  - Compute user_vec with recency decay
  - Compute recent_gaps: Bengali, Kerala, Japanese
4:02pm — Neighborhood scanner (cached from morning run):
  - New in HSR last 30 days: Sonar Bangla (Bengali), 2.3km, opened 14 Mar
  - Rating distribution: 4.3 stars avg from first 40 reviews
  - Spice mention median: 7
4:03pm — Scout agent composes:
  - Taste-model returns top 3, adjusted for novelty
  - Sonar Bangla wins because (a) Bengali is a recent gap, (b) spice match,
    (c) opening-week boost
4:04pm — Rationale Generator (Haiku):
  - Drafts the sentence with dish, distance, and trust signal
4:05pm — Delivery Agent:
  - WhatsApp template rendered with deep_link
  - Sent at 5pm user local time
7 days later — Feedback Learner:
  - Arjun ordered from Sonar Bangla on Sunday, rated 4 stars
  - Positive signal merged into user_vec
  - Next week's novelty filter deprioritizes Bengali for a few weeks
```

---

## The hard parts

### 1. Taste model that works for 100M users

**Problem:** A recommendation model trained per-user at a personal level, using a small sample (order history), without the industrial ML infra of a Netflix.

**Approach:**
- Use pretrained open embeddings (BGE) rather than training a custom food-embedding model. Menu items have enough semantic signal in their text that general-purpose embeddings perform well.
- Hybrid retrieval: embeddings for taste match, filters for hard constraints (veg, delivery radius, open now, Jain).
- Novelty built in explicitly, not learned. A neural "novelty" signal is fragile; a rule ("don't recommend places they've ordered from in the last 180 days") is robust.
- Recompute user vector weekly, not per-query. Keeps cost bounded.
- A/B between heavier Sonnet-composed picks and Haiku-composed picks for different user cohorts; pick the cheaper route for the majority.

### 2. Rationale quality without hallucination

**Problem:** A rationale that says "their Kosha Mangsho is famously the best in Bangalore" when it's a restaurant that's been open for two weeks is a lie the user will notice immediately.

**Approach:**
- Rationale Generator is schema-bound. Every claim maps to a field in the input schema. Claims that would require a field not present are rejected.
- Trust signals come from the Neighborhood Scanner only (review count, rating distribution, delivery radius, opening date). Nothing generated.
- Subjective framing fine: "reviewers mention the spice level matches what you order" (this is grounded in the input). "Famously the best" (not grounded) is pre-rejected by the linter.

### 3. Cold-start users

**Problem:** A user with 3 orders in their history has a very noisy taste vector.

**Approach:**
- For users with <20 orders, Vikalp downshifts to a lighter onboarding flow: "What cuisines do you love? What's a dish you'd always say yes to? Any allergies?" One-question-a-week rather than a weekly recommendation for the first month.
- Taste vector is blended with pincode-level aggregate preferences until user vector stabilizes.
- Explicit preferences weighted heavily for cold users; implicit weighted heavily once N>30.

### 4. Privacy + data residency

**Problem:** Order history is PII. Embedding it and storing a user vector is sensitive. Sending a WhatsApp message with personal tastes is public-ish.

**Approach:**
- All embeddings stored in-country (India-region managed Postgres/Qdrant).
- User vector is a derived artifact; the raw order history stays in Swiggy's system and is only pulled per weekly run.
- WhatsApp messages don't reveal history ("you ordered biryani 7 times last month") — they talk forward ("here's a new place"). No embarrassing echo-back.
- Clear opt-out: one WhatsApp message "stop" command unsubscribes the user.

### 5. The 100M-scale run pattern

**Problem:** Running Claude calls for 100M users per week is obviously not viable as a single-threaded process.

**Approach:**
- Weekly cohort scheduling across pincodes by day — Monday = Delhi, Tuesday = Mumbai, etc. — to flatten the load.
- Priority tiers: power users (>10 orders/month) get Sonnet-composed picks; lighter users get Haiku-composed picks; very light users get rule-based picks with no LLM at all.
- Target cost of ₹0.15-₹0.30 per user per week. That's ₹15-30 crore per week at 100M users — not trivial, but within Swiggy's CAC economics given that one new restaurant order per user per week covers it several times over.

---

## Money-moving safety

Vikalp does not place orders. It sends a recommendation with a Swiggy deep-link. The user opens Swiggy and orders through normal flow. This keeps Vikalp low-risk relative to agents that place orders autonomously.

The one boundary is the feedback signal — Vikalp reads order events to learn, which is already Swiggy's normal data. No PII leaves the system.

---

## 4-week solo-dev demo plan

Solo-dev v1 launches with **one neighborhood (HSR Layout, Bangalore)** and **500 real Swiggy users** recruited from a local WhatsApp community.

### Week 1 — Foundation
- Monorepo + Vercel
- Postgres + pgvector for user vectors + restaurant embeddings
- Swiggy MCP (Food) placeholder
- WhatsApp Business API
- Embedding pipeline: BGE-large, self-hosted on a small GPU

### Week 2 — Taste model
- Order-history embedding pipeline
- User vector computation with recency decay
- Retrieval over HSR pincode restaurants
- Novelty filter
- Demo: produce 5 example recommendations for 5 test users manually

### Week 3 — Scout + rationale + delivery
- Scout agent composition
- Rationale generator with schema binding and linter
- Neighborhood scanner populating daily
- WhatsApp delivery wired end-to-end
- First cohort (50 users) receives real picks

### Week 4 — Feedback loop + demo
- Feedback learner reading order events
- Second-week picks with updated vectors
- Measure: % of users who ordered, % who reacted, % who unsubscribed
- Demo video: three real users talking about "the pick Vikalp sent them this week"
- Architecture one-pager with cost model for Swiggy review

### Stretch (post-acceptance)
- Indic-aware embeddings via Sarvam/AI4Bharat
- Dineout variant ("dinner out this weekend?")
- City-expansion playbook
- Family variant: one scout per household rather than per user

---

## Naming & branding

- **Vikalp** (विकल्प) — "choice, alternative." Direct, Sanskrit-rooted, pan-Indian. Signals "here's your option."
- Tagline candidate: *"Har hafte, ek nayi baat."* ("Every week, something new.")
- Brand colour: deep terracotta #B34D2E — warm, food-adjacent, not generic tech.
- Typography: Fraunces display + Inter body + Noto Sans Devanagari.
- Voice: calm, specific, one-sentence-at-a-time. Never excited. Never "must try."

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target users enrolled by month 6 | 100,000 (HSR → Bangalore metro → 5 cities) |
| Weekly open rate target (WhatsApp) | ≥ 55% |
| Click-to-Swiggy-deep-link CTR | ≥ 20% |
| Pick → order conversion | ≥ 8% within 7 days |
| Long-tail restaurant lift | new openings get first-50-orders within 10 days (vs baseline ~25 days) |
| Retention (weekly active after 3 months) | ≥ 65% |
| Cost per user per week | ₹0.15-₹0.30 all-in |
| Unsubscribe rate | < 5% over 3 months |

---

## What Swiggy gets from featuring this

- A real long-tail discovery lever. New-restaurant success rate rises; Swiggy's supply side gets healthier.
- Weekly re-engagement loop that doesn't require app-open to trigger — works through WhatsApp.
- Proof that population-scale per-user reasoning is feasible with embedding models and selective LLM use.
- A retention lift on the most valuable cohort (power users who have plateaued on discovery).
- A demo video of Arjun saying "I ordered from this Bengali place I'd never have found" is the marketing reel.

---

## If Swiggy pushes back

**"How is this different from the homepage ranking?"**
→ Homepage ranking is N-to-1 (one homepage, 100M users). Vikalp is 1-to-1 (one pick, your taste, this week). Different objective: not "what maximizes global order probability," but "what you'd love that you haven't tried." The output is a WhatsApp sentence, not a scroll.

**"Can the taste model really work without proprietary Swiggy taste data?"**
→ The model doesn't need proprietary algorithms. It needs access to each user's order history via MCP plus generic embeddings over menu text. Both exist. Swiggy's global taste data enriches cold-start but isn't required for the core flow. The primary advantage is not a better ranker than Swiggy's in aggregate — it's the per-user-per-week loop, which Swiggy's homepage can't do.

**"Why WhatsApp instead of push notification?"**
→ Push notifications are read-and-dismissed. WhatsApp is a two-way channel with reactions — ❤️ / 👎 is our feedback loop. Reading a push and not acting is silent; reacting on WhatsApp is a signal. Also, WhatsApp lets users forward the pick to a friend, which is the viral loop.

**"What if the recommendation is bad?"**
→ Thumbs-down is a single tap. Feedback-learner updates the taste vector immediately. Three bad picks in a row and the scout drops into a diagnostic mode: asks the user what went wrong. Worst case: unsubscribe with one "stop" message. Low-friction failure mode.

**"Is 100M scale genuinely feasible at that cost?"**
→ Yes — because most of the expensive work (LLM composition) is routed to Haiku for light users, the taste model is embedding-only, and user vectors are recomputed weekly not per-query. The Sonnet budget is reserved for power users where the ROI is highest. Back-of-envelope ₹0.15-₹0.30/user/week matches Swiggy's CAC tolerance on reactivation.

**"Cold-start users with no history?"**
→ Onboarding downshifts to a 4-week question sequence to build a seed vector. Better than zero; converges fast once real orders start.
