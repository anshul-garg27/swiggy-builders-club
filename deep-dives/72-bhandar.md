# 72 — Bhandar: Full Deep Dive

Post-disaster commerce resilience. A disaster-prediction and pre-positioning agent team that turns Instamart from a "nice to have" convenience service into civic infrastructure during the 200+ climate events India faces every year.

---

## The one-sentence pitch

**Bhandar** (भंडार, "storehouse") is a multi-agent resilience system that ingests IMD cyclone forecasts and NDMA disaster bulletins, pre-positions staple inventory in at-risk dark-stores 72 hours before landfall, auto-accelerates dispatch logic in declared zones, and coordinates with municipal authorities and NGO partners so that when the storm hits, rice and rusk arrive before the roads close.

---

## The 90-second pitch

India will have ~200 declared climate events in 2026: cyclones on both coasts, Himalayan cloudbursts, Sundarbans floods, Bundelkhand droughts, Delhi and Chennai air-quality crises, Rajasthan and Vidarbha heatwaves, Uttarakhand landslides, Andhra and Odisha tornadoes. In each event, urban food supply fails first. Modern-trade shelves empty within 4 hours of any evacuation order. Kirana stocks deplete within 24 hours. People go hungry not because food doesn't exist nationally, but because the logistics pipeline is optimised for steady-state demand, not for the 72-hour crisis window.

Instamart has 700+ dark-stores. Each one is a potential node in a disaster-resilience graph, if someone builds the system that pre-positions staples in the at-risk stores before demand explodes, reroutes delivery riders through safe corridors, coordinates with NDMA field teams, and gives municipal authorities a dashboard to see "what food is where" in their district.

Bhandar is that system. A prediction agent watches IMD's cyclone genesis forecasts (7-day lead time for Bay of Bengal cyclones), heatwave warnings, monsoon flood predictions. A pre-positioning agent diverts next-day inbound stock to at-risk dark-stores. An emergency dispatch agent flips routing algorithms to bias for staple orders over convenience orders when a zone is declared. An NGO-coordination agent syncs with NDMA and partners like Goonj, Akshaya Patra, Red Cross on what Instamart can deliver vs what needs community kitchens. A municipal-authority agent gives IAS officers and disaster management authorities a read-only dashboard.

Swiggy becomes a disaster-response partner. CSR flows. ESG narrative is quantifiable. Government relations upgrade by two tiers.

---

## Why this wins the review

| Signal Swiggy rewards | How Bhandar scores |
|---|---|
| MCP composition | Instamart MCP + IMD + NDMA + NGO data + municipal dashboards |
| Multi-agent architecture | Prediction + pre-positioning + emergency dispatch + NGO coordination + municipal liaison, running in parallel per at-risk zone |
| Hard sub-problem | Disaster forecasting at the dark-store level + pre-positioning under uncertainty |
| Specific user | District Disaster Management Authority officer + affected-zone consumer + NGO field coordinator |
| Distribution hypothesis | NDMA partnership — mandated access to district-level dashboards |
| Compounding usage | Every disaster refines the model; cyclone season guarantees usage |
| India-depth | IMD forecast formats + NDMA SDMF framework + monsoon + coastal geography |
| ESG narrative | Disaster-response infrastructure as BRSR Principle 8 disclosure |
| Banned-list clean | No aggregation, no scraping, no brand hiding |

---

## Target users

**"Mrs. Sharma, IAS, DM Balasore"** — District Magistrate of Balasore, Odisha. Cyclone season is her operational stress peak. She coordinates evacuation orders, shelter management, food distribution, medical response. Today, she has no visibility into what food is available in modern-trade or quick-commerce channels in her district. Kirana stock depletion is tracked by rumour. She relies on her Revenue Officer calling 20 shops and aggregating.

**"Ravi, 34, Puri"** — shopkeeper-turned-Instamart-customer who lost his store in Cyclone Yaas. Now orders weekly from Instamart's Puri dark-store. When the next cyclone alert comes, he wants to be pre-stocked — rice, dal, drinking water, biscuits, candles — 72 hours before landfall, not 6 hours after when roads close.

**"Neha, 27, Goonj field coordinator, Kerala"** — coordinates NGO relief during Kerala floods. Needs a real-time partner who can deliver pre-staged relief kits to community centres faster than her own truck supply chain, when roads permit.

---

## Architecture — the agent team

```
┌──────────────────────────────────────────────────────────────────────┐
│                        Data Ingestion Layer                           │
│                                                                       │
│  IMD (cyclone, heatwave,      NDMA SDMF (alert levels)                │
│    flood forecast)            State DMAs (district bulletins)         │
│  Central Water Commission     ISRO Bhuvan (real-time satellite)       │
│  CPCB (air quality)           Social-signal scraping (Twitter gov     │
│  IMD Met-Aviation             handles for confirmed alerts)           │
└──────────┬────────────────────────┬───────────────────────────────────┘
           │                        │
           ▼                        ▼
   ┌──────────────────────────────────────────────────┐
   │         Disaster Prediction Agent                 │
   │  Claude Sonnet 4.6                                │
   │  Consumes IMD JSON + NDMA alerts                  │
   │  Emits: at_risk_pin_codes, event_type,            │
   │         confidence, lead_time, severity_rating    │
   │  72hr / 48hr / 24hr / 6hr / 0hr rolling forecasts │
   └──────────────────────┬───────────────────────────┘
                          │
             ┌────────────┼──────────────┬─────────────┐
             │            │              │             │
             ▼            ▼              ▼             ▼
      ┌──────────┐ ┌────────────┐ ┌────────────┐ ┌───────────┐
      │ Pre-     │ │ Emergency  │ │ NGO        │ │ Municipal │
      │ Position │ │ Dispatch   │ │ Coordin-   │ │ Authority │
      │ Agent    │ │ Agent      │ │ ation Agent│ │ Liaison   │
      │          │ │            │ │            │ │ Agent     │
      │ diverts  │ │ reweights  │ │ coordinates│ │           │
      │ inbound  │ │ rider      │ │ with Goonj,│ │ read-only │
      │ stock to │ │ routing,   │ │ Akshaya    │ │ district- │
      │ at-risk  │ │ prioritises│ │ Patra, Red │ │ level     │
      │ dark-    │ │ staples    │ │ Cross,     │ │ dashboard │
      │ stores   │ │ over       │ │ NDMA field │ │ for DMs   │
      │          │ │ convenience│ │ teams      │ │ and SDMAs │
      └────┬─────┘ └────┬───────┘ └─────┬──────┘ └─────┬─────┘
           │            │               │              │
           └────────────┴───────┬───────┴──────────────┘
                                │
                                ▼
            ┌──────────────────────────────────────┐
            │      Shared Resilience Graph          │
            │  - Dark-store inventory (per pin)     │
            │  - Rider availability + safe routes   │
            │  - NGO demand signals                 │
            │  - Municipal shelter + kitchen list   │
            │  - Road-closure state (live)          │
            └──────────────────┬───────────────────┘
                               │
                               ▼
            ┌──────────────────────────────────────┐
            │          Instamart MCP                │
            │  stock transfer, ordering, routing   │
            └──────────────────────────────────────┘
```

### The agents

**1. Disaster Prediction Agent.** Always-on. Reads:
- IMD cyclone bulletins (6 forecasts/day during cyclone genesis)
- IMD flash-flood guidance (river catchment level)
- NDMA SDMF (Standard Disaster Management Framework) alert escalations
- CPCB air-quality feed for Delhi/NCR emergency AQI windows
- Central Water Commission gauge data for major rivers
- ISRO Bhuvan real-time imagery for landslide precursor detection

Produces a rolling forecast: for each event type, which pin codes are at risk, at what confidence, at what lead time. Updates every 30 minutes during active events, hourly otherwise.

**2. Pre-Positioning Agent.** Runs the hardest piece of engineering in the system.

Given a 72-hour cyclone forecast over the Bay of Bengal Puri-Paradip corridor:
- Identifies the 18 Instamart dark-stores in at-risk pin codes
- Queries each store's current inventory via Instamart MCP
- Queries regional warehouse stock and in-transit inbound
- Runs a stochastic optimisation: for each at-risk store × each SKU, compute the expected demand lift (based on prior-event demand curves) vs current stock vs cost of diverting stock from adjacent non-at-risk stores
- Diverts inbound trucks mid-route (if still feasible) or triggers emergency replenishment from nearest regional warehouse
- Biases SKU mix toward disaster-relevant staples: rice, atta, dal, drinking water, candles, matchboxes, biscuits, milk powder, sanitary pads, diapers, ORS, paracetamol
- De-prioritises storage of cold-chain-dependent SKUs (the power goes down first)
- Places ceiling on perishables for the 48–72h window
- Logs every diversion decision for post-event audit

This is the hard part. Optimisation is multi-objective: minimise under-stock probability in the at-risk zone, minimise over-stock in adjacent zones, respect shelf-life, minimise logistics cost. Forecast uncertainty makes it genuinely hard — a cyclone that tracks 40 km south of prediction converts pre-positioned stock into stranded inventory.

**3. Emergency Dispatch Agent.** Activates on NDMA's "Orange" or "Red" alert for a zone. While active:
- Reweights rider routing: staple orders (as defined per disaster type) get priority, convenience orders are deprioritised
- Reroutes around road closures from NDMA feed + rider GPS-reported road conditions
- Enforces a staple-first checkout constraint in affected pin codes (user can still order other items, but staples get lifted automatically into cart with opt-out)
- Extends delivery SLAs with transparent user-facing messaging ("delivery delayed due to cyclone alert; your order is confirmed and will arrive as soon as safely possible")
- Sets a hard safety floor: no rider dispatched if wind speed > 45 km/h at delivery point

**4. NGO Coordination Agent.** Interfaces with partner NGOs via a dedicated API.
- Goonj publishes relief-kit demand signals (community centres needing supplies)
- Akshaya Patra publishes meal-kitchen flour/rice demand
- Red Cross publishes medical-supply needs
- NDMA field teams publish shelter occupancy + food demand
- Agent matches these to Instamart dark-store capability and routes a separate B2B order stream
- NGO orders are prioritised under a pre-agreed margin structure (near-cost during active disasters)

**5. Municipal Authority Liaison Agent.** Produces a read-only dashboard for District Disaster Management Authorities. Shows:
- Dark-store inventory in the district by SKU category
- Order volume trends in last 6 hours (helps DM spot panic-buying)
- Rider availability in the district
- Current road-closure state as Instamart sees it
- NGO order fulfilment status

Also accepts DM-issued directives via a structured interface: "prioritise block X," "suspend non-essential orders in zone Y." These directives override the Emergency Dispatch agent's default logic.

---

## MCP tool usage plan

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `get_darkstore_inventory` | Pre-Position agent — at-risk store inventory snapshot |
| `list_inbound_shipments` | Pre-Position agent — re-route inbound trucks |
| `create_stock_transfer` | Pre-Position agent — inter-store diversion |
| `set_pin_routing_priority` | Emergency Dispatch — reweight rider dispatch logic |
| `list_riders_by_zone` | Emergency Dispatch — availability check |
| `create_priority_order` | NGO Coordination — B2B order channel |
| `flag_pin_active_disaster` | Municipal Liaison — mark zones under alert |

### External integrations

| System | Use |
|---|---|
| IMD (mausam.imd.gov.in) | Cyclone, heatwave, flood forecasts |
| NDMA (ndma.gov.in) | Disaster alerts, SDMF levels, field-team interface |
| Central Water Commission | River gauge data, flood guidance |
| CPCB | Air quality, emergency AQI thresholds |
| ISRO Bhuvan | Real-time satellite imagery |
| State DMAs (Odisha, Tamil Nadu, Kerala, Maharashtra) | District bulletins |
| Goonj / Akshaya Patra / Red Cross | NGO demand signals |

### Example chained flow — Cyclone Biporjoy (hypothetical re-run)

```
T-96h: IMD issues cyclonic storm advisory. Landfall expected
       Kutch coast. Prediction agent fires.
       at_risk_pin_codes: 370001..370465, severity: yellow

T-72h: IMD upgrades to severe cyclone. Confidence 0.72.
       Pre-Position agent activates.
       - 12 dark-stores in Kutch + Jamnagar identified
       - Current stock vs projected demand curve: deficit
         in rice (3,400kg), atta (2,100kg), drinking water
         (6,800L), candles/matches, ORS, paracetamol
       - Diverts 2 inbound trucks from Rajkot regional warehouse
       - Triggers emergency replenishment for drinking water

T-48h: NDMA issues Orange alert.
       Emergency Dispatch agent activates for the zone.
       Rider dispatch reweighted; staple checkout lift active.

T-36h: NGO Coordination agent receives first demand signal
       from Red Cross Bhuj branch: 200 relief kits needed.
       Routes B2B order to Bhuj dark-store inventory.

T-24h: Municipal Liaison: DM Kutch requests visibility on
       dark-store inventory. Dashboard rendered with live
       stock counts.

T-12h: IMD final track forecast. Landfall Mandvi. Wind
       gusting 140 kmph. Red alert.
       Emergency Dispatch: hard-stop rider dispatch in
       wind-risk pin codes.
       Pre-Position agent: final stock check; diverts
       remaining adjacent-warehouse inbound to Jamnagar.

T-0: Landfall. Instamart dark-stores in Mandvi and Bhuj
     have 2.4× normal staple stock. Orders paused in
     wind zone per safety policy.

T+18h: Wind subsides below 45 kmph. Emergency Dispatch
       gradually re-enables delivery with conservative
       SLAs. Staple orders served first.

T+72h: Post-event audit. Pre-Position agent logs its
       decisions vs actual demand. Model weights updated.
       Report generated for NDMA and Swiggy ops.
```

---

## The hard parts

### 1. Forecasting at dark-store level under IMD uncertainty

**Problem:** IMD forecasts are probabilistic. A cyclone cone covers 400km of coastline at T-72h; it narrows to 80km by T-12h. Pre-positioning across 18 stores at T-72h means over-positioning for 16 stores if the cyclone lands at one.

**Approach:**
- Treat each at-risk store as a Bayesian node — pre-position partial stock (40–60% of expected incremental demand) at T-72h, escalate to 90–110% at T-36h as forecast narrows
- Use historical demand curves from prior events at similar severity (Instamart has been operating through ~30 disaster events already; data exists)
- Stochastic optimisation: minimise expected under-stock cost + expected over-stock cost + logistics cost, integrated over the forecast cone
- Post-event residual stock is re-positioned during recovery phase; losses are absorbed into an explicit "resilience premium" budget line

### 2. Integrating IMD and NDMA data formats

**Problem:** IMD publishes in a mix of PDF bulletins, JSON APIs (for some products), and Twitter handles. NDMA has its own format. State DMAs vary wildly. No single schema.

**Approach:**
- Per-source adapter agent that normalises to a canonical disaster event schema
- LLM-based parsing of IMD PDFs for structured extraction (event type, severity, affected area, confidence, lead time)
- Cross-validation: same event should appear in multiple feeds within 2 hours; if only one source, treat as low-confidence
- Explicit human-in-the-loop override for ops team to promote or demote a forecast

### 3. Staple vs convenience routing ethics

**Problem:** "Staple-first" priority in an affected zone means someone's ice-cream order gets delayed. User pushback is real.

**Approach:**
- Transparency first: a clear in-app banner "your zone is under NDMA Orange alert; essentials get priority routing"
- Define staples narrowly, per-disaster (cyclone: drinking water, non-perishable food, candles, first aid; heatwave: water, ORS, coolant foods; flood: dry foods, water-purification)
- Convenience items are not blocked — they're just deprioritised
- User can flag an order as medical-urgent (asthma inhaler etc.) and it jumps to priority queue
- Post-event, restore normal routing within 24h of alert de-escalation

### 4. Coordination with government without becoming government

**Problem:** If Instamart coordinates too tightly with NDMA, it becomes a mandated actor with obligations. If too loosely, the coordination is cosmetic.

**Approach:**
- MoU-based partnership: Instamart is a "resilience partner," not a statutory responder
- DMs get read-only dashboards + a directive channel that Instamart honours on a best-effort basis
- NGO orders are on cost-plus-small-margin during declared disasters (not free — free commitments break at scale)
- Clear boundaries: Instamart does not replace civil defence, community kitchens, or the civil supplies corporation

---

## 4-week solo-dev demo plan

### Week 1 — Prediction agent + data pipeline
- [ ] IMD ingestion adapter (RSS + PDF parsing for cyclone bulletins)
- [ ] NDMA SDMF adapter
- [ ] Canonical disaster event schema
- [ ] Postgres event timeline + pin-code mapping
- [ ] Prediction agent producing rolling forecasts for 5 at-risk zones

### Week 2 — Pre-Position agent + Instamart MCP
- [ ] Mock dark-store inventory model (8 stores in cyclone-prone Odisha coast)
- [ ] Historical demand curve synthesis for 3 prior events
- [ ] Stochastic optimiser for stock diversion
- [ ] Instamart MCP create_stock_transfer flow
- [ ] Pre-position decision log visible to ops

### Week 3 — Emergency Dispatch + NGO Coordination agents
- [ ] Emergency Dispatch agent with staple-first routing logic
- [ ] Safety floor enforcement (wind threshold)
- [ ] NGO API sandbox with 2 mock partners
- [ ] B2B priority order flow

### Week 4 — Municipal dashboard + demo video
- [ ] DM-facing read-only dashboard
- [ ] Directive override flow
- [ ] Replay Cyclone Biporjoy with system in the loop
- [ ] Architecture one-pager for NDMA / state DMA partnerships

### Stretch (post-acceptance)
- Heatwave module (different SKU mix + power-grid aware)
- Urban-flood micro-forecasting (Bangalore, Mumbai rain + drainage)
- Air-quality emergency module (Delhi mask + purifier demand)
- Post-event damage-assessment agent (claims support for affected riders and suppliers)

---

## Naming & branding

- **Bhandar** (भंडार) — "storehouse, reserve." Carries the civic-infrastructure weight; not a startup name.
- Tagline candidate: *"Toofan se pehle, zaroorat poori."* ("Before the storm, the need is met.")
- Visual: khadi-muted palette, monochrome map overlays, institutional seriousness.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Events covered per year | 40–80 declared disasters |
| Dark-stores in resilience graph | 700+ at scale; 40 in pilot (cyclone-belt states) |
| Under-stock reduction in affected zones | Target 70% vs non-resilience baseline |
| NGO partners | 6 at pilot (Goonj, Akshaya Patra, Red Cross, Doctors For You, Uday Foundation, CARE India) |
| Government MoUs | NDMA + Odisha, Tamil Nadu, Kerala, Maharashtra SDMAs |
| CSR / ESG metric | People served in declared disasters per year |
| Cost model | Resilience premium absorbed by Swiggy + partial CSR co-funding |

---

## What Swiggy gets from featuring this

- Civic-infrastructure positioning — a tier-change in government relations
- BRSR Principle 8 quantifiable disclosures
- CSR co-funding from corporates mandated under Schedule VII (i) and (xii)
- A moat — no competitor has the dark-store + rider density to replicate at this scale
- Storytelling asset — every disaster season produces real human-impact narratives

---

## If Swiggy pushes back

**"This is charity, not a commercial product."**
→ It is not charity. Resilience premium is absorbed partially by CSR co-funding, partially by modest price adjustment on non-essential SKUs in declared zones (within regulatory allowances), and partially by the reputational premium that raises steady-state retention. The ESG narrative alone is worth 2–4 bps of lower cost-of-capital once BRSR reporting kicks in.

**"Forecasting accuracy is too low to justify pre-positioning."**
→ Hence the staged deployment: 40–60% at T-72h, 90–110% at T-36h. We don't bet the full position on a T-72h forecast. Even a partial position is better than the current zero-position default.

**"Riders will be asked to operate in dangerous conditions."**
→ Hard safety floor is non-negotiable. Wind threshold, water depth threshold, visibility threshold — if any triggers, dispatch hard-stops. This is built into the Emergency Dispatch agent as a veto, not a heuristic.

**"What if NDMA or the DM issues a directive we can't honour?"**
→ Best-effort model, with clear SLA disclosure in the MoU. If the directive is "deliver 200 kits to village X in 4 hours" and the road is closed, the agent honestly reports infeasibility rather than committing and failing.

---

## ESG & partnership surface

This idea has the richest government-and-CSR surface of any in the portfolio:

| Partner | Lever |
|---|---|
| **NDMA** | Data MoU + dashboard rollout + coordinated field response |
| **IMD** | Forecast data partnership; reciprocal demand-signal sharing |
| **State DMAs** | District-level dashboards + disaster SOPs |
| **Goonj / Akshaya Patra / Red Cross** | NGO priority-order channel |
| **Corporate CSR** | Schedule VII (i) disaster management + (xii) rural development co-funding |
| **SEBI / BRSR** | Quantifiable Principle 8 disclosures for Swiggy's sustainability reporting |
| **World Bank / UNDP** | Climate-resilience programme co-funding at scale |

As Indian climate events accelerate through the late 2020s, Bhandar becomes structural, not optional. Swiggy either builds it, or a slower competitor eventually does and gets the government-relations premium.
