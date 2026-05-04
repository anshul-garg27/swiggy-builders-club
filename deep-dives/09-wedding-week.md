# 09 — Wedding Week: Full Deep Dive

The only idea on the entire bench that uses all three Swiggy MCP servers in a single coherent user intent. Highest ticket size, highest stakes, most logistically complex.

---

## The one-sentence pitch

**Wedding Week** is a 7-day wedding-food orchestrator that plans and executes the entire pre-wedding-through-bidai food pipeline — Mehendi snacks, Sangeet bar food, Haldi sattvic meals, the reception spread, bidai breakfast — chaining Swiggy Instamart, Swiggy Food, and Swiggy Dineout MCP servers in a single shared plan for the host family.

---

## The 90-second pitch

A mid-sized Indian wedding is a seven-day logistics operation run by two exhausted families and whichever cousin volunteered to "help with coordination." Each day has its own food mandate. Mehendi afternoon needs 80-guest finger food that does not stain the henna. Sangeet evening needs cocktail appetisers that work with whisky + mocktail + Coke + paneer-for-veg-aunties. Haldi morning is traditionally sattvic — no onion, no garlic, often Jain-acceptable. The bride is on a pre-wedding diet prescribed by her nutritionist. The mothers-of-the-couple are hosting a sit-down lunch for close family that wants a proper table. Reception needs a bulk catered dinner, but the mithai must come from a specific Kolkata shop and the chaat counter from a known Delhi vendor. The day after the wedding, the bride's family hosts a bidai breakfast for the groom's side before they leave.

Today this runs on WhatsApp forwards, thirteen phone numbers, a Google Sheet last updated at 2am, and the prayer that nothing goes wrong. Caterers are booked 8 months out, Instamart is used for DIY items 2 days before the event, and a team of cousins is dispatched to pick up mithai and chaat counters from different parts of the city.

Wedding Week is the agent that owns the whole seven-day food plan. On onboarding, the host inputs: event list, dates, venues, guest counts per event, dietary splits, budget allocation, and family preferences (Marwari family → mithai heavy; Punjabi family → paneer + tandoor forward; South Indian family → full sadhya for reception lunch). From there, Wedding Week chains three MCP servers:

- **Dineout** for the pre-wedding family-only meet-up dinners (5 meetings in 2 weeks leading up)
- **Food** for bulk-catered daily events (Sangeet cocktail spread, reception dinner, bidai breakfast)
- **Instamart** for DIY items, decorations that need edible flowers, bulk bottled water at the venue, last-minute dal-atta-rice for the house guests staying with the family

This is the only product on the bench that demonstrates all three MCP servers in a single use case. That alone earns the review attention. But the operational value — replacing a cousin-run spreadsheet with an agent that actually schedules, orders, tracks, and confirms — is what makes it a real business.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Wedding Week scores |
|---|---|
| MCP composition | ✔✔✔ **All three MCP servers in a single plan — unique on the bench** |
| Agent architecture | ✔ 7-day event planner + multi-venue scheduler + dietary constraint solver |
| Hard sub-problem | ✔ Bulk quantity math, multi-venue routing, guest-list dietary split |
| Specific user | ✔ Host family in the 6-month pre-wedding window |
| Distribution hypothesis | ✔ Wedding planners + shaadi.com + Instagram wedding-influencer collabs |
| Compounding usage | ✔ ~30 orders across 7 days + pre-wedding meetups |
| India-depth | ✔ Mehendi/Haldi/Sangeet food conventions, regional wedding cuisine norms |
| Banned-list clean | ✔ No aggregation, no competitive intel, no scraping |

---

## Target user (persona)

**"Anjali Kapoor, 36, Delhi."** Older sister of the bride. Her sister is getting married in Jaipur in November. The bride is 29, lives in Bangalore, and is the clueless-but-excited variety. Their parents are in their 60s and trusting Anjali with "all the food stuff, beta, you handle it." The guest list is 350 people split across 6 events. The Delhi family is Punjabi. The groom's family is Gujarati. The wedding venue is ITC Rajputana; the Mehendi is at their uncle's farmhouse; the Sangeet is at a Jaipur hotel rooftop.

Anjali has a running WhatsApp group called "Shaadi Planning" with her mother, her aunt, the wedding planner, the bride, the groom's sister-in-law, and her cousin Raghav "who knows a guy" for mithai. She has seven unfinished Google Docs. It is 11:40pm on a Tuesday and she is trying to remember whether they finalised the Sangeet starter menu because someone said "haan haan" in the group at 3am last week and it wasn't clear if that was confirmation or just acknowledgment.

Wedding Week is the product that lets Anjali stop being the single point of failure.

---

## Architecture

```
┌───────────────────────────────────────────────────────────────┐
│                        User Channels                           │
│    WhatsApp group (primary)   ·   Web dashboard (host view)    │
│    Individual WhatsApp DMs to key family for confirmations     │
└─────────────────────┬─────────────────────────────────────────┘
                      │
                      ▼
       ┌────────────────────────────────────────────────┐
       │          Wedding Plan Builder                   │
       │  Event list × guest count × dietary split ×    │
       │  venue × budget × family cuisine preferences    │
       │  → canonical 7-day plan (JSON)                  │
       └──────────────────────┬─────────────────────────┘
                              │
                              ▼
       ┌────────────────────────────────────────────────┐
       │             Agent Runtime                       │
       │    Claude Sonnet 4.6 + MCP tool use             │
       │    Interleaved thinking across 3 servers        │
       │    Plan-execute loop with daily check-ins       │
       └──────────────────────┬─────────────────────────┘
                              │
     ┌────────────────┬───────┴───────┬─────────────────┐
     ▼                ▼               ▼                 ▼
┌──────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Event    │  │ Bulk Quantity│  │ Multi-Venue  │  │ Guest List   │
│ Calendar │  │ Calculator   │  │ Dispatcher   │  │ Dietary      │
│ (7 days, │  │ (80 guests   │  │ (farmhouse + │  │ Solver       │
│  6 events│  │  × avg cover │  │  hotel +     │  │ (veg/nonveg/ │
│  3 venues)  │  count × 1.2 │  │  venue, per  │  │  jain/glut/  │
│          │  │  buffer)     │  │  event)      │  │  kids)       │
└──────────┘  └──────────────┘  └──────────────┘  └──────────────┘
                              │
                              ▼
       ┌────────────────────────────────────────────────┐
       │            MCP Client Layer                     │
       │     (Anthropic Claude SDK native MCP)           │
       └────────┬───────────────┬───────────────┬───────┘
                │               │               │
                ▼               ▼               ▼
       ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
       │ Swiggy       │ │ Swiggy Food  │ │ Swiggy       │
       │ Instamart    │ │ MCP          │ │ Dineout MCP  │
       │ MCP          │ │ (bulk        │ │ (pre-wedding │
       │ (DIY, water, │ │  catered     │ │  family meet │
       │  bulk atta/  │ │  daily       │ │  dinners,    │
       │  dal, decor) │ │  events)     │ │  rehearsal)  │
       └──────────────┘ └──────────────┘ └──────────────┘
```

### Key components

**Wedding Plan Builder.** Onboarding flow that turns unstructured wedding-family chaos into a structured 7-day plan. Inputs via conversational WhatsApp: *"When is the wedding? How many events? Where is each? How many people per event? Any dietary constraints per side?"* Output: a JSON wedding-plan object that is the agent's source of truth.

**Event Calendar.** 7-day grid × events × venues × target headcount × confirmed/pending/draft status. Rendered to the host as a live dashboard.

**Bulk Quantity Calculator.** Classical Indian wedding catering math: average main-course portions per guest (Punjabi: 1.3x standard; Gujarati: 1.1x lighter; South Indian: 1.5x for rice-heavy sadhya), appetiser-to-main ratio, dessert coverage (mithai per head by region), liquid buffer (20% wastage norm).

**Multi-Venue Dispatcher.** The Mehendi farmhouse is 14km from the Sangeet hotel is 8km from the reception venue. Each delivery window must be venue-routed. Instamart bulk atta delivered to the bride's uncle's house, Food catering delivered to the farmhouse for Mehendi, Dineout booking at a downtown hotel for the family meet-up dinner.

**Guest List Dietary Solver.** `total × (veg_pct, nonveg_pct, jain_pct, gluten_free_pct, kids_pct)` → per-event menu composition that satisfies ratios with dish-level quantity assignments.

**Agent Runtime.** Stateful across the 6-week pre-wedding window. Daily check-in message to the host at 9am (*"Today: Sangeet starter tasting, mithai confirmation from Haldiram's Jaipur, atta delivery to farmhouse. Proceed?"*). Three MCP servers registered simultaneously.

---

## MCP tool usage plan

This is the only idea that uses all three servers.

### Swiggy Dineout MCP — pre-wedding family meet-ups

| Tool | When called |
|---|---|
| `search_restaurants_dineout` | Find venues for the ~5 family meet-up dinners in the 2 weeks leading up |
| `get_restaurant_details` | Filter by private-dining availability, parking, group-size friendliness |
| `get_available_slots` | Match to dates when both families are available |
| `book_table` | Execute reservation |

### Swiggy Food MCP — bulk-catered daily events

| Tool | When called |
|---|---|
| `search_restaurants` | Find catering-grade outlets that handle bulk (>30 orders) |
| `get_restaurant_menu` | Filter by event theme (sattvic for Haldi, finger food for Mehendi) |
| `search_menu` | Look up specific dishes across regional specialists (chaat from Delhi, mithai from Kolkata) |
| `update_food_cart` | Build the bulk cart, quantities from the calculator |
| `place_food_order` | Execute with time-of-day delivery slot |
| `track_food_order` | Live tracking during the event day — critical |

### Swiggy Instamart MCP — DIY, bulk staples, venue essentials

| Tool | When called |
|---|---|
| `search_products` | Bulk atta 50kg, bulk dal 20kg, bottled water 500-count, fresh flowers, edible decor |
| `update_cart` | Add per venue destination |
| `checkout` | Execute per-venue Instamart order |
| `track_order` | Ensure delivery before event setup |

### Example all-three-server flow for "Plan our whole wedding week"

```
Day 0 (onboarding):
   → Host provides events, venues, guest counts, dietary split, budget
   → Plan Builder emits canonical plan JSON

Week -2:
1. Dineout MCP: search_restaurants_dineout(city="Jaipur", private_dining=true)
2. Dineout MCP: get_restaurant_details(top 5)
3. Dineout MCP: get_available_slots(candidates, dates=[bride-family-meets])
4. Propose: "Family meet dinner for 14 people on Fri 18th at Suvarna Mahal,
   private room, 7:30pm. Book?"
5. On confirm → book_table
   (Repeat for rehearsal dinner, groom-side intro, etc.)

Day -1 (Mehendi eve):
6. Instamart MCP: search_products("marigold flowers 5kg", "bottled water 500ml x100",
   "disposable plates 200")
7. Instamart MCP: update_cart + deliver to farmhouse address
8. Food MCP: get_restaurant_menu(finger-food caterer shortlisted 2 weeks prior)
9. Food MCP: update_food_cart(
     80 guests × finger food ratio,
     split 70% veg 30% nonveg,
     time slot 3pm-7pm
   )

Day 0 (Mehendi):
10. Food MCP: place_food_order(deliver to farmhouse by 3pm)
11. Food MCP: track_food_order with live WhatsApp updates to host

Day +2 (Bidai breakfast):
12. Food MCP: search_restaurants(cuisine="north indian breakfast",
       pincode=venue, bulk_order=true)
13. Food MCP: update_food_cart → place_food_order for 8am delivery

Throughout:
14. Daily 9am check-in on WhatsApp: "Today's confirmed orders, pending
    decisions, over-budget warnings."
15. Budget-burn tracker maintained across all three servers in one view.
```

This is the single use case that proves MCP composition works at scale.

---

## The hard parts

### 1. Bulk quantity math that doesn't under- or over-order

**Problem:** 80-guest Mehendi finger food is not 8× the 10-person cart. It's 8× × 1.2 buffer × 1.3 Punjabi-coverage-factor × 70/30 veg-nonveg split per dish × sub-dish-level ratio (e.g., paneer tikka : hara bhara kabab = 60:40 within veg starters). Under-order → panic and family shame. Over-order → ₹40K in wasted food.

**Approach:**
- Ground-truth dataset: 200 past Indian weddings (sourced from wedding planners as anonymised consultation input) with actual per-head quantities served
- Region-weighted coefficients: Punjabi, Gujarati, South Indian, Marwari, Bengali, UP base rates
- Event-specific multipliers (Sangeet cocktail: appetiser-heavy, reception: main-heavy)
- Conservative buffer defaults (20% overage) with explicit override for budget-tight hosts
- Show the math: *"Ordering 110 paneer tikka pieces = 80 guests × 1.2 buffer × 1.15 Punjabi factor. Accept?"*

### 2. Multi-venue, multi-time-window delivery coordination

**Problem:** Six events × three venues × strict time windows (Mehendi snacks must land by 2:45pm for a 3pm event, Sangeet bar food staggered across 6:30pm / 8pm / 10pm, reception at 8pm sharp). Delivery failures cascade.

**Approach:**
- Per-event delivery window encoded in the plan JSON with hard start/end
- Staggered order placement timed backward from required-landed-by
- Cross-checked with restaurant avg prep+delivery time for that pincode
- Live-tracking with explicit escalation: if an order slips >10 min past window, agent alerts host with "we have a problem, options are X/Y"

### 3. Guest-list dietary split at scale

**Problem:** "350 guests, roughly 65% veg, 30% non-veg, 5% Jain, 3 gluten-intolerant aunties we know by name, kids under 10 get a separate menu" is not a dropdown.

**Approach:**
- Canonical guest-list schema: `count`, `side` (bride/groom), `dietary` (veg/nv/jain/vegan/custom), `named_exceptions` (list of individual accommodations)
- Per-event menu solver computes per-dish quantities from the split
- Named-exception handler: specific auntie's gluten-free thali assigned to specific table, flagged to service
- Override: host can lock a dish quantity manually; solver re-allocates the rest

### 4. Stake + money safety at wedding-scale

**Problem:** A single mis-placed bulk order is a five-figure rupee disaster. The user is exhausted. Voice ambiguity is a real risk.

**Approach:**
- Every bulk order (>₹5,000) requires an explicit typed confirmation, never voice-only
- Two-person confirmation option: host + a nominated family co-signer for orders >₹20,000
- 24-hour look-ahead: bulk orders shown in a daily digest the evening before, not placed on same-day impulse
- Full audit log visible to host and co-signer, exportable for post-wedding settlement
- Hard cap per order configurable by host during onboarding

---

## 4-week solo-dev demo plan

### Week 1 — Plan builder + onboarding
- [ ] Next.js host dashboard + auth (web)
- [ ] WhatsApp Cloud API + group-bot setup
- [ ] Onboarding conversational flow → canonical plan JSON
- [ ] Postgres schema for wedding, events, guest-list, dietary-split
- [ ] Event calendar rendering on dashboard

### Week 2 — Dineout + Food MCP (two of three)
- [ ] Swiggy Dineout MCP: family meet-up booking flow
- [ ] Swiggy Food MCP: bulk-order flow with quantity calculator v1
- [ ] Guest-list dietary solver → per-dish quantities
- [ ] Explicit confirmation step for any order >₹5,000

### Week 3 — Instamart MCP + all-three chaining
- [ ] Swiggy Instamart MCP: multi-venue DIY + staples flow
- [ ] Single-intent "plan Mehendi day" flow spanning Food + Instamart
- [ ] Multi-venue dispatcher (address-per-order)
- [ ] Live order tracking + WhatsApp status updates

### Week 4 — Full 7-day demo + polish
- [ ] End-to-end 7-day wedding simulation (test wedding with 12-person guest count)
- [ ] Daily 9am check-in digest
- [ ] Budget burn tracker across 3 servers
- [ ] Demo video: Anjali-archetype user plans a Jaipur wedding from scratch
- [ ] Architecture one-pager highlighting the all-three-server composition

### Stretch (v2)
- Wedding planner white-label mode (they bring their clients)
- Shaadi.com / WeddingWire integration
- Post-wedding settlement view (receipts, split between families, GST-ready export)
- International guest gifting (groom-family sends mithai to out-of-town relatives)

---

## Naming & branding

- **Wedding Week** — descriptive and unmissable. Anglicised is fine because the target user is the English-literate family coordinator, not the grandparent.
- Alternative name: *Shaadi Sabha* (शादी सभा, "wedding gathering / assembly"). Softer, more Hindi-forward. Possibly v2 brand once user base extends into Tier-2 wedding markets.
- Tagline candidate: *"Saat din, ek plan, zero stress."* ("Seven days, one plan, zero stress.")
- English tagline: *"The wedding week, orchestrated."*
- Positioning: the food operations layer under the wedding planner, not a competitor to wedding planners. Planners are potential channel partners, not targets.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target weddings in first 6 months | 40-60 (wedding season Nov-Feb is the window) |
| Average GMV per wedding | ₹2.5L-₹6L across Food + Instamart + Dineout |
| Average orders per wedding | 25-35 across 6-8 weeks of pre-wedding + event week |
| MCP server distribution | ~55% Food GMV, ~25% Instamart, ~20% Dineout |
| Gross retention | Not the right metric — weddings are one-time events. Referral rate is: target ≥ 2 per wedding (siblings, cousins) |
| Seasonality | Bimodal: Nov-Feb primary, Apr-Jun secondary. Aug = low |
| Monetisation intent | Free during program; premium tier ₹9,999 flat fee for weddings >₹5L, post-program |

---

## What Swiggy gets from featuring this

- The only product demo that shows all three MCP servers chained in a single intent — the flagship MCP-composition showcase
- Entry into the ₹4 lakh-crore Indian wedding market (13M weddings/year) — a category Swiggy is not currently a recognised player in
- Highest per-session GMV on the bench by an order of magnitude
- A seasonal-spike narrative (Nov-Feb) that aligns with Swiggy's own marketing calendar
- A natural B2B layer (wedding planners) as a Swiggy for Business upsell
- Marketing content that photographs beautifully (the Mehendi farmhouse, the Sangeet stage, the reception) — ideal for a Swiggy-Diwali-wedding-season campaign

---

## If Swiggy pushes back

**"4 weeks is aggressive for all three MCP servers."**
→ Correct — the 4-week demo ships a simplified wedding (12-guest test run, 3 events, 2 venues) that touches all three servers end-to-end. Full production scaling (100-guest Punjabi wedding with 6 events across 3 venues) is the v2 roadmap. The demo proves composition works; scale is a tuning problem, not an architecture problem.

**"Too high-stakes — what if we cause a wedding-day disaster?"**
→ Every bulk order has hard confirmation. Two-person sign-off for orders >₹20K. No same-day impulse placements for big-ticket catering — minimum 24h look-ahead. Live tracking with early-warning escalation. First-ten-weddings are manually monitored by me personally before any autonomy is loosened. Risk surface is smaller than a typical Swiggy catering order today, not larger.

**"Caterers, not Swiggy restaurants, handle real Indian weddings."**
→ Yes, for the ₹20-lakh-plus weddings. For the ₹2-6L weddings (which are the volume majority — lakhs of weddings a year), families already assemble catering from Swiggy-listed restaurants, mithai shops, chaat specialists, DIY Instamart runs. We are not replacing caterers; we are orchestrating the long tail of weddings that caterers never touch. Caterer partnerships are a v2 distribution channel, not a threat.

**"Seasonality makes this hard to monetise year-round."**
→ True — the Nov-Feb window is the primary. Secondary Apr-Jun window covers another 25%. Aug-Oct is slower. But the annualised GMV per live wedding is so high (₹2.5-6L) that 40 weddings a year = ₹1-2.4 crore GMV from a single solo-dev project. Seasonality is a feature, not a bug — it focuses the go-to-market to 4 months.
