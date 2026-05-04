# 51 — Anukool: Full Deep Dive

India is not one climate. It is six macro-climates intersected with a six-season Ayurvedic calendar that the subcontinent's food evolved alongside for three thousand years. Every grandmother cooks seasonally without thinking about it — *sarson-ka-saag* in December, *aam-panna* in May, *bhajiya* in July — because the food is adapted to the weather. Food apps don't know this. They serve the same biryani in a Chennai heatwave as they do in a Kullu winter.

Anukool reads the weather, reads the season, reads the body, and adapts.

---

## The one-sentence pitch

**Anukool** is a climate-adaptive hyperlocal food agent that fuses IMD micro-climate forecasts by pincode with the traditional six-season Ayurvedic *Ritucharya* calendar and the user's body constitution (*prakriti*) to proactively adapt daily Swiggy Food suggestions and Instamart restock lists to match the actual weather of today, shifting to cooling foods during heat waves, warming spices during monsoon chill, and pre-alerting households during extreme-weather transitions.

---

## The 90-second pitch

Here is a real moment. Delhi on April 29, 2024. The outdoor temperature at 3pm is 44°C. Power demand is at record highs. Anyone with a body is drained. Swiggy's Delhi users open the app and see the same top-ranked dishes they saw in February — biryani, butter chicken, momo soup. The algorithm ranks by popularity, not physiology.

Now here is what a sensible food system would do. On a 44°C day in Delhi, the defaults shift. Top suggestions are cooling: *aam-panna*, curd-rice, watermelon juice, jaljeera, *dahi-puri*, buttermilk. Instamart nudges: extra curd, mint, lemons, cucumber, ORS. Users with a *pitta*-dominant constitution (already heat-aggravated at baseline) see an even stronger cooling skew and a proactive alert: "Heatwave week — your body runs hot by default. We're suggesting cooling meals all week."

Two days later the same Delhi user is now in Kullu on vacation. Altitude 1,300m, temperature 14°C, evening chill. The system reads the new pincode and flips — now *rajma-chawal*, hot ginger tea, warming spices. The app doesn't ask the user what climate they're in. The app knows, because the pincode and IMD forecast are live signals.

This is what *Ritucharya* is — Ayurveda's seasonal regimen, documented in the *Charaka Samhita* ~2,000 years ago. Six seasons, each with its own correct food. Every Indian regional cuisine evolved around a version of this. The knowledge exists. The last-mile food platforms have ignored it.

Anukool makes it operational. It is not a wellness product — it is a weather-aware commerce agent grounded in the oldest continuously-used dietary reasoning in the world.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Anukool scores |
|---|---|
| MCP composition | ✔ Food + Instamart chained under a climate trigger; both adapt seasonally |
| Agent architecture | ✔ Event-driven weather agent + season-rule agent + body-constitution profiler + food-mapper |
| Hard sub-problem | ✔ Pincode-level IMD integration + multi-axis food classification (climate × season × dosha) |
| Specific user | ✔ Health-conscious urban household that already believes in seasonal eating; Ayurveda-curious 28–55 demo |
| Distribution hypothesis | ✔ Yoga studios, Art of Living, Isha Yoga, wellness apps (cult.fit integration), doctor referrals |
| Compounding usage | ✔ Daily — every meal, every climate event, every season change |
| India-depth | ✔ Ritucharya knowledge + IMD pincode integration + regional cuisine physiology |
| Banned-list clean | ✔ Single-platform; no aggregation; no brand hiding |

Scored 22/25. The only discount is that the Ayurveda framing can feel niche at first glance — but the climate-adaptive layer alone (without prakriti) is universally useful, so the product has dual entry points: wellness enthusiasts and heat-wave-concerned urban families.

---

## Target user (persona)

**"Aanya, 34, Indiranagar Bangalore."**

Aanya is a product manager at a tech company, married, no kids yet. She did a 10-day Vipassana in 2019 and a *panchakarma* detox in Kerala in 2023. She is now roughly 60% Ayurveda-literate — knows her dosha is *pitta*-*kapha*, believes in seasonal eating intuitively, reads @balance.by.anjum on Instagram, has a handful of Ayurvedic supplements in her cupboard.

She orders from Swiggy 5–7 times a week. Her order history is the paradox of her life: Greek salad on Monday, butter chicken and naan on Friday. She knows — but not in-the-moment — that she is aggravating her pitta constantly. In summer she knows she should be eating lighter. In monsoon she knows her body craves warmth. But the Swiggy home screen at 8:42pm on a Thursday is an immediate pull toward whatever looks easiest, which is rarely seasonal.

What Aanya wants — without her having to articulate it — is for her food app to know her better than she knows herself in that moment of decision fatigue. Not a wellness app preaching at her. An ordering app that quietly serves her *pudina-chaas* + curd rice at the top of the screen on a 38°C Thursday, and *paneer-butter-masala* at the top on a damp 19°C Monsoon Tuesday.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                 Climate Signal Layer                           │
│  IMD nowcast + 6h forecast (15-min poll per pincode)          │
│  IMD humidity + AQI (hourly)                                   │
│  Sun position + sunrise/sunset for day/night rules            │
└────────────┬─────────────────────────────────────────────────┘
             │
             ▼
     ┌────────────────────────────────────────────────────────┐
     │   Ritucharya Rule Engine                                 │
     │   Six Ayurvedic seasons mapped to calendar dates:        │
     │   Vasanta (spring, Mar-Apr): bitter, astringent, light   │
     │   Grishma (summer, May-Jun): sweet, cool, liquid-heavy   │
     │   Varsha (monsoon, Jul-Aug): warming, dry, spiced        │
     │   Sharad (autumn, Sep-Oct): sweet, cool, pitta-pacifying │
     │   Hemant (early winter, Nov-Dec): warm, heavy, oily      │
     │   Shishir (late winter, Jan-Feb): warming, dense         │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Body-Constitution Profiler                             │
     │   One-time prakriti quiz (20 questions, Charaka-based)   │
     │   Output: dominant + secondary dosha + imbalance flag    │
     │   Stored per household member                            │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Multi-Axis Food Mapper                                 │
     │   Per Swiggy menu item (and Instamart SKU):              │
     │     Taste (6 rasas)                                      │
     │     Heating / cooling (virya)                            │
     │     Post-digestive effect (vipaka)                       │
     │     Heaviness (guru/laghu)                               │
     │   Computed from ingredients × preparation                │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Contextual Ranker                                      │
     │   For user U at pincode P at time T:                     │
     │     1. Current climate → cooling/warming bias            │
     │     2. Ritucharya season → taste priority                │
     │     3. User prakriti → dosha-pacifying skew              │
     │     4. Time of day → heavy/light adjustment              │
     │   Produces ranked adjustment to standard Swiggy feed     │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   Proactive Alert Agent                                  │
     │   Heat-wave alert, monsoon chill alert, AQI alert        │
     │   Triggers 12-24h before weather event                   │
     │   "Heatwave forecast Tue-Thu. Stocking ORS + mint now?"  │
     └────────────┬───────────────────────────────────────────┘
                   │
                   ▼
     ┌────────────────────────────────────────────────────────┐
     │   MCP Execution Layer                                    │
     │   Food MCP: ranked suggestion list for current moment    │
     │   Instamart MCP: seasonal restock cart (proactive)       │
     └────────────────────────────────────────────────────────┘
```

### Key components

**Climate Signal Layer.** IMD publishes nowcast + 6h forecast per district. Most Indian pincodes fall within a district forecast; the few mismatches (Mumbai has distinct micro-climates between Colaba and Borivali) are handled by cross-referencing the nearest AWS (automatic weather station). AQI comes from CPCB hourly. Humidity is a first-class signal — a 32°C dry day feels different from a 28°C humid day, and Ayurvedic rules differentiate.

**Ritucharya Rule Engine.** The six Ayurvedic seasons don't align cleanly with the Gregorian calendar — they shift by a couple of weeks depending on the year's monsoon onset and the Hindu lunar calendar. The rule engine uses a hybrid: base season mapped to Gregorian ranges, overridden by the live IMD signal (if IMD says monsoon hasn't started by late June, Varsha hasn't started). Each season has documented rules: Grishma requires sweet/cooling/liquid-heavy (hence aam-panna, lassi, sattu); Hemant favours warm/heavy/oily (ghee, nuts, root vegetables). Sources: Charaka Samhita, Sushruta Samhita, Ashtanga Hridayam, plus peer-reviewed Ayurveda journals (AYU journal, J-Ayurveda).

**Body-Constitution Profiler.** The prakriti quiz is based on the Ashtanga Hridayam's constitutional indicators, modernised and cross-validated against peer-reviewed Ayurveda questionnaires (Bhalerao et al. 2011, validated prakriti assessment). 20 questions. Covers physical attributes, mental tendencies, digestive patterns, stress response. Output: Vata/Pitta/Kapha dominance + a secondary. This is scientifically grounded — not mystical.

**Multi-Axis Food Mapper.** The hardest knowledge-engineering piece. Classifying a dish on six *rasa* (tastes), *virya* (heating/cooling effect), *vipaka* (post-digestive effect), and *guna* (qualities) requires decomposing it into ingredients, identifying the preparation, and applying Ayurvedic composition rules. Built for ~2,000 common Indian dishes at v1, expanding monthly.

**Contextual Ranker.** The product surface. Does not replace Swiggy's default ranker — re-weights the top 20 results. A Swiggy top-result biryani on a 44°C day gets pushed down 5 spots; a normally-low-ranked curd-rice option gets pushed up. User can override always; the system learns when they do.

**Proactive Alert Agent.** Fires 12–24 hours ahead of significant weather transitions. Heat-wave alert triggers when the 48h forecast crosses the user's pincode's seasonal threshold (Delhi: 42°C+; Bangalore: 35°C+; Chennai: 38°C+ with >70% humidity). Alert proposes an Instamart restock ("cooling essentials for the next 3 days") and shifts the Food feed cooling-biased for the event window.

---

## Claude Code Agent Team Architecture

### Build-time agents

| Agent | Role | Primary skills |
|---|---|---|
| **planner** | 4-sprint roadmap prioritising the climate-adaptive surface first, Ritucharya depth second. | `blueprint`, `prp-plan` |
| **ayurveda-research** | Reads classical texts (Charaka, Sushruta, Ashtanga Hridayam), modern Ayurveda reviews (AYU journal), and produces the Ritucharya rule base in YAML. Reviewed by a certified BAMS (Bachelor of Ayurvedic Medicine and Surgery) practitioner before merge. | `deep-research`, `exa-search` |
| **food-classifier** | Builds the multi-axis food mapper. For each of 2,000 dishes, ingests recipe + ingredient breakdown and computes rasa/virya/vipaka/guna. Fuzzy-matches Swiggy menu items to the classified dish catalog. | `mcp-server-patterns` |
| **imd-integration** | Writes the IMD + CPCB + AWS connector with per-pincode resolution. Handles API fallback and signal smoothing. | `deep-research` |
| **prakriti-quiz-validator** | Cross-references the quiz questions against published Ayurvedic assessment instruments to ensure clinical grounding. | `deep-research` |
| **tdd-guide** | Test-first for every rule-engine branch. Synthetic weather days, replay historical weather, verify output. | `tdd-workflow` |
| **code-reviewer** | PR review. | `code-review` |
| **security-reviewer** | Reviews health data handling — prakriti + imbalance flags are health data under DPDP Act 2023. | `security-review` |

### Runtime agents

| Agent | Responsibility | MCP / tool surface |
|---|---|---|
| **weather-feed** | Owns the live climate signal per pincode. Smooths + hysteresis. | IMD + CPCB APIs |
| **ritucharya-rules** | Today's season + today's *rasa* priority. | Internal rule KB |
| **body-profiler** | User's dosha + current imbalance flag. | User data |
| **food-mapper** | For a candidate dish, returns its rasa/virya/vipaka/guna. | Internal catalog |
| **contextual-ranker** | Re-ranks Swiggy's top-N food results for this moment. | Food MCP: `search_restaurants`, `get_restaurant_menu` |
| **seasonal-restock** | Weekly Instamart restock aligned to season. Spring: bitter greens + barley. Summer: watermelon + mint + ORS. Monsoon: ginger + pepper + tulsi. | Instamart MCP: `search_products`, `update_cart` |
| **proactive-alert** | Fires 12-24h ahead of extreme-weather transitions. | Out: WhatsApp / push |
| **learning-loop** | When user overrides a ranking, captures the override and retrains per-user weights. | Internal |

All runtime agents participate in a single inference cycle triggered when the user opens the Anukool surface OR when a weather transition fires proactively.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Building the candidate pool for this moment's suggestion |
| `get_restaurant_menu` | Fetching menus for the contextual ranker to re-weight |
| `search_menu` | Finding specific seasonal dishes (e.g. "aam-panna", "sarson-ka-saag") |
| `update_food_cart` | On user acceptance of a suggestion |
| `place_food_order` | After confirmation |
| `track_food_order` | Standard |
| `get_orders` | Historical override learning |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Seasonal catalog + heat-wave cooling catalog + monsoon immunity catalog |
| `update_cart` | Weekly seasonal restock cart |
| `checkout` | After user confirms |
| `get_orders` | Pantry-state inference + preference learning |

### Example chained flow for "Delhi user, April 29, 3pm, pitta dosha, heatwave day 2"

```
1. 14:55 — weather-feed pulls IMD nowcast for pincode 110024 (Lajpat Nagar).
   Current: 43.8°C, humidity 18%, RealFeel 46°C. 48h forecast: 44-45°C
   through Thursday.
2. 14:55 — ritucharya-rules reports: Grishma (summer) season in full force.
   Priority rasa: madhura (sweet), tikta (bitter), kashaya (astringent).
   Virya priority: shita (cooling).
3. 14:56 — body-profiler reports: user Aanya is pitta-kapha dominant,
   pitta-aggravated in current heat wave.
4. 14:56 — proactive-alert already fired 18 hours ago: "Heatwave Tue-Thu.
   Starting you on cooling meals + stocking ORS/mint/curd. Confirm?"
5. 15:02 — Aanya opens Swiggy, Anukool surface shows top 6:
   1. Dahi-puri from Haldiram's (shita, madhura-kashaya)
   2. Pudina-chaas from Sagar Ratna
   3. Curd-rice thali from Kaaraikudi
   4. Aam-panna + khichdi lite combo
   5. Watermelon-feta salad from Theobroma
   6. Sattu-sharbat + paratha combo from Aaheli
   (Normal Swiggy top results for Delhi 3pm: biryani, butter chicken, pizza.
    All pushed to position 7+.)
6. 15:03 — food-mapper tags each option with dosha match. UI shows a tiny
   cooling-symbol next to each, plus "pacifies pitta" when applicable.
7. 15:05 — Aanya taps curd-rice thali. Food MCP: update_food_cart +
   place_food_order.
8. 15:06 — seasonal-restock surfaces a separate card:
   "Summer restock: ORS (2 pkts), mint (1 bunch, ₹15), lemons (4), cucumber
   (2), dahi (1kg). ₹340 total. Confirm?"
9. 15:07 — Aanya confirms. Instamart: update_cart + checkout, delivery 4pm.
10. 15:08 — learning-loop logs: Aanya accepted cooling skew during heatwave.
    Next heatwave: same skew applies faster, less UI justification.
```

This is a single-intent-spans-two-servers flow, weather-triggered, dosha-aware, and climate-grounded. The power is in the chaining.

---

## The hard parts

### 1. Ayurveda must be scientifically framed, not mystically

**Problem:** Ayurveda lives in a messy reputational space in urban India. Some of its claims have clinical support (e.g. studies on turmeric, ashwagandha, specific herbs). Some have weaker support. Some are purely traditional. A product that treats the whole body of knowledge as equally proven is pseudo-scientific; a product that treats none of it as proven is tone-deaf to the user who knows this already works for them.

**Approach:**
- Framing is dietary-traditional, not medicinal. The product never claims to "cure" anything.
- Ritucharya is framed as "the traditional Indian seasonal eating calendar" — the same way French cuisine has seasonal eating, or Japanese *shun*.
- Prakriti is framed as "body constitution" — similar in positioning to modern chronotypes or circadian typologies.
- References cite both classical texts AND modern peer-reviewed validation where available (Bhalerao 2011 on prakriti reproducibility, Patwardhan 2014 on Ayurveda-genomics).
- BAMS practitioner sits on the advisory board and reviews any health-adjacent claim.
- Disclaimers are clear: "dietary guidance, not medical advice."

### 2. Classifying 2,000 Indian dishes on 4 axes

**Problem:** Each dish classification needs ingredient breakdown × preparation × Ayurvedic composition rules. Manual work is large. Automated LLM classification hallucinates.

**Approach:**
- Seed with ~300 dishes from published Ayurvedic dietetics texts (e.g. *Ayurvedic Cooking for Self-Healing*, Lad).
- Extend by decomposition: "paneer butter masala" = paneer (sweet, heavy, cooling) + tomato-cream gravy (sour-sweet, heating) + butter (heavy, oily) → heating, heavy, pacifies vata, aggravates kapha.
- BAMS practitioner reviews every classification before merge.
- Uncertainty flag: when a dish's composition is ambiguous, the food-mapper returns low-confidence and the contextual ranker does not heavily re-weight.
- Community contribution post-launch: Ayurveda-literate users can suggest corrections.

### 3. IMD pincode resolution is not clean

**Problem:** IMD publishes district-level forecasts. Some districts (Mumbai city) have internal climate variation; some pincodes map to district boundaries. 100% clean resolution is impossible.

**Approach:**
- Base layer: district forecast applied to all pincodes in the district.
- Correction layer: for multi-climate cities (Mumbai, Bangalore, Hyderabad), use nearest AWS (automatic weather station) data + machine-learned correction factor from historical observations.
- Transparent uncertainty in the user-facing alert: "Heatwave forecast for Delhi — likely 43-45°C in your area".

### 4. Heatwave-alert fatigue

**Problem:** India has ~25 heatwave days a year in the northern plains. If the alert fires 25 times, users stop responding.

**Approach:**
- Threshold escalation: alert only fires for sustained heatwaves (3+ consecutive days of 42°C+ in Delhi-like cities, with per-city calibration).
- First alert of a season is full; subsequent alerts in the same wave are a single-line nudge.
- User-adjustable sensitivity.
- Alert is always actionable (one-tap pre-stock) — never informational.

### 5. Distribution to the wellness-curious but not wellness-cultish

**Problem:** The "Ayurveda" framing can attract the wrong crowd (pseudoscience-skeptical technies tune out; pseudoscience-enthusiast converts dominate the community and alienate everyone else).

**Approach:**
- Dual framing at onboarding: "climate-adaptive" (universal) vs "dosha-aware" (opt-in deeper layer).
- User can use the climate-adaptive surface without ever taking the prakriti quiz.
- The prakriti quiz is earned — offered after 2 weeks of use, when the user has seen value without it.
- Distribution channels: yoga studios (Isha, Art of Living, local), wellness apps (cult.fit integration possibility), Ayurveda doctors (BAMS network), mindful-living Instagram.

---

## Claude Code Agent Team — build plan

### Sprint 0 — Ayurveda grounding + IMD plumbing

- **planner** produces 4-sprint roadmap
- **ayurveda-research** produces Ritucharya rule base with BAMS review
- **prakriti-quiz-validator** produces the 20-question quiz with references
- **imd-integration** builds IMD + CPCB connector for top 30 Indian cities
- Tone audit: product never claims cure; every health-adjacent claim referenced

### Sprint 1 — Food classification + contextual ranker

- **food-classifier** classifies top 300 Indian dishes on 4 axes (BAMS-reviewed)
- Extends to 1,000 dishes via ingredient decomposition
- Contextual ranker re-ranks Swiggy top-20 results for Delhi summer + Bangalore monsoon + Chennai autumn
- **tdd-guide** enforces replay tests: given weather + season + dosha, assert ranking

### Sprint 2 — Seasonal restock + proactive alerts

- Seasonal Instamart restock catalog per season per city
- Proactive alert agent for heatwaves, monsoon onsets, AQI spikes
- WhatsApp / in-app push integration
- Beta with 50 users across 3 cities

### Sprint 3 — Prakriti layer + demo

- Prakriti quiz + per-user dosha profile
- Dosha-aware ranking overlay
- Demo video: one user on a heatwave day in Delhi seeing the cooling skew in action, plus a split-screen of the same user in Manali one week later seeing the warming skew
- Architecture one-pager

### Stretch (post-program)

- Household-level dosha harmony (husband pitta, wife vata: balance both)
- Life-stage adjustments (pregnancy, post-partum, elder)
- Event-driven nudges (morning hot water with lemon suggested at 6am on waking-up pattern detection)
- Regional deep-dives (Kerala's coastal Ritucharya variant, Himalayan winter-specific rules)

---

## Naming & branding

- **Anukool** (अनुकूल) — "adaptive", "favorable", "in harmony with". Directly translates to the product's thesis.
- Tagline: *"Mausam samajhta hai, aapka khaana."* ("Your food, that understands the weather.")
- Visual: a circular thermometer-cum-season indicator. Warm gradients for Grishma, cool blue-green for Hemant. No mandalas, no om symbols, no stereotypical wellness imagery.
- The brand voice is gently informed — speaks as the older friend who studied Ayurveda seriously, not the influencer who discovered it last month.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| DAU by Week 12 | 3,000 in Bangalore + Delhi + Mumbai pilot |
| Order-suggestion acceptance rate | Target 30%+ (vs baseline non-ranker ~15%) |
| Heatwave alert one-tap conversion | Target 50%+ during event windows |
| Prakriti quiz completion | 40%+ of users who use the app for 2+ weeks |
| Retention D30 | Target 60%+ (daily relevance compounds) |
| Primary growth channel | Yoga-studio + Ayurveda-clinic partner integrations |
| Monetisation | None in-program; long-term Swiggy-One tier upsell |

---

## What Swiggy gets from featuring this

- Deepest-India-moat idea on the list. Literally impossible for a Bay Area team to ship without an Indian domain partnership.
- Addresses extreme weather — a growing recurring consumer concern as Indian summers intensify.
- Opens the ~$25B Indian wellness market inside food commerce.
- Dramatic demo video: same user, same app, two climates, visibly different feeds.
- Sets a precedent for culturally-grounded AI — a story Swiggy can lead with.

---

## If Swiggy pushes back

**"Ayurveda is controversial."**
→ Ritucharya is seasonal eating. It's not pharmaceuticals, not claims about disease reversal. It's "eat watermelon in summer, sarson in winter". The framing is traditional-dietary, BAMS-reviewed, and never medicinal. The climate-adaptive layer is universal and available without touching the prakriti layer.

**"Users don't actively want seasonal food."**
→ They already eat it when they cook. They don't when they order. The product closes that gap. And the proactive heatwave alert is not wellness-framed — it's practical, weather-responsive commerce that happens to benefit the user physiologically.

**"Classifying 2,000 dishes is slow."**
→ 300 at launch is enough to cover 80% of order volume. Ingredient decomposition extends the catalog to 1,000 quickly. The top-of-feed reranking only needs good classification for the high-frequency dishes; long-tail is neutral.

**"IMD's pincode-level data is not perfect."**
→ Correct. The product handles uncertainty. Heatwave alerts use district + AWS correction. The signal is robust enough for the decisions we make with it (shift ranking, suggest restock). It is not precise enough for medical alerts, which the product does not make.

**"The wellness segment is noisy."**
→ Yes, which is why the product's primary framing is "climate-adaptive" not "dosha-aware". Most users enter through the universal door. The dosha layer is optional, earned, and serves the deeper-engaged subset.

**"What if a user is on specific medical dietary restriction?"**
→ Anukool respects any existing Swiggy dietary preferences (diabetic, gluten-free). The Ayurvedic layer sits on top of, not instead of, medical constraints. If a user has diabetes, high-carb Hemant-season dishes are still filtered out.
