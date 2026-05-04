# 06 — Navjyoti: Full Deep Dive

The 2am diaper emergency, the 3am formula panic, the "can I give this to my 4-month-old" moment — handled by one Instamart-native agent that knows your baby's stage.

---

## The one-sentence pitch

**Navjyoti** is an Instamart concierge for new parents that learns the baby's developmental stage, auto-restocks diapers/formula/wipes on the real consumption curve, answers pediatrician-verified "can I give this" questions, and ships postpartum-mother meals (ajwain water, jeera rice, methi paratha) without the exhausted parent ever having to search a catalog at 3am.

---

## The 90-second pitch

New parents in India are the worst user of every app. They're sleep-deprived to a level the product world underestimates. They're making a dozen micro-decisions a day on things they've never bought before — which diaper brand is gentle enough, which formula is lactose-free, what wipes won't cause the rash that started yesterday, is Cerelac Stage 2 appropriate for a 5-month-old or is that Stage 1. They're Googling "baby rash" at 2:47am while holding a screaming infant and the Instamart catalog at 3am is a featureless grid of 600 products where half the thumbnails look identical.

Navjyoti is built for exactly this user at exactly this moment. It's an Instamart-specialised agent that understands infant-stage pharmacology in the common sense — what's Stage 1 (0-6 months, breast milk or formula only, no solids), what's Stage 2 (6-9 months, introducing khichdi, daliya, mashed fruit), what's Stage 3 (9-12 months, soft finger foods), what's Stage 4 (1-3 years, family food adapted) — and refuses to surface age-inappropriate products. It learns the household's brand preferences (Pampers over Mamy Poko because the pediatrician said so), tracks real consumption (a 4-month-old uses ~8 diapers a day, which means a pack of 60 lasts 7.5 days, which means Sunday reorder every week without asking), and answers the 2am questions with pediatrician-reviewed canned answers — not Reddit hallucinations, not LLM guesses on medical terrain where LLM guesses are harmful. For the mother herself, it handles the separate regimen of postpartum Indian food: ajwain-heavy saunth, panjeeri, methi, jeera — the traditional galactagogue diet that every Indian mother-in-law prepares but that the daughter-in-law in Bangalore (without a mother-in-law visiting) has no one to cook for her.

This is Instamart's highest-retention demographic. New parents commit to brands for 2-3 years, stack orders every week for diapers + formula + wipes, and bring along the postpartum-mother food category that nobody else is building for. The emotional compounding (you got them through the worst months) locks in loyalty for the entire toddler-and-beyond journey. Navjyoti is the product that deserves to win those years.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Navjyoti scores |
|---|---|
| MCP composition | ◐ Instamart primary (deeply used); Food for postpartum meals |
| Agent architecture | ✔ Stage-aware preference model + safety filter + restock predictor |
| Hard sub-problem | ✔ Age-appropriate filtering, pediatrician-verified knowledge curation |
| Specific user | ✔ New parents 0-3 years in; overwhelmed, brand-loyal, high-frequency |
| Distribution hypothesis | ✔ WhatsApp new-parent groups + hospital discharge kits + paediatrician referrals |
| Compounding usage | ✔ Weekly restock × 2-3 years; brand lock-in is real |
| India-depth | ✔ Postpartum Indian diet knowledge, Indian brand taxonomy, Tier-1 clinic network |
| Banned-list clean | ✔ Swiggy Instamart branded, no aggregation, no scraping |

Bonus: Instamart is the MCP server that most applicants will use shallowly ("find dal, order dal"). Navjyoti uses it deeply — stage-aware filtering, consumption-curve prediction, safety gating — showing what an agent built for Instamart actually looks like.

---

## Target user (persona)

**"Priya Krishnan, 31, Whitefield Bangalore."** Senior product manager at a B2B SaaS. Husband in the same company. Four-month-old daughter Ananya, born January. Two things are simultaneously true: she's an excellent product manager at work, and at 2:47am on a Tuesday she genuinely cannot tell whether the blue-label Johnson's lotion and the green-label Johnson's lotion are different, because she has slept in 90-minute fragments for three months. Her maternity leave ends in six weeks. Her Instamart order history for March shows she ordered diapers four times (should have been once a week = 4.3), ran out twice, had a panic order at 11pm both times at 1.8x delivery charge.

Her mother came from Trichy for two months after the delivery and made saunth-ladoo, panjeeri, jeera rice, methi paratha every day. Her mother went home three weeks ago. Priya has had plain toast for dinner four times this week because cooking postpartum-appropriate food is one more decision she cannot make. Her milk supply dipped last week. Her pediatrician said "eat ajwain-heavy food, drink jeera water, eat more methi" and sent a PDF of a diet chart. The PDF is in her WhatsApp, buried under 40 other WhatsApps.

Navjyoti: single WhatsApp conversation. "4 months, Whitefield, Pampers size 3, Similac IQ+, pediatrician Dr. Shah at Cloudnine." From that moment forward: Sunday Instamart order arrives automatically (confirm once per week with a single tap), postpartum mother meals (methi paratha, jeera rice, dal) delivered 4 evenings a week from Swiggy Food with low-effort approve, 2am questions answered with Dr. Shah's pre-seeded guidance and a gentle "if red or hot, call the clinic" fallback.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      Parent Channel                           │
│  WhatsApp (primary, Cloud API)                                │
│  iOS/Android web link for onboarding wizard                   │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
       ┌──────────────────────────────────────────────┐
       │         Agent Runtime (Claude Sonnet 4.6)    │
       │  Thinking enabled for the 2am question flow  │
       └──────────────────────┬───────────────────────┘
                              │
    ┌────────────┬────────────┼────────────┬────────────┐
    ▼            ▼            ▼            ▼            ▼
┌────────┐  ┌──────────┐ ┌─────────┐ ┌──────────┐ ┌────────────┐
│ Baby   │  │ Safety   │ │Consumpt │ │ Postpart │ │ Pediatrician│
│ Stage  │  │ Filter   │ │ Predict │ │ Diet     │ │ Knowledge   │
│ Model  │  │ (age-    │ │ (diaper │ │ Planner  │ │ Base (curat │
│ (0-3m, │  │ inapprop │ │ /formul │ │ (Indian  │ │ -ed; NOT    │
│ 3-6m,  │  │ blocker) │ │/wipes   │ │ galacta- │ │ LLM-         │
│ 6-9m…) │  │          │ │ curves) │ │ gogue)   │ │ generated)  │
└────────┘  └──────────┘ └─────────┘ └──────────┘ └────────────┘
                              │
                              ▼
       ┌──────────────────────────────────────────────┐
       │             MCP Client Layer                 │
       └─────────┬───────────────────────┬────────────┘
                 │                       │
                 ▼                       ▼
        ┌────────────────┐     ┌────────────────────┐
        │ Swiggy         │     │ Swiggy Food MCP    │
        │ Instamart MCP  │     │ (postpartum mother │
        │ (diapers,      │     │ meal ordering from │
        │ formula,       │     │ traditional Indian │
        │ wipes, baby    │     │ home-food places)  │
        │ food, mother's │     │                    │
        │ staples)       │     │                    │
        └────────────────┘     └────────────────────┘
```

### Key components

**Baby Stage Model.** Given date-of-birth, computes current age-stage and maintains a rolling "next stage in N weeks" state. Stages are the Indian-pediatric standard: 0-3m (exclusive milk, minimal gear rotation), 3-6m (early tummy-time gear, first formula brands settled), 6-9m (complementary feeding starts — Cerelac Stage 1, daliya, mashed fruit), 9-12m (Cerelac Stage 2, soft finger food, sippy cups), 12-24m (Cerelac Stage 3, family food simplified), 24-36m (toddler cups, snacks, full rotation). Each stage gates product availability.

**Safety Filter.** The non-negotiable component. Given a stage, the filter returns an allow-list of product categories for that stage. A parent searching "Cerelac" at a 4-month-old's account sees only Stage 1 results; Stage 2+ are hidden unless the parent explicitly toggles (rare, logged, warned). Honey, cow's milk (under 1yr), nuts (choking hazard under 3yr), certain spices — all stage-gated. Any product not in the curated safe-for-stage list cannot be auto-added to a cart.

**Consumption Predictor.** Per-household curves for the top-5 recurring categories: diapers, formula, wipes, bathing (soap/shampoo), food (after 6 months). Diaper usage peaks around 8-10/day in the newborn stage, drops to 5-6/day by 18 months. Formula: a 4-month-old on Similac typically goes through ~900g/week. The predictor builds a personal curve from actual order history — "you ordered 3 packs of 60 diapers in the last 21 days, run-rate 8.6/day, next restock Sunday" — and proposes restocks before the panic moment.

**Postpartum Diet Planner.** Indian-specific. The six-month postpartum window in Indian tradition follows a galactagogue-heavy diet: ajwain, jeera, methi, saunth (dry ginger), ghee, panjeeri, halwa, coconut, gond, almonds, dates. Every North and South Indian region has its own preparations. The planner has a knowledge base per region (Bengali kalo jeere + paanch phoron; Gujarati methi na ladoo; Kerala uluva kanji; Punjabi panjeeri) and rotates through 5-6 dinners a week — mix of Swiggy Food orders from restaurants that cook traditional home-style food (not fine-dining) and Instamart ingredient packs if she wants to cook.

**Pediatrician Knowledge Base.** *The component that's most different from an LLM wrapper.* Curated Q&A for the top 200 new-parent questions, written and reviewed by partnering pediatricians. "Can I give my 4-month-old water?" — no, still exclusively milk; "When can I start giving egg?" — typically 8 months with paediatrician's sign-off; "What's a good first food at 6 months?" — rice cereal or moong dal khichdi-paani; etc. LLM *never* answers a medical question freehand — it retrieves from the KB, cites the source, and if the question is outside the KB, it says "please ask Dr. [X]" with a one-tap call button. This is the difference between a product people trust and a lawsuit.

---

## MCP tool usage plan

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | After stage-filter + brand-preference applied; category-scoped |
| `update_cart` | Restock cart auto-built each Sunday morning; user approves or edits |
| `get_cart` | Read back before checkout |
| `checkout` | Weekly recurring auto-checkout after one-tap confirm |
| `track_order` | Especially useful for panic orders (ETA to the exhausted parent) |
| `get_orders` | Source for consumption predictor + reorder history |
| `search_products` (safety) | "Can I give this" product lookup to check KB + category allow-list |

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Scoped to "home-style" / "traditional" / "thali" categories |
| `get_restaurant_menu` | Filter for postpartum-diet compatibility (ajwain, jeera, methi dishes) |
| `update_food_cart` | Build a week of postpartum-mother meals (4-5 dinners) |
| `place_food_order` | Per-meal confirm; recurring patterns after 2 weeks of approvals |

### Example chained flow for a Sunday restock + mother-meal plan

```
1. Sunday 10am: Consumption Predictor triggers weekly restock proposal
2. Compute: diapers (next week's forecast = 2 packs), formula (1 tin),
   wipes (1 pack), baby lotion (not yet)
3. Postpartum Diet Planner: mother Priya, 4-month postpartum,
   region preference = South Indian, lactation focus active
4. Propose week's dinners: (Mon) methi-paratha + curd, (Tue) jeera rice + dal,
   (Wed) home-style fish curry, (Thu) moong dal khichdi, (Fri) ragi dosa
5. Instamart MCP: search_products + update_cart for restock items
6. Food MCP: search_restaurants + get_restaurant_menu for candidates
7. WhatsApp to Priya: "Sunday ka plan —
   Instamart: 2x Pampers S3, 1x Similac IQ+ 900g, 1x Pampers wipes = ₹1,680.
   Khana (week): methi paratha Mon, jeera rice Tue, … confirm karun?"
8. Priya: "haan" (or edits individual items)
9. Instamart MCP: checkout (single click)
10. Food MCP: schedule 5 order intents, each fires at the right hour
11. Throughout the week: track_order pushes to WhatsApp
12. Friday: Consumption Predictor updates curves with actual usage
```

If a panic intent arrives at 2:47am ("Ananya ki skin red ho rahi hai, kuch lotion chahiye"), the path is different: KB lookup first, safety-filter on "infant 4mo safe lotions", Instamart express-restock for 15-min delivery, one-tap confirm.

---

## The hard parts

### 1. Age-appropriate filtering without being wrong

**Problem:** Get this wrong in the dangerous direction (allow age-inappropriate product) and a parent buys honey for a 6-month-old, which is a real infant-botulism risk. Get this wrong in the over-cautious direction and every 11-month-old's parent can't order Cerelac Stage 2 without a fight. The calibration has to be tight.

**Approach:**
- **Allow-list model, not block-list.** For each stage, the KB explicitly lists safe-for-stage categories. Anything outside the allow-list is not surfaced by default.
- **Stage-transition grace windows.** At 5 months 3 weeks, the system warms up Stage 2 products with a "check with your paediatrician before starting" preamble but doesn't fully gate them open until the 6-month mark.
- **Explicit paediatrician override.** If Dr. Shah wrote "start complementary feeding at 5.5 months," Priya can upload that note; agent stores it and opens Stage 2 products early for her account only, with the doctor's name on the audit log.
- **No medical claims, ever.** Products are "appropriate for stage 2 as per IAP guidelines" — not "safe" or "recommended."

### 2. Pediatrician knowledge curation, not LLM improvisation

**Problem:** An LLM will confidently answer "my 4-month-old has a rash" with a made-up recommendation. In child-health context, a wrong answer isn't a typo — it's a lawsuit.

**Approach:**
- **Curated KB of the top 200 questions** (mapped from new-parent WhatsApp group analysis of what actually gets asked). Each answer reviewed by 2+ IAP-affiliated paediatricians. Each answer has an expiry (re-reviewed yearly) and a citation (IAP guideline, paediatrician name, Cloudnine/Apollo partnership).
- **Retrieval-only flow for medical questions.** Claude is instructed: if question matches a KB entry, return KB answer verbatim + "if symptoms persist, call [doctor's number]". If no match: "please ask your paediatrician — tap here to call Dr. Shah / book a tele-consult."
- **Never freeform medical advice.** Hard system-prompt rule, reinforced by a refusal filter on output.
- **One-tap escalation.** Every medical-adjacent conversation has a "call paediatrician" button that dials Dr. Shah's clinic directly.

### 3. Consumption prediction with thin data

**Problem:** By the time you have enough data to predict reliably, the baby has changed stage and the curve is different. Data is always thin.

**Approach:**
- **Bootstrap from population priors.** Day 1: assume 8 diapers/day for <3mo, 7 for 3-6mo, 6 for 6-12mo. Typical formula: 900g/week for 4mo exclusive-formula.
- **Update with per-household deviation.** After 3 weeks of orders, the model becomes "population prior × 0.9" if the household under-uses, 1.15 if they over-use.
- **Explicit buffer.** Restock quantity includes a 20% buffer. Better to have 2 extra days of diapers than to run out.
- **Shift-aware.** Stage transitions (5mo → 6mo → 9mo) trigger curve resets. Diaper usage drops by ~15% per stage; the system knows.

### 4. Emotional UX at 3am

**Problem:** The 2:47am panic mother doesn't want a chat conversation. She wants one tap. She's one-handed. She's crying.

**Approach:**
- **Zero-typing mode after dark.** Between 11pm and 5am, WhatsApp messages default to big-button quick replies: `[Order my usual diapers]` `[Ask a question]` `[Call Dr. Shah]`. No keyboard by default.
- **Pre-staged cart.** The system maintains a "panic cart" — one pack of diapers in her usual brand + one wipe pack — that's one-tap-to-order with 15-min delivery when Instamart has the express service.
- **Warm voice option.** If she taps "I need help," Sarvam Bulbul reads a pre-recorded warm message ("aap akeli nahi hain, pehle Ananya ko shant kariye, phir hum dekhte hain") before any question. Tone first.
- **No upsells, ever.** Never try to cross-sell at 3am. Not at all. This rule is hard.

---

## 4-week solo-dev demo plan

### Week 1 — Onboarding + stage model
- [ ] WhatsApp Cloud API + Claude SDK skeleton
- [ ] Onboarding wizard: baby DOB, parent location, paediatrician name, brand prefs
- [ ] Baby Stage Model with IAP-aligned stages
- [ ] Postgres schema: Baby, Parent, Preferences, Orders, Consumption, KB

### Week 2 — Instamart MCP + safety filter
- [ ] Swiggy Instamart MCP connected
- [ ] Allow-list per stage (first pass: curated from IAP guidelines)
- [ ] Stage-filtered search and cart build
- [ ] First end-to-end: onboarded mom gets a proposed restock, confirms, order placed

### Week 3 — Consumption predictor + pediatrician KB
- [ ] Bootstrap consumption curves from population priors
- [ ] Sunday restock proposal generator
- [ ] Pediatrician KB seeded with top-50 questions (get 2 paediatricians to review — partnership-critical path; start early)
- [ ] Retrieval-only flow for medical questions with hard refusal filter
- [ ] Dark-mode big-button quick replies (11pm-5am)

### Week 4 — Postpartum diet + demo
- [ ] Swiggy Food MCP connected
- [ ] Postpartum Diet Planner with regional variants (N+S at minimum)
- [ ] Week-of-dinners proposal for mother
- [ ] Real-user demo: 3 new mothers onboard, full week runs, recorded with consent
- [ ] Demo video: Priya persona — a Tuesday night panic → 2am restock, then a Sunday mother-meal plan

### Stretch (v2)
- Toddler (1-3yr) stage expansion with finger-food ordering from Swiggy Food
- Pediatrician tele-consult booking integrated
- Multi-child households (second baby after first one already in system)
- Hospital discharge kit partnership: mom leaves Cloudnine with a Navjyoti QR code

---

## Naming & branding

- **Navjyoti** (नवज्योति) — "new light" in Sanskrit/Hindi. Conveys dawn of parenthood, gentleness, hope. Used across Indian names for newborn-associated schemes.
- Alternatives: **Saathi Ma** (mom's companion), **Palna** (cradle), **Najuk** (delicate)
- Tagline candidate (tender, English): *"Because you can't think straight at 3am. We can."*
- Tagline (Hinglish warm): *"Aap Ananya ko sambhaliye. Baaki hum."* ("You take care of Ananya. We'll handle the rest.")
- Brand voice: calm, confident, never saccharine. The best thing you can be for a sleep-deprived parent is competent.
- Visible Swiggy Instamart branding on the delivery card; Navjyoti is the "how" layer — Instamart is the "what" that delivers.

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Target active households | 150 by Week 8 post-launch |
| Orders/household/month (Instamart) | 4-5 (weekly restock + 1-2 panic) |
| Orders/household/month (Food) | 10-14 (postpartum mother meals, 4 dinners/week × 3-4 wks) |
| Average monthly spend per household | ₹8,500-11,000 (combined Instamart + Food) |
| Stage-transition retention | ≥ 80% of households migrate from Stage 1 to Stage 2 within the product |
| KB coverage of medical questions | ≥ 75% of asked questions match KB (rest route to pediatrician) |
| Escalation latency (2am panic) | median < 90s from first message to order placed |
| D180 retention | ≥ 65% (brand lock-in works in this demographic) |
| Monetisation | Freemium; ₹299/month premium for postpartum diet planner + Sunday consolidated digest |

---

## What Swiggy gets from featuring this

- **Instamart's highest-retention demographic.** New parents are the retention whales; they commit to brands for years.
- **Narrative.** "Swiggy Instamart takes care of new moms." Resonates with every Indian family that has a young child or is about to.
- **Demo video gold.** A 3am panic order, a pediatric question answered, a mother's Sunday meal planned — emotional sequence, shareable.
- **Partnership surface.** Pediatrician networks (Cloudnine, Apollo Cradle, Fortis La Femme), maternity hospitals, new-parent WhatsApp groups — all become organic distribution.
- **Cross-MCP.** Instamart deep + Food layered shows full-stack MCP competence.
- **Defensive against Blinkit/Zepto.** Quick commerce is the battleground Swiggy wants to win; Navjyoti is a sticky loyalty wedge in the hardest-to-win demographic.

---

## If Swiggy pushes back

**"Medical advice in an AI product is a liability nightmare."**
→ Fully agree. That's why we do not give medical advice. The LLM is instructed to retrieve from a curated, pediatrician-reviewed KB only. Outside the KB, the only answer is "ask your pediatrician — tap to call." Every answer is cited with the reviewing pediatrician's name and the review date. We have a one-tap emergency path (108 + primary pediatrician). Liability posture is deliberately conservative — this is not a medical app, it's a restock + postpartum-meal app with a small curated FAQ.

**"Age-appropriate filtering is complex. Honey blocks a 6-month-old but not a 12-month-old. What if you get it wrong?"**
→ Allow-list model with IAP-aligned stages handles 95% of this cleanly. The 5% of edge cases (reflux formulas, allergy-safe brands, eczema-friendly products) go through a pediatrician-upload workflow where Priya uploads Dr. Shah's note and the system opens specific SKUs for her account with doctor-name audit. We fail safe: when unsure, we hide the product and suggest asking the pediatrician.

**"Isn't this just Instamart plus WhatsApp? What's the moat?"**
→ The moat is the stage-aware preference graph compounded over 36 months per household, the pediatrician-curated KB, the postpartum diet intelligence, and the Sunday consumption prediction. Any parent who uses this for three months won't want to manually order diapers again. The agent becomes a core household utility. Swiggy Instamart gets the lock-in; we build the product that earns it.

**"How will you get to 150 active households in 8 weeks solo?"**
→ Three distribution paths, all organic: (1) WhatsApp new-parent groups in Bangalore and Mumbai — every building society has one, 50+ members each, a single shared link reaches hundreds; (2) pediatrician clinic partnerships — Cloudnine and Fortis La Femme agree to hand out a Navjyoti card in their discharge packet in exchange for a co-branded landing page; (3) new-mother Instagram creators — three micro-influencers at 50K followers each will pilot for a small honorarium. 150 households from organic is conservative if the product actually helps.
