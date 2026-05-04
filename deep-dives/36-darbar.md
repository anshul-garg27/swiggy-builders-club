# 36 — Darbar: Deep Dive

Tier B — 15/25. Regional royal cuisine discovery (Nizami, Awadhi, Mughlai, Chettinad, Malabari). Niche food enthusiast play. Curation-heavy.

---

## The one-sentence pitch

**Darbar** is a connoisseur discovery agent for India's royal and regional haute cuisines — Nizami, Awadhi, Mughlai, Chettinad, Malabari, Bohra, Kashmiri Wazwan — that curates the truly authentic Swiggy restaurants and Dineout tables hidden under generic "North Indian" and "South Indian" labels.

---

## The 90-second pitch

Swiggy's restaurant catalogue labels 30,000 restaurants as "North Indian." That's useless. Inside that bucket are Awadhi kitchens cooking dum biryani the way it was made for the Nawabs of Lucknow, Mughlai chefs making real nalli nihari, Bohra restaurants serving thaali meals in the specific seven-course sequence. Most are invisible unless you already know to search for "Awadhi near me" — and most food enthusiasts don't know the vocabulary.

Darbar is a curator agent for the food-obsessed. Tell it your city and your interests ("I've had Awadhi, take me somewhere new") and it plans a 3-restaurant discovery journey across a month: week 1 a real Chettinad in Indiranagar, week 2 a hidden Malabari kitchen in HSR, week 3 a Kashmiri Wazwan supper club via Dineout. For each, it writes a short piece: what to order, what to avoid, the cuisine's regional history in one paragraph, and the right cultural context (when to eat with hands, when to ask for a fork).

It's a magazine-style discovery product with Swiggy + Dineout ordering as the action layer. The user is the urban foodie who reads Vir Sanghvi and watches Rocky & Mayur. Not a mass product. But a loyal one.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weaknesses:**

1. **Curation doesn't scale.** The moat is a hand-built "truly authentic" list per cuisine per city. That's a dataset, not a product. Every new city requires a food-editor human to bootstrap.
2. **TAM is genuinely narrow.** Urban foodies are maybe 2M in the top 8 metros. Of those, maybe 200k would pay attention to a curator agent. Good product, small market.
3. **Discovery fatigue.** Most users try 3-4 new restaurants a month; an agent pushing 3 per *week* gets ignored. Cadence is subtle.
4. **Swiggy already has category pages.** "Awadhi" is filterable today. Darbar's value is *which Awadhi restaurant*, not *that Awadhi exists*. Subtle but real distinction.

**What would promote it:**

- **Add a chef/expert layer.** Real food writers (or anonymous-but-verified chefs) contribute the curation. Now it's a network, not a static list. Each city has 3-5 verified contributors. Content compounds.
- **Tie to Dineout supper clubs.** Many royal cuisines only exist properly at home dining or private supper clubs, not restaurants. A Dineout partnership to list authentic-Bohra-thali-at-home-chef-Abbas would be a new Swiggy surface entirely.
- **Combine with Remit Khaana (Tier S #4).** The NRI who left Hyderabad 20 years ago wants the real Hyderabadi haleem sent to their parents. Darbar's curation is the ordering layer for Remit Khaana's authenticity premium.

With the Dineout supper-club variant, this becomes Tier A.

---

## Target user (persona)

**"Kartik, 38, Bangalore"** — senior engineer, earns ₹60 LPA, spends ₹8-10k/month on food. Reads food writing (Mayukh Sen, Vikram Doctor, Krish Ashok). Has eaten at 2 Michelin restaurants abroad. Orders Swiggy 5x/week but always from the same 8 restaurants. Hits a wall with generic "Chinese" and "North Indian" — knows he's bored but doesn't know where to look. Would pay ₹499/month for a curator that pushes him toward cuisines he can't name.

Secondary: the returning-NRI in their 40s who wants to taste the cuisines they grew up near but never mastered.

---

## Architecture sketch

```
┌──────────────────────────────────────────────┐
│  WhatsApp / web app                           │
└──────────────┬───────────────────────────────┘
               │
               ▼
     ┌─────────────────────────────────┐
     │  User Profile                    │
     │  - city                          │
     │  - cuisines already-explored     │
     │  - cuisines-to-try list          │
     │  - dietary (veg/non-veg/halal)   │
     └──────────────┬──────────────────┘
                    │
                    ▼
     ┌─────────────────────────────────┐
     │  Curated Restaurant Graph        │
     │  (hand-built, per city + cuisine)│
     │  e.g. Awadhi@BLR → 3 restaurants │
     │       Chettinad@BLR → 2          │
     │       Malabari@BLR → 4           │
     │  authenticity scoring + notes    │
     └──────────────┬──────────────────┘
                    │
                    ▼
     ┌─────────────────────────────────┐
     │  Claude Sonnet 4.6               │
     │  - writes editorial copy         │
     │  - picks what-to-order           │
     │  - plans monthly journey         │
     └──────────────┬──────────────────┘
                    │
          ┌─────────┼─────────┐
          ▼                   ▼
    ┌──────────┐         ┌──────────┐
    │ Food MCP │         │ Dineout  │
    │          │         │ MCP      │
    └──────────┘         └──────────┘
```

---

## MCP tool usage

**Food MCP:**
- `search_restaurants` (validate curated list is still live)
- `get_restaurant_menu` (pull current menu to drive what-to-order notes)
- `place_food_order` on user confirmation

**Dineout MCP:**
- `search_restaurants_dineout` — dining-only cuisines (Wazwan supper clubs, Bohra thali evenings)
- `get_available_slots` + `book_table` for the curated dine-in recommendations

Two-server chain but shallow. Curation is the product; MCP is the execution.

---

## The hard parts

### 1. The curation data — authenticity scoring

The hard work is deciding *which Awadhi restaurant in Bangalore is actually Awadhi*. You can't crowdsource reviews (most reviewers don't know the cuisine well enough to judge). You can't ML-classify a menu image. Need human food-editors per city who've eaten at most candidates. Bootstrap: 5 cuisines × 8 metros × 3-5 restaurants each = ~160 hand-curated entries. Maintained by a city-by-city editor network. This is a magazine operation, not a software project.

### 2. Editorial generation that doesn't sound like Wikipedia

The "one paragraph of cuisine history" is where Darbar stands or falls. Claude-generated food history is blandly correct; a real food writer's voice is lyrical and specific. Solution: a style-transfer prompt grounded on 20-30 exemplar paragraphs from real Indian food writers (with licensing). Every generated paragraph is reviewed by the city editor for the first year. Over time, the model learns the house voice.

### 3. Cadence calibration

Sending "here's your next cuisine to explore" weekly feels like homework. Monthly feels sparse. The right rhythm is probably event-driven: user finishes a cuisine (places 2 orders), agent surfaces the next. Explicit user override ("slow down" / "speed up"). Retention depends on this feeling like a chef-recommendation, not a push notification.

---

## 4-week solo-dev demo plan

**Week 1** — Curation seed: 5 cuisines (Awadhi, Chettinad, Malabari, Bohra, Kashmiri Wazwan) × 2 cities (BLR + BOM) = 50-60 restaurants validated manually. Postgres schema for curation graph with editor notes.

**Week 2** — User profile + "cuisines to explore" onboarding quiz. Food MCP integration. Initial monthly plan generator (Claude-written).

**Week 3** — Dineout MCP integration. Editorial copy pipeline with style-transfer. Event-driven cadence (order-completion triggers next recommendation).

**Week 4** — Demo video: user in Bangalore, month-long journey through three cuisines, three quotes of editorial copy overlaid, order arriving, user eating, reacting. Documentary-style, not reel-style.

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Paid users | 500 across top 4 metros in 6 months |
| Cuisines per user per quarter | ≥2 new cuisines explored |
| AOV vs generic Swiggy | ≥1.5× (these restaurants skew premium) |
| Dineout conversion for supper-club entries | ≥10% of recommendations booked |
| Editorial satisfaction (qualitative) | >4/5 on "did the note help me order?" |

---

## If you submit this instead of a Tier S idea

**"This is a magazine with an order button."**
→ Fair. And so is Airbnb's city guides, and Bon Appétit's recipe index with Instacart integration. Editorial + commerce is a proven pattern. The moat isn't software, it's the curation network.

**"Why does this need MCP?"**
→ Without MCP, it's a blog. With MCP, the "try this Awadhi biryani tonight" link is one tap away from the order. The demo is watchable because the food *arrives* in the video. Without Swiggy integration, it's another content site.

**"TAM is narrow."**
→ Admitted. 200k target users is not a mass-market play. But average revenue per paying user is high (₹499/month × 12 = ₹6000/year), and the cuisines explored drive premium Swiggy AOVs. Small TAM, high LTV. It's a niche loyalty play for Swiggy, not a growth play.

**"How do you handle the curation cost?"**
→ The honest answer is you can't, at launch. The 4-week demo is one-person-curating-two-cities. Scaling means a food-editor network. This is a business with a non-software bottleneck — Swiggy may or may not want to invest in that.

**"Why not just let Swiggy's category pages serve this?"**
→ Because "Awadhi" as a filter returns any restaurant that tagged itself Awadhi — 80% are non-authentic. The whole product is the *authenticity filter*, not the cuisine filter. That's what needs human curation.

**Recommendation:** submit if you're personally a serious food enthusiast willing to be the first city editor. Otherwise the credibility gap will be obvious to the review team. Consider pitching this as a Swiggy-internal editorial product (like Airbnb's Travel Guides) rather than a consumer app — it may land better as a partnership proposal.
