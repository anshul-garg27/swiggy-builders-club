# 62 — Rangmanch: Full Deep Dive

Live-event commerce-as-a-service. An agent team that spins up per live event — wedding, concert, cricket match, political rally, corporate offsite — coordinating catering, dietary compliance, logistics, per-guest preferences, and post-event analytics through a finite-state event lifecycle.

---

## The one-sentence pitch

**Rangmanch** is an event-scoped multi-agent orchestrator that wraps around any Indian live event — weddings, concerts at Wankhede, IPL matches, corporate offsites, political rallies, temple festivals — and spins up sub-agents per event that handle catering, dietary splits, multi-venue timed logistics, guest-side personalisation, and post-event reporting, all with a shared event-lifecycle state machine and white-labelable to wedding planners, event companies, and stadium operators.

---

## The 90-second pitch

Any live event with more than 200 people is a food logistics problem dressed as a hospitality problem. The wedding-week idea handles weddings. But Indian event commerce is vastly larger: stadium cricket (IPL alone fills ~40M seats/season), concerts at Jio World Garden, political rallies at Shivaji Park, corporate offsites at Ananda in the Himalayas, temple festivals at Tirupati and Sabarimala, film-industry launches at ITC Grand Chola. Each event has: a fixed date, a fixed venue, a predictable guest headcount curve, a dietary mosaic (IPL match → predominantly non-veg snacks + Jain-friendly options; temple festival → pure veg prasad-only; corporate offsite → keto, diabetic, Jain, millennial-vegan, gluten-free all at once), and a timed logistics nightmare.

Rangmanch is the agent infrastructure for all of it. Every event instantiates its own agent suite: a catering agent sources and orchestrates bulk orders via Swiggy Food and Instamart, a dietary-compliance agent ingests the guest list and produces compliant menu splits, a logistics agent handles timed multi-venue delivery, a guest-side agent handles individual pre-event personalisation (RSVP with meal preference), and a post-event analytics agent reports to the organiser what actually happened. An event lifecycle state machine — `PLANNING → SOURCING → EXECUTION → POST_EVENT` — keeps the sub-agents coordinated.

The product is white-label. Wedding planners, event-management firms, BCCI cricket vendors, political campaign managers, concert promoters, corporate EA teams — each gets a Rangmanch instance per event, branded as theirs. Swiggy captures the underlying F&B volume. The agent team is the middleware.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Rangmanch scores |
|---|---|
| MCP composition | ✔ Instamart + Food + Dineout — a 3rd event-commerce vertical after consumer and NGO |
| Agent architecture | ✔ Event-scoped sub-agent team with a lifecycle state machine |
| Hard sub-problem | ✔ Multi-venue timed delivery, dietary mosaic solver, guest-side preference aggregation |
| Specific user | ✔ Wedding planner, concert promoter, BCCI vendor, political campaign EA |
| Distribution hypothesis | ✔ White-label to event-management firms — each firm brings 100+ events/year |
| Compounding usage | ✔ Every event adds template data, sharpening the next one |
| India-depth | ✔ Indian event archetypes encoded — wedding, mehendi, sammelan, rally, iftar, langar-at-festival |
| Banned-list clean | ✔ No competitive intel, no aggregation, no scraping |

---

## Target user (persona)

**"Kabir Sodhi, 41, Delhi."** Founder of a boutique event-management firm, 14 events/year ranging from 300-guest weddings to 5,000-guest corporate offsites. His team is four people. For each event they run a Google Sheet, three WhatsApp groups, a calendar jungle, and a caterer on a seven-day call. Their food-logistics margin is 9%. One bad event (Jain guest fed onion, delivery truck 40 minutes late, wrong meal split between ground floor and rooftop) costs them the referral pipeline for six months.

Kabir wants Rangmanch because it lets him take on 30 events/year with the same team, and because the post-event report — meal counts matched against guest list with dietary compliance scored — is something he currently spends a week assembling and can send within 24 hours of event-end.

**"Arjun Patel, 29, Mumbai."** Marketing manager at a concert-promotion firm doing the Sunburn Arena series + a major Punjabi artist tour. 14 arena nights over 6 weeks, each 8–12K attendees. Food concessions are a ₹40L/night operation with predictable demand curves (cocktail-hour spike, midshow dip, pre-encore spike). Arjun's current stack is the concert vendor's internal POS, which does not talk to Swiggy, which does not handle the VIP suite orders that come in real-time via WhatsApp.

**"Jayant Kulkarni, 52, Pune."** Political campaign coordinator running a 40-rally tour across Maharashtra. Each rally feeds 3–20K attendees with chai-biscuit-snack packs. Coordination is phone calls and vernacular WhatsApp groups. Current error rate: one in six rallies experiences a food-supply shortfall, embarrassing locally.

All three personas have the same underlying need: a system that takes an event specification and delivers a zero-surprise food-logistics outcome.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                     Rangmanch Event Console                          │
│   White-label web + WhatsApp + voice dialog                          │
│   Event-owner facing: planner, promoter, campaign manager, EA        │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                               ▼
            ┌────────────────────────────────────────────┐
            │       Event Orchestrator Agent              │
            │   One per live event · lifecycle state      │
            │   PLANNING → SOURCING → EXECUTION → POST    │
            └────────────────────┬───────────────────────┘
                                 │
       ┌─────────────────────────┼──────────────────────────┐
       │           │             │            │             │
       ▼           ▼             ▼            ▼             ▼
┌────────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐
│ Catering   │ │ Dietary  │ │ Logistics│ │ Guest-   │ │ Post-Event   │
│ Agent      │ │ Compl.   │ │ Agent    │ │ Side     │ │ Analytics    │
│ (sourcing) │ │ Agent    │ │ (timed   │ │ Agent    │ │ Agent        │
│            │ │          │ │  multi-  │ │ (per-    │ │              │
│            │ │          │ │  venue)  │ │  guest)  │ │              │
└─────┬──────┘ └────┬─────┘ └─────┬────┘ └─────┬────┘ └──────┬───────┘
      │             │             │             │             │
      └──────┬──────┴─────────────┴─────────────┴─────────────┘
             │
             ▼
   ┌──────────────────────────────────────┐
   │        Event Lifecycle State          │
   │  Shared FSM across all sub-agents    │
   │  (Postgres + Redis for live state)   │
   └──────────────────┬───────────────────┘
                      │
                      ▼
   ┌──────────────────────────────────────┐
   │          MCP Client Layer             │
   └─────┬─────────────┬────────────┬─────┘
         │             │            │
         ▼             ▼            ▼
   ┌──────────┐ ┌──────────┐ ┌──────────┐
   │ Food MCP │ │Instamart │ │ Dineout  │
   │          │ │ MCP      │ │ MCP      │
   └──────────┘ └──────────┘ └──────────┘
```

---

## Claude Code Agent Team Architecture

The hero of Rangmanch is the sub-agent coordination. Each event is a short-lived orchestration (days to weeks) but in that window, five agents and one state machine have to operate in lockstep.

### Event Lifecycle State Machine

All sub-agents read and write to a shared event state. States:

```
CREATED
  └─> PLANNING — event spec being built, guest list ingest
       └─> SOURCING — catering and logistics plan confirmed, orders placed
            └─> PRE_EVENT — 24h countdown, volunteer/vendor confirmations
                 └─> EXECUTION — event live, real-time adjustments
                      └─> POST_EVENT — analytics running, reports sent
                           └─> ARCHIVED
```

Transitions are gated: moving to `SOURCING` requires the Dietary Compliance Agent to have validated the menu. Moving to `EXECUTION` requires Logistics to have confirmed all vendor handshakes. The state machine prevents one sub-agent from racing ahead while another is still gathering inputs.

Every transition emits events that other sub-agents listen for:

```
STATE_TO_SOURCING → Catering Agent starts placing orders
STATE_TO_PRE_EVENT → Guest-Side Agent sends RSVP confirmations
STATE_TO_EXECUTION → Logistics Agent starts real-time tracking
GUEST_RSVP_LATE_UPDATE → Catering Agent + Dietary Agent re-evaluate
VENDOR_DELAY → Logistics Agent replans, notifies Orchestrator
POST_EVENT_THRESHOLD → Post-Event Analytics auto-runs
```

### 1. Event Orchestrator Agent *(one per event)*

The root. Instantiated when the event-owner creates a new event. Holds the event spec: name, type, date-time, venue(s), headcount curve, budget, owner contact, white-label brand.

Responsibilities:
- Run the lifecycle state machine
- Route events to sub-agents
- Escalate to human operator on failure
- Aggregate sub-agent outputs into a single view for the event owner

Dies (`ARCHIVED`) 14 days after event end. Its final act: write the post-event report, archive artefacts to cold storage, decrement the owner's active-event counter.

### 2. Catering Agent *(per event)*

Owns sourcing for the event. Produces a menu plan and executes it via Food + Instamart MCPs.

For a wedding: bulk-ordered catered meals via Food MCP (partnered catering providers), DIY/decorative items from Instamart, reception dinner scheduled multi-venue.

For a concert: in-venue F&B via partnered stadium catering, VIP suite orders via Food MCP in real-time, post-show surplus-rescue pipeline (unsold food routed to Ummeed NGO partners — cross-team handshake).

For a political rally: Instamart bulk biscuit-chai-snack-pack orders, pre-positioned at district vendor points, last-mile handled by local coordinator.

Sub-agent routines:
- **Menu-Builder** — takes event type + regional convention + dietary mosaic + budget, produces a menu plan.
- **Vendor-Negotiator** — chooses between Swiggy Food MCP partnered kitchens and direct catering relationships, optimising cost + quality + reliability.
- **Quantity-Calculator** — converts guest curve into per-SKU demand (5,000 rally attendees × 1.3 chai cups/head × 4h window).

### 3. Dietary-Compliance Agent *(per event)*

Ingests the guest list — for weddings the RSVP list with meal tags (Veg/Non-Veg/Jain/Vegan/Allergy:X), for corporate offsites a Google Sheet from the EA, for concerts the VIP ticket buyer's stated preferences, for rallies the aggregate district profile.

Produces:
- Compliant menu splits (e.g., "Of 350 guests, 68 Jain, 42 vegan, 11 gluten-free, 3 severe peanut allergy, 226 no-restriction")
- Cross-contamination plan (separate Jain kitchen line, sealed vegan trays)
- Per-guest flag for VIP high-sensitivity guests (allergy card with phone number)

Hard constraints:
- Jain compliance is not optional — onion/garlic/root vegetables absent from Jain line
- Halal integrity where event type requires (Eid banquets, Muslim weddings)
- Sattvic integrity for temple/religious events
- Known allergens flagged at dish level

Works tightly with the Catering Agent — the two are back-and-forth during `PLANNING`.

### 4. Logistics Agent *(per event)*

The most time-critical sub-agent. Handles multi-venue, timed delivery.

A wedding has 4–7 venues over 7 days with strict time windows (Sangeet cocktail hour opens at 20:00, food must arrive by 19:30, cleared by 23:00). A concert has a stage-door VIP suite, a press box, a family box, a green room — each with its own scheduling. A rally has 3 pre-positioning points across a city.

Sub-agent duties:
- **Route planner** (Google Maps MCP): computes delivery windows given traffic profiles
- **Vendor-coordinator**: real-time WhatsApp/SMS with delivery teams
- **Delay-handler**: when a vendor reports delay, replans and notifies downstream
- **Venue-handshake**: confirms venue security, gate entry, loading-dock availability

Example state: at T-40min before Sangeet food window, Logistics Agent detects the cake vendor is 18 minutes delayed. It recomputes: the cake-cutting ceremony can shift by 25 min without cascading. Posts to Event Orchestrator: *"Cake delayed 18m. Recommend shifting cake-cutting to 21:15. Confirm?"* Orchestrator routes to Kabir (event owner) via WhatsApp. Kabir taps confirm. Logistics pushes the new schedule to DJ, MC, photographer (if they're also in the coordination loop).

### 5. Guest-Side Agent *(one per guest, ephemeral)*

The second-level parallelism. For events with RSVP, each guest gets their own ephemeral agent that:

- Sends RSVP request (pre-event) in preferred language + channel (WhatsApp for most, SMS for older guests, email for corporate)
- Collects meal preference ("Veg thali or non-veg biryani for reception dinner?")
- Handles last-minute changes ("Sorry I have to bring +1, also vegetarian")
- Sends event-day coordination (venue map, parking, entry instructions)
- Post-event thank-you with photo (if the Event Orchestrator produced shareables)

For a 500-guest wedding, 500 guest agents run in parallel for 3-4 weeks leading up. They share nothing except read access to the event state. Total cost: a few hundred rupees for the RSVP cycle.

Guest agents use **Haiku 4.5** — the work is short, repetitive, text-based.

### 6. Post-Event Analytics Agent *(per event, post-execution)*

The final sub-agent. Activated when state transitions to `POST_EVENT`. Inputs: all sub-agent logs + vendor-side actual-meal-counts + guest feedback + photos + expense records.

Produces:
- **Operational report** — planned vs actual (500 meals ordered, 487 consumed, 13 surplus rescued to NGO partner)
- **Cost breakdown** — by category, by venue, by time-slot
- **Dietary compliance audit** — any guest dietary tag that was missed? Zero tolerance flag
- **Vendor performance scorecard** — for wedding planner's future reference
- **Owner-facing slide deck** — first-draft, editable

Runs once, outputs human-reviewable drafts, archives.

---

## How the agent team coordinates

Shared state in Postgres + live state in Redis. Events fan out via Redis Streams scoped to the event ID. Each sub-agent is a worker subscribed to the event-ID stream.

Wall-clock timeline for a 450-guest Mumbai wedding:

```
D-45  Event created. PLANNING.
       Catering Agent + Dietary Agent start menu planning.
       Guest-Side Agents instantiated, RSVP dialogues begin.
D-30  Dietary profile 80% complete. Menu first-draft approved.
       State → SOURCING. Catering Agent places vendor commitments.
D-14  Last RSVP cutoff. Dietary Agent finalises splits.
       Logistics Agent publishes first full schedule.
       Vendor pre-confirmations sent.
D-2   State → PRE_EVENT. Guest-Side Agents send venue details.
       Catering Agent confirms all vendor arrivals.
       Logistics Agent confirms route + traffic plan.
D-0 (event day) State → EXECUTION.
       Logistics Agent in real-time mode. Every 4 min heartbeat.
       Unexpected: rain. Agent replans outdoor Sangeet shift to hall 20min early.
       Guest-Side Agents push live update to all guests.
D+0 19:45  Sangeet first pass. Food arrives 19:28.
D+0 23:00  Sangeet wrap. Surplus ~80 meals routed to Ummeed Mumbai chapter.
D+1 Post-event. State → POST_EVENT.
       Analytics Agent compiles report overnight.
D+2 Report delivered to Kabir. Kabir tweaks two paragraphs, sends to client.
D+14 State → ARCHIVED.
```

Sub-agent cost budget per 500-guest wedding: ~₹4,200. Event owner charges the couple 4–8% of food budget (say ₹80K on a ₹20L food spend). Margin is comfortable.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | Agent |
|---|---|
| `search_restaurants` | Catering (partnered vendor discovery) |
| `bulk_order_quote` (hypothetical partner-tier) | Catering |
| `place_food_order` | Catering (with human-approve) |
| `track_food_order` | Logistics (real-time) |
| `surplus_rescue_dispatch` | Catering (post-event) |

### Swiggy Instamart MCP

| Tool | Agent |
|---|---|
| `search_products` | Catering (decor, water, pan-related small items) |
| `bulk_cart` | Catering |
| `checkout` | Catering |
| `track_order` | Logistics |

### Swiggy Dineout MCP

| Tool | Agent |
|---|---|
| `search_venues` | Event Orchestrator (for pre-event family dinners) |
| `book_table` | Event Orchestrator |

### Google Maps MCP

| Tool | Agent |
|---|---|
| `route_matrix` | Logistics |
| `traffic_profile` | Logistics |

### WhatsApp Cloud API + Sarvam

| Endpoint / Tool | Agent |
|---|---|
| `messages` | Guest-Side Agents (× N), Logistics |
| `sarvam.asr` / `sarvam.translate` | Guest-Side Agent (vernacular handling) |

### Example chained flow: IPL VIP suite real-time order

```
During match, 22:14 — VIP suite at Wankhede messages coordinator WhatsApp
  "Guys, can we get 40 more veg wraps + 20 paneer tikka upstairs?"

Rangmanch Logistics Agent (stream-subscribed to the event ID "IPL_MI_vs_RCB_2026_04_24"):
1. Receives message via WhatsApp webhook → posts GUEST_ORDER_ADD event
2. Catering Agent checks partnered stadium kitchen availability
   via Food MCP search_restaurants (geofence Wankhede)
3. Kitchen confirms 12-min prep for wraps, 18-min for paneer tikka
4. Logistics Agent schedules dumb-waiter delivery slots: wraps 22:28,
   paneer tikka 22:34
5. Orchestrator posts confirmation back in original WhatsApp thread:
   "On it. Wraps arriving 22:28, paneer tikka 22:34. Approval?"
6. Suite host replies "yes"
7. Catering Agent: place_food_order for both, charging against event credit line
8. Logistics Agent tracks both orders, pings suite at 22:27 and 22:33
```

---

## The hard parts

### 1. Dietary-mosaic correctness at scale

**Problem:** A 450-guest Mumbai wedding with 68 Jain, 42 vegan, 11 gluten-free, 3 severe peanut allergy guests has 6 orthogonal dietary axes. Getting it 99% right means 4 guests get wrong food. Not acceptable.

**Approach:**
- Dietary Compliance Agent treats the guest list as hard constraint input.
- Menu generation is constraint-satisfaction: every dish must satisfy every applicable guest's constraint or be explicitly flagged as not-for-X.
- Separate kitchen lines with physical colour-coding for severe allergies.
- High-sensitivity guests get individual allergy-card with venue manager + WhatsApp backchannel.

### 2. Multi-venue timed delivery

**Problem:** A wedding has 4 venues in 7 days, each with 2-hour windows. Traffic + vendor + security handshake can all slip.

**Approach:**
- Logistics Agent operates with a +15min soft buffer and a +45min hard buffer.
- Vendor pre-confirmation 24h out, re-confirmation 2h out, live heartbeat 20 min out.
- Fall-back vendors pre-identified for each venue (if primary fails within T-3h, Plan B already warmed up).

### 3. Guest-side agent cost

**Problem:** 500 guests × 6 weeks × daily check-ins = high agent token cost.

**Approach:**
- Guest-Side Agent runs in bursts (RSVP + D-7 + D-1 + event day), not continuous.
- Batch processing where possible (all RSVP reminders sent as one template message).
- Haiku 4.5 for all guest-side work, escalating to Sonnet only for edge cases (complex dietary conversations).

### 4. White-label UX and branding

**Problem:** Wedding planners need it to look like *their* product, not Swiggy's. Concert promoters need it to look like Live Nation / BookMyShow, not Swiggy. Political campaigns need it invisible entirely.

**Approach:**
- Event-owner-scoped branding (logo, primary colour, domain subdirectory).
- All guest-facing messages signed with the event-owner's name, not Rangmanch.
- Backend is Rangmanch; the storefront is the event-owner's.

### 5. Political-rally event legitimacy

**Problem:** Political campaigns can be controversial. Handling rally food ordering for a party means taking a side.

**Approach:**
- Political use case is opt-in for operators only; it is not the default demo story.
- All political-party use requires legal review + compliance with Election Commission spending rules.
- Rangmanch stays neutral — serves any registered party; enforces spending-disclosure reports if required by law.

---

## 4-week solo-dev demo plan

### Week 1 — State machine + Event Orchestrator
- [ ] Next.js + Postgres + Redis
- [ ] Event model + lifecycle FSM
- [ ] WhatsApp Cloud API onboarding flow (event-owner creates event)
- [ ] Swiggy OAuth (placeholder)

### Week 2 — Catering + Dietary agents (wedding use case)
- [ ] Food MCP connected, menu planning for a 120-guest wedding
- [ ] Dietary Compliance Agent ingesting a mock guest list with 6 constraint types
- [ ] Human-approve loop for menu publication

### Week 3 — Logistics + Guest-Side
- [ ] Google Maps MCP for route planning
- [ ] 120 Guest-Side Agents in parallel (RSVP dialog in English + Hindi)
- [ ] Simulated real-time rescheduling (traffic event injection)

### Week 4 — Multi-event demo + video
- [ ] 3 simultaneous events: wedding, mock concert, corporate offsite
- [ ] Post-Event Analytics delivers first report
- [ ] Demo video: event-day live console + WhatsApp dialog flow
- [ ] White-label skin for one wedding planner

### Stretch (v2)
- Cricket stadium real-time VIP orders
- Temple-festival prasad logistics (Tirupati, Sabarimala during peak days)
- Cross-event learning: "your Marwari weddings average 18% more mithai than you think"

---

## Naming & branding

- **Rangmanch** (रंगमंच, Hindi) — "stage" or "theatre." Evokes live performance, coordination, spectacle. Works across event types — wedding, concert, political rally, corporate launch — because every live event is a rangmanch.
- Tagline candidate: *"Har rangmanch, ek team."* ("Every stage, one team.")
- White-label default: the word Rangmanch never appears in guest-facing messages; only in the operator-facing console.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Events onboarded Week 12 | 20 across Mumbai, Delhi, Bangalore |
| Avg guest count per event | 380 |
| Events per operator per month | 2–4 |
| F&B spend routed through Rangmanch | ₹8.5L/event avg |
| Dietary-compliance error rate | Target < 0.4% (1 in 250 guests) |
| Logistics on-time rate | Target 94% of windows within buffer |
| Operator-retention (M3 retention) | Target 75% (operators run 4+ events/year) |

---

## What Swiggy gets from featuring this

- The third commerce vertical after consumer (Rasoi) and NGO (Ummeed): live-event.
- A story across 3 instantly-recognisable scenes: wedding in Jaipur, IPL at Wankhede, political rally in rural Maharashtra.
- A white-label go-to-market that scales through operator partnerships, not direct consumer acquisition.
- The only deep-dive demonstrating a sub-agent coordination pattern with a proper lifecycle state machine.

---

## If Swiggy pushes back

**"Wedding Week (idea 9) already covers weddings. How is this different?"**
→ Wedding Week is one event archetype. Rangmanch is the substrate — wedding, concert, cricket match, rally, corporate offsite, temple festival, conference. The state machine and sub-agent pattern is the contribution; weddings are one instantiation.

**"White-label risks brand-hiding."**
→ Rangmanch never hides Swiggy. The underlying fulfilment (Food/Instamart orders) is clearly Swiggy to both operator and downstream vendors. Only the guest-facing storefront carries the operator's brand — which is exactly how Swiggy for Business already works.

**"Political campaigns are a PR risk."**
→ Opt-in vertical only, with legal compliance requirements. Not part of the demo story. If Swiggy prefers, it's excluded from v1 scope.

**"Event operations are high-stakes. Can agents be trusted?"**
→ Humans remain approvers for every money-moving action. Agents handle orchestration and reduce operator workload, not replace operator judgment. Failure modes are well-understood (delivery delays, vendor no-shows) and fall-back vendor pre-warming is a first-class pattern.

**"Post-event surplus to NGO — that's cross-team with Ummeed?"**
→ Yes, intentionally. Rangmanch's post-event surplus-rescue API is Ummeed's incoming supply. Two Builders Club projects composing is a feature, not a coincidence — it's the point of MCP.
