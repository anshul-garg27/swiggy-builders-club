# 13 — Ekadashi: Full Deep Dive

The founder-led MVP of household ritual awareness. Narrower than Rasoi by design — one axis done right instead of five axes done rough. The fasting calendar is the wedge; the hypothesis is that a platform that gets Ekadashi, Navratri, and Karwa Chauth right earns the permission to plan the rest.

---

## The one-sentence pitch

**Ekadashi** is a fast-aware dietary agent that filters Swiggy Food and Instamart by every major Indian fasting tradition — Ekadashi twice monthly, Navratri's 9 days, Shravan Mondays, Karwa Chauth sargi, Ramadan sehri/iftar, Jain paryushan, Christian Lent — surfacing compliant restaurants, vrat-ready ingredients, and timing logic that no generic food app has ever modeled.

---

## The 90-second pitch

An observant Hindu household has roughly 70 fasting days a year. Ramadan observers have 30. Jain households navigate paryushan in the monsoon. A Catholic Keralite gives up certain foods for 40 days of Lent. On each of these days the decision "what do I order" is constrained by rules that are precise, culturally deep, and completely invisible to Swiggy's current interface. Search "dinner" on an Ekadashi evening and you get 200 results, half of which contain onion and garlic — both prohibited.

So observant users don't search at all. They order the same two or three "safe" items they know, from the same two or three "safe" restaurants. Or they give up and cook. Either way, Swiggy's catalog is useless to them on the days their need is sharpest.

Ekadashi is a thin, deep agent that makes those days navigable. It knows today is Shravan Somvar for Maharashtrian Shiv bhakts. It knows your household filter is "no-onion no-garlic on this day, sabudana khichdi is okay, sukhi aloo is okay, restaurant X has genuinely vrat-compliant kitchen." It filters Food MCP, stacks the right Instamart ingredients for home fallback, and does it all for the 70+ calendar days most apps treat as ordinary Tuesdays.

It is narrower than Rasoi by design. Rasoi is a household agent with fasting as one dimension; Ekadashi is a fasting agent that gradually earns household-level trust. The market is the same Indian homes, but the wedge is the rule-set that today nobody respects.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Ekadashi scores |
|---|---|
| MCP composition | ✔ Food + Instamart, rule-driven fan-out |
| Agent architecture | ✔ Rule engine + calendar + menu filter + per-member observance profile |
| Hard sub-problem | ✔ Cross-tradition fast rule modeling + restaurant compliance verification |
| Specific user | ✔ The observant household member — Hindu, Jain, Muslim, Christian |
| Distribution hypothesis | ✔ Religious community WhatsApp groups — highest-density distribution in India |
| Compounding usage | ✔ Every fortnight minimum, every week for serious observers |
| India-depth | ✔ Knowing Shravan Somvar, Ekadashi, Pradosh, paryushan, sehri timing |
| Banned-list clean | ✔ No aggregation, no brand hiding, single-platform catalog layer |

Scored 19/25. Feasibility is the strong axis — the entire product is feasible in 4 weeks because the scope is deliberately narrow.

---

## Target user (persona)

**"Lata didi, 48, Nashik."** Lives with her husband and mother-in-law. Observes Ekadashi with full discipline — no grains, no onion, no garlic, fruit and sabudana only. Her mother-in-law observes every Ekadashi, Pradosh, and Shravan Monday. Her husband observes only the big ones (Nirjala, Vaikuntha). The household has three different fast schedules operating in parallel.

On Ekadashi mornings Lata does not open Swiggy. She knows the app will show her 200 things she can't eat and she'll have to scan each one for the word "onion" or "garlic" in the description, which isn't always there. Instead she cooks sabudana khichdi. It's fine but it's the third time this month. She has tried ordering once from a "Maharashtrian" place that promised "vrat thali" — it arrived with a side of onion chutney she couldn't eat.

Lata is not a difficult user. She has a consistent rule, a repeating calendar, and a budget. She just needs an agent that respects her discipline.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Interface                                  │
│  WhatsApp (primary, voice + text)                             │
│  Onboarding web form (one-time setup)                         │
└────────────┬────────────────────────────────────────────────┘
             │
             ▼
     ┌────────────────────────────────────────────────────┐
     │        Observance Profile                           │
     │  Per household member:                              │
     │    tradition (Hindu/Jain/Muslim/Christian)          │
     │    strictness (strict, moderate, occasional)        │
     │    observances checked in (Ekadashi, Shravan,       │
     │      Karwa Chauth, Ramadan, Paryushan, Lent)        │
     └────────────────────┬───────────────────────────────┘
                          │
                          ▼
     ┌────────────────────────────────────────────────────┐
     │       Fasting Calendar Engine                       │
     │  For any (date, tradition) → active observances     │
     │  Source: panchang API + Islamic calendar +          │
     │    liturgical calendar + Jain panchang              │
     │  Sunrise/sunset/moonrise for sargi/iftar/Karwa      │
     └────────────────────┬───────────────────────────────┘
                          │
                          ▼
     ┌────────────────────────────────────────────────────┐
     │       Rule Engine                                   │
     │  Per observance → restriction set + permission set  │
     │  Ekadashi: no grains, onion, garlic                 │
     │    ok: sabudana, potato, fruit, milk, ghee          │
     │  Navratri: no grains except kuttu/singhara          │
     │  Ramadan (fasting hours): no food/water             │
     │  Paryushan: no root veg, strict Jain                │
     └────────────────────┬───────────────────────────────┘
                          │
           ┌──────────────┴──────────────┐
           ▼                              ▼
  ┌───────────────────┐          ┌───────────────────┐
  │ Food MCP Filter   │          │ Instamart Fallback│
  │ + Compliance      │          │ Planner           │
  │ Verifier          │          │ (vrat ingredients │
  │ (menu-text scan + │          │  when restaurant  │
  │  restaurant-tag   │          │  options thin)    │
  │  check + cache)   │          │                    │
  └───────────────────┘          └───────────────────┘
                          │
                          ▼
     ┌────────────────────────────────────────────────────┐
     │       Ordering Executor                             │
     │  Confirmation step tuned for observance context     │
     │  ("Aunty-ji, Ekadashi hai — confirming no-onion    │
     │    no-garlic order?")                               │
     └────────────────────────────────────────────────────┘
```

### Key components

**Observance Profile.** Setup-time form (5 minutes): household members, each member's tradition and strictness, which observances they mark. Stored as a per-member profile with a "today's active observances" query at planning time.

**Fasting Calendar Engine.** A date → observance resolver. Takes Gregorian date + profile, returns the active fast set. This is the hardest data-engineering piece: Ekadashi dates vary by panchang tradition (smarta vs vaishnava differ by one tithi sometimes), Ramadan shifts 11 days each year on the lunar calendar, Hindu festivals have sunrise-relative timing, Karwa Chauth requires moonrise timing per city. Uses drik-panchang API + Islamic calendar + liturgical calendar, with city-specific sunrise/sunset/moonrise calls.

**Rule Engine.** Per observance, a structured rule record:

```
Ekadashi:
  restricted: [grains, onion, garlic, most pulses, some spices]
  permitted: [sabudana, singhara, kuttu, potato, sweet potato,
              fruit, milk, ghee, rock salt, jaggery]
  timing: full-day
  strictness_variants:
    strict: no water; only fruit
    moderate: one sattvic meal; sabudana khichdi
    occasional: vegetarian + no onion/garlic

Navratri (day 1-9):
  restricted: [onion, garlic, wheat, rice, most legumes]
  permitted: [kuttu, singhara, samak, sabudana, dairy, fruit]
  timing: full-day
  strictness_variants: {strict, moderate, occasional}

Karwa Chauth:
  restricted: [all food, all water]
  permitted: []
  timing: sunrise to moonrise
  pre_fast: [sargi before sunrise — fruit, mithai, fenniya]
  post_fast: [full meal after moonrise + husband ritual]
```

Rule records are the deep asset. Every user contribution extends/corrects them.

**Food MCP Filter + Compliance Verifier.** When a fast is active, `search_restaurants` is scoped to cuisine filters ("vrat", "fasting", "Jain", "sattvic", "Iftar bulk"). Menus are fetched with `get_restaurant_menu` and scanned against the rule record — any item containing restricted tokens in name or description is dropped. The remaining items are further verified via cached restaurant-level compliance signals (3+ past orders with no observance complaints → green; past complaint → red). Cold-start restaurants get a yellow "unverified — confirm with restaurant" flag.

**Instamart Fallback Planner.** When restaurant options are thin (common on Ekadashi — fasting cuisine isn't a top cuisine in most cities), the agent switches to Instamart: "restaurants are limited today, here's a 20-minute sabudana khichdi kit — 500g sabudana, peanuts, rock salt, ginger, 4 potatoes." The fallback is a feature, not a failure state.

**Ordering Executor.** Same money-moving safety as Rasoi, plus an observance-specific confirmation line that reinforces to the user that the agent knows today's context ("Aunty-ji, Ekadashi hai — confirming no-onion no-garlic order?"). This single line is the product. It's what makes Ekadashi different from every other delivery agent.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Scope by vrat/Jain/sattvic cuisine when observance active |
| `get_restaurant_menu` | Fetch menus for compliance scan |
| `search_menu` | Search specific permitted items ("sabudana khichdi", "kuttu puri") |
| `update_food_cart` | Build compliant cart |
| `place_food_order` | Execute with observance-aware confirmation |
| `track_food_order` | Delivery tracking |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Find permitted ingredients when building fallback kits |
| `update_cart` | Assemble a vrat-ready pantry restock |
| `checkout` | Execute after confirmation |

### Example chained flow for "Ekadashi today, dinner for 3"

```
1. Calendar engine: today = Oct 15, Ekadashi, Vaikuntha
   Active for: Lata + mother-in-law (strict), husband (moderate)
2. Rule engine: no grains, no onion, no garlic; sabudana/potato/fruit ok
3. Food MCP: search_restaurants(
     pincode=nashik,
     cuisine=["vrat", "sattvic", "Jain"]
   )
   Returns 8 candidates
4. Food MCP: get_restaurant_menu for each
5. Filter every menu item:
   - Drop items with restricted tokens
   - Keep items with permitted tokens
   - Unknown items flagged as yellow
6. Compliance verifier: cross-check past "observance complaint" signals
7. Only 4 restaurants pass the strict filter
8. Surface: "3 restaurants with vrat-compliant options. Top pick:
   Annapurna Vaishnav Bhojan — sabudana khichdi, sukhi aloo,
   rajgira poori, 45 min, ₹480. Green compliance rating."
9. Thin options → also offer Instamart fallback:
   "Or, 20-min homemade kit: sabudana 500g, peanuts, potato, ₹180"
10. User: "restaurant wala lagwa do"
11. update_food_cart + observance-aware confirmation
12. place_food_order
13. Post-delivery: "vrat compliant tha kya?" Response trains compliance verifier.
```

---

## The hard parts

### 1. Cross-tradition fast rule modeling

**Problem:** Hindu Ekadashi and Muslim Ramadan and Jain paryushan and Christian Lent have almost nothing in common structurally. A single rule schema that captures all of them risks being too generic to be useful.

**Approach:**
- Rule records are observance-specific JSON with common fields (restricted set, permitted set, timing type) plus observance-extensions (Ramadan has `fasting_hours: sunrise_to_sunset`, Karwa Chauth has `breaks_on: moonrise_at_location`)
- Strictness variants inside each rule (strict/moderate/occasional) — not every observer is maximalist
- Seeded by working with one practitioner per tradition as a reviewer (5 traditions × 1 day consultation = 5 days total, real budget)

### 2. Restaurant-level compliance verification

**Problem:** Menu text says "vrat thali" but the kitchen still uses the same oil that fried onion pakoras this morning. Real compliance is kitchen-level, not menu-level.

**Approach:**
- Tier 1: menu-text filter (fast, imperfect)
- Tier 2: restaurant-tag + cuisine-category check (Jain-certified, sattvic-only)
- Tier 3: user-reported compliance signals ("ghar jaisa vrat tha?" yes/no per order)
- Restaurants accumulate a compliance score per observance class; repeat offenders get quiet-delisted from strict-mode results
- Cold-start: honest yellow flag rather than false green

### 3. Calendar resolution accuracy

**Problem:** Ekadashi is defined by tithi, which starts and ends at non-midnight times. A user's "Ekadashi today" might be tomorrow morning by smarta tradition. Get this wrong once and trust is lost.

**Approach:**
- drik-panchang API as source of truth for Hindu festivals
- Expose tradition variant in the profile setup (smarta / vaishnava) so the right date is picked
- For Islamic calendar: Hijri calendar + local moonsighting override (some Indian Muslim communities follow Indian moonsighting, some follow Saudi)
- Display the tithi/date reasoning inline so the user can sanity-check

### 4. Thin-availability days

**Problem:** In some pincodes, Ekadashi-compliant restaurants are genuinely scarce. The agent cannot manufacture supply.

**Approach:**
- Instamart fallback with pre-bundled vrat kits (sabudana kit, kuttu kit, upvas kit)
- Recipe snippets alongside the kit ("20-min sabudana khichdi: 2 cups sabudana soaked 3h, heat ghee, jeera, peanuts, potato dice, cook 10 min")
- Honest UX: "limited restaurant options today — here's a home-cook fallback"

### 5. Scaling from single observance to household

**Problem:** Rasoi scope is a whole household. Ekadashi starts narrower but needs a believable path to richness.

**Approach:**
- v1 is per-member observance profiles (already household-aware, but bounded to observance domain)
- v2 adds household-level meal planning respecting multi-member observance differences (day when Lata fasts and husband doesn't → still need a meal for husband)
- v3 absorbs broader dietary patterns (diabetic member, Jain daughter-in-law) — at which point it's close to Rasoi scope
- The wedge is the justification; the scope expansion is the destination

---

## 4-week solo-dev demo plan

### Week 1 — Calendar and rule engine

- [ ] drik-panchang integration + Islamic + liturgical feeds
- [ ] Rule records for 8 top observances (Ekadashi, Navratri, Shravan Mon, Karwa Chauth, Ramadan, Paryushan, Lent, Good Friday)
- [ ] Observance profile model + WhatsApp onboarding flow
- [ ] Calendar engine returning active observances for (date, profile)

### Week 2 — Food MCP filter

- [ ] Food MCP + search + menu fetch
- [ ] Restricted-token scanner for each observance
- [ ] Compliance verifier v1 (menu + restaurant tags, no user feedback yet)
- [ ] Observance-aware confirmation UX

### Week 3 — Instamart fallback + feedback

- [ ] Instamart MCP + vrat ingredient kits (3 pre-bundled)
- [ ] Post-order "vrat-compliant tha?" feedback loop
- [ ] Compliance score accumulation per restaurant × observance

### Week 4 — Multi-tradition polish + demo video

- [ ] Full 8-observance coverage tested end-to-end
- [ ] Demo video: Lata orders compliant Ekadashi dinner in 3 WhatsApp turns
- [ ] Demo video 2: Ramadan iftar bulk order scenario
- [ ] Architecture one-pager

### Stretch (post-acceptance)

- Community compliance wiki (users extend/correct rule records)
- Integration into broader Rasoi-style household agent
- Religious institution partnerships (temple prasadam coordination, mosque iftar bulk)

---

## Naming & branding

- **Ekadashi** (एकादशी) — the most common Hindu fast, understood immediately. Signals "we know the rules." Some risk of being read as Hindu-only — mitigated by explicit multi-tradition framing in launch copy.
- Tagline: *"Vrat aapka, filter humara."* ("Your fast, our filter.")
- Logo concept: a stylised panchang tithi mark.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Active observances supported at launch | 8 across 4 traditions |
| Weekly active observers | 200 by Week 8 (cold start via community groups) |
| Orders per observance day | 1-2 (lunch or dinner, sometimes both) |
| Retention | D30 ≥ 65% (the calendar is guaranteed to recur) |
| Compliance accuracy | ≥85% "vrat-compliant tha? haan" rate by Week 12 |
| Monetisation intent | None in-program; long-term concierge fee or Swiggy-One upsell |

---

## What Swiggy gets from featuring this

- Coverage of 70+ days/year that are currently user-hostile on Swiggy
- A deeply respectful India-first narrative (we respect your fast)
- A ready story for each big observance window (Navratri push notifications, Ramadan iftar bulk mode, Karwa Chauth sargi kits)
- A thin product that can ship credibly in 4 weeks — low-risk featured slot

---

## If Swiggy pushes back

**"This is narrower than Rasoi. Why not build Rasoi?"**
→ Honest answer: same end state, different starting point. Ekadashi is the founder-led MVP of ritual awareness. 4-week feasibility is high, the wedge is sharp, the compounding user loyalty ("they got my fast right") is the foundation for broader household scope. Rasoi takes 8-12 weeks to feel complete; Ekadashi feels complete in 4.

**"Hindu fasting is only half the market."**
→ The product is multi-tradition from v1 — Muslim sehri/iftar, Jain paryushan, Christian Lent and Good Friday. The name is Ekadashi but the coverage is catholic (small-c). We can rename at commercial launch if needed; for the Builders Club application the Ekadashi frame signals domain-depth without alienating the non-Hindu applications.

**"Compliance is hard to guarantee."**
→ We don't guarantee it — we surface a confidence score + reasoning + past-user signal. Users make the final call. The honest "yellow flag / unverified" case is baked in. Real compliance requires restaurant kitchen-level certification, which is a partnerships problem beyond v1; for v1 we aim for menu-level compliance + user-verified restaurant tier building, which is already 10x better than what the app does today (nothing).

**"Small market."**
→ India has ~95M observant Hindus who fast regularly, 172M Muslims (~30M fasting during Ramadan), 4.5M Jains (high-intensity observers), 27M Christians with Lent observance. Low hundreds of millions of observance-days per year, near-zero of which are well-served today. "Small" is the wrong word — it's a specific market that is both huge and under-served.

**"What stops a generic 'diet filter' doing this?"**
→ Ekadashi is not a diet. It is a calendar × tradition × strictness × timing × observance-specific permitted set. A generic "no onion garlic" filter misses Navratri's kuttu exception, Karwa Chauth's moonrise break, Ramadan's sunrise-to-sunset window, Jain paryushan's root-veg strictness, Lent's fish allowance. The depth of the rule-set is the defensible moat.
