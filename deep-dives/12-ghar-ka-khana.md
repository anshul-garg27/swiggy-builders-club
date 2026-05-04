# 12 — Ghar Ka Khana: Full Deep Dive

Regional authenticity is the whole problem. Forty million internal migrants in India eat what's nearest, not what's theirs. Ghar Ka Khana is an agent that distinguishes real litti-chokha from "litti-chokha" on a Bangalore menu — and surfaces the former.

---

## The one-sentence pitch

**Ghar Ka Khana** is a regional cuisine discovery agent that uses menu-item linguistic cues, cuisine embeddings, and user-reported authenticity signals to find genuine home-state food for India's 40M internal migrants — the Bihari in Bangalore who wants real litti-chokha, the Bengali in Pune who wants proper shorshe ilish, the Mallu in Delhi looking for real Kerala parotta.

---

## The 90-second pitch

Search "South Indian" on Swiggy in any North Indian city and you get 300 restaurants serving dosa. Search "Kerala food" and you get 40. Search "Malabar Kerala parotta with beef curry" and you get maybe 4 — three of which are lying. For the Mallu who moved to Gurgaon three years ago and is homesick for the actual flavour, the gap between the menu text and the actual dish is the difference between a comforting lunch and a disappointed one.

The problem is that cuisine discovery on every food app today works by category tags. Swiggy's "South Indian" filter treats Udupi and Chettinad and Malabar as the same cuisine. Its "Bengali" filter doesn't distinguish Ghoti from Bangal, sweet from savoury, festival cuisine from everyday. The data is there — hidden in menu-item names, in descriptions written in transliterated native words, in review text. An agent can read those signals where a filter cannot.

Ghar Ka Khana chains Swiggy Food MCP with an authenticity-scoring layer built from three inputs: linguistic cues in menu item names (Malayalam/Bengali/Tamil/Bhojpuri transliterations as authenticity markers), a cuisine-embedding model trained on regional recipe corpora, and a crowd-sourced authenticity thumbs-up from users who ordered and validated. Ask it "where can I get real Bengali mishti doi in HSR Bangalore" and it returns 4 restaurants ranked by authenticity confidence with the specific dishes to order — not the dropdown-filtered 40.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Ghar Ka Khana scores |
|---|---|
| MCP composition | ✔ Food MCP (deep) + Instamart for regional pantry items |
| Agent architecture | ✔ Embedding search + authenticity scorer + feedback loop |
| Hard sub-problem | ✔ Regional-cuisine embeddings, linguistic cue extraction, continual authenticity learning |
| Specific user | ✔ Internal migrants 25-45, specific home-state target |
| Distribution hypothesis | ✔ State-based community groups (Mallus in Delhi, Bongs in Bangalore) |
| Compounding usage | ✔ Monthly-to-weekly homesickness rhythm |
| India-depth | ✔ Cannot be built without knowing "parotta" ≠ "paratha", "shukto" is Bengali-only |
| Banned-list clean | ✔ No aggregation, no benchmarking; single-platform discovery layer |

Scored 19/25. The weak axis is pure MCP-breadth (one server is primary), but the engineering depth in the authenticity scorer makes up for it.

---

## Target user (persona)

**"Arjun, 29, HSR Layout Bangalore, originally from Patna."** Software engineer. Moved to Bangalore in 2022. His South-Indian-dominated office takes him to dosa places four times a week and he has stopped complaining. But on Sunday evenings, something in him wants litti-chokha — the coal-roasted sattu-stuffed wheat balls with smoked-brinjal mash his mother made on winter Sundays in Patna. He has typed "litti chokha" into Swiggy and scrolled through twelve results, each one a different lie: some are baked (wrong), some are stuffed with paneer (wrong), one is actually a Punjabi kulcha labeled litti, one is called "Bihari thali" but has no litti at all.

After the third disappointment he stopped trying. He tells his wife "you can't get real Bihari food here" and eats dosa. He is the person Ghar Ka Khana exists for. There are an estimated 12M Biharis living outside Bihar, 4M Bengalis living outside West Bengal, 3.5M Malayalis living outside Kerala. Every major metro has a version of Arjun.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                     Interface                                  │
│  WhatsApp chat    Web            Telegram (state-community)    │
└────────────┬─────────────────────────────────┬────────────────┘
             │                                  │
             ▼                                  ▼
     ┌────────────────────────────────────────────────────┐
     │       Intent Parser                                 │
     │  "real Bengali mishti doi near HSR"                 │
     │     → {cuisine: Bengali, item: mishti_doi,          │
     │        authenticity: HIGH, pincode: 560102}         │
     └────────────────────┬───────────────────────────────┘
                          │
                          ▼
     ┌────────────────────────────────────────────────────┐
     │       Cuisine Embedding Store (pgvector)            │
     │  Per-cuisine fingerprints from recipe corpora:      │
     │   Malabar, Chettinad, Mangalorean, Hyderabadi,      │
     │   Awadhi, Bhojpuri, Ghoti-Bengali, Bangal-Bengali,  │
     │   Assamese, Sindhi, Konkani … 28 regional clusters  │
     └────────────────────┬───────────────────────────────┘
                          │
          ┌───────────────┴───────────────┐
          ▼                               ▼
  ┌────────────────┐              ┌───────────────────┐
  │ Food MCP       │              │ Authenticity      │
  │ search_restaur │              │ Scorer            │
  │ + menu fetch   │              │ (ranking layer)   │
  └───────┬────────┘              └────────┬──────────┘
          │                                │
          │     ┌──────────────────────────┤
          │     │ 3 signal sources:        │
          │     │ 1. Linguistic markers    │
          │     │    in menu item names    │
          │     │ 2. Embedding similarity  │
          │     │    to cuisine corpus     │
          │     │ 3. Community-sourced     │
          │     │    "ghar jaisa" votes    │
          │     └──────────────────────────┘
          │
          ▼
  ┌─────────────────────────────────────────┐
  │ Ranked result: top-N restaurants ×       │
  │ specific dish recommendations +          │
  │ confidence scores + reasoning snippets   │
  └─────────────────────────────────────────┘
          │
          ▼
  ┌─────────────────────────────────────────┐
  │ Place order via Food MCP                │
  │ update_food_cart → place_food_order     │
  │ Post-delivery: solicit authenticity     │
  │ feedback ("ghar jaisa tha? haan/na")    │
  └─────────────────────────────────────────┘
```

### Key components

**Intent Parser.** A small LLM call that extracts cuisine specificity, dish, authenticity pressure, and location. The interesting part is capturing cuisine *specificity* — "Bengali" is broad, "Bangal shorshe ilish" is narrow, and the agent's behaviour should differ (broad → show cuisine spread; narrow → aggressive authenticity filtering).

**Cuisine Embedding Store.** 28 regional cuisine clusters, each represented by a dense embedding computed over a corpus of recipes + dish names + ingredient patterns from that cuisine. Trained using a small fine-tune of sentence-transformers/paraphrase-multilingual-MiniLM-L12 on a curated Indian cuisine dataset (seeded from Wikipedia regional-cuisine pages, Maharashtra Times/Mathrubhumi/Anandabazar food columns, IndianFoodDB). A restaurant's menu is embedded as a whole and compared against these fingerprints.

**Authenticity Scorer.** Three signal sources, weighted:

1. **Linguistic markers** (weight 0.35). A Malayali restaurant's menu contains words like "parotta" (not "paratha"), "beef ularthiyathu" (not "beef fry"), "appam with stew". These are transliteration fingerprints. We maintain per-cuisine linguistic marker sets. Menu text is scanned for these; hit-rate is the signal.

2. **Embedding similarity** (weight 0.4). Restaurant menu embedding vs target cuisine fingerprint. Cosine similarity. A "South Indian" restaurant with a menu that embeds close to the Udupi cluster but far from the Malabar cluster gets de-ranked for a Malabar query.

3. **Community votes** (weight 0.25). A structured "ghar jaisa tha?" (was it like home?) yes/no prompt after order delivery. Per dish × per restaurant × per user home-state. Aggregates into a restaurant authenticity score that improves over time.

**Feedback loop.** Post-order WhatsApp message: "Arjun bhai, the litti from [restaurant] — ghar jaisa tha? Reply HAAN / NA / KINDA." The response writes to the scorer. This is the closed loop that makes the product compound.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Coarse cuisine + pincode search |
| `get_restaurant_menu` | Full menu fetch for embedding computation + linguistic scan |
| `search_menu` | Cross-restaurant dish search for specific item queries |
| `update_food_cart` | Build cart with dish-specific recommendations |
| `place_food_order` | Execute on user confirmation |
| `track_food_order` | Delivery tracking |
| `get_orders` | Order history → homesickness rhythm inference (cuisine-visit frequency) |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Find regional pantry items (kasundi for Bengali, podi for Tamil, sattu for Bihari) |
| `update_cart` | Suggest "home kitchen" items when restaurant options are thin |

### Example chained flow for "real Bihari thali near HSR"

```
1. Intent parse → {cuisine: Bihari, item: thali, authenticity: HIGH, pincode: 560102}
2. Food MCP: search_restaurants(query="Bihari OR Bhojpuri OR thali", pincode=560102)
   Returns 14 candidates
3. Food MCP: get_restaurant_menu for each of top 14
4. For each menu:
   - Linguistic score: count Bhojpuri-marker tokens
     (litti, chokha, sattu, ghugni, katta, thekua, dalpuri)
   - Embedding score: menu vector vs Bhojpuri cluster centroid
   - Community score: past "ghar jaisa" hits for this restaurant × cuisine
5. Rank, return top 3 with reasoning
   "Sri Bihari Rasoi — score 0.82. Menu has 6 Bhojpuri markers
    including real 'sattu ka paratha'; 4 Patna users voted ghar jaisa."
6. User picks → update_food_cart → place_food_order
7. Post-delivery prompt for feedback
8. Optional upsell: "Instamart has kasundi / sattu — order for weekend cooking?"
```

The Instamart upsell is the compounding moment. Users who can't find litti-chokha at restaurants often want to *make* it at home. Ghar Ka Khana bridges the discovery-failure case into a grocery plan.

---

## The hard parts

### 1. Regional authenticity detection

**Problem:** The whole product. Distinguishing real Malabar from "South Indian" requires knowing that "Kerala style" on a Bangalore menu is rarely Kerala style.

**Approach (specific):**
- **Linguistic marker sets:** 28 cuisine clusters × ~40 marker tokens each. Seeded from regional recipe dictionaries + native speakers. Examples:
  - Malabar: `parotta, kappa, meen, pothichoru, thalassery, puttu, appam`
  - Bhojpuri: `litti, chokha, sattu, katta, thekua, ghugni, dal pitha`
  - Chettinad: `kola urundai, kozhi varuval, pepper chicken, karaikudi, mandi`
  - Ghoti-Bengali: `shukto, cholar dal, begun bhaja, mishti doi, kosha mangsho`
  - Bangal-Bengali: `bhapa ilish, shorshe ilish, cholar dal (meat-forward), muri ghonto`
- **Embedding model:** fine-tune sentence-transformers on a 50K-example dataset of `(cuisine_label, menu_item_text)` pairs. Items labeled via (a) cuisine-specific recipe corpora, (b) hand-verification by native speakers (20 dishes × 28 cuisines × ₹50/verification = ₹28K budget)
- **Continuous calibration:** user feedback directly adjusts scorer weights per-cuisine. If community votes disagree sharply with embedding+linguistic scores, bias toward community.

### 2. Menu-text quality is adversarial

**Problem:** Some restaurants label dishes misleadingly to capture search traffic. "Authentic Kerala Malabar Parotta" at a place that actually serves Mumbai lachcha paratha. Keyword matching alone gets fooled.

**Approach:**
- Score disagreement detection — if linguistic hits are exactly the query terms but cuisine embedding disagrees, flag as suspicious
- Require at least 2 signal types above threshold to rank a restaurant in top 3
- Community-vote override: 3 negative "ghar jaisa? na" from home-state users drops a restaurant out of top results regardless of textual claims

### 3. Long-tail cuisine coverage

**Problem:** Mainstream cuisines (Bengali, Bihari, Malayali) have decent digital recipe corpora. Nagamese, Konkani, Tulu, Bodo do not. A user from Kohima living in Mumbai has almost no signal to work with.

**Approach:**
- Tiered rollout: v1 covers 10 cuisines with strong corpora. v2 extends via community contribution (submit your home dishes via a structured form).
- Cold-start backup: for under-served cuisines, route to Instamart regional pantry items instead of chasing thin restaurant data.
- Honest UX: if confidence is low, say so — "not many options for Nagamese food in Mumbai; closest match is this one North-East place scoring 0.6"

### 4. Pincode × cuisine availability

**Problem:** Bengali food is well-served in Bangalore BTM (big Bengali cluster). Not in Electronic City. Suggestions must respect deliverable reality, not just catalog existence.

**Approach:**
- Always call `search_restaurants` with the user's pincode as the scope
- If zero results, expand pincode radius one ring (2-3km) before giving up
- Cache per-pincode authenticity rankings (14-day TTL) so repeat queries are fast

### 5. Ordering is still the money-moving step

**Problem:** Same money-moving safety applies. A wrongly-ordered ₹800 "authentic" thali that isn't authentic is a specific loss.

**Approach:**
- Show confidence score in the ordering UI ("We're 84% confident this is real Bihari. 3 Patna folks agreed.")
- If user orders and votes "na", refund is on the user's own judgment — but the agent never repeats that recommendation to the same user
- Standard order confirmation + 24h complaint window aligned with Swiggy's own policy

---

## 4-week solo-dev demo plan

### Week 1 — Cuisine embeddings and intent parser

- [ ] Seed cuisine corpora for 10 cuisines (Bengali, Bihari, Malayali, Tamil, Telugu, Marathi, Gujarati, Punjabi, Hyderabadi, Chettinad)
- [ ] Fine-tune MiniLM on labeled `(cuisine, menu_item)` pairs
- [ ] Linguistic marker lists per cuisine (40 markers each)
- [ ] Intent parser prompt + FastAPI scaffold

### Week 2 — Food MCP integration + scoring

- [ ] Food MCP connected
- [ ] Authenticity scorer producing ranked lists
- [ ] Reasoning strings ("6 Bhojpuri markers, 0.82 embedding, 4 community votes")
- [ ] WhatsApp bot wired for discovery queries

### Week 3 — Ordering + feedback loop

- [ ] update_food_cart + place_food_order flow with confirmation
- [ ] Post-delivery "ghar jaisa tha?" prompt
- [ ] Feedback writes back into scorer weights
- [ ] Instamart upsell for cold-start cases

### Week 4 — Long-tail + demo video

- [ ] Community contribution form for additional cuisines
- [ ] 3 real demo users in Bangalore (Bihari, Bengali, Malayali), record their discovery journeys
- [ ] Demo video: Arjun finds real litti-chokha after giving up 6 months ago
- [ ] Architecture one-pager

### Stretch (post-acceptance)

- Cuisine-of-the-week push notifications for home-state festivals (Durga Puja for Bengalis, Onam for Malayalis)
- Community meetups aggregator (Bengali dinner for 8 this Sunday)
- "Weekend special" tiffin subscriptions for migrants

---

## Naming & branding

- **Ghar Ka Khana** (घर का खाना) — "food from home." The phrase itself is the pain point. Every migrant has said it.
- Tagline: *"Aapke ghar ka swaad, aapke shehar mein."* ("Your home's taste, in your city.")
- Visual: regional-cuisine iconography rotated per user's home state.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target cuisines at launch | 10 regional |
| Users onboarded by Week 8 | 300 across Bangalore + Pune + Delhi |
| Orders placed via agent | 3-5/month/user after homesickness rhythm stabilises |
| Feedback response rate | 40% target (anchored by "ghar jaisa" dopamine) |
| Authenticity confidence accuracy | ≥75% agreement with user community vote |
| Retention | D60 ≥ 45% (specific because the cuisine need is recurring) |

---

## What Swiggy gets from featuring this

- A user segment (internal migrants) currently under-served by broad cuisine filters
- New search intent unlocked — long-tail regional queries that get zero-result experiences today
- Authentic-restaurant discovery boost, indirectly helping genuine regional restaurants surface above generic competitors
- A viral demo: "Bihari in Bangalore finds real litti-chokha in tears" is the reel

---

## If Swiggy pushes back

**"We already have cuisine filters."**
→ Cuisine filters return 300 "South Indian" results with no distinction between Udupi, Malabar, Andhra, Chettinad. A user asking for real Malabar Thalassery biryani gets a mile-wide, inch-deep list. Ghar Ka Khana adds the inch-deep specificity the platform's own data supports but surfaces don't expose.

**"Authenticity is subjective."**
→ Correct, and handled by the scorer design: no single signal rules. Linguistic + embedding + community vote together produce a calibratable confidence score. The user gets the score and reasoning; final judgment is theirs. This is explicitly not "objective truth", it's probabilistic relevance for a stated-home-state user.

**"Narrow market — who else besides migrants?"**
→ Honest answer: primary market is migrants (40M+). Secondary: food enthusiasts who want authentic regional food in their home city (Bangaloreans seeking proper Malabar food, for instance — a growing "food tourism at home" segment). Tertiary: the same audience as Prasad during regional festival weeks (Onam for Malayalis, Durga Puja for Bengalis).

**"Data quality concern — menu text is noisy."**
→ That's why the scorer has three signals, not one. Menu text alone is noisy; menu text + embedding + community votes converge. The community vote in particular is the ground-truth anchor — it's the thing that makes this defensible against a team that tries to clone with just menu-keyword matching.

**"Where does this go beyond discovery?"**
→ Three upgrade paths. (1) Homesickness-rhythm notifications — we see the user's cuisine-visit cadence and surface a reminder when they're overdue. (2) Cuisine-adjacent Instamart grocery (sattu, kasundi, podi for weekend home cooking). (3) Community layer: Bangalore Bengali users can coordinate a shared cook/order for Durga Puja. Every upgrade is still MCP-backed and on-Swiggy.
