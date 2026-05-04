# 20 — Fast Break: Full Deep Dive

Ramadan iftar delivery is a real-time logistics constraint problem. Sunset timing is not a soft preference — it's the religious obligation around which 200 million Indians plan their day for a month. That constraint is the product.

---

## The one-sentence pitch

**Fast Break** is an iftar coordinator that computes the precise sunset time for your pincode using astronomical calculation, pre-stages individual and community iftar orders to arrive 15 minutes before Maghrib, handles mosque + community bulk spreads for 50–200 people, and answers in respectful Urdu/Hindi/English across the 29–30 days of Ramadan.

---

## The 90-second pitch

During Ramadan, observant Muslims fast from Fajr (first light) to Maghrib (sunset) for 29 or 30 days. The moment of breaking the fast — iftar — is sacred and social. A family in Hyderabad breaks with dates, haleem, samosas, chicken 65, sulaimani chai. The mosque committee in Bhatkal coordinates a 120-person spread every evening. The office colleague in Gurgaon is alone in his flat and wants his biryani to arrive exactly at Maghrib — not 20 minutes late because he picked the food at 6pm instead of 4pm.

Fast Break addresses all three. It knows the exact sunset minute for your pincode (not a generic city time — sunset in south Bangalore and north Bangalore differs by 40 seconds and it matters in iftar culture). It pre-orders an hour in advance based on your saved iftar menu. It does bulk mosque orders with per-plate logistics. And it speaks the language of Ramadan with the respect the community expects — no ham-fisted "hey Ramzan user!" copy, no food suggestions that aren't halal, no ignorance of the difference between iftar (breaking the fast) and sehri (pre-dawn meal).

Under the hood it's a sunset-timing engine plus Swiggy Food + Instamart chained, with a community-ordering mode that handles group addresses at mosque pincodes.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Fast Break scores |
|---|---|
| MCP composition | ✔ Food (iftar spread) + Instamart (dates, rose syrup, dahi for community kits) |
| Agent architecture | ✔ Time-constrained scheduler + community order coordinator |
| Hard sub-problem | ✔ Pincode-precise astronomical sunset + fulfilment-window optimisation |
| Specific user | ✔ Observing Muslim households + mosque committees + corporate iftar organisers |
| Distribution hypothesis | ✔ Mosque bulletin boards, WhatsApp community groups, office iftar organisers |
| Compounding usage | ✔ 29–30 consecutive days/year at peak — no other idea has this density |
| India-depth | ✔ Hyderabadi haleem vs Lucknow nihari vs Kerala ghee rice — deeply regional |
| Banned-list clean | ✔ Single vendor, no scraping, no aggregation |

---

## Target user (persona)

**"Abdul Rahman, 37, Hyderabad"** — runs a small trading firm. Joint family of 9 including elderly parents. Every iftar is a minor logistical event: dates, fruits, Pakodas, haleem on Thursdays, biryani on Fridays, and always sulaimani. He currently uses WhatsApp with three vendors — a sweet shop, a biryani place, and the neighbourhood bakery — placing orders by 4pm every afternoon. He would pay for a single agent that handles the sequence across 30 days.

**"Imam Sahab, Bhatkal mosque committee"** — organises community iftar for ~120 worshippers every Friday evening throughout Ramadan. Currently pools cash, sends one person to a catering hall, prays it all shows up on time. Would trust an agent that places the order 3 hours in advance with per-plate portion math and delivers to the mosque's specific entrance.

**"Faisal, 26, Gurgaon"** — works at a startup, lives alone, observes Ramadan. Just wants biryani at 6:47pm exactly, every day, without thinking about it.

---

## Architecture

```
┌───────────────────────────────────────────────────────────────┐
│                   User Channels                                │
│   WhatsApp (Urdu/Hindi/English)          Web (community ops)   │
└─────────────────┬─────────────────────────┬──────────────────┘
                  │                         │
                  ▼                         ▼
       ┌──────────────────────────────────────────────┐
       │         Sunset Computation Engine              │
       │  Astronomical: NOAA SPA algorithm              │
       │  Input: pincode → lat/lng → sunset (local TZ)  │
       │  Accuracy: ±30 seconds                         │
       │  Recomputed daily for each active user         │
       └──────────────────┬───────────────────────────┘
                          │
                          ▼
       ┌──────────────────────────────────────────────┐
       │         Iftar Menu Graph                       │
       │  Regional templates:                           │
       │    Hyderabadi, Lakhnawi, Keralite, Bhopali,    │
       │    Kashmiri, Bengali Muslim, Kutchi Memon      │
       │  Per-user saved spread + dietary modifiers     │
       └──────────────────┬───────────────────────────┘
                          │
                          ▼
       ┌──────────────────────────────────────────────┐
       │         Fulfilment-Window Planner              │
       │  Target: delivery 10–15 min before Maghrib     │
       │  Work backward:                                │
       │    Maghrib − (delivery ETA + prep buffer)      │
       │    = order placement deadline                  │
       │  Surge-aware; falls back if ETA infeasible     │
       └──────────────────┬───────────────────────────┘
                          │
          ┌───────────────┼────────────────┐
          ▼               ▼                ▼
   ┌────────────┐  ┌────────────┐   ┌────────────┐
   │ Community  │  │ Individual │   │ MCP Layer  │
   │ Orders     │  │ Orders     │   │ - Food     │
   │ - bulk     │  │ - daily    │   │ - Instamart│
   │ - mosque   │  │   recurring│   │            │
   │ - office   │  │ - saved    │   │            │
   │ - 50–200   │  │   spread   │   │            │
   └─────┬──────┘  └─────┬──────┘   └─────┬──────┘
         │               │                 │
         └───────────────┴─────────────────┘
                         │
                         ▼
       ┌──────────────────────────────────────────────┐
       │         Agent Runtime (Claude Sonnet 4.6)      │
       │  Intent: "set up my iftar for the month"       │
       │  Planner: daily schedule across 30 days        │
       │  Respectful-tone prompts in Urdu/Hindi/English │
       └───────────────────────────────────────────────┘
```

### Key components

**Sunset Computation Engine.** Implements the NOAA Solar Position Algorithm (SPA) with pincode → lat/lng resolution. Sunset times in India vary across the country by 1h 45min (east–west) and pincode-level variation within a city is real. Recomputed daily to account for the Earth's orbital motion. Output: a 30-day sunset schedule per user pincode.

**Iftar Menu Graph.** A regional cuisine graph. Hyderabadi iftar is distinct from Keralite iftar. The agent doesn't guess — it asks the region at onboarding and offers a regional default spread which the user edits to taste. Saved as the user's "iftar template."

**Fulfilment-Window Planner.** Arithmetic. Given Maghrib at 18:47, delivery ETA of 35 minutes, restaurant prep time of 20 minutes, and a 10-minute arrival buffer, the placement deadline is 17:42. The planner schedules the `place_food_order` call at 17:42 sharp. Sends a pre-confirmation to the user at 17:30.

**Community Orders Subsystem.** Bulk-order lane for mosque/office/building iftars. Supports per-plate portioning (120 portions of haleem + 120 samosas + 60 biryanis + 200 dates), delivery to a specific mosque gate, and multi-donor cost-split (UPI links to 5 sponsors covering the evening's bill).

**Individual Orders Subsystem.** Recurring daily flow. User sets iftar template once; agent executes 30 times over Ramadan, with day-of "same as usual, or change?" confirmation.

**Agent Runtime.** Claude Sonnet 4.6 with multilingual prompt libraries (Urdu script, Hindi, English). Tone: respectful, not corporate-cheerful. Uses "iftar" and "sehri" correctly; never conflates them with generic "Ramadan meal."

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Filter by halal tag + cuisine (Hyderabadi/Lakhnawi/regional) |
| `get_restaurant_menu` | Verify items exist (haleem on Thursdays), check availability |
| `search_menu` | Find specific iftar specialties (haleem, nihari, ghee rice, sulaimani) |
| `update_food_cart` | Compose daily spread per saved template |
| `place_food_order` | Placed at backward-computed deadline |
| `track_food_order` | Near-Maghrib tracking with WhatsApp updates |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Dates (khajoor), rose syrup (rooh-afza), almonds, pistachio, dahi for iftar prep, sehri essentials |
| `update_cart` | Monthly pre-Ramadan bulk order + top-ups |
| `checkout` | Pre-Ramadan setup; weekly refills |
| `get_orders` | Track consumption, predict refill needs |

### Example flow — individual recurring iftar

```
1. Day 1 of Ramadan. User has onboarded:
   - pincode 500001 (Hyderabad, Charminar area)
   - iftar template: haleem (Thu only), chicken 65 (every day),
     fruit plate, 4 dates, sulaimani chai
   - confirm-before-place: ON
   - language: Urdu-leaning Hindi

2. Sunset engine: Maghrib = 18:42 today (Hyderabad April).
   Delivery ETA from chosen restaurant = 32 min. Prep = 18 min.
   Buffer = 10 min. Placement deadline = 17:42.

3. 17:15 WhatsApp message (from Fast Break):
   "Assalam-o-alaikum. Aaj iftar 18:42 par hai. Aapka usual spread
    tayyar karwa dun? [✓ Haan] [edit] [skip]"

4. User taps haan.

5. 17:42 sharp:
   - Food MCP: search_restaurants(pincode=500001, q="hyderabadi halal",
     delivery<=35min)
   - get_restaurant_menu for top candidate
   - update_food_cart: 1 chicken 65 (500g), 1 sulaimani (250ml)
   - place_food_order
   - Track

6. 18:28 (ETA reached): WhatsApp: "Order 5 min away. Maghrib 14 min."

7. 18:32: "Delivered. Iftar Mubarak."

8. Next day: repeat automatically. Thursday adds haleem.
```

### Example flow — community bulk iftar

```
1. Imam Sahab's web dashboard: "Friday iftar, 120 people, 5 sponsors."

2. Agent planner:
   - Target Maghrib Friday = 18:49 (Bhatkal)
   - Bulk order ETA: 60 min (kitchen needs time)
   - Placement deadline: 17:49

3. Planner proposes spread:
   - 120 dates (Instamart, delivered morning)
   - 120 samosas (Food MCP, restaurant A)
   - 60 kg haleem (Food MCP, restaurant B — bulk specialist)
   - 120 glasses sulaimani (Food MCP, restaurant C)
   - 120 bottles water (Instamart, morning delivery to mosque)
   - Total: ₹21,400 split across 5 sponsors → UPI links generated

4. Thursday evening sponsors receive UPI links. Amounts collected by
   Friday noon. Agent commits.

5. 11am Friday: Instamart drop to mosque (dates + water)
6. 17:49 Friday: Food MCP orders placed, delivery windows synchronised
   to arrive 18:30–18:40
7. 18:35: three restaurant orders arrive at mosque gate.
   Delivery-note specifies: "handle to Imam Sahab or designated
   volunteer — Friday iftar spread for 120."
```

---

## The hard parts

### 1. Pincode-precise sunset timing

**Problem:** A "city-level" sunset time is wrong. Mumbai sunset spans 40 seconds across Colaba to Bhayander. Iftar culture is precise to the minute.

**Approach:**
- Use NOAA SPA algorithm (open source, ±1 second accuracy).
- Resolve pincode to centroid lat/lng via India Post + MapmyIndia open data.
- Recompute daily per active user; cache.
- Display the minute, not a rounded time. Users respect precision.

### 2. Fulfilment-window arithmetic under surge

**Problem:** ETA during Ramadan evening peak is longer and more variable. A miss by 15 minutes at peak-iftar-hour is a worse failure than a cold delivery any other day.

**Approach:**
- Conservative buffer: placement at Maghrib − (ETA + prep + 15min buffer).
- Surge detection: if Food MCP ETA signals >45 min, flag earlier cutoff to user (17:15 instead of 17:42).
- Fallback restaurant ranked list: if primary can't guarantee, auto-switch to #2.
- Never silently miss: if fulfilment is infeasible, WhatsApp alert at 15:00 offers earlier placement or pickup alternative.

### 3. Bulk mosque coordination with multi-sponsor billing

**Problem:** Community iftar is paid for by multiple donors. Existing Swiggy checkout is single-payer. Collecting ₹4,280 from each of 5 sponsors before placing the order is cashflow + social coordination.

**Approach:**
- Fast Break layer generates UPI deep links per sponsor (Razorpay payment link API or similar).
- Funds held in escrow wallet until all collected; only then agent commits the order.
- Transparent ledger visible to all sponsors.
- Cancellation refund path within the trust window (day before).

### 4. Multilingual respectful tone across sects and regions

**Problem:** Generic "Ramadan Mubarak!" blasts feel corporate. Shia and Sunni observance has small differences. Regional vocabulary differs (iftaari vs iftar vs roza kholna).

**Approach:**
- Tone guide reviewed by a community advisor (imam or long-term practitioner).
- Language pack: Urdu (script), Hindi (Devanagari with Urdu phrases), English, Malayalam, Bengali.
- Respect markers: "Iftar Mubarak" at evening, "Sehri kar lijiye" morning reminders, never crossing into theology.
- Agent never assumes the user's level of observance; acts on stated preferences only.

### 5. Monthly on-off product lifecycle

**Problem:** 30 days of intense use, then 335 days of hibernation. Retention economics are strange.

**Approach:**
- Spin up lean during Shaban (month before). Full capacity for Ramadan.
- Year-round utility layer: halal-certified ordering, Friday lunch coordinator, Eid-al-Adha + Eid-al-Fitr bulk gift flows (maps to the Mithai Calendar pattern).
- Communicate upfront: "Fast Break is Ramadan-first, Eid-capable, Friday-ready."

---

## 4-week solo-dev demo plan

### Week 1 — Sunset + menu foundation

- [ ] Domain, privacy policy, respectful-tone guide approved by advisor
- [ ] NOAA SPA implementation in Python, pincode → Maghrib schedule
- [ ] Iftar menu graph for 4 regional templates
- [ ] Postgres schema: users, templates, daily schedules, community orgs

### Week 2 — Individual flow end-to-end

- [ ] WhatsApp Cloud API + multilingual prompt library
- [ ] Swiggy Food MCP connected
- [ ] Scheduler: backward-from-Maghrib placement
- [ ] Live test: single user's daily iftar across 5 consecutive days

### Week 3 — Community mode + Instamart

- [ ] Web dashboard for mosque / office coordinator
- [ ] Multi-sponsor UPI split (Razorpay integration)
- [ ] Swiggy Instamart MCP for pre-Ramadan + morning drops
- [ ] Bulk order flow tested with a 20-person office iftar

### Week 4 — Voice + demo

- [ ] Urdu/Hindi voice note input (Sarvam Shuka)
- [ ] Demo video: Abdul Rahman's family iftar on Day 1 (8 people, Hyderabadi spread) + mosque iftar for 60 (community mode)
- [ ] Architecture one-pager + Ramadan-readiness statement

### Stretch

- Sehri mode: pre-dawn delivery coordination (harder — nobody delivers at 4am, but Instamart standing orders the night before work)
- Dawat/guest mode: invited-to-someone-else's iftar gift flow
- Charity (zakat) food-donation integration with verified NGOs

---

## Naming & branding

- **Fast Break** — English working title; respectful, non-appropriative. Tagline in Urdu/Hindi for copy warmth.
- Tagline candidate: *"Maghrib par iftar. Har din, har pincode."* ("Iftar at Maghrib. Every day, every pincode.")
- Visual: muted gold + deep green + cream. Crescent used sparingly. Never the stereotype.
- Positioned as a *service for the community*, not marketing-to-Muslims.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Peak concurrent users | Entire Ramadan: 10K+ daily active households by Y2 |
| Orders per household per Ramadan | 25–30 iftars × 1 Food + 3–4 Instamart refills |
| Community organisations | 100+ mosques/offices by Y2 in Tier 1 + Hyderabad/Lucknow/Bhopal |
| Order timing compliance | >95% delivered within Maghrib − 15min → Maghrib window |
| Retention hypothesis | Y2 return rate ≥ 90% (religious observance is the ultimate lock-in) |
| Monetisation posture | Zero markup during program; long-term: halal verification service, mosque B2B |

---

## What Swiggy gets from featuring this

- A demonstrated use-case for the MCP servers at scale in a 30-day window. Unprecedented per-user density.
- Trust capital with India's second-largest religious community — a demographic Swiggy historically marketed to with blunt instruments.
- A marketing story that is *deeply* community-centric and free of corporate appropriation pitfalls.
- Operational learning on peak-demand windows: the evening iftar spike is a stress test for Swiggy's own fulfilment engine.

---

## If Swiggy pushes back

**"Only usable 30 days a year."**
→ Primary mode is Ramadan, yes. But the sunset-engine + multilingual + halal-first stack is reusable for year-round Friday iftar patterns, Eid bulk ordering, Milad-un-Nabi, Muharram mourning meals, Shab-e-Barat. The retention economics look better after year 2 when the non-Ramadan use-cases compound.

**"Religious product — liability?"**
→ The product is logistics, not theology. We compute sunset, coordinate orders, and respect tone. We never prescribe observance, recommend fasting duration, or rule on halal certification (we defer to the restaurant's own tag).

**"What about non-observant users?"**
→ Community iftars are often multi-faith (non-Muslim colleagues join, Hindu neighbours are gifted a plate). The agent is inclusive in language and never requires religious identification beyond the user's self-declaration.

**"What if sunset timing is wrong?"**
→ NOAA SPA is the same algorithm used by official prayer-time websites globally (IslamicFinder, Qibla Finder, etc.) — accuracy ±1s. We would rather be precise to the minute and offer a 10-min buffer than approximate by 5 minutes.
