# 11 — Prasad: Full Deep Dive

A festival-first commerce agent. The seasonal spike is the feature — during Diwali week, Indian households spend 6-10x their normal food budget, and the decisions are baroque. Prasad is the agent that handles it.

---

## The one-sentence pitch

**Prasad** is a festival cooking orchestrator that plans, sources, and executes mithai + savoury + gifting food across Diwali, Rakhi, Eid, Christmas, Onam, Lohri and twenty other festivals — chaining Swiggy Instamart for raw ingredients with Swiggy Food for sweet-shop and caterer orders, scaled to the household's guest count and the festival's specific ritual menu.

---

## The 90-second pitch

Indian festivals are not holidays — they are multi-day cooking operations. Diwali alone: five days, four meal contexts (Dhanteras dinner, Chhoti Diwali breakfast, Lakshmi Puja bhog, Bhai Dooj lunch), three gifting events (neighbours, relatives, office), and dozens of ritual-specific items (gulab jamun that must be home-made, namakpara for guests, dry fruit boxes for gifting). Today a typical household splits this across WhatsApp lists, hand-written notes, three trips to the kirana, two to the mithai shop, and inevitable panic runs 12 hours before.

Prasad is an agent that knows the festival calendar the way your grandmother knows it. You tell it "Diwali this year, 40 guests across the five days, half gifting boxes to relatives" and it produces the plan — Instamart ingredients for the home-made items (ghee, besan, cardamom, silver warq), Food orders scheduled to arrive at the right hour on the right day from trusted sweet shops, and a gifting sub-plan with multi-address delivery. Edit any piece in conversation, lock the plan, and Prasad executes it over the week without you touching it again.

The seasonality looks like a bug. It isn't. Festivals are 60% of non-metro FMCG spend and the single highest-ticket food window in India. Building an agent that wins this window wins the household for the rest of the year.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Prasad scores |
|---|---|
| MCP composition | ✔ Food + Instamart chained on a multi-day plan |
| Agent architecture | ✔ Festival knowledge graph + scheduler + multi-address executor |
| Hard sub-problem | ✔ Ritual-menu inference + guest-count scaling + date-aware scheduling |
| Specific user | ✔ The 35–55 urban household "festival operator" |
| Distribution hypothesis | ✔ Timed launch 30 days before Diwali; WhatsApp share-per-family |
| Compounding usage | ✔ Rakhi → Karwa Chauth → Diwali → Christmas → Lohri cycle |
| India-depth | ✔ Requires panchang, regional festival variance, ritual knowledge |
| Banned-list clean | ✔ No aggregation, no brand hiding, real Swiggy catalog end-to-end |

Scored 19/25. The one axis it loses against Rasoi is feasibility pressure around festival dates — but that is also why it's defensible: a Bay Area team can't build a Diwali agent because they don't know what Dhanteras is.

---

## Target user (persona)

**"Meera, 42, Pune."** Married, two kids (12 and 16), both sets of parents living 20 minutes away. Product manager at a SaaS company. She is the festival COO of an extended family of 14 — her in-laws do the rituals, her parents handle the old family recipes, she handles the logistics because she's the only one who uses both UPI and a calendar app.

Three weeks before Diwali her Google Keep starts filling up: "besan 2kg, 1kg ghee, silver warq, kaju for barfi, order boxes from Chitale for Shukla uncle's family, call Bhikamchand for motichoor, check if mummy wants to make chakli or order." She forgets something every year. Last year it was the dry-fruit boxes for her husband's office distribution — she ended up at a mall at 10pm on Lakshmi Puja evening paying retail markup for the last remaining hampers.

Meera does not need another grocery app. She needs an operator who already knows Diwali. Prasad is that operator.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    Interface Layer                            │
│  WhatsApp chat (primary)       Web plan canvas (secondary)    │
└────────────┬─────────────────────────────────┬───────────────┘
             │                                  │
             ▼                                  ▼
     ┌───────────────────────────────────────────────────┐
     │     Festival Intake Dialog                         │
     │  "Which festival? How many guests? Who's gifting?" │
     │  Produces structured FestivalBrief object          │
     └───────────────────┬───────────────────────────────┘
                         │
                         ▼
     ┌───────────────────────────────────────────────────┐
     │     Festival Knowledge Graph (Neo4j)               │
     │  Festival → Ritual → Menu Items → Ingredients       │
     │  Regional variance (North/South/East/West)         │
     │  Date resolution via panchang + Gregorian          │
     │  Gift-etiquette subgraph (hamper norms per region) │
     └───────────────────┬───────────────────────────────┘
                         │
                         ▼
     ┌───────────────────────────────────────────────────┐
     │     Plan Synthesiser                               │
     │  Claude Sonnet 4.6 with tool use                    │
     │  Produces DayPlan[] — each day has:                 │
     │    cook-at-home items, order-out items,            │
     │    gifting items, delivery windows                 │
     └───────────────────┬───────────────────────────────┘
                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
   ┌────────────┐ ┌────────────┐ ┌────────────┐
   │ Quantity   │ │ Sweet-Shop │ │ Gifting    │
   │ Scaler     │ │ Matcher    │ │ Multi-Addr │
   │ (guests ×  │ │ (on Food   │ │ Planner    │
   │ item-yield)│ │ MCP, by    │ │ (N orders, │
   │            │ │ reputation)│ │ N addrs)   │
   └────────────┘ └────────────┘ └────────────┘
                         │
                         ▼
     ┌───────────────────────────────────────────────────┐
     │     Scheduler (festival-aware cron)                │
     │  Instamart ingredient orders T-3 days              │
     │  Sweet-shop orders T-1 day (or day-of, per item)   │
     │  Gifting orders staggered across day               │
     └───────────────────┬───────────────────────────────┘
                         │
                         ▼
     ┌───────────────────────────────────────────────────┐
     │     MCP Execution Layer                            │
     │  Swiggy Food MCP   │   Swiggy Instamart MCP        │
     └───────────────────────────────────────────────────┘
```

### Key components

**Festival Intake Dialog.** A structured conversation, not a blank chat. Prasad asks five specific questions: which festival, which day is "main" for your family, guest count and how it splits across days, gifting addresses, things you always cook-at-home. Captures these into a `FestivalBrief` JSON object that is the unit of planning.

**Festival Knowledge Graph.** Neo4j (graph over relational because the queries are inherently path-traversal: "show me all sweet items for West Indian Diwali Lakshmi Puja bhog"). Seeded from published panchang + a hand-curated regional variance table + ritual-menu references from *Bhagwati's Cook & See*, *Tarla Dalal's Festival Cookbook*, and iFood.tv's regional festival archive. Date resolution is the tricky part — Diwali 2026 is November 8, 2027 is October 28; Rakhi shifts on the lunar calendar. Panchang API (drik-panchang-style) resolves festival dates to Gregorian per region.

**Plan Synthesiser.** Claude does the actual plan generation — takes the `FestivalBrief` + knowledge-graph query results + household state, produces a DayPlan[] with cook-at-home vs order-out classification per item. Uses interleaved thinking so the model explains each choice ("ordering motichoor from outside because family tradition is to home-make chakli only").

**Quantity Scaler.** A deterministic utility (not LLM) that converts "40 guests" into ingredient quantities using a per-item yield table. For kaju katli: 1 kg serves 10 guests → 4 kg needed → requires 2 kg kaju, 1.2 kg sugar, 200g ghee, 10g cardamom. This is one of the bits that must be deterministic — a hallucinated ingredient quantity is a festival-ruining error.

**Sweet-Shop Matcher.** Uses Food MCP `search_restaurants` + `get_restaurant_menu` + a reputation-weighting layer (Google reviews count, order frequency from `get_orders` history if Swiggy exposes aggregate signals, distance). Preserves regional loyalty — a Pune user looking for Chitale-style bakarwadi should be matched to actual Chitale or equivalent-class vendors, not a random mithai shop with "Chitale" in its name.

**Gifting Multi-Address Planner.** The hard logistical piece. One user places 10 hamper orders going to 10 different addresses. The planner batches by pincode, staggers delivery windows so Swiggy's Food fleet isn't overwhelmed from a single origin, and labels each order with recipient name for the delivery note.

**Scheduler.** A festival-aware cron that fires orders at the right T-minus offset. Ingredients don't need to arrive the same day as the festival — some are T-3 (pantry items), some are T-1 (fresh sweets), some are day-of (fresh flowers, garlands ordered via Instamart). The scheduler holds the user's pre-authorised plan and executes slots as they come up, with an SMS/WhatsApp heads-up before each order goes live.

---

## MCP tool usage plan

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | For each ingredient in the cook-at-home plan |
| `update_cart` | Build the pre-festival pantry restock |
| `get_cart` | Confirm before user locks the plan |
| `checkout` | On pre-authorised scheduled slot T-3 days |
| `track_order` | Give user visibility during festival week |

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Find sweet shops, caterers, namkeen specialists by locality |
| `get_restaurant_menu` | Filter items by festival-compatible categories |
| `update_food_cart` | Per-address cart for gifting orders (one cart per recipient) |
| `place_food_order` | Execute at scheduled window |
| `track_food_order` | Consolidated tracker for the festival-day orders |

### Example chained flow for "Diwali plan, 40 guests, 8 gift hampers"

```
1. Festival knowledge graph: resolve Diwali 2026 → 5-day window
2. Per day, produce a cook-at-home + order-out split
   - Day 3 (Lakshmi Puja): home-made besan ladoo, ordered motichoor
3. Quantity scaler: 40 guests × 3 days × yields → ingredient list
4. Instamart MCP: search_products for each of 22 ingredients
5. update_cart → consolidated pantry restock, scheduled T-3
6. Food MCP: search_restaurants(cuisine="mithai", locality=user_pincode)
7. get_restaurant_menu for top 5 reputation-weighted shops
8. Match festival items → restaurant × item table
9. For gifting: 8 carts × 8 addresses, same 2 hamper items
   update_food_cart per cart with delivery address override
10. Surface full plan to user in chat + web canvas
11. User locks plan → scheduler takes over
12. T-3: Instamart order fires
13. T-1: 3 local sweet-shop orders fire staggered
14. Day-of: 8 gifting orders fire staggered 10am-2pm window
```

---

## The hard parts

### 1. Festival knowledge graph with regional variance

**Problem:** Diwali in Gujarat is not Diwali in West Bengal is not Diwali in Tamil Nadu (where it's Deepavali, different menu, different date convention). A flat "festival → items" table is wrong in six ways.

**Approach:**
- Graph schema: `Festival -[:CELEBRATED_IN]-> Region -[:HAS_RITUAL]-> Ritual -[:REQUIRES_MENU_ITEM]-> Item`
- Regional variance encoded as edges with weights
- Seed data: hand-curated 200 festival × region pairs with an Indian cultural consultant (budget: 2 days at ₹15K/day — real, small)
- User-reported correction loop: if user says "we don't eat this on Ekadashi in our family" the graph learns a household-override edge

### 2. Quantity scaling with recipe yield tables

**Problem:** Ingredient math is unforgiving. "2 kg kaju" vs "2.2 kg" matters because kaju is ₹900/kg. Overshoot wastes money; undershoot ruins the festival.

**Approach:**
- Deterministic scaler, not LLM-generated
- Yield table curated from 3 Indian recipe authorities (Tarla Dalal, Sanjeev Kapoor archive, Maharashtra Times Diwali recipe column)
- Unit normalisation (cups to grams to Instamart SKU sizes — Instamart sells besan in 500g and 1kg, not 800g)
- User override allowed pre-execution ("I have leftover besan, drop 500g")

### 3. Multi-address gifting logistics

**Problem:** Swiggy Food MCP is built for one-user-one-order. Prasad needs 8 orders from one user to 8 different addresses, billed together, tracked together.

**Approach:**
- Frontend abstraction: single "hamper plan" composed of N independent Food orders
- Each order is a legal single-address order at the MCP level (no MCP abuse)
- Orchestration layer stitches them into a unified tracker view
- Staggered firing (3-4 min between orders) to avoid Swiggy fraud-detection heuristics that flag bursts

### 4. Dealing with stock volatility near festivals

**Problem:** Silver warq and khoya sell out on Dhanteras by 10am. An agent placing orders on Day-of encounters "out of stock" loops.

**Approach:**
- Scarcity-aware scheduling: known-scarce items get T-3 ordering regardless of freshness norms
- Fallback chain per item: 3 candidate SKUs ranked by reliability, agent walks the chain on stockout
- Surface escalation: if all fallbacks fail, alert user via WhatsApp with 2 alternatives ("replace silver warq with edible pearl, or cancel this item — pick")

### 5. User trust during high-ticket week

**Problem:** A Diwali plan can easily exceed ₹15,000. If Prasad hallucinates one order, trust evaporates for the whole festival season.

**Approach:**
- Plan Lock step: user must review and OK the full plan before any automation fires
- Every scheduled order gets a 30-minute heads-up WhatsApp message ("Instamart order firing in 30 min, reply STOP to cancel")
- Max-order cap configurable per festival plan
- Full audit log with line-item per tool call, shareable as a PDF receipt at festival end

---

## 4-week solo-dev demo plan

### Week 1 — Foundation and festival graph

- [ ] Next.js + WhatsApp Cloud API webhook
- [ ] Neo4j Aura instance; seed 6 festivals × 4 regions
- [ ] Intake dialog builds FestivalBrief JSON
- [ ] Panchang date resolver (2026-2028 horizon)

### Week 2 — Plan synthesiser and Instamart

- [ ] Claude SDK + Instamart MCP
- [ ] Quantity scaler with yield table (seed 40 items)
- [ ] Single-festival plan end-to-end for Diwali
- [ ] Confirmation loop before any tool call

### Week 3 — Food MCP, sweet shops, gifting

- [ ] Food MCP + sweet-shop matcher with reputation layer
- [ ] Multi-address gifting plan (8 hampers, 8 addresses)
- [ ] Staggered order firing with audit log

### Week 4 — Scheduler, polish, demo video

- [ ] Festival-aware cron with T-minus offsets
- [ ] Plan Lock UI + web canvas
- [ ] Demo video: Meera plans her full Diwali in 3 WhatsApp turns, Prasad executes over the week, she reviews the audit PDF
- [ ] Architecture one-pager

### Stretch (post-acceptance)

- Karwa Chauth, Onam, Eid, Christmas planners
- Office bulk-gifting mode (corporate Diwali hamper distribution)
- Community/society planner (one apartment complex, 80 families, shared vendor rates)

---

## Naming & branding

- **Prasad** (प्रसाद) — literally "offering", the blessed food shared at festivals. Carries ritual weight. Culturally unmistakable. Zero-explanation for any Indian user; signals depth to Swiggy's review team on sight.
- Tagline: *"Tyohar pakke, Prasad rakhe."* ("Festival locked, Prasad handles.")
- Visual: marigold + lamp palette. No generic "AI" imagery.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target festivals covered in v1 | 6 (Diwali, Rakhi, Karwa Chauth, Eid, Christmas, Onam) |
| Plans locked per user per year | 4-6 (every major festival) |
| Avg ticket size per festival plan | ₹8,000–₹20,000 |
| MCP tool calls per plan | 30-60 (high, concentrated on execution week) |
| Retention hypothesis | Festival → festival chain: user who does Rakhi returns for Diwali |
| Monetisation intent | None in-program; long-term concierge fee (₹99/festival) or Swiggy-One upsell |

---

## What Swiggy gets from featuring this

- A story arc tied to the Indian festival calendar — guaranteed 6 PR moments/year
- Highest single-order-ticket window captured natively
- Gifting volume (multi-address) that Swiggy Food currently under-serves
- A distribution wedge: "Prasad planned my Diwali" is exactly the testimonial line a WhatsApp forward carries

---

## If Swiggy pushes back

**"This is just seasonal. What does it do the other 10 months?"**
→ The festival calendar has 20+ observances a year (Rakhi in August, Ganesh Chaturthi in September, Navratri in October, Diwali in November, Christmas, Lohri in January, Holi in March, Eid x2, Onam, regional Pongal/Baisakhi/Ugadi). There is a festival every 4-6 weeks. Plus small Ekadashi-level observances fill the gaps. The "off-season" is a month at most.

**"Too narrow — not a primary product."**
→ Honest answer: Prasad is the wedge, not the endgame. Users who trust it during Diwali keep it around for Rakhi, then Karwa Chauth. By the third festival it's effectively a year-round household agent — which is the migration path to a Rasoi-like footprint. The festival is the acquisition hook a generic planner doesn't have.

**"Why not just a festival shopping list on Instamart?"**
→ A list doesn't scale to guest count, doesn't handle order-out vs cook-at-home split, doesn't do multi-address gifting, doesn't schedule, doesn't know that khoya sells out by 10am on Dhanteras. Every one of those is a real festival failure mode that Prasad solves.

**"Hallucination risk at ₹15K ticket sizes."**
→ Hard confirmation step. Scheduled orders get 30-min cancellation window before firing. Scaler is deterministic. Max-order cap. Full PDF audit trail. These are standard production controls — the ticket size is why we build them, not a reason to avoid the problem.

**"Festival-specific knowledge is hard to maintain."**
→ Graph schema + community correction loop. Users who celebrate a festival we don't cover submit their ritual menu through a structured form — 6 users contributing a regional variant costs us zero, gains a permanent KB entry. This is defensible moat: the graph gets better with every user; a new competitor starts at zero.
