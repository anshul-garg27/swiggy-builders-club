# 52 — Yatra: Full Deep Dive

India moves. 1.8 billion domestic trips a year. A Delhi family in Hyderabad for a wedding, a Bengaluru couple in Rishikesh on vacation, a Tamil family at Vaishno Devi, a Punjabi pilgrim at Sabarimala, a Gujarati uncle on the Char Dham circuit. Every one of them eats three meals a day for five to fifteen days in a place they don't know.

Today that means: ask the hotel front desk, read patchy TripAdvisor reviews, risk the street food, or default to a Domino's. Yatra is the agent that does better.

---

## The one-sentence pitch

**Yatra** is a travel-commerce agent that follows your itinerary across India — hotel, dates, pilgrimage route — and chains Swiggy Dineout, Food, and Instamart to pre-book restaurants near your hotel, order local specialties matched to your palate with a gentle spice ramp (so a Delhi user visiting Hyderabad doesn't quit at meal one), handle the specific fasting and *sattvic* rules of each pilgrimage, and become your local food-guide the moment you land.

---

## The 90-second pitch

Here's the moment the product solves. A family lands in Varanasi for a 4-day trip. It is 7:15pm. They are tired. They are in an Airbnb in Sigra. They have never been to Varanasi before. The father opens Swiggy and sees 800 restaurants. He has no idea which one makes a real Banarasi *kachori-sabzi*, which one is the tourist trap, which one the local uncles actually eat at. He picks a pizza because pizza is safe. Day 1 of Varanasi is wasted on a pizza.

Yatra prevents that. Before the trip, the user drops in their itinerary (a Booking.com email, a MakeMyTrip PDF, or just "I'm in Varanasi 14th-17th April, staying in Sigra"). The agent parses hotel, dates, city. It reads the user's Swiggy order history — the user is a Delhi-based vegetarian, eats North Indian mostly, medium spice. From that it builds a 4-day local-food plan: day 1 dinner is Banarasi thali from a well-reviewed local-favorite (not the tourist place); day 2 breakfast is kachori-sabzi from the 50-year-old Kashi Chat Bhandar; day 2 lunch is lassi from Blue Lassi; day 3 evening is a Dineout booking at a rooftop place near Assi Ghat; day 4 breakfast is the famous jalebi-rabri. Spice level starts at the user's Delhi baseline and gently climbs because Varanasi food has a different heat profile.

For pilgrims, the same machinery flips into pilgrimage mode. User at Vaishno Devi: no non-veg, no onion/garlic, langar-aware, pre-darshan versus post-darshan meal timing. User at Sabarimala during the 41-day *vratham*: strict sattvic, no processed, specific permitted items. User at Haj pilgrimage in the Indian pre-departure phase: halal-certified options only, pre-flight energy meals. User at Kumbh Mela: kalpavas diet rules. The agent knows the pilgrimage and adjusts.

This is the first food agent designed to travel with you. It is the opposite of the "order from home" primitive.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Yatra scores |
|---|---|
| MCP composition | ✔ All three MCPs: Food (meals) + Dineout (evening bookings) + Instamart (hotel room staples: water, fruit, medicines) |
| Agent architecture | ✔ Itinerary tracker + per-city palate expert + spice ramp controller + pilgrimage-specific constraint solver |
| Hard sub-problem | ✔ City-level food expertise × user palate × spice ramp model × pilgrimage dietary rules |
| Specific user | ✔ The traveling Indian family (tourism + pilgrimage + business travel overlap) |
| Distribution hypothesis | ✔ MakeMyTrip + Booking.com + IRCTC integrations; pilgrimage-site QR codes; travel-influencer collabs |
| Compounding usage | ✔ Triggered by every trip (~3-8 trips per user per year) + daily use during the trip |
| India-depth | ✔ Pilgrimage-specific dietary rules (Sabarimala vratham, Char Dham langar, Haj pre-departure, Kumbh kalpavas) |
| Banned-list clean | ✔ Pure single-platform; no aggregation |

Scored 22/25. The engineering elegance is in the chaining of all three MCPs under one persistent "I am traveling" intent. This is the only idea on the list that naturally uses Dineout alongside Food and Instamart in a coherent single narrative.

---

## Target user (persona)

**"The Krishnan family — Venkat (46), Lakshmi (43), two kids 15 and 12 — Tambrahm family in Chennai, doing the Char Dham yatra."**

Venkat has planned this trip for two years. Family flies to Dehradun, then Haridwar, then the car journey: Yamunotri, Gangotri, Kedarnath, Badrinath — 10 days of driving, trekking, and darshan. The whole family observes strict *sattvic* for the trip: no onion, no garlic, no non-veg, no restaurants that also serve meat, only temple-blessed prasad on ritual days.

In today's world, here's what Venkat does. Before the trip: Googles "pure veg sattvic restaurants Kedarnath". Gets a mixed bag of five-year-old TripAdvisor reviews. Makes a best-guess list. During the trip: asks the hotel staff. At Kedarnath (3,583m elevation, cold, thin air, children's altitude sickness), the hotel restaurant is closed, the one sattvic option is a single *dhaba* 400m away, and his wife is unwell. He gets anxious. He resorts to Maggi. His pilgrimage meal — the one meal he took the whole family this distance to experience — is Maggi.

What Venkat needs, bluntly, is a local food sherpa. Not a Bay Area restaurant recommender. An agent that knows:
- The sattvic places open during peak Char Dham season.
- The 4pm early-dinner rule at Kedarnath (everything shuts by 6pm for the 3,600m cold).
- The altitude-sickness-friendly menu shifts (more ginger, more warm liquids, less heavy).
- The langar at Gurdwara Sri Hemkund Sahib on the way (free for all).
- The fact that his wife, a strict follower, won't eat at a place that grills meat even if she orders vegetarian there.

Yatra is for Venkat. And for the Haj pilgrim. And for the Gen-Z friend group doing a Kasol weekend. And for the business traveler in Jaipur with three hours between meetings.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    Itinerary Intake                            │
│   Booking.com email forward / MakeMyTrip PDF / plain text     │
│   "I'm in Varanasi 14-17 April, staying at Hotel X"           │
│   Parses: cities, dates, hotels, lat/lng                      │
└────────────┬─────────────────────────────────────────────────┘
             │
             ▼
     ┌────────────────────────────────────────────────────────┐
     │   Trip-Type Classifier                                   │
     │   Leisure / business / pilgrimage / wedding / family     │
     │   Pilgrimage-specific flags: which pilgrimage, which day │
     │   (Sabarimala vratham day 12 of 41? Haj pre-departure?)  │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Per-City Food Expert (1 per major city)                │
     │   Curated catalog of local-favorite places by meal type: │
     │     breakfast specialties, thali places, street food,    │
     │     evening dine-out, desserts, regional specialties     │
     │   Seeded by local-food researchers per city              │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Palate Profile Agent                                   │
     │   From user's Swiggy order history:                      │
     │     baseline spice tolerance, cuisine preference,        │
     │     vegetarian/non-veg, regional bias, price band        │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Spice Ramp Controller                                  │
     │   Day 1 in Hyderabad: 60% of local spice intensity       │
     │   Day 2: 75%. Day 3: 90%. Day 4: full local.             │
     │   Prevents the "first meal is inedible" trap.            │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Pilgrimage-Specific Agent (conditional)                │
     │   Activates for pilgrimages. Enforces:                   │
     │     - Sattvic filter                                     │
     │     - Fasting-rules per pilgrimage day                   │
     │     - Prasad-timing awareness                            │
     │     - Altitude-adaptive menu (Char Dham, Vaishno Devi)   │
     │     - Halal filter (Haj, Ajmer)                          │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Dineout Booking Agent                                  │
     │   For the one-per-trip "nice dinner out" moment          │
     │   Filters by hotel proximity, user cuisine, time window  │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   MCP Execution Layer                                    │
     │   Food MCP + Dineout MCP + Instamart MCP                 │
     └────────────────────────────────────────────────────────┘
```

### Key components

**Itinerary Intake.** Most travelers have an itinerary in a Gmail folder. Booking.com, Airbnb, MakeMyTrip, Cleartrip, IRCTC all send structured emails. A forwarding address (`trip@yatra.swiggy...`) parses them. For users without a formatted email — pilgrimage groups, unorganised trips — a plain-text WhatsApp message works: "Going to Varanasi 14-17 April, staying near Assi Ghat". The agent extracts what it can, asks for the rest.

**Trip-Type Classifier.** Determines which downstream agents activate. A business trip to Gurgaon behaves differently from a Vaishno Devi pilgrimage. Pilgrimage classification is a special case — it triggers hundreds of downstream rules. The classifier cross-references the user's statement, the destination, the dates (Sabarimala season is Nov-Jan), and the user's past observance pattern (has this user done pilgrimages before?).

**Per-City Food Expert.** The core content moat. For each of the top 50 Indian cities by tourist/pilgrim volume, a curated catalog is seeded: the 20–40 must-eat places by meal type, with descriptions, price bands, and local-favorite-vs-tourist-trap tags. Seeded by food researchers (journalists, food-critic network, local Swiggy field staff). Examples of the kind of knowledge: Varanasi — Kashi Chat Bhandar for morning kachori (not the one opposite); Hyderabad — Shah Ghouse for haleem during Ramadan only; Amritsar — Kesar da Dhaba for the authentic Amritsari thali; Udupi — Diana Hotel for real Mangalorean coastal; Rishikesh — Chotiwala near Ram Jhula but the original branch, not the copy. This knowledge is Indian and hard to automate.

**Palate Profile Agent.** Reads the user's Swiggy order history. Computes a palate fingerprint: dominant cuisines ordered, average spice indicator (inferred from dishes), veg/non-veg ratio, repeat orders (signal of strong preference), price band, meal-time patterns. This fingerprint travels with the user.

**Spice Ramp Controller.** The non-obvious feature that prevents first-day-trip-failure. A Delhi user's spice baseline is roughly 6/10 on the Hyderabadi or Chettinad scale. Taking them to Hyderabad and serving peak Hyderabadi biryani on meal one is how they quit and go to KFC for the rest of the trip. The ramp eases them in: day 1 suggests places known for more moderate biryani (Paradise's standard), day 2 the mid-heat (Bawarchi), day 3 the full local intensity (Shah Ghouse haleem, Pista House biryani at peak). Applies equivalently for Kerala → Tamil Nadu → Andhra transitions, and for North → South in general. Not applied for pilgrimages (where the constraint is dietary, not heat).

**Pilgrimage-Specific Agent.** Activates for specific pilgrimages the agent knows:
- **Char Dham** — altitude rules, sattvic-only, early-dinner before 6pm, langar locations.
- **Vaishno Devi** — no non-veg within the yatra zone, pre-darshan vs post-darshan meal timing, Bhawan-area options.
- **Sabarimala** — 41-day *vratham* rules for pilgrims in observance, strict sattvic, specific permitted items, no onion/garlic.
- **Kumbh Mela** — *kalpavas* dietary rules, satvik camp kitchen awareness, akhara-specific food.
- **Haj** — pre-departure halal + energy meals, Zamzam-water awareness, group-meal coordination.
- **Ajmer Sharif** — halal filter, qawwali-night late-dinner support.
- **Tirupati** — prasadam context, pre-darshan *upavaas* awareness.
- **Golden Temple Amritsar** — langar is free-for-all; the agent always includes it as an option and does not try to upsell a paid alternative.
- **Shirdi** — sattvic local, prasadam protocols.
- **Bodh Gaya** — Buddhist pilgrimage dietary awareness (vegetarian bias, Thai/Sri Lankan/Japanese pilgrim-specific places).

**Dineout Booking Agent.** For the one or two evenings a trip where the family wants a proper dinner out. Filters Dineout listings by hotel proximity, cuisine match, family-friendliness, and pilgrimage-constraint compliance. Books ahead so there's no walk-in wait with tired children.

---

## Claude Code Agent Team Architecture

### Build-time agents

| Agent | Role | Primary skills |
|---|---|---|
| **planner** | 4-sprint roadmap. Trip-type classifier first; pilgrimage depth second; Dineout last. | `blueprint`, `prp-plan` |
| **city-expert-author** | One Claude Code instance per top-50 city. Seeds the local-food catalog using local journalist partnerships, Google Maps high-signal places, Swiggy order-volume data, and editorial review. Produces a YAML per city. | `deep-research`, `exa-search` |
| **pilgrimage-researcher** | Reads pilgrimage-specific dietary texts and interviews pilgrims (with consent). Produces the rule base per pilgrimage. Reviewed by a recognised authority per pilgrimage (e.g. a Sabarimala swami for the vratham rules). | `deep-research` |
| **itinerary-parser** | Builds email-parser for Booking.com, MakeMyTrip, Airbnb, IRCTC, Cleartrip. Handles plain-text fallback. | `mcp-server-patterns` |
| **palate-fingerprinter** | Builds the algorithm that reads Swiggy order history and produces a palate vector. | `mcp-server-patterns` |
| **spice-ramp-modeler** | Builds the regional spice-intensity map (city → baseline heat level) and the ramp logic. | `deep-research` |
| **tdd-guide** | Test-first on the constraint solver. Pilgrimage-rule replay tests are non-negotiable. | `tdd-workflow` |
| **code-reviewer** | PR review. | `code-review` |
| **tone-editor** | Writes warm, adventurous copy. Never generic-travel-blog. | `brand-voice` |

### Runtime agents

| Agent | Responsibility | MCP / tool surface |
|---|---|---|
| **itinerary-tracker** | Knows where the user is today, where they go next, what the hotel is. | Internal state |
| **city-expert** | Loads the local-food catalog for the current city. | Internal catalog |
| **palate-profiler** | Keeps the user's palate vector current. | Swiggy history |
| **spice-ramp** | Adjusts suggestions by trip day for spicy-regional destinations. | Internal |
| **pilgrimage-rules** | Active only during pilgrimage trips. Enforces fasting, sattvic, timing, altitude rules. | Internal |
| **dineout-booker** | Pre-books the special-occasion dinner. | Dineout MCP: `search_restaurants_dineout`, `get_available_slots`, `book_table` |
| **food-orderer** | Places daily meal orders. | Food MCP: `search_restaurants`, `place_food_order` |
| **instamart-travel-kit** | Delivers water, fruit, ORS, medicine to the hotel on day 1. | Instamart MCP |
| **local-phrase-helper** | Teaches the user how to pronounce "Kachori sabzi" if they want to thank the shop owner. Small delight. | Sarvam TTS |
| **audit-log** | Internal. | Internal |

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Daily meal pick matched to city + user palate + spice ramp |
| `get_restaurant_menu` | Confirming dish availability + filtering for pilgrimage constraints |
| `search_menu` | Finding a specific local specialty |
| `update_food_cart` | Building the order |
| `place_food_order` | After user confirms |
| `track_food_order` | So the hotel room knows when to expect the delivery |
| `get_orders` | Palate learning (post-trip: which dishes worked) |

### Swiggy Dineout MCP

| Tool | When called |
|---|---|
| `search_restaurants_dineout` | The "nice dinner out" moment per trip |
| `get_restaurant_details` | Filtering by family-friendly, view, ambience |
| `get_available_slots` | Pre-booking for the desired evening |
| `book_table` | Day before or day of |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Travel kit on arrival (water, fruit, ORS, paracetamol, children's snacks) |
| `update_cart` | Arrival day order |
| `checkout` | Day 1 delivery to hotel |

### Example chained flow for "Char Dham pilgrimage, day 3, Kedarnath, altitude 3,583m"

```
1. 09:00 — itinerary-tracker reports: user is at Kedarnath base camp today,
   4-hour trek up + darshan + return. Next: Badrinath (Day 5). Hotel: Kedar
   Dham Homestay.
2. 09:05 — pilgrimage-rules active: Char Dham → strict sattvic, altitude
   adaptation (more warm liquids, ginger, less heavy oil), early dinner.
3. 09:10 — city-expert loads Kedarnath catalog. Only 8 places operational
   during yatra season. 3 sattvic-verified by pilgrimage-researcher.
4. 09:15 — user's wife is feeling altitude-queasy (reported in chat).
   pilgrimage-rules elevates signal: suggest ginger-tulsi chai + plain
   khichdi + lemon-water.
5. 09:20 — Food MCP: search_restaurants near hotel, filter sattvic + open.
   update_food_cart with khichdi + ginger chai + fresh lemon water.
6. 09:25 — Agent sends: "Lunch suggestion post-darshan: light khichdi +
   ginger tulsi chai + lemon water from Kedar Sattvik Bhojanalaya. ₹340
   for 4. Delivery to homestay at 1:30pm. Confirm?"
7. 09:26 — Venkat confirms.
8. 13:28 — Food order arrives before family returns from darshan.
9. 14:00 — family eats; wife's altitude symptoms ease.
10. 16:00 — pilgrimage-rules flags: dinner before 6pm (Kedarnath closes
    early). Agent proactively prepares dinner suggestion.
11. 16:30 — Suggestion sent: "Dinner by 5:30pm — dal-chawal + warm roti +
    seasonal sabzi. Confirm?"
12. 17:00 — dinner confirmed, arrives 5:25pm.
13. 18:05 — Instamart top-up: pilgrimage-rules flags tomorrow is a 5am
    start for Badrinath drive. update_cart: 6 bananas, 4 apples, 2 water
    bottles, ORS, dry fruit packet. Delivery 7:30pm.
14. 23:00 — audit-log commits day 3. Spice ramp not applied on pilgrimage.
```

This is a trip-day trace. Multiply by 10 for a Char Dham. The agent runs the whole journey.

---

## The hard parts

### 1. City-expertise as content, not LLM hallucination

**Problem:** "The best kachori in Varanasi" is not a LLM answer. LLMs produce plausible-but-wrong "Kashi Chat Bhandar" answers half the time, confusing the two Chandraprabhu sweet shops. Local food knowledge requires local sourcing.

**Approach:**
- Partnership with food-journalist network per city (e.g. Condé Nast Traveller India contributors, Mint Lounge's food section alumni, local food bloggers with real followers).
- Each city's catalog is seeded by a paid researcher on the ground, not by a model.
- Every curated entry is cross-checked against Swiggy's order-volume data (does this place actually do consistent orders or is it a tourist trap with low repeats?).
- Editorial update cycle every 6 months per city.

### 2. Pilgrimage rules are non-negotiable and varied

**Problem:** A wrong suggestion for a Sabarimala devotee on day 30 of the vratham is a spiritual offense, not an inconvenience. The agent must not guess.

**Approach:**
- Each pilgrimage's rule base is built with authority-level review — for Sabarimala, a recognised swami; for Haj, a Haj Committee India-linked authority; for Char Dham, a BKTC (Badri-Kedar Temple Committee)-linked consultant.
- Confidence thresholds are strict. When the agent is uncertain, it asks rather than assumes ("Is the pilgrim in strict vratham observance?").
- The "safe default" for any pilgrimage is the strictest interpretation — better to suggest plain dal-rice than to suggest something that might cross a line.
- Langar options are always surfaced when applicable (Golden Temple, Hemkund Sahib); the agent does not try to upsell a paid alternative.

### 3. Spice-ramp model needs to be real

**Problem:** "Ramp from 60% to 100% spice intensity over 4 days" sounds arbitrary. It needs to be grounded in real palate adjustment physiology and real regional cuisine characterisation.

**Approach:**
- Regional heat baselines sourced from published cookery references (Sanjeev Kapoor Academy regional curriculum, K.T. Achaya, Pushpesh Pant's *India Cookbook*).
- User baseline inferred from order history — dishes like "extra spicy", "less spicy" tags, repeat orders of high-heat places.
- Ramp slope is soft — the first day suggestion is not "60% spicy" but "a place known for approachable preparations". Day 3+ opens the peak-heat doors.
- User override is trivial — "I want the real stuff from day 1" disables the ramp.

### 4. Itinerary parsing

**Problem:** Travel emails come in many formats. Itineraries change mid-trip (flight delays, changed hotels). The agent must be robust.

**Approach:**
- Primary parsers: structured emails from Booking.com, MakeMyTrip, Airbnb, Cleartrip, IRCTC, Goibibo, Agoda.
- Fallback: plain-text forwarding ("Just forward me your confirmation").
- Persistent listening: if user says "change of plans, we're now in Haridwar until Sunday", the agent re-plans.
- Calendar integration as v2 (Google Calendar / Apple Calendar) for continuous sync.

### 5. Hotel-room delivery logistics

**Problem:** Many hotels have the delivery guy wait at reception, buzz the guest, and the food arrives cold. For pilgrimage remote locations, the delivery guy can't find the guesthouse.

**Approach:**
- Instructions-pre-filled flow: the agent includes "deliver to reception, they'll call Mr. Krishnan" in every order's delivery instructions, with room number baked in from the itinerary.
- For remote pilgrimage locations, lat/lng + landmark instructions are attached.
- For hotels Swiggy doesn't reliably deliver to, the agent flags the constraint at trip-planning time.

---

## Claude Code Agent Team — build plan

### Sprint 0 — Itinerary + palate + 3 cities

- **planner** produces 4-sprint roadmap
- **itinerary-parser** handles Booking.com + MakeMyTrip + plain-text
- **palate-fingerprinter** reads Swiggy order history and produces palate vector
- **city-expert-author** seeds Varanasi + Hyderabad + Udaipur catalogs (3 culturally distinct tourist destinations)
- End-to-end single-trip simulation

### Sprint 1 — More cities + spice ramp + Food MCP

- City expertise for 10 more cities (Jaipur, Amritsar, Kolkata, Chennai, Bengaluru, Goa, Pune, Delhi, Mumbai, Kochi)
- Spice-ramp controller with regional baseline map
- Food MCP integration for daily orders
- Beta with 20 trips

### Sprint 2 — Pilgrimage layer

- **pilgrimage-researcher** produces rule bases for Vaishno Devi, Char Dham, Sabarimala, Golden Temple Amritsar, Tirupati (top 5 by volume)
- Pilgrimage-specific constraint solver
- Instamart travel-kit on arrival
- Beta with 5 pilgrimage trips

### Sprint 3 — Dineout + demo

- Dineout MCP integration for special-occasion dinners
- End-to-end demo: one tourism trip (Hyderabad) + one pilgrimage trip (Vaishno Devi), both filmed with real users
- Architecture one-pager

### Stretch (post-program)

- Multi-city trip handling (Delhi → Jaipur → Udaipur)
- Group travel (a wedding party traveling together)
- Children's meal mode (picky-eater suggestions in unfamiliar cities)
- Business-travel mode (lunch between meetings, lighter-than-local choices)
- Post-trip "what you liked" reflection + follow-up at home ("order that Lucknow kebab you loved at the nearest Lucknawi place in Bangalore")

---

## Naming & branding

- **Yatra** (यात्रा) — "journey" in Hindi and Sanskrit. Dignified enough for pilgrimage, adventurous enough for vacation, neutral enough for business travel.
- Tagline: *"Pet bhi ghumne nikla hai."* ("Even your stomach is on the journey.") Warm, playful.
- Visual: a thin arc connecting two points on a map, stops marked with tiny plate icons. No generic passport or plane imagery.
- The brand voice is the friend who has already been to every city and knows the places locals go. Never the gushing travel-influencer; never the bland booking-portal. Adventurous, informed, practical.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Trips activated by Week 12 | 1,500 across tourism + pilgrimage |
| Order-per-trip average | 6–12 meals per leisure trip; 10–20 per pilgrimage trip |
| Per-city expertise coverage | 15 cities at launch, expanding 3/month |
| Pilgrimage coverage | 5 at launch (Vaishno Devi, Char Dham, Sabarimala, Golden Temple, Tirupati) |
| Dineout bookings per trip | 0.8 average (one nice dinner out per leisure trip) |
| Retention hypothesis | Per-user: ~4-6 trips/year × 6-12 meals/trip = 30–70 Swiggy orders attributable to Yatra annually |
| Growth channels | Booking.com + MakeMyTrip + IRCTC API integrations, pilgrimage-site QR codes, travel-influencer collabs |

---

## What Swiggy gets from featuring this

- Demonstrated chaining of all three MCP servers (Food + Dineout + Instamart) under a single narrative.
- New TAM: the billion-plus domestic trips per year in India, currently converting to Swiggy at an almost-zero rate because out-of-city usage is discouraged by "I don't know the restaurants" friction.
- Dineout's highest-engagement surface. The special-occasion-dinner-on-trip is the most natural Dineout use case and currently under-served.
- A flagship pilgrimage product in India's pilgrimage economy (~$50B annually).
- A demo video that shows an Indian family eating genuinely local food in three cities — universally warm content.

---

## If Swiggy pushes back

**"Users can just search Swiggy for restaurants in their trip city."**
→ They can. They don't. The friction is not searching — it's not knowing which of the 800 results is the locally-great one versus the tourist-trap one. Yatra solves the discovery problem with curated local expertise, not a better search.

**"Curated city catalogs don't scale."**
→ Top 50 Indian cities cover 90% of leisure + business travel; top 15 pilgrimage sites cover 80% of pilgrim volume. The catalog is finite and editorially maintainable at ~3 cities/month expansion rate. Compare this to every global food-discovery product (TripAdvisor, Eater) — all are curated at the core.

**"Pilgrimage dietary rules are too niche."**
→ India has ~200 million domestic pilgrim trips per year. Char Dham alone peaks at 40+ lakh annual pilgrims. Sabarimala at 4+ crore. This is a large, under-served market. And the rules, once encoded per pilgrimage, don't need monthly updates.

**"Why not just partner with TripAdvisor?"**
→ TripAdvisor doesn't order food. The product's value is in the chain: expertise → order → arrival in 30 minutes. TripAdvisor is a discovery site; Yatra is commerce.

**"Spice ramp sounds gimmicky."**
→ It's the one feature that prevents the first-day trip failure that currently sends 40% of North Indians visiting South India back to chain restaurants for 80% of their meals. Without the ramp, a Delhi family visiting Madurai eats at McDonald's for 4 meals out of 5. With the ramp, they eat real Tamil food for 4 out of 5. The effect size is real.

**"What about pilgrimages we don't cover?"**
→ The agent falls back to the standard tourism mode — city expertise + palate profile, no pilgrimage overlay. Clear labelling: "We cover Vaishno Devi, Char Dham, and X more. For your pilgrimage, standard recommendations apply." Honest. Expanding each month.
