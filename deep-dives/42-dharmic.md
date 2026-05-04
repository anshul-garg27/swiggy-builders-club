# 42 — Dharmic: Full Deep Dive

Revolutionary-tier pick. Religious-practice-native commerce. Models Hindu, Muslim, Sikh, Jain, Christian, Buddhist, and Parsi dietary rules, fasting calendars, purity/offering rules, and congregation-scale meals as first-class data — something no global platform has ever done.

---

## The one-sentence pitch

**Dharmic** is a religious-practice-native commerce agent that treats every Indian faith tradition's dietary rules, fasting calendars, and congregational food customs as first-class knowledge, letting individuals, inter-faith households, pilgrimage travellers, and places of worship order with full practice awareness through Swiggy Food, Instamart, and Dineout.

---

## The 90-second pitch

Religious dietary observance is the largest unserved sector of Indian food commerce, and nobody talks about it because nobody has modelled it. A Jain household during Paryushan avoids eight categories of food. A Muslim family during Ramadan observes specific pre-dawn sehri and sunset iftar windows. A Brahmin observes Ekadashi eleven times a year. A Sikh family participating in a gurudwara langar contributes according to sewa customs. A Christian household observes Lent. A Parsi observes Muktad. An inter-faith household (increasingly common in urban India) navigates all of the above simultaneously. Every existing food-commerce app treats this as a "veg/non-veg" checkbox.

Dharmic is the knowledge graph. For each of India's major faith traditions it models: prohibited foods (granular — not just "veg" but "root-vegetable-exclusion", "onion-garlic-exclusion", "meat-on-Fridays", "no-fish-during-Varalakshmi"), fasting calendars (lunar-cycle aware — Ekadashi shifts, Ramadan shifts, Christian liturgical calendar), specific dishes (sabudana khichdi for vrat, kheer for Eid-ul-Fitr, halwa for Lohri, kadah-prasad for gurpurab), purity/offering rules (what's offered at temple, what's prasad, what's sadaqah), and congregation meals (temple bhandaras, mosque iftars, gurudwara langars, church potlucks).

On top of that graph: a fleet of agents. A household agent reconciles inter-faith family food. A pilgrimage agent handles Kumbh (600M attendees), Vaishno Devi (10M/yr), Sabarimala (50M/yr), Amarnath, Ajmer Sharif. A congregation agent orchestrates langar meals for 10,000 devotees on gurpurab. A temple agent coordinates prasad distribution with Instamart inputs and Food catering output.

This is revolutionary because religious observance is load-bearing for billions of Indians daily, and no digital commerce platform anywhere in the world has ever modelled it as data. Not Amazon, not Flipkart, not Swiggy today, not Zomato. For Swiggy, Dharmic unlocks flows that don't exist in any existing app: 600M Kumbh pilgrims ordering sattvic meals in Prayagraj, 50M Sabarimala pilgrims observing 41-day vratham, 200M Indian Muslims coordinating iftar across a full lunar month, 5M Jains navigating Paryushan. Categories that are measurable, recurring, and deeply tied to commerce today are routed through informal networks because no platform speaks their language.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Dharmic scores |
|---|---|
| MCP composition | ✔ All three servers (Food, Instamart, Dineout) with rule-engine layer |
| Agent architecture | ✔ Per-tradition rule-engine agents + orchestration agent |
| Hard sub-problem | ✔ Lunar calendar reasoning, knowledge graph depth, inter-faith reconciliation |
| Specific user | ✔ Multiple: observant individual, inter-faith family, pilgrim, congregation |
| Distribution hypothesis | ✔ Temple + mosque + gurudwara institutional partnerships + diaspora |
| Compounding usage | ✔ Every observance repeats (weekly, monthly, annually) |
| India-depth | ✔ Deepest on the list — literally cannot be built without Indian domain expertise |
| Banned-list clean | ✔ Not aggregation, not scraping, not brand-hiding |

India-depth is the strongest signal. A Bay Area team literally cannot build the Sabarimala 41-day vratham flow without someone who has observed it.

---

## Target user (persona)

Dharmic has four personas because the product has four shapes. Each is real:

**"Priyanka Menon, 42, Mumbai"** — observant Hindu, her husband Faizan is Muslim, their two kids are being raised in both traditions. During Ramadan Faizan observes iftar; during Navratri Priyanka eats only fruits and sabudana for 9 days; during Christmas her mother-in-law visits and there's fish curry on the table. Today Priyanka runs a Google Keep note with three calendars and orders from four apps. Dharmic is a single agent that understands the household observes all of it.

**"Venkat Reddy, 58, Hyderabad"** — undertaking 41-day Sabarimala vratham before pilgrimage. No non-veg, no onion, no garlic, sleeps on floor, wakes 4am, specific pujas. He used to rely on his wife to manage food; she's out of town this week. Dharmic handles his full vratham diet — ordering sattvic meals from compliant restaurants, stocking pantry basics that pass vratham rules, tracking the countdown to yatra day.

**"Reverend Father George, 61, Kochi"** — organising the Christmas Eve community dinner for his parish of 2,000 families. Bulk catering split across 12 drop-off zones in Kochi, Lenten rules for the pre-Christmas week, GST-invoiced for church accounts. Today he calls eight caterers individually. Dharmic orchestrates the whole thing.

**"Kaur Sahiba Manpreet, 49, Amritsar"** — serves on the langar committee at a local gurudwara. The gurpurab langar serves 8,000 devotees. Today she runs Whatsapp groups with eight grocery vendors and four cooks. Dharmic coordinates Instamart bulk inputs + volunteer-chef logistics + compliant seva offerings.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    User Channels                              │
│  WhatsApp · Voice · Web · Temple-kiosk tablet · Mosque PA    │
└────────────┬─────────────────────────────────────────────────┘
             │
             ▼
   ┌──────────────────────────────────────────────┐
   │     Intent Router                            │
   │  Classify: individual / household / pilgrim  │
   │  / congregation / inter-faith                │
   └─────────────┬────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────────────────────┐
│          Dharmic Knowledge Graph (Neo4j + Postgres)           │
│  Traditions × prohibited-foods × fasting-dates                │
│  × specific-dishes × purity-rules × congregation-customs      │
│  Calendar: panchang + hijri + liturgical + Jain + Sikh tithi  │
└──────────────────────────────────────────────────────────────┘
                 │
      ┌──────────┼──────────┬──────────┬─────────┐
      ▼          ▼          ▼          ▼         ▼
┌─────────┐ ┌─────────┐ ┌─────────┐ ┌──────┐ ┌────────┐
│ Hindu   │ │ Muslim  │ │ Sikh    │ │ Jain │ │ Other  │
│ Rules   │ │ Rules   │ │ Rules   │ │Rules │ │ (Chr,  │
│ Agent   │ │ Agent   │ │ Agent   │ │Agent │ │ Bud,   │
│         │ │         │ │         │ │      │ │ Parsi) │
└─────────┘ └─────────┘ └─────────┘ └──────┘ └────────┘
      │          │          │          │         │
      └──────────┴─────┬────┴──────────┴─────────┘
                       │
                       ▼
      ┌──────────────────────────────────────┐
      │    Application Agents                │
      │  Individual │ Household │ Pilgrimage │
      │  Congregation │ Inter-faith reconcile│
      └────────────────┬─────────────────────┘
                       │
                       ▼
      ┌──────────────────────────────────────┐
      │     Swiggy MCP Layer                 │
      │   Food · Instamart · Dineout         │
      └──────────────────────────────────────┘
```

### Key components

**Dharmic Knowledge Graph.** Stored in Neo4j for relational depth (tradition → sub-tradition → observance → rules → dishes → restaurants) plus Postgres for transactional data (orders, calendars, user profiles). This is Dharmic's crown jewel — hand-curated with domain-expert partners across faith traditions, validated by community committees. Open-source over time (every tradition's rules contributed back to the public graph under a permissive license).

**Per-tradition Rules Agents.** Each tradition has its own dedicated rules agent. Why separate? Because Ekadashi rules are not a subset of Paryushan rules — they're different logic, different calendar, different dishes. The Hindu rules agent itself has sub-specialisations (Vaishnava, Shaiva, Shakta, sect-specific). The Muslim rules agent handles Sunni/Shia/Sufi variations, the halal-certified food filter, Ramadan iftar/sehri timing by geography. Jain agent handles Svetambara vs Digambara, root-vegetable exclusion, Paryushan intensifications. Sikh agent handles langar dietary principles, gurpurab offerings, amrit-dhari members.

**Application Agents.** Sit on top of the rules agents. Five primary:
- **Individual agent:** personal observance (Priyanka during Navratri)
- **Household agent:** multi-member reconciliation (joint family with mixed observances)
- **Pilgrimage agent:** yatra-specific diet + logistics
- **Congregation agent:** bhandara / iftar / langar / potluck orchestration at scale
- **Inter-faith household agent:** reconciles conflicting observances in mixed households

Each application agent calls the relevant rules agents as sub-services, composes output, chains MCP calls for execution.

---

## MCP tool usage plan

Dharmic uses all three Swiggy MCP servers. The novel contribution is the rules-aware filtering and composition layer between user intent and MCP calls.

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Filtered by tradition-compatibility (sattvic, halal, jain, vrat-friendly, kosher-ish) |
| `get_restaurant_menu` | Per-dish filter: check against prohibited-ingredients for active observances |
| `update_food_cart` | Multi-item cart that satisfies every active observance in the household |
| `place_food_order` | Final order after rule-validation and user confirmation |
| `track_food_order` | Delivery tracking, possibly with mosque-entry or temple-entry handoff |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Filtered by purity level (e.g., "brahmanical pure", "jhatka", "halal-certified") |
| `update_cart` | Bulk cart for bhandaras, iftars, langars — scaled to headcount |
| `checkout` | Single large order for a congregation event |
| `track_order` | Coordinate arrival timing to match ritual schedule |

### Swiggy Dineout MCP

| Tool | When called |
|---|---|
| `search_restaurants_dineout` | Find venues compatible with observances (pure-veg, halal, zabiha, jain-friendly) |
| `book_table` | Book with dietary constraints flagged at the restaurant |
| `get_available_slots` | Aware of iftar sunset timing; avoids fasting hours for observant bookers |

### Example chained flow — Sabarimala pilgrim on day 38 of vratham

Venkat is on day 38. Tomorrow is irumudi kettu (the sacred bundle tying). He hasn't eaten since 5am and needs a compliant dinner.

```
1. Venkat WhatsApp: "Mujhe dinner order karna hai, irumudi kal hai."
2. Intent-router classifies: Hindu / individual / pilgrimage (Sabarimala) / day-38
3. Hindu rules agent activates Sabarimala-vratham ruleset:
   - No non-veg (41 days)
   - No onion, no garlic
   - No alcohol, no smoking
   - Once-daily hot meal tradition
   - Prasad-like preparation preferred
   - Avoid restaurant food where possible; home-style only
4. Agent calls Food MCP: search_restaurants(
     near=pincode, 
     cuisine="south-indian-pure-veg", 
     tags=["sattvic", "no-onion-garlic"],
     open_now=true
   )
5. Top 3 results pulled. Each menu fetched via get_restaurant_menu.
6. Every dish filtered: 
   - Must be cooked without onion/garlic (ingredient check via graph)
   - Pure-veg (no eggs either; Sabarimala strict)
   - Prefer Kerala-style (Venkat's regional fit)
7. Remaining candidates: {curd rice, sambar rice, coconut rice, olan, avial}
8. Instamart cross-check: does Venkat have rice/curd at home?
   get_orders(last 7 days) infers: yes, he restocked on day 31.
9. Pilgrimage agent composes recommendation:
   "Swami Saranam. Day 38. Aapke liye olan + avial + rice ka combo, 
    koi onion-garlic nahi, prasadam-style. Rs 240. Confirm?"
10. Venkat: "Haan."
11. Agent calls Food MCP: place_food_order({...}, note="sabarimala vratham - 
    strict sattvic, no onion garlic please confirm in kitchen")
12. Post-delivery: agent updates Venkat's vratham-log.
    "Day 38 complete. 3 days to yatra."
```

This single intent used the Hindu rules agent (with Sabarimala-specific sub-rules), the pilgrimage application agent, the Food MCP with constraint-aware search, and the Instamart MCP for cross-checking pantry state. No existing app does any of this.

---

## The hard parts

### 1. Knowledge graph depth and correctness

**Problem:** Religious dietary rules are not documents — they are lived traditions with regional variation, sect variation, family variation. "Jain food" in Gujarat differs from Jain food in Karnataka. "Halal" in Hyderabad differs from halal in Kerala. Getting it wrong insults the user.

**Approach:**
- Engage per-tradition domain advisors (5-7 per major tradition) during graph construction. Validators include: Shankaracharya-math-affiliated scholars for Hindu, recognised Imams + halal-certification bodies for Muslim, SGPC representatives for Sikh, Jain terapanthi/svetambara elders, senior Catholic clergy, Buddhist monastic orders, Parsi Panchayat.
- Community-review layer: every rule in the graph has a "verified by" field listing advisors who approved it. Users can flag disagreements; disputes route to human review.
- Source attribution: every rule cites a source (scripture, tradition, regional custom). No un-sourced claims.
- Graph versioning: traditions evolve; versions are dated. Historical queries remain accurate.

### 2. Lunar and liturgical calendar reasoning

**Problem:** Hindu tithi, Islamic hijri, Christian liturgical, Jain tithi, Sikh tithi are all separate calendars. They don't align with Gregorian dates; they shift year-over-year; they depend on regional sighting (moon sighting for hijri varies by geography). Ekadashi in Bangalore is different from Ekadashi in Mumbai some years.

**Approach:**
- Panchang engine with regional longitude-latitude awareness (drik-panchang for Hindu). Similar hijri engine with regional moon-sighting overrides.
- Liturgical calendar via Vatican authoritative source + regional Orthodox variants.
- Every calendar query is `(tradition, date, location) → observances[]`. Cached per-region per-day.
- Dispute resolution for edge cases (where two panchang schools disagree): default to the user's declared school at profile setup.

### 3. Inter-faith household reconciliation

**Problem:** A three-member household where the mother is Jain, father is Sikh, and daughter is atheist but vegetarian creates a constraint problem. Dinner must: have no root vegetables (Jain), be cooked without caste-related purity issues the Sikh member may or may not observe, and match the daughter's plain veg preference.

**Approach:**
- Household as a graph of members; each member has their own active observances.
- Inter-faith-reconciler agent takes the intersection for shared meals, the union for optional dishes, flags true conflicts for user resolution.
- Segregation-aware: if observances are mutually exclusive for shared food, suggests separate dishes on the same order with a "respects-everyone" framing.
- Explicit UX: "Tonight's options: option A (Jain-strict, everyone can eat), option B (Jain + non-Jain separate dishes)."

### 4. Pilgrimage-scale surges

**Problem:** Kumbh Mela 2025 had 660M attendees across 45 days. Peak-day volume was 100M people in one city. No food-commerce app has handled a flow like this. Load is not just peak — it's localised and ritual-timed (every Amrit Snan day spikes).

**Approach:**
- Regional pre-scaling: for major pilgrimage events, Swiggy infrastructure team co-plans capacity 3-6 months ahead. Dharmic provides demand forecast by day, by food-type.
- Pre-configured pilgrimage packs: small-medium-large compliant meal packs orderable in bulk, reducing per-order composition time.
- Volunteer-chef activation: partnership with Lakshmi (idea 41) for surge supply from home cooks in pilgrimage-adjacent towns.
- Graceful degradation: when platform capacity is near limit, agent surfaces "community langar available 2km away" as an alternative — not an order, but a service.

### 5. Respect and non-commercialisation of sacred spaces

**Problem:** Monetising religious observance the wrong way is offensive. Hindus will not tolerate prasad being treated as an e-commerce SKU. Muslims will not tolerate iftar being profit-mined.

**Approach:**
- Deliberate commercial restraint: no surge pricing on fasting-meal deliveries during Ramadan or Karwa Chauth. Dharmic eats the margin or co-sponsors.
- Non-commercial community flows: langar, bhandara, and iftar coordination is free for registered places of worship.
- Religious accuracy is non-negotiable; commercial fit is negotiable. If a Swiggy business requirement conflicts with religious accuracy, accuracy wins.
- Brand positioning: Dharmic is a service *to* the observance, not a monetisation *of* the observance. This is a UX, marketing, and pricing decision enforced from day 1.

---

## Claude Code Agent Team Architecture

Dharmic's complexity is the knowledge graph and the multi-agent reasoning on top of it. Build-time is graph construction + agent specialisation. Runtime is tradition-scoped and event-scoped, not per-user.

### Build-time agents (4 weeks, parallel)

Eight parallel Claude Code subagents. The coordinator spec is `spec/dharmic-rules.md` — the authoritative schema for the knowledge graph and agent interfaces.

| Agent | Role | Output by Week 4 |
|---|---|---|
| **graph-architect-agent** | Designs the Neo4j schema for traditions × rules × dishes × calendars. Publishes `spec/dharmic-rules.md`. | Schema live in Neo4j; 3 sample traditions fully modelled |
| **hindu-rules-agent-builder** | Builds Hindu rules agent + subset (Vaishnava, Shaiva, Shakta). Validates with 3 scholar advisors. Covers Ekadashi, Navratri, Shravan, Karwa Chauth, Sabarimala, Varalakshmi. | Rules agent + 120+ dish mappings, validated |
| **muslim-rules-agent-builder** | Builds Muslim rules agent (Sunni/Shia). Covers Ramadan, halal certification, zabiha, Eid, Muharram. Validates with 2 Imams. | Rules agent + iftar/sehri calendar + halal filter |
| **multi-faith-agents-builder** | Parallel: Sikh, Jain, Christian, Buddhist, Parsi rules agents. Each validated with 2+ advisors. | Five agents with baseline rule coverage |
| **calendar-engine-agent** | Builds panchang + hijri + liturgical + Jain + Sikh tithi engines with regional awareness. | Calendar service API: `(tradition, date, location) → observances` |
| **application-agents-builder** | Builds individual, household, pilgrimage, congregation, inter-faith agents on top of rules + calendar. | Five application agents, each with demo flow |
| **mcp-orchestrator-agent** | Builds the MCP composition layer — rule-aware search, filter, cart-build across all three Swiggy servers. | End-to-end: Sabarimala pilgrim flow, Ramadan iftar flow, Jain Paryushan flow |
| **evaluator-agent** | Scores every agent output against a test suite of 300+ real observance scenarios contributed by advisors. Catches rule violations. | ≥96% accuracy on scenarios by week 4; human-reviewed failures logged |

The evaluator-agent is load-bearing here. Religious accuracy is a correctness property, not a quality property. A Jain user receiving a dish with onion is not a UX issue — it's a trust-destroying error. The evaluator runs on every build and blocks releases on any regression.

### Runtime agents (production)

Dharmic's runtime is event- and context-scoped, not simply per-user. The agent fleet activates based on what's happening in the calendar, who the user is, and what event they're part of.

| Agent | Scope | Responsibilities |
|---|---|---|
| **user-profile-agent** | One per user | Maintains declared tradition, sub-tradition, observance preferences, inter-faith household members. |
| **active-observance-agent** | Spawned per active observance per user (Ekadashi-for-Priyanka, Ramadan-for-Faizan) | Enforces current ruleset during the observance window. Auto-expires. |
| **household-reconciler-agent** | One per inter-faith household | Runs before every household meal. Takes union/intersection of household members' active observances. |
| **pilgrimage-agent** | Spawned when user declares an upcoming pilgrimage | Runs from declaration through yatra-return. Long-running: 41 days for Sabarimala, 10 days for Char Dham. |
| **congregation-agent** | One per registered place-of-worship / congregation | Handles bulk orders for bhandaras, iftars, langars, potlucks. Scales to 10,000+ meals per event. |
| **rules-engine-agents** | Per tradition (Hindu, Muslim, etc.) | Shared services. Called by application agents. Hot-reload when graph updates. |
| **evaluator-agent (runtime)** | Shared | Samples 5% of orders. Replays through rule engine in staging. Flags any rule violation for human review. |

**Why multi-scoped runtime matters:** Dharmic is not a personal agent (like Mitra) nor a per-tenant agent (like Bazaar). It's context-dependent — the same user interacts as individual, as household member, as pilgrim, as congregant. The runtime must activate the right agent composition for each context.

### Shared state + handoff protocol

- **Knowledge graph:** Neo4j, read-only at runtime, write-only via graph-architect's validated release pipeline. Every rule carries provenance.
- **User state:** Postgres with `user_profile`, `household_membership`, `active_observances`, `order_log`, `pilgrimage_log`.
- **Handoff:** Application agents call rules agents as sub-services over gRPC with typed contracts. Rules agents never mutate user state. Application agents never mutate the knowledge graph.
- **Privacy:** Religious identity is DPDP-sensitive category. Profile data encrypted at rest, never shared with advertising surfaces, purged on request within 72 hours.

### Evaluator/quality loop

The evaluator-agent is Dharmic's **correctness firewall**. Where Mitra's evaluator scores empathy, Dharmic's evaluator scores truth. It runs two layers:

1. **Rule correctness:** every MCP call is validated against the active observance ruleset. If a dish contains prohibited ingredients, block and flag. Zero-tolerance.
2. **Experiential fidelity:** weekly, domain advisors review a sample of orders for their tradition. Advisor marks "respectful", "technically correct but off", "problematic". Anything marked problematic triggers a rules-agent update.

This dual evaluator — machine correctness + human-expert fidelity — is the Claude-Design generator-evaluator loop extended to a religious-domain context.

---

## Naming & branding

- **Dharmic** (धार्मिक) — "of dharma", of right-living, right-conduct. Works across traditions: dharma is a shared Indic concept (Hindu, Buddhist, Jain, Sikh). Respectful of Muslim/Christian/Parsi contexts through its neutrality.
- Tagline candidate: *"Har parampara, har thali."* ("Every tradition, every plate.")
- Alternate: *"Observance, made easy."*
- Critical branding note: visual identity is deliberately non-denominational — no Om, no crescent, no cross, no Khanda, no swastika. Clean typography, plural color palette. Signals equal respect.

---

## Metrics Swiggy will ask about

| Metric | Target (Year 1) |
|---|---|
| Enrolled observant users | 50,000 by month 12 |
| Active observances tracked | 150+ across 7 traditions |
| Rule-violation incidents | <0.2% of orders (zero-tolerance target; 0 is goal) |
| Pilgrimage flows supported | Kumbh, Vaishno Devi, Sabarimala, Amarnath, Ajmer, Char Dham, Haj-prep |
| Congregation partnerships | 500 temples + mosques + gurudwaras + churches |
| Avg orders/observance/user | 3-8 per observance event |
| User-reported "felt respected" | ≥92% in post-order survey |

---

## What Swiggy gets from featuring this

- **Structural TAM unlock.** Religious observance is measurable, recurring, and economically large. Ramadan alone drives ~₹2,000Cr of food commerce in India annually — almost none of it through apps today because the apps don't model it.
- **Narrative leadership.** Swiggy becomes the first global commerce platform to model religious practice as first-class. International press, policy alignment, ministry-of-minority-affairs partnership potential.
- **Category-creation moat.** Once Dharmic is Swiggy-branded, any other platform trying to enter this space has to build the same validated knowledge graph with the same advisor network. Years of work.
- **Diaspora unlock.** 30M+ Indian diaspora globally observe the same traditions. Dharmic is the path to Swiggy-International without Swiggy-International being a local-restaurants app.
- **Trust compounding.** A platform that gets Paryushan right, gets Ramadan right, gets Sabarimala right earns a kind of cultural trust that advertising can't buy.

---

## If Swiggy pushes back

**"Too sensitive. Religious missteps could tank the brand."**
→ Exactly why Dharmic has a domain-advisor layer validating every rule, a dual evaluator loop, and an explicit non-commercial stance on sacred observances. The risk of getting it wrong is precisely why no platform has tried — and why Swiggy doing it right is differentiating. The risk is managed via expert review + zero-tolerance rule enforcement, not avoided.

**"Scope is too big. Seven traditions is seven products."**
→ Correct that it's modular. Week-4 demo ships Hindu + Muslim + Jain (the three largest Indian observance categories by volume, covering ~95% of practicing users). Sikh, Christian, Buddhist, Parsi ship post-acceptance as additions to the already-built graph architecture.

**"Inter-faith household is an edge case."**
→ It isn't. Pew research puts inter-faith Indian marriages at 2.1% of urban metros, ~15M households and growing. Plus: every joint family with multiple generations has practicing + non-practicing members, which is the same reconciliation problem. This is a core use case, not an edge.

**"Partnership with clergy seems impractical."**
→ It is practical at the scale we need. 5-7 advisors per major tradition is 40 total. Each is a paid consultant for ~4 weeks of graph validation. Temple/mosque/gurudwara partnerships happen through institutional outreach; every major place of worship has someone responsible for communications and they welcome legitimate tech partnerships that respect the tradition.

**"How does this survive if the app owns the relationship but the observance is private?"**
→ Dharmic is invoked *for* observance, not *during* observance. The agent doesn't sit in the temple; it helps you prepare before and clean up after. The boundary is explicit: the sacred moment is yours; the logistics around it are Dharmic's.

**"Scope is enormous for one person."**
→ The Claude Code agent team is how. Eight parallel build agents cover graph architecture, five rules-agents, calendar engine, application agents, MCP orchestrator, and evaluator. The knowledge-graph work is what a solo dev cannot do — but it's what parallel subagents *can* do, with human advisor validation as the quality gate.
