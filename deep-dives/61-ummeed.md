# 61 — Ummeed: Full Deep Dive

A food-security operations agent team for India's NGO community kitchens — Robin Hood Army, Akshaya Patra, Feeding India, Gurdwara langars — scaling the messy work of feeding millions of meals a day into a system that doesn't depend on a single exhausted volunteer.

---

## The one-sentence pitch

**Ummeed** is a multi-agent operations backbone for community kitchens: one agent suite per NGO, orchestrating daily demand forecasting, Instamart wholesale sourcing, volunteer-delivery coordination, donor-facing impact reporting, and grant-application drafting — so that Akshaya Patra's scale is available to every two-person local kitchen.

---

## The 90-second pitch

India serves over 30 million free meals a day through NGO kitchens, temple langars, mid-day-meal programs, and informal community rasois. Akshaya Patra alone does 2M meals every school day. Robin Hood Army has 14,000 volunteers across 400 cities rescuing surplus food. Feeding India reached 100M meals. Gurdwara langars feed anyone who walks in, everywhere, every day.

Nearly all of this runs on WhatsApp groups, Google Sheets, and the spectacular goodwill of one overworked coordinator per chapter. Demand forecasting is "whatever we had last Tuesday." Sourcing is phoning three wholesalers to check onion price. Delivery coordination is a volunteer in a WhatsApp group saying "I can do Andheri at 7." Donor reporting is a PDF put together on a Sunday evening. Grant applications are written by exhausted founders at 2am because none of this scales without funding.

Ummeed is an operations layer that works the same way a Swiggy restaurant runs a kitchen — but purpose-built for NGOs with no margin, no IT team, and no time. One agent suite per NGO kitchen. A demand-forecasting agent predicts how many meals to cook tomorrow using weather, holidays, school calendars, historical patterns, and the specific community (slum cluster, old-age home, railway station). A supply-sourcing agent pulls Instamart wholesale prices for the NGO's rice-dal-oil-vegetable basket, flags the best-priced combination for that day's cook, and negotiates bulk orders. A delivery-coordination agent matches volunteers and vehicles to meal-distribution points using a simple WhatsApp dialog in each volunteer's preferred language. A donor-reporting agent auto-generates impact reports every week — photos, meal counts, beneficiary stories — in the specific format each donor wants (CSR report templates, UN SDG indicators, annual reports). A grant-application agent drafts proposals for upcoming deadlines by filling templates with the NGO's real data.

This is not another donor-visibility app. It is the operational fabric that makes community kitchens run like a supply-chain instead of a heroic act of will.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Ummeed scores |
|---|---|
| MCP composition | ✔ Instamart (wholesale sourcing) + Food (surplus-rescue delivery routing) |
| Agent architecture | ✔ Five-agent suite per NGO, scaling to 1000s of kitchens |
| Hard sub-problem | ✔ Demand forecasting under uncertainty, volunteer scheduling, multilingual donor comms |
| Specific user | ✔ Community-kitchen coordinator, donor officers, volunteer leaders |
| Distribution hypothesis | ✔ Partnership with Robin Hood Army, Feeding India, Give India — one handshake unlocks 500+ chapters |
| Compounding usage | ✔ Daily use, daily logs, compounding donor reports |
| India-depth | ✔ Langars, ISKCON, Akshaya Patra, mid-day-meal, railway-station feeding — India-native ESG fabric |
| Banned-list clean | ✔ No competitive intel; Instamart used as wholesale sourcing, fully ecosystem-native |

---

## Target user (persona)

**"Meera Pillai, 34, Chennai."** Regional coordinator for Robin Hood Army Tamil Nadu. Manages 11 chapters across Chennai, Madurai, Coimbatore, Tiruchi. Each chapter has 30–80 active volunteers and feeds between 200 and 1,400 people on any given weekend. She also runs a small day job because Robin Hood Army is volunteer-led. Her typical Sunday morning starts at 5:40am, spent texting chapter leads: "Chennai Nungambakkam how many today? Madurai pickup from Anna Nagar wedding confirmed? Coimbatore truck issue resolved?"

She doesn't know how many meals her region will serve tomorrow until tonight. She doesn't know what Robin Hood Army's Tamil Nadu annual CSR report needs to look like until the audit team sends a template in April. She has never written a grant application because nobody taught her how. Her burnout is not a risk — it is an arrival time.

The second persona is **"Harish Agarwal, 58, Mumbai."** A CSR-lead donor writing cheques to three kitchens. He wants impact reports that are specific and verifiable. He doesn't want another PDF with stock photos. He wants to know that yesterday's cheque became 840 meals in Dharavi, with the cost-per-meal broken down by rice, dal, oil, labour.

The third persona is **"Sardar Jagtar Singh, 71, Amritsar."** Volunteer sevadar at a local gurdwara that runs a daily langar for ~600 people. He doesn't want software. He wants a WhatsApp number. He wants to say "kal 700 log aane vale hain" and have the ingredients organised.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                        User Channels                                  │
│   WhatsApp (primary) · Volunteer dashboard · Donor portal             │
│   Voice hotline in regional languages (Hindi, Tamil, Telugu, Bengali) │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ▼
            ┌────────────────────────────────────────────┐
            │         NGO Kitchen Orchestrator            │
            │   One per kitchen (2K+ at national scale)   │
            │   Daily cycle + event-driven triggers       │
            └────────────────────┬───────────────────────┘
                                 │
    ┌──────────────┬─────────────┼─────────────┬──────────────┐
    │              │             │             │              │
    ▼              ▼             ▼             ▼              ▼
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────────┐ ┌─────────────┐
│ Demand   │ │ Supply   │ │ Delivery │ │ Donor       │ │ Grant       │
│ Forecast │ │ Sourcing │ │ Coord.   │ │ Reporting   │ │ Application │
│ Agent    │ │ Agent    │ │ Agent    │ │ Agent       │ │ Writer Agent│
└─────┬────┘ └────┬─────┘ └─────┬────┘ └──────┬──────┘ └──────┬──────┘
      │           │             │              │               │
      └─────┬─────┴─────────────┴──────────────┴───────────────┘
            │
            ▼
   ┌──────────────────────────────────────┐
   │        Shared Memory Layer            │
   │ Postgres + pgvector + S3 (evidence)  │
   │ (beneficiary rolls, donor profiles)  │
   └──────────────────┬───────────────────┘
                      │
                      ▼
   ┌──────────────────────────────────────┐
   │          MCP Client Layer             │
   └──────────┬──────────────┬────────────┘
              │              │
              ▼              ▼
       ┌──────────────┐ ┌──────────────┐
       │ Instamart    │ │ Swiggy Food  │
       │ MCP          │ │ MCP          │
       │ (wholesale   │ │ (surplus-    │
       │  sourcing)   │ │  rescue)     │
       └──────────────┘ └──────────────┘
```

---

## Claude Code Agent Team Architecture

Ummeed's core claim is that a community kitchen's operational complexity can be decomposed into five well-scoped agents, each running their own loop, coordinating via a shared event log. One suite per kitchen; at national scale, thousands of suites running in parallel.

### 1. NGO Kitchen Orchestrator *(one per kitchen)*

The root agent for a kitchen. Long-lived. Runs:

- Morning cycle (05:30 local) — kick off demand forecast → sourcing → volunteer assignment
- Evening cycle (19:00 local) — end-of-day meal count reconciliation, beneficiary photos uploaded, donor log updated
- Weekly cycle (Sunday 22:00) — donor reports generated and sent, grant deadlines checked
- Event-driven — sudden weather change, volunteer cancellation, donor pledge arriving, food surplus alert from a Swiggy restaurant

Owns the kitchen's state: volunteer roster, beneficiary list (anonymised where sensitive), donor pledges, grant pipeline, equipment roster (if any), kitchen capacity.

### 2. Demand-Forecast Agent *(per kitchen)*

Predicts tomorrow's meal count for each distribution point this kitchen serves.

Inputs:
- 90-day historical meal count
- Day-of-week pattern
- Weather forecast (rain increases demand at railway-station feeding; extreme heat reduces it)
- School holiday calendar (school-linked kitchens drop to zero during vacations)
- Religious calendar (Shravan increases gurdwara footfall; Ramadan iftar is a separate stream; Christmas feed at slum areas spikes)
- Local events (political rally in the area → food pressure around railway station drops because people stay home)
- Festival calendar (Diwali week = donor-driven surge; Holi = operational chaos)

Outputs: per-point forecast with uncertainty band (e.g., "Nungambakkam tomorrow 220 ± 35 meals").

Refines with feedback — each evening the actual count is logged, and the model updates priors. After 60 days the per-point forecast is within ±12% on 90% of days.

### 3. Supply-Sourcing Agent *(per kitchen)*

Given tomorrow's forecast and the kitchen's standard recipe (dal-chawal-sabzi-roti, or khichdi-only, or rice-sambar-rasam depending on region), computes tomorrow's ingredient basket and sources it.

Tools:
- Instamart MCP `search_products` + `get_product_details` for city-wholesale proxy
- Compare against the kitchen's approved wholesale partners (the NGO's existing APMC contact, a preferred kirana)
- If Instamart is cheaper by >8%, place order
- If wholesale partner is cheaper, flag and recommend (human confirms)

Handles scale math: 700 meals × 90g dal/meal = 63kg dal. Breaks into SKU units available on Instamart. Handles delivery-window mismatch (Instamart 10-min delivery is useful for last-minute items; wholesale mandi is the weekly base).

Negotiates where possible: when a surplus-rescue signal comes from Swiggy Food MCP (a restaurant has 40 unsold biryanis at 22:00), the agent routes them to the kitchen's evening-feed schedule — zero-cost meals, logistics coordinated.

### 4. Delivery-Coordination Agent *(per kitchen)*

Matches volunteers and vehicles to pickup points, kitchen, and distribution points using a WhatsApp-dialog loop.

At 17:00 daily:
```
Agent → WhatsApp group "RHA Nungambakkam Volunteers":
  "Kal 220 meals packing at 09:00 at Nungambakkam kitchen.
   3 pickup points: Hotel Ambassador (surplus rescue 40),
   Annapoorna Wedding Hall (rescue ~80),
   Kitchen cook fresh (~100).
   Delivery to Egmore, Nungambakkam, Chetpet.
   Who can volunteer? Reply PACK, PICKUP-AMB, PICKUP-ANN,
   DELIVER-EGMORE, DELIVER-NUNGA, DELIVER-CHETPET."

Volunteers reply naturally in Tamil/English/Hinglish:
  Priya: "Naan packing panra"
  Karthik: "pickup amb"
  Meera: "I'll do Chetpet delivery 12-1pm"

Agent parses, assigns, confirms:
  "Got it. Priya packing. Karthik Ambassador pickup 08:30.
   Meera Chetpet 12:00. Need 2 more — Egmore delivery 12:00,
   Nungambakkam delivery 12:30."
```

Handles cancellations, reassignments, route optimisation (if a volunteer's vehicle can hit two points). Uses **Google Maps MCP** for route times, **Sarvam Translate** for volunteer-language parsing.

### 5. Donor-Reporting Agent *(per kitchen)*

Auto-generates weekly, monthly, quarterly reports in each donor's preferred format.

Inputs:
- The week's meal logs (count × location × cost breakdown)
- Beneficiary photos (consent-managed; photos of food not faces where required)
- Specific donor's template (CSR annual report, UN SDG indicators, Give India structured data, internal dashboards)

Generates:
- Narrative paragraphs — "This week 5,400 meals were served across 11 points in Tamil Nadu..."
- Structured data — spreadsheet, CSV, PDF
- Photo galleries with captions
- Cost transparency — ₹14.20 per meal breakdown

Never invents numbers. Only reports what is logged. Donor-facing reports get a compliance check from a separate brand-compliance sub-agent (same pattern as Darshan).

### 6. Grant-Application Writer Agent *(per NGO)*

Monitors grant-deadline feeds: Ratan Tata Trust, Azim Premji Philanthropic Initiatives, Give India grants, USAID India Desk (where applicable), CSR budgets of known donors (Infosys Foundation, Wipro Cares, TCS).

When a deadline is 30 days out and matches the NGO's focus area (food security / child nutrition / urban poverty), drafts a proposal by pulling:

- NGO's mission statement (on file)
- Last 12 months of meal data + beneficiary stories (from the shared memory layer)
- Specific grant criteria requirements
- Budget justification based on actual cost-per-meal data

Human-in-the-loop — the grant-writer founder reviews, edits, submits. The agent is a first-draft assistant, not a submitter.

Writing style calibrated against 200+ successful grant applications the NGO has submitted previously (or, for first-time applicants, against a corpus of publicly-available winning proposals).

---

## How the agent team coordinates

Event bus: Redis Streams, one stream per kitchen. Key events:

```
DAILY_FORECAST_READY → Supply-Sourcing Agent starts
SOURCING_PLAN_READY → Orchestrator posts to WhatsApp for approval
APPROVED → Instamart order placed (via MCP) + Delivery-Coordination triggered
VOLUNTEER_CONFIRMED → Update roster, emit VOLUNTEER_ROSTER_LOCKED
MEAL_COUNT_LOGGED → Donor-Reporting Agent updates running weekly tally
WEEKLY_BOUNDARY → Donor-Reporting Agent generates all donor reports
GRANT_DEADLINE_APPROACHING (30d) → Grant-Application Writer drafts
SURPLUS_RESCUE_OFFER (from Swiggy Food MCP) → Supply-Sourcing Agent re-plans
```

Cross-kitchen events: regional coordinators see aggregated dashboards. National-level Robin Hood Army / Feeding India see their full fleet.

Cost budget:
- Demand-Forecast + Supply-Sourcing + Delivery-Coordination: Haiku 4.5 (frequent, simple)
- Donor-Reporting: Sonnet 4.6 (narrative quality matters)
- Grant-Application Writer: Opus 4.7 (high-stakes, low-frequency)

---

## MCP tool usage plan

### Swiggy Instamart MCP

| Tool | Agent | Purpose |
|---|---|---|
| `search_products` | Supply-Sourcing | Daily ingredient basket |
| `get_product_details` | Supply-Sourcing | SKU-level unit pricing |
| `update_cart` | Supply-Sourcing | Build tomorrow's order |
| `checkout` | Supply-Sourcing (after approval) | Place wholesale order |
| `track_order` | Delivery-Coordination | Integrate into daily schedule |

### Swiggy Food MCP

| Tool | Agent | Purpose |
|---|---|---|
| `list_nearby_restaurants` | Supply-Sourcing | Identify surplus-rescue partners |
| `get_surplus_offers` (hypothetical/partner) | Supply-Sourcing | Accept surplus donations |
| `track_food_order` | Delivery-Coordination | Coordinate rescue pickup |

### WhatsApp Cloud API

| Endpoint | Agent |
|---|---|
| `messages` (outbound) | Delivery-Coordination, Donor-Reporting |
| `webhooks` (inbound) | Volunteer reply parsing, voice-note transcription |

### Sarvam AI

| Tool | Agent |
|---|---|
| `sarvam.translate` + `sarvam.asr` | Delivery-Coordination (volunteer language handling) |

### Example chained flow: Tuesday in Chennai

```
05:30 — Orchestrator wakes. Calls Demand-Forecast.
         Forecast: 1,180 meals across 11 points, ±110.
05:32 — Supply-Sourcing builds basket:
         Dal 106kg, Rice 185kg, Veg 78kg, Oil 14L, Salt 4kg, Masala kit.
05:35 — Instamart MCP search_products — tomato ₹34/kg today (cheapest in 14 days).
         Basket total ₹18,400. Delivered to kitchen by 07:15.
06:00 — WhatsApp to Meera: "Tomorrow's basket ₹18.4K on Instamart.
         Cheaper than wholesale by ₹900. Approve?"
06:12 — Meera replies "ok go ahead."
06:13 — Sourcing places order via MCP. Confirmation logged.
07:00 — Swiggy Food MCP surplus-rescue alert: Hotel Ambassador has 55 biryanis.
         Agent re-plans: Egmore point switches from cook-fresh to hot-rescue.
07:02 — Delivery-Coordination posts revised schedule to WhatsApp.
...
20:30 — Meal counts logged: 1,214 actual (within forecast band).
         Beneficiary photos uploaded, auto-captioned in Tamil+English.
22:00 — Donor-Reporting runs. This week so far: 6,430 meals. Draft report updated.
```

---

## The hard parts

### 1. Forecasting under sparse data

**Problem:** A new kitchen has 0–10 days of history. Forecasting with no priors is bad; relying on wrong priors is worse.

**Approach:**
- Seed from regional-cohort priors — a new Chennai kitchen borrows from the aggregate Chennai pattern.
- Bayesian update as its own data comes in.
- Explicit "learning" flag for first 30 days — volunteers are told forecasts may be ±30%.
- Operator override always available.

### 2. Wholesale ethics — displacing local suppliers

**Problem:** If Ummeed routes every kitchen to Instamart, small local wholesalers (mandi, kirana) lose revenue they depend on.

**Approach:**
- Supply-Sourcing is advisory, not directive. It shows Instamart vs current partner with clear reasons.
- Kitchens can mark preferred partners as "always route even if 10% pricier" — NGO ethics choice, respected.
- When shifting volume, agent prompts: "you saved ₹4,200 this month via Instamart — your previous Madurai wholesaler lost that revenue. Consider split-sourcing?"

### 3. Volunteer-language variety

**Problem:** A Chennai RHA group speaks Tamil + English + some Hindi. A Patna group is Hindi + Bhojpuri + English. A Kochi group is Malayalam + English. One agent can't assume a single language.

**Approach:**
- Per-chapter language configuration at setup.
- Sarvam AI ASR/Translate for incoming messages; outgoing messages auto-composed in the chapter's primary language.
- Mixed-language replies handled — Tamil + English hybrid like "naan packing panra" parsed natively.

### 4. Donor-report trust

**Problem:** Donors receiving AI-drafted reports may assume inflation or fabrication. Trust matters more than polish.

**Approach:**
- Every number in the report is sourced from a specific log entry (click-through evidence trail).
- Photos are timestamped and geotagged.
- The report is signed off by a human (chapter lead) before it goes to donor.
- Compliance sub-agent ensures no numbers appear without evidence.

### 5. Privacy for beneficiaries

**Problem:** Photographing slum residents, railway-station homeless, or orphaned children for donor reports raises consent issues.

**Approach:**
- Default: food-only photos (plates, distribution scenes, kitchen).
- Beneficiary faces require explicit consent; for minors, guardian consent.
- Anonymisation options (face-blur via CV) for visually impactful shots where consent is ambiguous.
- Explicit privacy policy co-designed with partner NGOs.

---

## 4-week solo-dev demo plan

### Week 1 — Demand forecast + single kitchen
- [ ] WhatsApp Cloud API, 1 RHA Chennai chapter onboarded
- [ ] Postgres schema for kitchen + volunteers + meal logs
- [ ] Demand-Forecast agent v1, seed from 60 days' historical data
- [ ] Morning WhatsApp message flow

### Week 2 — Supply sourcing via Instamart
- [ ] Instamart MCP connected, daily basket computation
- [ ] Human-approval WhatsApp loop for orders
- [ ] Cost-per-meal calculated + logged

### Week 3 — Delivery coordination + donor reporting
- [ ] Delivery-Coordination agent, Tamil + English volunteer dialog
- [ ] Weekly donor-reporting draft generated automatically
- [ ] Two donor formats (Give India + CSR template)

### Week 4 — Multi-kitchen + demo video
- [ ] 3 chapters simultaneously running (Chennai, Madurai, Coimbatore)
- [ ] Grant-Application Writer for one real upcoming deadline
- [ ] Demo video: morning → evening at one kitchen, showing all 5 agents
- [ ] Architecture one-pager

### Stretch (v2)
- Swiggy Food surplus-rescue integration (when MCP supports it)
- Cross-kitchen inventory sharing (surplus rice in one, shortage in another)
- Integration with Give India donor pipeline

---

## Naming & branding

- **Ummeed** (उम्मीद, Urdu/Hindi) — "hope." Used daily in Indian vocabulary across faiths. Neutral, warm, non-English.
- Tagline candidate: *"Har thaali, har din, har jagah."* ("Every plate, every day, everywhere.")
- Visual language: plain, grounded, no stock photography of starving children. Real food, real volunteers, real places.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Kitchens onboarded Week 12 | 25 across 3 Tamil Nadu cities |
| Meals served/day through Ummeed-coordinated kitchens | 6K at pilot, 200K+ by month 9 |
| Volunteer time saved per coordinator per week | ~9 hours |
| Donor-report delivery rate | 100% on time vs baseline ~70% |
| Cost-per-meal reduction | 11–15% via sourcing optimisation |
| Agent cost per kitchen/month | < ₹90 (NGOs do not pay; partnership/grant funded) |

---

## What Swiggy gets from featuring this

- A large-scale ESG narrative that is operationally real, not marketing-theatre.
- A partnership path with Robin Hood Army, Feeding India, Give India, Akshaya Patra — each carrying organic reach.
- Instamart as wholesale infrastructure for 30M+ meals/day of non-commercial demand.
- A demo that tells the story of India's food-security backbone getting an agent team.

---

## If Swiggy pushes back

**"Commercial NGOs won't pay. Where's the business model?"**
→ NGOs don't pay directly. Funding paths: (1) Swiggy's own CSR budget; (2) corporate donors who currently fund NGO tech badly; (3) Give India grant program. Ummeed is an ESG + partner-acquisition play, not a revenue line.

**"Isn't this operationally brittle? One bug and meals don't ship."**
→ The human is always in the loop on sourcing approval and final volunteer assignment. Agent failure falls back to existing WhatsApp-group manual coordination — no worse than today's state.

**"Why would Robin Hood Army partner?"**
→ Because their coordinators are drowning in operational load that has nothing to do with their mission. This gives them back time without changing how their volunteers work.

**"Does this compete with existing NGO tech like Give India's platform?"**
→ No. Give India is donor-facing. Ummeed is operations-facing. We'd integrate with Give India's donor rails, not replace them.

**"What about vetting — is any NGO allowed to use this?"**
→ Onboarding requires NGO 12A/80G registration, a signed partnership with a known umbrella partner (RHA, Akshaya Patra, etc.), and a verified kitchen-operation history. Not a self-serve signup.
