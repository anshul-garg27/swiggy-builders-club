# 58 — Rashan Bhandar: Full Deep Dive

800M Indians depend on PDS ration shops. Most of the time the system works; some of the time it doesn't — a shop runs out of wheat before the month's allocation, a beneficiary's mobile verification fails, a district official doesn't know which of their 400 shops is short on rice. Rashan Bhandar is an agent team that sits between the PDS shop, the beneficiary, the district official, and Swiggy Instamart — not replacing the PDS, but making the PDS's last-mile reliable in the hours when it fails.

---

## The one-sentence pitch

**Rashan Bhandar** is a PDS (Public Distribution System) coordinator agent team that runs continuously across every ration shop, beneficiary, and district office in a partner state — per-shop inventory agents, per-beneficiary WhatsApp agents in 6-8 Indian languages, district-reporting agents, emergency-supply agents that coordinate Instamart fallback when a ration shop is out of stock, and price-negotiator agents — bridging the PDS shop, the Ministry of Consumer Affairs / state Food & Civil Supplies department, the beneficiary's phone, and Swiggy's logistics, to reduce stockout hours in PDS shops without displacing the PDS itself.

---

## The 90-second pitch

India runs the largest targeted food-distribution program in the world. The National Food Security Act covers ~800M beneficiaries at subsidized grain prices (rice at ₹3/kg, wheat at ₹2/kg, coarse grain at ₹1/kg). The program is administered by the Ministry of Consumer Affairs at the central level and by each state's Food & Civil Supplies (FCS) department at ground level, through ~540,000 Fair Price Shops (ration shops). It works well on average. It fails in the tails: a ration shop runs out of wheat mid-month; the beneficiary walked 4 km to the shop only to find it locked or empty; the district office does not know in near-real-time which shops are stocked-out; when a beneficiary files a complaint it moves at the speed of government.

Rashan Bhandar is a non-replacement layer. It does not try to replace PDS — that would be a policy impossibility and a moral non-starter. It makes the PDS's last-mile reliable by doing four things continuously:

1. **Inventory pulse.** A per-shop agent reads (via opt-in integration with the shop's ePOS device or via an ultra-lightweight WhatsApp form for the shopkeeper) stock levels multiple times a day. The shopkeeper does not have to learn a new app; the agent meets them where they are.
2. **Beneficiary notification.** A per-beneficiary WhatsApp agent, in the beneficiary's language (Hindi, Bengali, Marathi, Tamil, Telugu, Odia, Kannada, Malayalam), proactively messages them when their entitled grain is available at their shop, or warns them when their shop is out. No more wasted 4km walks.
3. **District reporting.** A district-level agent rolls up shop-level pulse into near-real-time dashboards for FCS officials. Where human reporting lags by weeks, agent reporting is hourly.
4. **Emergency supply.** When a ration shop is out for > 24 hours in a pincode where beneficiary demand is time-sensitive (elderly, single-parent household, chronic illness), an emergency-supply agent coordinates an Instamart-backed cost-recovery delivery of basic staples to the beneficiary at subsidy-equivalent cost (the state covers the delta out of the emergency-allocation budget that already exists for such situations). Instamart is a backup, not a replacement.

This is unthinkable as one agent. It is tractable as a team — one agent per shop, one per beneficiary, one per district, one per emergency. Multi-agent is the product and the only economic shape in which it works at 800M scale.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Rashan Bhandar scores |
|---|---|
| MCP composition | ✔ Instamart as backup supply; Food not used here |
| Agent architecture | ✔ Per-shop + per-beneficiary + per-district + emergency + negotiator |
| Hard sub-problem | ✔ Government-citizen bridge at 540k-shop scale across 6-8 languages |
| Specific user | ✔ Ration-card-holder households + FCS officials + shopkeepers |
| Distribution hypothesis | ✔ State-government partnership; state-wide rollout from one MoU |
| Compounding usage | ✔ Monthly ration cycle; every household every month, forever |
| India-depth | ✔ NFSA, FCS, ePOS, ration-card hierarchy, pincode realities of PDS |
| Banned-list clean | ✔ Instamart is backup supply, not PDS replacement; no competitive |

Scored 21/25. India-depth is maxed (this is a product only buildable by people who understand NFSA + state FCS operations). The 4-week feasibility axis takes a hit — this is a slower ramp than consumer ideas — which is why the demo leans on a single-district pilot.

---

## Target user (personas)

**"Sunita Devi, 48, Nalanda district, Bihar, ration-card holder."** AAY (Antyodaya Anna Yojana) card, entitled to 35kg grain/month at subsidy. Lives 3.2 km from her Fair Price Shop in Rajgir block. Has a feature phone but her son (18) has a smartphone with WhatsApp. Last month she walked to the shop twice in one week because it was "bandh" both times. The shopkeeper told her "wheat khatam, agle haftey aao" without explaining further. She lost 3 hours of wage labor. With Rashan Bhandar, her son's WhatsApp gets a message on the 6th of the month — "Maa ka 35kg rashan ab available hai, Rajgir PDS shop, morning 8am-11am best time; wheat 20kg, rice 10kg, dal 2kg, sugar 3kg." If the shop is out, the message says "ghar par delivery ka option hai, cost government pe hai, confirm?"

**"Rakesh Kumar, FCS district officer, Nalanda, Bihar."** Oversees 380 ration shops. Today his dashboard is a weekly paper-filed report. He knows stockouts happen; he does not know which shops, when, for how long, in near-real-time. With Rashan Bhandar, he opens a dashboard at 9am and sees 11 shops are currently out of wheat, 2 have been out >24h. He messages the truck operator and reallocates. Before Rashan Bhandar, this loop took 4-7 days.

**"Chand Bhai, Fair Price Shop owner, Rajgir."** Runs the shop under state license. 1,400 card-holders linked to his shop. He uses the ePOS device the state supplied for beneficiary authentication. Rashan Bhandar integrates with ePOS where possible; where not, he responds to a twice-daily WhatsApp "kya stock hai abhi?" from his shop-agent and types short replies. No new app to learn.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│          Public interfaces                                    │
│  Beneficiary WhatsApp · Shopkeeper WhatsApp · ePOS feed       │
│  District dashboard · Ministry / FCS reporting portal         │
└──────────────┬───────────────────────────────────────────────┘
               │
               ▼
  ┌──────────────────────────────────────────────────────────┐
  │     Per-Shop Inventory Agents (~540k, phased rollout)    │
  │  WhatsApp shopkeeper chat + ePOS if available            │
  │  Reads stock 2-4×/day · writes to shop_state             │
  └──────────────┬────────────────────────────────────────────┘
                 │
                 ▼
  ┌──────────────────────────────────────────────────────────┐
  │     Per-Beneficiary WhatsApp Agents                       │
  │  Language-adaptive · notify on availability / outage     │
  │  Multi-household aggregation where ration card covers 5+ │
  └──────────────┬────────────────────────────────────────────┘
                 │
                 ▼
  ┌──────────────────────────────────────────────────────────┐
  │     District-Reporting Agent (1 per district)             │
  │  Rolls up shop pulse · near-real-time dashboard          │
  │  Writes FCS incident-reports in the state's format        │
  └──────────────┬────────────────────────────────────────────┘
                 │
      ┌──────────┴──────────┐
      ▼                     ▼
  ┌──────────────────┐   ┌──────────────────────────────────┐
  │ Emergency-       │   │  Price-Negotiator Agent          │
  │ Supply Agent     │   │  For the emergency-backup cases  │
  │ (Instamart       │   │  Negotiates wholesale subsidy    │
  │ fallback)        │   │  rate with Instamart ops         │
  └──────────────────┘   └──────────────────────────────────┘
```

### Orchestration pattern

**Per-entity (shop, beneficiary, district) event-driven with hierarchical reporting.** Shops emit inventory events; beneficiary agents subscribe; district agent aggregates; emergency agent triggers on outage-duration thresholds; price-negotiator runs in near-real-time when an emergency is fired. This is explicitly a government-citizen bridge — the architecture mirrors the administrative hierarchy.

Instamart usage is bounded and last-resort. Only activated when: (a) PDS shop is out > 24h, (b) beneficiary has high-priority status (elderly / disability / chronic illness), (c) district officer has approved the emergency-allocation budget in advance, (d) beneficiary has consented. It is not a parallel PDS.

---

## Claude Code Agent Team Architecture

The hero section for Rashan Bhandar.

### Agent 1 — Per-Shop Inventory Agent (sa-{shop_id})

**Role.** Maintains near-real-time inventory pulse per ration shop. Depending on infrastructure:
- **ePOS-integrated shops (~60% nationwide, higher in digitized states like Andhra, Tamil Nadu, Karnataka).** Reads stock updates from the state's ePOS API with consent + MoU.
- **WhatsApp-only shops.** Pings the shopkeeper twice daily with a 30-second structured form: "aaj kitna wheat? rice? dal?" with canned options. Shopkeeper replies in <30 seconds.

**MCP / tools.**
- Read: ePOS API (state-specific; starts with one state as pilot), Swiggy Instamart wholesale-price feed (for the price-negotiator upstream).
- Write: `shop_state` table update, outage-event emission.

**Model routing.**
- Haiku 4.5 for parsing shopkeeper WhatsApp replies (these are structured and short).
- Sonnet 4.6 for anomaly reasoning (reported-out-of-wheat but authority shows shop-received-truck-yesterday — something's wrong, surface to district).
- Opus 4.5 never — scope too narrow.

**Language.** Shopkeeper-agent conversation in regional language. Sarvam AI for multilingual ASR/TTS where WhatsApp voice notes are used; text-only form by default.

**Failure mode.** Shopkeeper non-responsive > 48h → district agent gets a "communication gap" flag, not an "outage" flag.

### Agent 2 — Per-Beneficiary WhatsApp Agent (ba-{cardholder_id})

**Role.** The beneficiary's voice of the system. Messages every beneficiary in their language:
- When entitled grain becomes available at their linked shop.
- When their linked shop is out of stock (with ETA if known).
- When the card verification/re-KYC window opens.
- On monthly entitlement refresh.
- On emergency-supply offer (when applicable).

Handles beneficiary replies: questions ("kab milega wheat?"), problems ("shopkeeper ne sirf 15kg diya, mera 20kg ka haq hai"), complaints (file with district agent).

**MCP / tools.**
- Read: `beneficiary_state` (entitlement, card details, linked shop, health flags if declared for priority), `shop_state` from the beneficiary's linked shop.
- Write: `file_complaint(beneficiary_id, issue, evidence_jsonb)` — routes to district-agent's queue.
- Communication: WhatsApp Cloud API, Sarvam AI multilingual for typed or voice messages.

**Model routing.**
- Haiku 4.5 for notification generation (templated, 80%+ of traffic).
- Sonnet 4.6 for open-ended beneficiary questions and complaint-intake ("shopkeeper is demanding bribe for my rations" — sensitive, needs empathy + careful escalation).
- Opus 4.5 never — stakes are high but reasoning depth is bounded by policy lookups.

**Languages.** Phase 1: Hindi, Bengali, Marathi. Phase 2: Tamil, Telugu, Odia, Kannada, Malayalam. Sarvam AI for Indian-language ASR/TTS + translation.

**Failure mode.** Non-responsive beneficiary (no WhatsApp, feature-phone only) — fallback to district-agent's outbound SMS gateway (lower fidelity but universal reach).

### Agent 3 — District-Reporting Agent (dr-{district_id})

**Role.** The state-government-facing face. Per-district agent that:
- Rolls up shop-level pulse into district dashboards (hourly refresh).
- Writes formal reports in the state FCS department's required format (each state has its own template; the agent is configured per state on MoU).
- Triages beneficiary complaints, routes to FCS officer, tracks resolution.
- Initiates emergency-supply requests when shop-outage thresholds breach.

**MCP / tools.**
- Read: all shops + beneficiaries in district, policy rules (NFSA entitlements, state-specific add-ons), open emergency-budget balance.
- Write: formal FCS report (PDF + structured), incident-ticket to FCS workflow system (state-specific API), `initiate_emergency_supply` event.

**Model routing.**
- Sonnet 4.6 for report composition and complaint-triage reasoning.
- Opus 4.5 for complex multi-shop allocation reasoning (when 3 shops are out of wheat and 1 truck is available, where does it go first? — policy + priority + logistics).

**Failure mode.** Workflow-system down → dr agent queues and retries with exponential backoff; district officer gets direct WhatsApp message for severe cases.

### Agent 4 — Emergency-Supply Agent (es)

**Role.** The Instamart-fallback coordinator. Activated when:
1. A beneficiary's linked shop has been out > 24h (or > 12h for priority beneficiaries).
2. District officer has pre-approved that district's emergency-budget for the month.
3. Beneficiary has active consent to the backup option (opt-in at enrollment).

Then: composes a staple basket equivalent to the beneficiary's pending entitlement, at subsidy-adjusted prices (government covers the delta from the emergency budget already allocated for such contingencies). Places the order through Instamart. Coordinates delivery to beneficiary's address (using the address already on ration card). Beneficiary pays the subsidy price; government settlement covers the difference.

**MCP / tools.**
- Read: beneficiary entitlement, `shop_state` outage context, Instamart pincode availability.
- Write: Swiggy Instamart MCP `search_products` + `update_cart` + `checkout` with state-government payment rail (a B2G settlement account, not beneficiary's card).

**Model.** Sonnet 4.6 — basket composition for grain substitution (if exact entitlement SKUs aren't available, pick closest equivalent within policy).

**Failure mode.** Instamart pincode-gap → es returns `NO_INSTAMART_COVERAGE`; district-agent falls back to expediting inter-shop grain reallocation through normal FCS channels.

### Agent 5 — Price-Negotiator Agent (pn)

**Role.** The B2G economics side. For the emergency-supply cases, Instamart wholesale prices matter — the state's emergency budget is finite. pn continuously negotiates a standing wholesale SLA with Swiggy Instamart's B2G team. It is not a real-time negotiator with every order; it is a quarterly-rate-card negotiator and a per-region volume forecaster that Swiggy's ops team uses to commit volumes.

**Tools.** Read on historical emergency-supply demand, Instamart wholesale price feed, state emergency-budget utilization; write on `rate_card` proposals.

**Model.** Opus 4.5 for the quarterly negotiation-brief generation. This is a handful of runs per year; worth the spend.

**Failure mode.** Rate-card lapse → es uses last-known-good rates with a volume cap until pn reconciles.

### Shared state schema

```
states(id, name, fcs_api_config, language_priority[])
districts(id, state_id, name, officer_contact)
shops(id, district_id, license_no, owner_name, pincode,
      epos_enabled, whatsapp_contact, linked_beneficiaries_count)
beneficiaries(id, card_type [PHH | AAY], card_number_hash,
              linked_shop_id, pincode, household_size, priority_flags[],
              whatsapp_primary, language, consent_flags)
shop_state(shop_id, skus jsonb, observed_at, source [epos | whatsapp])
outages(id, shop_id, started_at, ended_at?, sku, severity)
notifications(id, beneficiary_id, type, content, sent_at, delivered, replied)
complaints(id, beneficiary_id, type, text, filed_at, district_ticket_ref,
           status, closed_at)
emergency_supply(id, beneficiary_id, triggered_by_outage_id,
                 basket jsonb, subsidy_price_inr, market_price_inr,
                 state_settlement_ref, status, placed_at)
rate_cards(state_id, effective_from, effective_to, rates_jsonb)
```

### Orchestration pattern specifics

- **Temporal** for per-shop, per-beneficiary, per-district workflows. Each entity has a long-lived workflow; workflows signal one another.
- **pg_notify** for shop-state → beneficiary notification fan-out.
- **State-specific API adapters.** Each state FCS has its own workflow system; one adapter per state, hidden behind a common interface.
- **Central ministry reporting** via a monthly roll-up agent that aggregates district-level data into ministry-format reports.

### Cost routing summary

| Agent | Haiku % | Sonnet % | Opus % |
|---|---|---|---|
| sa (per-shop) | 90 | 10 | 0 |
| ba (per-beneficiary) | 85 | 15 | 0 |
| dr (per-district) | 20 | 70 | 10 |
| es | 10 | 85 | 5 |
| pn (quarterly) | 0 | 20 | 80 |

At pilot scale of 1 district × 380 shops × ~400k beneficiaries, projected cost ~₹6-8L/month ops-only (agent inference + WhatsApp messaging). At full-state scale (~20 districts in a mid-sized state), ~₹1.2Cr/month. At 800M national beneficiaries across multiple states, ~₹80-120Cr/year — a rounding error on NFSA budgets (which are in the ₹2L+ crore range) and a meaningful reduction in the cost of outage-and-complaint handling that the state currently absorbs at higher human-admin rates.

### Failure / handoff protocol

- **Privacy and consent.** Every beneficiary must opt-in. Ration-card numbers are hashed at rest. Voice/text interactions are logged for audit with right-to-delete support. No beneficiary PII leaves state-government-controlled infrastructure without explicit MoU provision.
- **Digital divide.** Many beneficiaries lack smartphones. ba agent gracefully degrades to SMS via district-agent's bulk channel, and critical notifications fall back to the shopkeeper's noticeboard workflow.
- **Shopkeeper non-cooperation.** Some shopkeepers may resist daily pulse requests (it reveals corruption opportunities). MoU requires participation as license condition; non-compliance is a district-officer issue, not an agent issue.
- **False-outage.** If shopkeeper reports "out" but ePOS shows stock, dr flags for officer investigation and ba messages beneficiaries with a "we're confirming — please wait before walking" message rather than propagating the unverified outage.
- **Emergency-abuse.** es has per-beneficiary monthly caps (1 emergency-fallback per beneficiary per month except for declared priority cases); rate-limits at district level.

### Eval loop

- **Daily:** outage-resolution-time trend per district; notification delivery rates; complaint-closure times.
- **Weekly:** ministry + state FCS review; accuracy of ePOS-vs-WhatsApp inventory pulse reconciliation.
- **Monthly:** beneficiary-satisfaction survey via ba agent (5 short questions, opt-in), ration-card-coverage audit, emergency-supply utilization review.
- **Quarterly:** independent audit (state AG or external) on fraud indicators, budget utilization, and system efficacy.

---

## MCP / tool usage plan

### Swiggy Instamart MCP (backup supply only)
- `search_products`, `get_product_details`, `update_cart`, `checkout`, `track_order` — gated to es agent only, with state-government B2G payment rail.
- Hard policy: no promotion of Instamart to beneficiaries as a PDS replacement. Messaging explicitly says "emergency-only because your PDS shop is out".

### External / government tools
- State FCS ePOS API (MoU-based, per state).
- State FCS workflow system (per-state incident reporting).
- WhatsApp Cloud API (bulk + conversational).
- Sarvam AI for 8 Indian languages (ASR/TTS + translation).
- Twilio for SMS fallback.
- Postgres + pgvector for shared state.
- Temporal for workflow orchestration.

---

## The hard parts

### 1. Government-partnership gating

**Problem.** Every feature requires MoU with Ministry of Consumer Affairs + state FCS department. Government sales cycles are long.

**Approach.** Start with one progressive-digital-governance state (Andhra Pradesh, Telangana, or Kerala — all have mature ePOS and open-tender culture). Single-district pilot for Month 1-4. Pilot-to-state expansion by Month 6-12. Ministry-level MoU follows state success stories.

### 2. Digital divide

**Problem.** A large fraction of beneficiaries are elderly, illiterate, or don't have smartphones.

**Approach.** ba agent's primary channel is WhatsApp but fallback is SMS via bulk gateway with short-message templates pre-translated. Family-member WhatsApp linking (common pattern — son or daughter-in-law is the household WhatsApp hub). Village-level volunteer program (ASHA workers, panchayat secretaries) for last-mile notification in low-connectivity pockets.

### 3. Not displacing PDS

**Problem.** Easy mistake: Instamart scales, PDS shops look weak by comparison, political narrative shifts to "replace PDS with Instamart". That would be wrong both ethically (PDS serves beneficiaries Instamart cannot reach at scale) and operationally (Instamart's pincode coverage is a fraction of PDS's, especially rural).

**Approach.** Hard product rule: Rashan Bhandar's dashboard foregrounds PDS shop health. Instamart usage is capped + emergency-gated + state-budget-controlled. Messaging and UX never frame Instamart as "better than your PDS shop" — always as "backup when your shop is temporarily out". State FCS reports track PDS shop uptime as primary KPI; emergency-supply as leading indicator of shop-health failure.

### 4. Trust + sensitivity at scale

**Problem.** Beneficiary data is politically sensitive. Any data leak or misuse could end the partnership in a day.

**Approach.** State-government-controlled infrastructure; Swiggy's infra processes only anonymized + consented data. Independent audit rail. Consent UX clearly explains what's shared and what isn't. Opt-out is one WhatsApp message away. No monetization of beneficiary data ever.

---

## 4-week solo-dev demo plan

### Week 1 — Single pilot district skeleton
- [ ] Postgres + Temporal
- [ ] Pilot district config — 20 pilot shops + 5,000 beneficiary simulated/consented
- [ ] sa agent with WhatsApp-shopkeeper-pulse twice a day
- [ ] shop_state table populated from real pilot

### Week 2 — Beneficiary + district
- [ ] ba agent messaging in Hindi for 500 consenting beneficiaries
- [ ] dr agent dashboard for district officer
- [ ] Complaint-intake flow

### Week 3 — Emergency supply
- [ ] es agent with mock Instamart MCP calls
- [ ] State B2G settlement mock
- [ ] Emergency-cap + eligibility gate logic

### Week 4 — Pitch + MoU draft
- [ ] Demo: "Sunita Devi scenario" end-to-end on a real WhatsApp number
- [ ] Draft MoU template for state FCS partnership
- [ ] Architecture + governance memo for Ministry/state review

---

## Naming & branding

- **Rashan Bhandar** (राशन भंडार) — "the ration store/warehouse." The agent is the attendant at the store, not a replacement for the store.
- Tagline candidate: *"Aap ka rashan, aap ke phone par."* ("Your ration, on your phone.")
- Government-first branding; consumer-invisible that Swiggy is the tech partner unless explicitly stated in the MoU.

---

## Metrics Swiggy (and state partners) will ask about

| Metric | Answer |
|---|---|
| PDS shop stockout-hours reduction | Target 30%+ in pilot district over 6 months |
| Beneficiary "wasted walk" reduction | Target 60%+ (measured via pre/post survey) |
| Emergency-supply activation rate | ≤ 3% of beneficiaries in any month (budget-capped) |
| District-officer decision latency | Incident-to-allocation < 6 hours vs baseline of 4-7 days |
| Languages supported at pilot launch | Hindi + 2 regional (per state) |
| Cost per beneficiary per month | ≤ ₹0.15 all-in at state scale |
| Partnerships required | State FCS MoU (1), Ministry MoU (1), Swiggy B2G rate-card (1) |

---

## What Swiggy gets from featuring this

- The largest possible ESG narrative — demonstrable government-scale public-benefit deployment.
- A state-level partnership template that can expand into other programs (Mid-Day Meal monitoring, Anganwadi supply).
- Proof that Swiggy's MCP + Instamart infrastructure can serve public-good use cases as a first-class citizen.
- A story that clears any remaining reviewer doubts about "is MCP a real platform": *Rashan Bhandar is running in every FPS in one Indian state.*

---

## If Swiggy pushes back

**"Isn't this competing with PDS?"**
→ No. The product rule is explicit: Instamart is a bounded emergency backup, capped by state budget, only activated when the PDS shop is out, never promoted as a replacement. PDS shop health is the north-star KPI on every dashboard.

**"Government partnerships take years."**
→ The 4-week demo is intentionally ministry-independent — one-district pilot with a friendly progressive state (AP/TG/KL). MoU expansion follows demonstrated pilot outcomes. Meanwhile we have a working system from Month 4 onward.

**"Data sensitivity is too high."**
→ State-government-controlled infra. Consented opt-in. Hashed identifiers. Independent audit. Right-to-delete. No monetization. These are hard constraints embedded in the system design, not slogans.

**"What's Swiggy's commercial case?"**
→ B2G emergency-supply revenue (low-margin but volume-stable and politically blessed). Strategic ESG positioning. Partnership template that opens Anganwadi, school-meal, disaster-relief opportunities. The long-arc commercial case is not emergency-supply margin; it is being the platform-of-trust that state governments call when they need logistics.

**"800M beneficiaries × 5 agents = 4 billion agents. Is that feasible?"**
→ Spot activation + event-driven. Most agents are idle most of the time; ba agent wakes ~2-4 times/month per beneficiary. Shared infrastructure reduces per-entity memory. Phased rollout by state. The economics work because the unit cost per beneficiary is ≤ ₹0.15/month.

**"What if a state changes government mid-contract?"**
→ The MoU is with the state administration and is designed to survive elections (the NFSA is a law, not a political program). We plan for bipartisan acceptance by making the system strictly assistive, transparent, and audit-friendly.
