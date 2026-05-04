# 07 — Hospital Food: Full Deep Dive

The under-served captive-user wedge. A coordination agent for the families sitting outside hospital wards, not the patients in them.

---

## The one-sentence pitch

**Hospital Food** is a WhatsApp agent that runs the round-the-clock food pipeline for a family with an admitted patient — parsing the doctor's diet sheet for the patient, ordering separate meals for the attendant and visitors, and routing every delivery to the correct ward entrance at the correct visiting hour, using Swiggy Food and Instamart MCP in tandem.

---

## The 90-second pitch

A hospital admission in India is a three-to-seven day food logistics crisis nobody planned for. The patient is on a doctor-prescribed diet (low-sodium post-cardiac, soft-diet post-surgery, renal-safe, diabetic). The attendant sleeping on the chair next to the bed needs three meals a day they haven't thought about. A rotating cast of relatives shows up during visiting hours and someone has to feed them too. The hospital canteen is either closed, expensive, or inedible. Swiggy works — but the family is ordering from four different phones, confusing the ward security about which order is for whom, missing visiting-hour windows, and repeatedly violating the patient's diet sheet because nobody actually read it carefully at 11pm.

Hospital Food is the agent that owns this mess for the length of stay. On admission, one family member forwards a photo of the diet sheet and the hospital name. The agent parses "low-sodium, no fried, 1500ml fluid restriction, soft consistency" into hard menu filters. It learns the ward (Cardiac-ICU Room 302, back entrance after 7pm). It takes a roster — "Papa (patient), Mummy (attendant), Rohan and Priya visiting tonight" — and schedules meals accordingly. At 7:45pm: *"Papa's khichdi from Udupi Ruchi reaching Gate 3 at 8:10. Mummy's thali from Punjabi Rasoi reaching same gate 8:15. Want me to add something for Rohan and Priya before they arrive?"*

This is not a voice agent and not a grandmother agent. This is an ops agent for a family in crisis mode, on the single channel (WhatsApp) that works at 2am in a hospital waiting area. It chains Food for the meals and Instamart for the emergency auxiliary runs — water bottles, fresh fruit, toothbrush the attendant forgot, phone charger — that every admitted family needs twice a day.

The moment this works once, the family tells every relative who has ever been hospitalised about it. That's the distribution loop.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Hospital Food scores |
|---|---|
| MCP composition | ✔ Food primary + Instamart auxiliary, chained per day |
| Agent architecture | ✔ Stay-scoped memory + diet constraint solver + ward routing logic |
| Hard sub-problem | ✔ Diet-sheet OCR/parse, ward-level delivery heuristics, multi-attendant scheduling |
| Specific user | ✔ Families with an admitted member, Day 1 of a 4-day stay |
| Distribution hypothesis | ✔ Caregiver communities + hospital partnerships + organic WhatsApp forwards |
| Compounding usage | ✔ Inside a single stay: 15+ orders across 5 days |
| India-depth | ✔ Indian hospital-visitor culture, diet-sheet conventions, ward-entry norms |
| Banned-list clean | ✔ No aggregation, no hospital-data scraping, no competitive intel |

---

## Target user (persona)

**"Rohan Deshmukh, 34, Pune."** His father was admitted to Ruby Hall Clinic, Cardiac Care Unit, three days ago. Rohan drove from Mumbai and has not slept in his own bed since. His mother is the primary attendant, sitting outside the ICU from 6am to 10pm. His younger sister is flying in from Hyderabad tomorrow evening. The diet sheet clipped to the bed reads "DASH diet, no salt added, soft mechanical, 1.5L fluid restriction" and he has already ordered dal-makhani twice not realising it's 900mg sodium per serving.

He has 40+ unread WhatsApp messages from relatives asking *"khaane ka kya kiya?"* He is coordinating meal orders from his phone, his mother's phone, and his sister's phone. The canteen closed at 8pm. It is now 10:30pm, his mother hasn't eaten since noon, and he is trying to find something open that can deliver to the correct hospital gate — the main gate is closed after 9pm, night entry is via the emergency ramp at the back.

This is the moment Hospital Food earns a customer for life.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    User Channel                               │
│           WhatsApp Cloud API  (primary surface)               │
│           Optional phone fallback via Twilio                  │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
      ┌────────────────────────────────────────────┐
      │      Intake & Context Layer                 │
      │  • Diet-sheet photo → Vision OCR            │
      │  • Hospital lookup (name → gate/ward DB)    │
      │  • Roster builder (who's here, who's coming)│
      └──────────────────┬─────────────────────────┘
                         │
                         ▼
      ┌────────────────────────────────────────────┐
      │         Agent Runtime                       │
      │  Claude Sonnet 4.6 + MCP tool use           │
      │  Interleaved thinking for multi-order plan  │
      │  Stay-scoped session (auto-archives at      │
      │  discharge or 10 days)                      │
      └──────────────────┬─────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
 ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
 │ Diet         │ │ Ward Routing │ │ Roster &     │
 │ Constraint   │ │ Heuristics   │ │ Schedule     │
 │ Parser       │ │ (gate, hour, │ │ (attendants, │
 │ (OCR +       │ │  security    │ │ visiting     │
 │  medical KB) │ │  rule table) │ │ hour grid)   │
 └──────────────┘ └──────────────┘ └──────────────┘
                         │
                         ▼
      ┌────────────────────────────────────────────┐
      │         MCP Client Layer                    │
      │  (Anthropic Claude SDK native MCP)          │
      └─────────┬───────────────────┬──────────────┘
                │                   │
                ▼                   ▼
       ┌────────────────┐  ┌────────────────┐
       │ Swiggy Food    │  │ Swiggy         │
       │ MCP            │  │ Instamart MCP  │
       │ (primary —     │  │ (auxiliary —   │
       │  all meals)    │  │  water, fruit, │
       │                │  │  toiletries)   │
       └────────────────┘  └────────────────┘
```

### Key components

**Intake & Context Layer.** Three onboarding moments: (1) photo of the diet sheet → structured diet constraints, (2) hospital name → ward and gate lookup, (3) roster — who is currently there as attendant, who is visiting when. The agent collects all three in under two minutes of WhatsApp chat.

**Diet Constraint Parser.** Indian hospital diet sheets follow conventions (DASH, renal, diabetic, post-op soft, NBM, clear-fluid, full-fluid). A vision model (Claude Sonnet 4.6 multimodal) reads the photo and maps to a canonical constraint schema: `sodium_mg_max`, `fluid_ml_day`, `consistency`, `forbidden_list`, `required_list`. The schema then becomes a hard filter on every `get_restaurant_menu` response.

**Ward Routing Heuristics.** A small manually-curated knowledge base for the top 40 Tier-1 hospitals. Each entry: main gate address, alternate after-hours gate, ward-to-entrance mapping, security rule ("delivery must hand over at reception, cannot enter"). Scales via crowd-sourced additions from each new family onboarded.

**Roster & Schedule.** A living list of who is present and who is expected. Visiting hours (usually 5–7pm in Indian hospitals) drive the meal timing. The agent batches orders so everyone's food arrives in one delivery window, reducing ward disturbance.

**Agent Runtime.** Stay-scoped session. Memory auto-archives on discharge. Zero long-term PII retention beyond an anonymised stay record for product analytics.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Filter for diet-compatible + open-at-this-hour + delivering-to-hospital-pincode |
| `get_restaurant_menu` | Score every item against the diet constraint schema |
| `search_menu` | Look up a specific prescribed dish (e.g., "khichdi") across restaurants |
| `update_food_cart` | Build per-person cart (patient, attendant, visitors) |
| `get_food_cart` | Final confirmation with item-to-person mapping shown back |
| `place_food_order` | Execute after explicit "confirm" |
| `track_food_order` | Real-time ETA for ward-gate coordination |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Water bottles, fresh fruit, ORS, tissues, phone charger, toothbrush |
| `update_cart` | Add all auxiliary items |
| `checkout` | Execute the Instamart run (usually 1-2× per day during stay) |
| `track_order` | Delivery status |

### Example chained flow for "Mummy hasn't eaten, what's open, also we need water and bananas"

```
1. Roster check: "Mummy" = attendant, no diet restriction on attendants
2. Time check: 10:42pm, most veg restaurants closed
3. Hospital check: Ruby Hall, Pune. After 9pm = emergency ramp gate
4. Food MCP: search_restaurants(
      pincode="411001",
      open_now=true,
      cuisine=["North Indian","South Indian"],
      veg=true
   )
5. Top 3 results scored for attendant-appropriate (hearty, reheatable)
6. Food MCP: get_restaurant_menu(best match) → propose thali
7. Instamart MCP: search_products("1L bottled water")
8. Instamart MCP: search_products("bananas")
9. Instamart MCP: update_cart(water x6, bananas x1 dozen)
10. Present combined plan on WhatsApp:
    "Punjabi Rasoi thali ₹320 → emergency ramp gate, ETA 11:05pm.
     Instamart water + bananas → same gate, ETA 11:20pm.
     Confirm both?"
11. On "confirm" → place_food_order + checkout (Instamart)
12. Auto-message when driver is 2 min out: "Bhaiya neeche aa rahe hain,
    Gate 3 pe lijiye."
```

The value isn't the orders — it's that Rohan didn't have to think about any of it.

---

## The hard parts

### 1. Diet-sheet OCR + medical constraint extraction

**Problem:** Hospital diet sheets are handwritten by ward nurses, doctor-signed, in shorthand ("Na⁺ restrict 2g", "NPO after midnight", "full fluid → soft"). Every hospital writes them differently. Parsing wrong = the patient eats something they shouldn't.

**Approach:**
- Claude Sonnet 4.6 multimodal vision with a structured extraction prompt → canonical JSON schema
- Conservative default: when parsing confidence < 0.9, show the parsed rules back to the family for confirmation before any order
- Cross-check with a curated medical KB (DASH sodium targets, renal diet protein limits, diabetic GI ranges)
- Explicit failsafe: if the diet sheet includes "NPO" or "NBM" (nothing by mouth), agent hard-blocks all patient-line orders and tells the family

### 2. Ward-level delivery routing

**Problem:** Swiggy delivers to a pincode. A hospital has 6 gates, 4 of which close after different hours, and ward rules that force hand-off at reception. The delivery partner has no idea.

**Approach:**
- Curated hospital KB (top 40 hospitals: gate name, hours, security rule, nearest landmark)
- Every order message to Swiggy includes explicit instructions in the order note: *"Ruby Hall Clinic — use EMERGENCY RAMP gate (opposite Hotel Meridien) after 9pm. Call on arrival, attendant will come down."*
- Post-order WhatsApp to the family with the driver's number pre-routed: *"Driver Ramesh is 2 min away — he'll call, please pick up from Gate 3."*
- Crowd-source growth: every new family adds or confirms their hospital's gate rule; agent learns

### 3. Multi-attendant, multi-visitor scheduling

**Problem:** The patient eats at 1pm, 6pm. The attendant eats when the patient is sleeping. Visitors arrive during the 5–7pm window. Three carts, three delivery times, one payment source.

**Approach:**
- Roster model: each person has `role`, `present_from`, `present_until`, `diet`
- Visiting-hour heuristic: default 5–7pm, overridden per hospital KB
- Batch optimiser: combine orders from the same restaurant and same delivery window to reduce cost and ward disturbance
- Separate UPI split (optional v2) — but v1 defaults to one payer

### 4. Money-moving safety in a stressed context

**Problem:** A family in hospital crisis is exhausted and distracted. A misunderstood voice note turning into a ₹2000 wrong order is a disaster.

**Approach:**
- Every order has a plaintext confirmation step with item-by-item and person-by-person breakdown
- No order placed without an explicit "confirm" (voice: clear "haan"; text: typed confirm/yes/haan)
- First-48-hours cap: ₹1500/order until family has confirmed 3 successful deliveries
- Audit log visible to any family member on the thread

---

## 4-week solo-dev demo plan

### Week 1 — Intake foundation
- [ ] WhatsApp Cloud API project + verified number
- [ ] Claude SDK + MCP client skeleton
- [ ] Diet-sheet photo OCR pipeline (Claude Sonnet 4.6 multimodal)
- [ ] Canonical diet-constraint JSON schema + validation
- [ ] Hospital KB seeded with 10 Pune/Mumbai hospitals

### Week 2 — Food MCP + patient meal flow
- [ ] Swiggy Food MCP wired
- [ ] Diet-constraint → menu filter pipeline
- [ ] Single-order flow: photo of diet sheet → recommended meal → confirm → place
- [ ] Ward-specific order-note generation
- [ ] Hard-block for NPO/NBM patients

### Week 3 — Multi-person roster + Instamart
- [ ] Roster model in Postgres (stay-scoped)
- [ ] Multi-cart batching for patient + attendant + visitors
- [ ] Swiggy Instamart MCP wired for water/fruit/toiletries
- [ ] Visiting-hour scheduler
- [ ] 20 more hospitals added to the KB

### Week 4 — Polish + demo video
- [ ] Delivery-driver coordination (auto-message to family with driver number + gate instructions)
- [ ] Stay lifecycle (admission → daily use → discharge → session archive)
- [ ] Demo video: simulated 3-day stay — Day 1 admission through Day 3 discharge
- [ ] One-pager for Swiggy review with real diet-sheet photo redacted

### Stretch (v2)
- Direct hospital partnerships (pre-populated ward/gate rules)
- Medical-society endorsement (Indian Medical Association dietitians)
- Insurance-integrated billing for TPA-covered stays

---

## Naming & branding

- **Hospital Food** — deliberately functional. The user is in crisis mode and has no patience for cute product names. The utility is the brand.
- Alternative internal names considered: *Sahayak* (सहायक, "helper") for a softer feel. May A/B test once onboarded.
- Tagline candidate: *"Khaane ki chinta chhodiye. Hum sambhal lenge."* ("Leave the food worry to us. We'll handle it.")
- Positioning: **not** a patient-engagement app, **not** a hospital vendor. It is the family's ops agent. Zero clinical claims — it does not replace the dietitian, it executes what the dietitian wrote.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target stays supported in first 90 days | 200 stays across 5 hospitals |
| Average orders per stay | 12-18 (3-5 day average stay × 3-4 orders/day) |
| Food : Instamart split | 70 : 30 by order count, 80 : 20 by GMV |
| Retention hypothesis | Every supported family is a permanent Swiggy loyalist; 80% recommend to one family per year |
| D-plus-90 reactivation | Not the right metric — use "referrals per stay" instead (target ≥ 1.5) |
| Monetisation intent | Free during program; hospital-partnership SaaS tier for ward-level analytics, post-program |

---

## What Swiggy gets from featuring this

- A demo video with genuine emotional weight: a son feeding his hospitalised father the right food at the right time
- A new Swiggy use case (high-urgency coordination) that no food app has owned
- A B2B2C beachhead: hospital partnership deck writes itself
- Captive high-GMV user (average hospital stay order volume > typical household week)
- ESG and healthcare-narrative value that Tier-2/3 cities care about

---

## If Swiggy pushes back

**"Healthcare is regulated. Are we going to take on liability for diet-sheet parsing errors?"**
→ The product does not replace the dietitian; it reads what the dietitian already wrote and filters the menu. Every diet parse is confirmed by the family before any order. No clinical claim, no prescription, no medical device. Same liability posture as Swiggy today when a user orders something they're allergic to — user confirms before placing.

**"Small TAM — how many families are in hospitals at once?"**
→ India has ~3.5M hospital admissions/month across private hospitals alone. Average stay 3-4 days. Average family touches this 2-3× per decade. In any given week the addressable user base is 400K+ stays. The demographic is not small — it is just event-driven.

**"Why won't hospitals build this themselves with their canteen?"**
→ Hospital canteens are the problem, not the solution. Families actively route around them because of limited hours, limited menu, poor quality. Swiggy already has the catalog, the delivery network, the auth flow. We are the missing coordination layer.

**"Couldn't the family just order on the app like any other order?"**
→ The app works fine for one person ordering one meal. It breaks for a family ordering 18 meals over 4 days across 4 people with a diet sheet and a ward address. That's not a UI problem — it's an agent problem, and it's exactly what MCP makes tractable.
