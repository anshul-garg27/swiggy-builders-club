# 08 — Prakriti: Full Deep Dive

The deepest India-moat on the bench. A food-ordering agent built on a 3000-year-old diagnostic framework that no Bay Area AI can replicate without a Sanskrit library card.

---

## The one-sentence pitch

**Prakriti** is an Ayurveda-native meal agent that takes your dosha constitution (Vata, Pitta, Kapha) and seasonal context, then filters every Swiggy restaurant menu and Instamart catalog through a 10,000-item food-to-dosha knowledge graph — ordering meals that actively balance your constitution instead of silently aggravating it.

---

## The 90-second pitch

India's wellness market is $25B and growing at 15% a year. The urban middle class is rediscovering Ayurveda not as folk medicine but as a practical operating system for daily life. Yoga studios, Art of Living, Isha, local Ayurveda clinics, Instagram — the demand is visible everywhere. What does not exist is an actual food-ordering product that speaks this language. "Healthy food" apps built by Bay Area clones recommend quinoa bowls and cold-pressed juices, which from a Pitta-aggravation standpoint is hilariously wrong on a Chennai summer afternoon.

Prakriti is built from the other direction. The user takes a calibrated prakriti questionnaire — 40 questions covering physical frame, skin, sleep, digestion, temperament — producing their dosha composition (e.g., "Pitta-dominant with Vata secondary"). From that moment on, every menu query is filtered through a domain-specific knowledge graph: which ingredients are heating, which are cooling, which are rajasic, which are sattvic, which aggravate Vata in autumn, which pacify Kapha in late winter, which combinations are *viruddha* (incompatible) and must never be ordered together.

On a July afternoon in Chennai, a Pitta-dominant user typing "order me a healthy dinner" does not get a quinoa-kale bowl. They get a cooling curd-rice with cucumber raita from a restaurant whose menu has been silently re-ranked because its ingredient profile scores high for Pitta pacification this season. The user never sees the dosha math — they just feel better. That is the product.

The moat is the knowledge graph. Thousands of Indian ingredients, each tagged with doshic properties (virya, vipaka, rasa, guna), seasonal modifiers, and known combination rules. It takes genuine Ayurvedic literacy to build and cannot be synthesised from a web-scrape. This is the most India-exclusive idea on the entire bench.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Prakriti scores |
|---|---|
| MCP composition | ✔ Food + Instamart — same dosha filter applies to both |
| Agent architecture | ✔ Knowledge graph + personalised filter + seasonal reasoning |
| Hard sub-problem | ✔ Building the food-to-dosha KG — genuinely hard, India-exclusive |
| Specific user | ✔ Wellness-conscious urban Indian, 25-55, yoga/Ayurveda-curious |
| Distribution hypothesis | ✔ Yoga studios, wellness influencers, Art of Living communities |
| Compounding usage | ✔ Daily meals; retention inherent to the diagnostic frame |
| India-depth | ✔✔✔ The deepest on the list — unreplicable without Ayurvedic domain access |
| Banned-list clean | ✔ No aggregation, no competitive benchmark, no brand hiding |

---

## Target user (persona)

**"Aditi Iyer, 34, Bengaluru."** Software engineer at a product company. Does Ashtanga yoga four mornings a week at a studio in Indiranagar. Has done two 10-day Vipassana retreats. Reads Dr. Vasant Lad's *Textbook of Ayurveda* on weekends. Ordered a consultation with a Kerala-based Ayurvedic vaidya last year, got her prakriti assessed (Pitta-Vata), and was told to favour cooling, unctuous foods in summer and avoid nightshades in monsoon.

She tries. But at 9pm after a long day she orders on Swiggy like everyone else, and what she gets is whatever the algorithm surfaces — usually a biryani-paneer-tikka track that is exactly the opposite of what her vaidya said. She knows she's betraying her own plan. The gap between her intention and her Swiggy order history is the product opportunity.

She is not a fringe user. There are 40 million Aditis in urban India and the segment doubles every five years.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      User Channels                            │
│   Native mobile web (PWA)  ·  WhatsApp agent (v2)             │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
       ┌────────────────────────────────────────────┐
       │       Prakriti Assessment Engine           │
       │  40-item validated questionnaire →          │
       │  Vata/Pitta/Kapha composition vector        │
       │  Re-assessment trigger every 6 months       │
       └──────────────────┬─────────────────────────┘
                          │
                          ▼
       ┌────────────────────────────────────────────┐
       │        Agent Runtime                        │
       │  Claude Sonnet 4.6 + MCP tool use           │
       │  Interleaved thinking for multi-step filter │
       │  User-facing language: everyday, not Sanskrit│
       └──────────────────┬─────────────────────────┘
                          │
         ┌────────────────┼────────────────┐
         ▼                ▼                ▼
 ┌────────────────┐ ┌──────────────┐ ┌────────────────┐
 │ Food-to-Dosha  │ │ Seasonal +   │ │ Menu Scorer    │
 │ Knowledge      │ │ Ritucharya   │ │ (dish → dosha  │
 │ Graph          │ │ Engine       │ │ impact vector) │
 │ (Neo4j + PG)   │ │ (6 ritus ×   │ │                │
 │ ~10,000 items  │ │  3 doshas)   │ │                │
 └────────────────┘ └──────────────┘ └────────────────┘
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
        │ (dish-level    │  │ (ingredient-   │
        │  filter)       │  │  level filter) │
        └────────────────┘  └────────────────┘
```

### Key components

**Prakriti Assessment Engine.** A validated 40-item questionnaire based on the classical Charaka Samhita and Vagbhata frameworks, cross-checked with contemporary practitioners (Dr. David Frawley, AyurVAID clinical protocol). Output: a 3-vector composition `(V, P, K)` summing to 100%. Re-prompted every 6 months because prakriti is stable but *vikriti* (imbalance) shifts.

**Food-to-Dosha Knowledge Graph.** The core moat. ~10,000 ingredients and dishes, each a node with properties:
- `rasa` (taste: sweet, sour, salty, pungent, bitter, astringent)
- `virya` (energy: heating / cooling)
- `vipaka` (post-digestive effect)
- `guna` (quality: heavy/light, oily/dry, etc)
- `dosha_impact` (V/P/K: aggravates, pacifies, neutral)
- `viruddha_with` (known incompatible combinations — e.g., milk + fish, honey + hot water)

Built from: Ashtanga Hridayam, Bhavaprakasha Nighantu, modern sources (Dr. Vasant Lad, AyurVAID, Banyan Botanicals), cross-validated with four practicing vaidyas in Kerala and Pune.

**Seasonal / Ritucharya Engine.** Classical Ayurveda divides the year into six *ritus* (Vasanta, Grishma, Varsha, Sharad, Hemanta, Shishira). Each ritu has characteristic doshic aggravation and pacification guidance. A `(ritu × dosha)` table modifies dish scoring — e.g., summer (Grishma) amplifies Pitta aggravation weights by 1.5×.

**Menu Scorer.** Takes a Swiggy restaurant menu or Instamart catalog and scores each item against the user's current `(prakriti, vikriti, ritu)` context. Output: a ranked list with a "why this" explanation in non-Sanskrit everyday language.

**Agent Runtime.** User-facing language stays plain English/Hinglish — "this khichdi is cooling for you today" — never forces the user to learn Sanskrit terms. Power users can toggle "show me the dosha math."

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Broad candidate pull (cuisine, pincode, hour) |
| `get_restaurant_menu` | Full menu fetch to run dish-level scorer |
| `search_menu` | Look up a specific Ayurveda-recommended dish ("moong dal khichdi") |
| `update_food_cart` | Build meal after user picks from scored recommendations |
| `place_food_order` | Execute on confirmation |
| `track_food_order` | Delivery updates |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Ingredient-level lookup (ghee, turmeric, fresh ginger, specific rice varietals) |
| `update_cart` | Weekly pantry refresh aligned to season |
| `checkout` | Execute pantry order |
| `get_orders` | Pull past orders to infer pantry state |

### Example chained flow for "Plan me a cooling week, it's too hot in Chennai"

```
1. User context: Pitta-dominant, Chennai, late June = Grishma ritu
2. Ritucharya rule: Grishma + Pitta → prioritise sweet/bitter/astringent,
   cooling, hydrating; avoid sour/salty/pungent, heating, fried
3. Instamart MCP: get_orders(last 14 days) → infer pantry
4. Instamart MCP: search_products for seasonal cooling staples
   (coconut water x6, cucumber, mint, fresh curd, bottle gourd,
    rose water, fennel seeds)
5. Instamart MCP: update_cart + present: "Pantry reset for a cooling
   week — coconut water, lauki, pudina. Confirm?"
6. Food MCP: search_restaurants(cuisine=["south indian","home style"],
   veg=true, open_now=false) → weekly candidate set
7. For each of 7 dinners, scorer ranks dishes against
   (Pitta-dominant, Grishma):
   - Mon: curd rice + cucumber kosumalli (Pitta: -3 pacifying)
   - Tue: bottle-gourd sambar + rice (Pitta: -2)
   - Wed: coconut-based Kerala aviyal (Pitta: -3)
   - Thu: light moong khichdi (neutral)
   - Fri: fresh coriander dal + rice (Pitta: -2)
   - Sat: Kerala sadhya sampler (Pitta: -3)
   - Sun: curd + ghee rice + greens (Pitta: -2)
8. Explicitly skip during this week: biryani, chettinad chicken,
   andhra meals, anything with excess tamarind/chilli
9. Present week plan with pantry restock + meal list. User confirms.
10. Pantry order placed. Food orders scheduled at 7:30pm each night
    with confirmation prompt on the day.
```

Two servers, one coherent Ayurvedic plan, explained in language the user can repeat back to their vaidya.

---

## The hard parts

### 1. Building the food-to-dosha knowledge graph

**Problem:** This is the real work of the project. No public dataset maps 10,000 Indian ingredients to doshic properties with seasonal modifiers and viruddha rules. Getting it wrong means the product is wellness theater.

**Approach:**
- Seed layer: extract from three classical texts (Ashtanga Hridayam, Bhavaprakasha Nighantu, Charaka Sutrasthana) and three modern syntheses (Lad, Frawley, AyurVAID protocol manual)
- Cross-validation: four practicing Ayurvedic vaidyas (paid consultants) audit 500 randomly-sampled entries for correctness
- Coverage: 2,000 ingredients in v1, 10,000 target by month 6, expanding via user-flagged gaps
- Graph storage: Neo4j for relationship queries (viruddha pairs, ingredient → dish composition) + Postgres for flat attribute lookups
- Version-controlled, auditable, export-able. Treat it as a first-class artifact, not a side-effect

### 2. Dish-level inference from restaurant menus

**Problem:** Swiggy menus say "Paneer Butter Masala ₹280." They do not say "contains tomato (pitta-aggravating), cream (kapha-aggravating), butter, cashew paste, fenugreek leaves, mild chilli." The scorer needs ingredient composition inference.

**Approach:**
- Standard-dish dictionary: ~2,000 canonical Indian dishes with typical ingredient composition (sourced from recipe corpora + human-curated)
- Name-based lookup first (95% hit rate on "butter chicken", "paneer tikka", "dal makhani")
- LLM fallback for novel items: Claude Sonnet 4.6 infers typical composition from dish name + restaurant cuisine tag
- Confidence score on every dish; low-confidence items are shown with a "estimated" badge

### 3. Seasonal context without GPS spam

**Problem:** Ritucharya depends on climate. Chennai in July is Grishma; Shimla in July is late Vasanta. Same calendar date, different dosha prescription.

**Approach:**
- Climate-zone lookup by pincode → map to effective ritu (not just calendar ritu)
- Override: user can manually declare "I'm travelling to Pune for a month" and the engine recalibrates
- Temperature + humidity cross-check via public weather API
- Default to calendar-ritu if no pincode available

### 4. Explaining without condescending

**Problem:** Ayurveda-fluent users want the dosha math. Ayurveda-curious users want plain language. The same UI has to serve both without alienating either.

**Approach:**
- Default surface: plain-language explanation ("cooling, easier to digest tonight")
- Toggle: "show me the dosha reasoning" → reveals rasa/virya/vipaka tags + a one-paragraph rationale citing classical principles
- Never invent Sanskrit. Never pseudo-scientific claims. If the scorer is unsure, it says so
- Trust-building copy reviewed by at least one practicing vaidya before launch

---

## 4-week solo-dev demo plan

### Week 1 — Foundation + assessment
- [ ] Next.js PWA scaffold + auth
- [ ] Prakriti assessment UI (40 questions, scored, stored)
- [ ] Postgres schema: user, prakriti vector, session context
- [ ] Seed 500 most-common Indian ingredients into the KG with dosha properties
- [ ] Four pilot Ayurvedic consultants lined up for KG validation

### Week 2 — Knowledge graph + scorer
- [ ] Scale KG to 2,000 ingredients
- [ ] Canonical dish composition dictionary (top 500 Indian dishes)
- [ ] Dish scorer: `(user_prakriti, ritu) × dish → score + explanation`
- [ ] Ritucharya seasonal table (6 ritus × 3 doshas)
- [ ] Plain-language explanation generator

### Week 3 — Food + Instamart MCP integration
- [ ] Swiggy Food MCP: menu fetch + score → ranked dish list
- [ ] Swiggy Instamart MCP: ingredient search + pantry restock flow
- [ ] End-to-end: assessment → pantry reset → weekly dinner plan
- [ ] Confirmation step before any order

### Week 4 — Polish + demo
- [ ] WhatsApp agent surface (v2 prototype — conversational re-ordering)
- [ ] "Show the dosha math" toggle
- [ ] Demo video: Aditi-archetype user takes assessment, gets a cooling Chennai July meal plan, reorders through the week
- [ ] Vaidya-endorsed one-pager for the Swiggy review

### Stretch (v2)
- Pulse-diagnosis photo upload (tongue + nails) for vikriti re-assessment
- Vaidya marketplace — connect users with real practitioners for consultations
- Regional cuisine depth packs (Kerala Ayurveda, Maharashtra Ayurveda)

---

## Naming & branding

- **Prakriti** (प्रकृति) — "nature, constitution" in Sanskrit. The original term for a person's doshic baseline. Instantly meaningful to the target user, unfamiliar-but-intriguing to the Ayurveda-curious adjacent. Not cute, not tech-branded, not translated.
- Tagline candidate: *"Apni prakriti ke hisaab se khao."* ("Eat according to your nature.")
- Secondary English tagline: *"Food that knows you."*
- Positioning: an Ayurvedic companion that happens to use Swiggy to execute. The diagnostic frame is the hero; ordering is the mechanism.
- Visual identity: earth tones, serif wordmark, no neon-wellness aesthetic. Looks like something a Kerala vaidya would endorse, not a Silicon Valley startup.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target assessments completed in first 90 days | 5,000 |
| Conversion from assessment → first order | ≥ 40% |
| Weekly active after first order | ≥ 55% by D30 |
| Average orders per active user per month | 8-12 |
| Food : Instamart split | 60 : 40 (Instamart-heavy because Ayurveda is pantry-first) |
| Unique restaurants surfaced vs Swiggy default | Tracked — expected bias toward South Indian, home-style, sattvic |
| Monetisation | Free + optional Rs 499 / year for vaidya-consult integration, post-program |

---

## What Swiggy gets from featuring this

- Entry into the $25B Indian wellness market with a product nobody else can build
- A demo-able India moat for global press ("Anthropic + Swiggy built Ayurveda-native ordering")
- A new category that rebalances user intent away from pure indulgence toward balanced ordering — long-term retention story
- Demographic reach into the 25-45 urban wellness segment that has relatively low Swiggy penetration today
- A narrative that is genuinely hard to replicate: the India of Aditi, not the India of Uber Eats

---

## If Swiggy pushes back

**"Ayurveda isn't evidence-based — are we endorsing pseudoscience?"**
→ The product makes no clinical claims. It uses Ayurveda as a preference framework — the same way a user might prefer Mediterranean or low-carb. Users opt in to the framework. Every recommendation is explained and overridable. Zero medical claims, zero prescriptions, zero therapeutic promises. The framework is 3,000 years old and used daily by 100M+ Indians who have already chosen it. We are meeting a preference, not inventing one.

**"Niche — won't scale beyond wellness early adopters."**
→ The TAM is 40M+ urban Indians actively interested in Ayurveda, doubling every 5 years. Yoga studio membership alone in India crossed 5M last year. Plus inbound yoga tourists (900K+/yr pre-pandemic) who are a high-ticket segment. Niche by Bay Area standards, category-defining by Indian standards.

**"Building a 10,000-item knowledge graph in 4 weeks is unrealistic."**
→ The 4-week demo uses 2,000 items (the ones covering 90% of Indian home cooking). The 10,000 target is a 6-month roadmap. The demo video shows end-to-end flow on the 2,000-item KG against a real menu — which is the defensible engineering signal.

**"Can't Bay Area teams just scrape this knowledge?"**
→ No. The classical sources are in Sanskrit and regional-language commentaries. The living practitioner network is in Kerala, Pune, Kashi, Rishikesh. The seasonal-regional climate mapping requires on-the-ground familiarity. Web-scraping surfaces surface-level Ayurveda blog content, which is where Bay Area "Ayurvedic" apps have failed. The knowledge graph is the moat and it requires India.
