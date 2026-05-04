# 73 — Kiran: Full Deep Dive

A ₹300/day nutrition-optimized agent team that helps India's urban migrant workers eat well on tight budgets — built as a linear-programming solver with a voice-first vernacular interface, aligned to ICDS nutritional standards, and designed for pooled bulk coordination across roommates in a single PG.

---

## The one-sentence pitch

**Kiran** (किरण, "ray of light") assigns a team of five agents to each migrant worker — a budget tracker, a nutrition optimizer running an LP solver against ICDS standards, a meal planner, a bulk-pool coordinator, and a vernacular voice agent — together squeezing the maximum protein, calories, and micronutrients out of ₹300 a day on Instamart staples and occasional Swiggy Food.

---

## The 90-second pitch

There are roughly 100 million internal migrant workers in urban India — construction labourers, factory hands, security guards, delivery riders, housemaids, PG tenants in their first city job. They share rooms, cook on induction plates, and budget food at ₹200–400 a day. Today, that budget buys them rice, dal, and pickles — calorie-sufficient but protein- and micronutrient-poor. Kwashiorkor, anaemia, and Vitamin B12 deficiency are widespread in this demographic.

The problem is not lack of choice. Instamart stocks every ingredient they'd need. The problem is optimisation. Nobody has the time or numeracy to figure out that 200g of soya chunks at ₹22 gives more protein-per-rupee than 300g of chicken at ₹180, and that frozen spinach at ₹55 delivers more iron-per-rupee than fresh palak at ₹35 when spoilage is factored in. Nutrition optimisation under tight budget is a linear programming problem — one that ICDS dietitians solve on paper and that every decent cook intuits, but that no app has ever built for this specific user.

Kiran gives each migrant worker a team of agents. The budget agent tracks spend by day and week. The nutrition optimizer runs an LP solver every morning: maximise protein + micronutrient score, subject to ₹300/day budget, energy requirement from ICMR RDAs, taste variety, and ingredient-on-hand. The meal planner converts the optimizer's output into actual recipes. The bulk-pool coordinator finds nearby users in the same PG who want to share a 5kg dal pack. And the vernacular voice agent talks to the user in whatever language they think in — Bhojpuri, Odia, Telugu, Bengali, Tamil — over voice note, because typing Hindi on a ₹6,000 phone at the end of a 12-hour shift is friction.

If it works, Kiran is nutrition as a public-health infrastructure layer, built on Instamart. ICDS partnership follows naturally.

---

## Why this wins the review

| Signal Swiggy rewards | How Kiran scores |
|---|---|
| MCP composition | Instamart MCP primary + Food MCP for occasional eating-out |
| Multi-agent architecture | Per-user 5-agent team with pooled coordination across users |
| Hard sub-problem | LP solver under tight constraints × ICDS nutrient model × vernacular voice |
| Specific user | Migrant worker with ₹200–400/day food budget in a metro PG |
| Distribution hypothesis | Labour-app partnerships, construction-site WhatsApp groups, factory HR |
| Compounding usage | Daily meal planning = daily active use, retention structurally high |
| India-depth | ICMR RDAs, regional cuisine vernaculars, PG tenancy reality |
| ESG narrative | Urban migrant nutritional security, ICDS alignment |
| Banned-list clean | No aggregation, no brand hiding, no scraping |

---

## Target user (persona)

**"Santosh, 26, Powai Mumbai"** — moved from Darbhanga in Bihar 18 months ago. Works as a junior site engineer at a construction firm, ₹26,000/month net. Rents a bed in a 4-person PG in Vikhroli. Food budget: ₹9,000/month, comes out to ₹300/day. Today's meals:
- Morning: chai + Parle-G biscuit (₹15)
- Lunch: vada pav × 2 + chai (₹90)
- Evening: samosa + tea (₹40)
- Dinner: tiffin service thali (₹140) — usually rice + 2 rotis + dal + one sabzi

Calorie count: ~2,100. Protein: ~42g (well below ICMR RDA of 60g for a 70kg moderately active adult male). Iron: ~9mg (RDA 17mg). He feels tired all the time and assumes it's the work. It's actually protein + iron deficiency, slowly compounding.

Santosh thinks in Bhojpuri, texts in Hinglish, and watches reels in Hindi. He will not install a nutrition app. He will, however, send a voice note to a WhatsApp number if his PG-mate shows him it's useful.

---

## Architecture — the agent team

```
┌────────────────────────────────────────────────────────────────────┐
│                         User Channel                                │
│       WhatsApp (voice notes + Hinglish text)                        │
│       Vernacular: Bhojpuri, Odia, Telugu, Tamil, Bengali, etc.      │
└────────────────────────────────┬──────────────────────────────────┘
                                 │
                                 ▼
        ┌──────────────────────────────────────────────┐
        │        Vernacular Voice Agent                 │
        │  AI4Bharat IndicTrans2 + IndicASR             │
        │  Sarvam Shuka for Hindi belt                  │
        │  Language detection per user, locked at first │
        │  successful conversation                       │
        └──────────────────────┬───────────────────────┘
                               │
                               ▼
        ┌──────────────────────────────────────────────┐
        │           User Orchestrator Agent             │
        │  Claude Sonnet 4.6, interleaved thinking      │
        │  Holds user state: profile, pantry, budget    │
        │  Fans out to specialists                      │
        └──┬──────┬─────────┬─────────┬────────────────┘
           │      │         │         │
           ▼      ▼         ▼         ▼
    ┌──────┐┌─────────┐┌────────┐┌─────────────┐
    │Budget││Nutrition││Meal    ││Bulk-Pool    │
    │Agent ││Optimizer││Planner ││Coordinator  │
    │      ││(LP slvr)││Agent   ││Agent        │
    │      ││         ││        ││             │
    │daily ││maximises││converts││matches user │
    │+week ││proteins ││LP out- ││with nearby  │
    │ledger││& micros ││put to  ││PG tenants   │
    │      ││subject  ││recipes ││for shared   │
    │      ││to budget││+ cart  ││Instamart    │
    │      ││         ││building││bulk orders  │
    └──┬───┘└────┬────┘└───┬────┘└────┬────────┘
       │         │         │          │
       └─────────┴────┬────┴──────────┘
                     │
                     ▼
        ┌──────────────────────────────────────┐
        │       Shared User Knowledge Base      │
        │  Postgres:                            │
        │   - user profile, language, pincode   │
        │   - household pantry (inferred)       │
        │   - health signals (declared: iron    │
        │     deficiency? diabetic? pregnant?)  │
        │   - budget ledger                     │
        │   - order history                     │
        │  pgvector: taste preferences          │
        │  ICMR RDA reference dataset           │
        │  IFCT (Indian Food Composition Table) │
        │   - 528 foods × 39 nutrients          │
        └──────────────────┬───────────────────┘
                           │
                           ▼
        ┌──────────────────────────────────────┐
        │   Instamart MCP + Swiggy Food MCP     │
        └──────────────────────────────────────┘
```

### The agents

**1. Vernacular Voice Agent.** Front door. Detects user's language on first interaction, locks it for session continuity. Supports 10 Indian languages at launch: Hindi, Bhojpuri, Maithili, Bengali, Odia, Telugu, Tamil, Kannada, Marathi, Gujarati. Voice-first because text typing after a 12-hour shift is friction.

**2. Budget Agent.** Tracks every Instamart and Food order against daily and weekly budget envelopes. Flags when week is front-loaded (burned ₹1,600 in first 3 days of ₹2,100 weekly budget) and surfaces frugal-mode suggestions. Integrates with UPI tagged transactions if user shares screenshots.

**3. Nutrition Optimizer Agent.** The hard engineering. Runs a linear programming solver every morning. Problem formulation:

```
Maximise: w1 × protein + w2 × iron + w3 × B12
          + w4 × calcium + w5 × folate + w6 × zinc
          + w7 × vitamin_A + w8 × omega3

Subject to:
  total_cost ≤ ₹300/day
  total_energy ≥ 2400 kcal (or per user's activity level)
  variety: no single ingredient > 35% of day's energy
  taste_match ≥ 0.6 (via preference vector)
  pantry_draw: prefer ingredients already in stock
  fresh_perishable_cap: no more than 2 perishables / day
  regional_compatibility: at least 70% of SKUs available
    at user's Instamart pin code
  fast_cook_fraction ≥ 0.4 (user cooks in <30min most days)

Decision variables:
  q_ij (quantity of food i on day j), for 528 IFCT foods × 7 days
```

Solver: a simplex method is sufficient for ~3,700 decision variables. Runtime per user: ~280ms on a small compute instance.

Nutrient data source: ICMR's Indian Food Composition Tables 2017 (IFCT), 528 foods × 39 nutrients per food, the canonical reference dietitians use. Requirements side: ICMR's RDA 2020 per user profile (age, sex, activity level, pregnancy state).

**4. Meal Planner Agent.** Takes the optimizer's ingredient output (e.g., "400g soya chunks, 250g moong dal, 500g palak, 1kg atta, 2L milk") and converts to actual recipes the user can cook. Uses a database of ~2,000 regional Indian recipes with ingredient lists, cook times, and skill levels. Respects the user's cooking constraints (induction plate, no oven, minimal utensils).

**5. Bulk-Pool Coordinator Agent.** The social layer. Identifies opportunities where User A wants 1kg dal and User B in the same PG wants 1kg dal, so they can jointly buy a 5kg pack at 18% lower per-kg price. Requires both users' consent to link accounts (with a privacy-preserving cohort ID — no personal data shared). Splits the bulk order's cost across participants based on share. Handles the coordination message: "Santosh bhaiya, aapke saath Ramlal bhaiya bhi dal chaahte hain, ₹60 saving per head, haan bolo toh order kar dein?"

---

## MCP tool usage plan

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Nutrition Optimizer — resolve food name to SKU, check availability per pin |
| `get_product_nutrition` | Verify SKU nutrition against IFCT reference; fall back to IFCT if not |
| `update_cart` | Meal Planner — build the weekly cart |
| `checkout` | After user voice confirmation |
| `track_order` | Post-order delivery |
| `create_bulk_cart` | Bulk-Pool Coordinator — multi-user shared cart |
| `get_pincode_catalog` | Regional availability check |

### Swiggy Food MCP (occasional)

| Tool | When called |
|---|---|
| `search_restaurants` | Budget-conscious eating-out (₹60–80 thali spots) |
| `place_food_order` | Used sparingly, when user's kitchen is non-operational or work site has no cooking facility |

### External references

| System | Use |
|---|---|
| ICMR IFCT 2017 | Food composition data (local cache; does not change often) |
| ICMR RDA 2020 | Nutrient requirements per user profile |
| ICDS scheme data | Partnership-level: integration with supplementary nutrition programme |
| AI4Bharat IndicTrans2 / IndicASR | Vernacular voice pipeline |

### Example chained flow — weekly plan for Santosh

```
Sunday 10 AM (typical weekly planning moment for migrant workers):
Santosh sends voice note in Bhojpuri:
  "bhaiya, is hafte ka khana plan kar do, ₹2000 mein"

1. Voice agent transcribes and translates to canonical intent
2. Orchestrator loads Santosh's profile:
   - 26yo male, moderate activity, 70kg, no declared health issues
   - Pin code 400076 (Vikhroli)
   - Pantry inferred from last 3 weeks of orders: atta, rice, salt,
     turmeric, basic spices; low on dal and oil
3. Nutrition Optimizer runs LP solver:
   - Protein weight elevated (his last 30d avg is 48g/day, below RDA 60g)
   - Budget ₹300/day × 7
   - Optimal ingredient set:
     * 1.5kg moong dal
     * 800g soya chunks (protein-per-rupee hero)
     * 2kg atta
     * 1kg paneer (splurge Sunday)
     * 2L milk
     * 500g palak (iron)
     * 4 eggs × 7 days
     * 1kg onions, 500g tomato, garlic, ginger
     * small bottle mustard oil
     * aata biscuits (4 packs for chai)
     * Total: ₹1,987
4. Meal Planner converts to 7 days of recipes in Bhojpuri voice
5. Bulk-Pool Coordinator flags: Ramlal (same PG) wants soya chunks
   this week; jointly order 2kg pack instead of two 1kg packs,
   saves ₹72 per head
6. Orchestrator summarises via Voice agent:
   "Santosh bhaiya, ₹1,987 ka saman bana diya,
    har din 68g protein milega, aur Ramlal bhaiya ke saath
    milke soya chunks lene se ₹72 bachenge. Order karein?"
7. Santosh says "haan"
8. Bulk cart created with Ramlal's consent
9. Order placed via Instamart MCP
10. Delivery tracked; Budget agent books ₹993 against Santosh's
    week 42 ledger (the other ₹994 is pre-committed for Swiggy
    Food occasional ₹70 thalis on 5 weekdays)
```

---

## The hard parts

### 1. Nutrition LP solver under real-world constraints

**Problem:** A pure LP solver produces optimal-on-paper meal plans that are unpalatable ("800g of soya chunks a day"). Indian cuisine has strong taste norms that must be respected even when nutritionally suboptimal.

**Approach:**
- Soft constraints with high penalty weights for palatability: no single ingredient > 35% of energy, no more than 3 consecutive days of same protein source, regional cuisine compatibility factor
- Taste preference vector learned from user's historical orders and confirmed/rejected suggestions
- Allow the user to veto the optimizer: "bhaiya, is hafte paneer nahi chahiye, sasta kuch aur socho" → re-run solver with that constraint
- Human-in-the-loop dietitian review on the first 500 user plans during pilot; tune weights

### 2. ICMR IFCT data gaps for processed SKUs

**Problem:** IFCT covers 528 foods, mostly primary ingredients. Instamart sells ~25,000 SKUs, many processed (biscuits, ready-to-cook, snacks). IFCT doesn't cover a ParleG biscuit directly.

**Approach:**
- Primary: use the SKU's declared nutrition panel from Instamart product data
- Cross-validate against IFCT for ingredients listed on the label
- Flag suspicious declarations (biscuit claiming 15% protein when composition doesn't support it)
- Maintain a quarterly-updated processed-food extension to IFCT via MoU with NIN (National Institute of Nutrition)

### 3. Voice UX for users who have never used an app

**Problem:** Migrant workers often have limited digital literacy. They use WhatsApp because the UX is forgiving; a 5-step menu flow loses them.

**Approach:**
- Single open-ended voice note input, agent parses intent
- Confirmations by one-word voice reply ("haan," "nahi," "kal")
- No structured menus; the agent leads every flow
- When a flow stalls (user sends 3 unrelated notes), agent escalates to a live human via partner NGO (e.g., Aajeevika Bureau)
- Explicit "mein samajh nahi paa raha" fallback phrase triggers simplified single-question flow

### 4. Social dynamics of bulk pooling

**Problem:** Two users in the same PG might not know each other or might have a conflict. Pooling requires low-friction consent without forcing social interaction.

**Approach:**
- Privacy-preserving cohort ID (PG address → hashed group)
- Opt-in to pooling once per user, not per order
- Both parties confirm silently via their own voice agent; neither sees the other's identity beyond first name and room number
- Settlement is handled by the Bulk-Pool agent; no cash-handling between users
- Dispute resolution is built-in: if User A claims they didn't receive their share, Budget agent holds payment until resolution

---

## 4-week solo-dev demo plan

### Week 1 — IFCT data + LP solver
- [ ] Load ICMR IFCT 2017 into Postgres (528 foods × 39 nutrients)
- [ ] Load ICMR RDA 2020 per profile
- [ ] Implement LP solver (scipy.optimize.linprog or PuLP)
- [ ] Validate against 10 ICDS reference meal plans

### Week 2 — User agent + voice interface
- [ ] WhatsApp Cloud API + voice-note handling
- [ ] AI4Bharat IndicTrans2 for Hindi + Bhojpuri + Odia
- [ ] Orchestrator agent with per-user memory
- [ ] Budget agent ledger

### Week 3 — Meal Planner + Instamart MCP
- [ ] Recipe database of 500 regional Indian recipes
- [ ] Meal Planner converting LP output to cart
- [ ] Instamart MCP integration: search, cart, checkout
- [ ] End-to-end single-user demo with 1 Bhojpuri-speaking tester

### Week 4 — Bulk-Pool coordinator + demo video
- [ ] 2-user bulk pooling in sandbox
- [ ] Consent + split flow
- [ ] Demo video: real migrant worker receives a voice note plan, orders via voice, delivers
- [ ] Architecture one-pager for ICDS/NIN partnership pitch

### Stretch (post-acceptance)
- Pregnancy + child nutrition modules (ICDS Anganwadi tie-in)
- Health-condition overlays (diabetic, hypertensive)
- Employer subsidy channel (construction firm buys Kiran for their workers)
- Chain to Sahayogi (idea 69) for rural-source direct-to-migrant SHG products
- Chain to Jan Mandi (idea 71) for Fair-Trade staples at near-mandi prices

---

## Naming & branding

- **Kiran** (किरण) — "ray of light," common name, warm, familiar. Not a startup name.
- Tagline candidate: *"Kam bajat, poori thakat."* ("Small budget, full strength.")
- Visual: construction-worker photography, warm golden tones, no tech chrome.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target user pool | 100M urban migrant workers; realistic 5-year reach 3–5M DAU |
| Pilot users | 2,000 in 4 Mumbai PG clusters |
| Avg order frequency | 2× weekly Instamart + 3× weekly Swiggy Food thali |
| Avg order value | ₹450 (Instamart weekly) + ₹80 (thali) |
| Protein-per-rupee improvement | Target +40% vs baseline within 30 days of use |
| Bulk-pool participation | 35% of users participate in at least one pool monthly |
| Retention hypothesis | D90 ≥ 55% (daily-life integration is sticky) |
| ICDS partnership lever | NIN co-designs nutrient weights; ICDS vouchers redeemable |

---

## What Swiggy gets from featuring this

- New demographic unlock — urban migrant workers are 100M strong and today under-indexed on Instamart
- ESG narrative linked to public-health metrics (protein sufficiency, iron status)
- NIN / ICDS / Ministry of Labour partnership surface
- B2B lane: construction firms, factory HR, PG-aggregator partnerships
- A retention demographic that orders daily, not weekly

---

## If Swiggy pushes back

**"LP solver for every user every day is expensive."**
→ 280ms per user per day on small compute. At 1M DAU, that's 77 CPU-hours/day, or ~$50/day in Lambda equivalents. Negligible at the revenue this user drives (₹200/week × 1M = ₹800Cr annualised Instamart GMV).

**"Migrant workers won't pay for a service."**
→ No service fee. Revenue model is Instamart order margin on the incremental cart. Kiran shifts a user's food spend from street-food/tiffin to Instamart self-cook, which is lower cost-of-serving. Optionally, employer subsidy programmes pay for the agent (construction firms with worker nutrition KPIs).

**"Voice in 10 languages is too hard to ship in 4 weeks."**
→ Week 4 demo is Hindi + Bhojpuri + Odia only. AI4Bharat's models cover all 22 scheduled languages; rollout adds one per month post-acceptance with QA loops per dialect.

**"How do you prevent the agent from recommending cheap garbage food?"**
→ Nutrition-weighted objective function with hard constraint on energy + micronutrients. An LP solver cannot prefer junk food at high weight for protein and iron because junk food scores poorly there. The solver's own math prevents the junk outcome.

**"Isn't this essentially a diet app?"**
→ No. Diet apps are for people who want less. Kiran is for people who need more — more protein, more iron, more variety — on a budget the diet-app user can't imagine. The user is structurally different.

---

## ESG & partnership surface

| Partner | Lever |
|---|---|
| **NIN (National Institute of Nutrition)** | IFCT data partnership + dietitian review of agent outputs |
| **ICDS (Ministry of Women & Child Development)** | Supplementary nutrition programme alignment; voucher redeemability |
| **Ministry of Labour & Employment** | Construction-worker welfare fund co-funding |
| **ESIC** | ESIC beneficiary linkage for health-condition overlays |
| **Aajeevika Bureau / migrant-worker NGOs** | Distribution + live human fallback for stuck flows |
| **Corporate CSR** | Schedule VII (i) eradicating hunger + (ii) promoting healthcare; construction firms, factory owners |
| **BRSR / SEBI** | Quantifiable Principle 3 (employees) and 8 (inclusive growth) disclosures |

Kiran is the commerce layer that makes public-health nutrition standards actionable inside the private quick-commerce channel — a bridge that until now didn't exist between ICDS/ICMR policy and what a migrant worker actually puts on his plate.
