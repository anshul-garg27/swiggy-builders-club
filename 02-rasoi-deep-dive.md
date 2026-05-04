# 02 — Rasoi: Full Deep Dive

The crown-jewel pick. Everything you need to defend this idea in the application and in a follow-up conversation with Swiggy's review team.

---

## The one-sentence pitch

**Rasoi** is a household commerce agent that plans and executes weekly groceries + meals for Indian joint families on WhatsApp and voice, chaining Swiggy Instamart and Swiggy Food MCP servers while respecting each family's fasting calendar, festival rhythm, and generational food preferences.

---

## The 90-second pitch

Every Indian joint family has one person — usually the matriarch or patriarch — who makes 80% of food decisions. Today that person opens three apps, five WhatsApp chats with the local kirana, calls the sabziwala, and keeps a mental ledger of what's running low, what fasting day is coming up, who's visiting this weekend, and what the diabetic grandfather can't eat.

Rasoi replaces that mental load with an agent that lives in WhatsApp and answers the phone. It learns the household in the first two weeks — six members, two vegetarian, one Jain, one diabetic, Tuesday no-onion, Ekadashi skip meals — and from then on a single message like "plan this week" produces a complete week: Instamart restock on Sunday, Food orders on the three busiest evenings, all within budget, none repeating cuisine within 48 hours.

It's not a chatbot. It's an agent with persistent memory, a constraint solver, and two MCP servers chained behind a voice interface the grandmother can use.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Rasoi scores |
|---|---|
| MCP composition | ✔ Food + Instamart chained in one intent |
| Agent architecture | ✔ Memory graph, planner, tool orchestration |
| Hard sub-problem | ✔ Hindi/Hinglish voice + constraint solver |
| Specific user | ✔ Tier-2/3 household matriarch/patriarch |
| Distribution hypothesis | ✔ Kids gift WhatsApp link to parents (zero CAC) |
| Compounding usage | ✔ Household is the ultimate retention unit |
| India-depth | ✔ Ekadashi / Shravan / Karwa Chauth / Jain vrat knowledge |
| Banned-list clean | ✔ No aggregation, no brand hiding, no scraping |

---

## Target user (persona)

**"Sushila aunty, 62, Lucknow"** — runs a joint family of six. Her 32-year-old son in Gurgaon installed WhatsApp on her phone two years ago. She sends voice notes fluently. She has never successfully completed an order on a food app because the checkout flow assumes English literacy and reading a busy screen. She cooks two meals a day. Her husband is diabetic. Her Jain daughter-in-law eats no root vegetables. She observes Ekadashi twice a month.

Today she tells her son what to order, he orders, he tells her when it arrives. Rasoi replaces that triangle with a direct WhatsApp voice conversation between her and the agent.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    User Channels                             │
│   WhatsApp (voice + text)          Twilio Voice (phone)      │
└────────────┬──────────────────────────────┬─────────────────┘
             │                              │
             ▼                              ▼
       ┌──────────────────────────────────────────┐
       │      Channel Adapter Layer                │
       │  ASR (Sarvam Shuka / Whisper + post)      │
       │  TTS (Sarvam Bulbul / ElevenLabs Hindi)   │
       │  Hinglish → canonical intent              │
       └────────────────┬─────────────────────────┘
                        │
                        ▼
       ┌──────────────────────────────────────────┐
       │         Agent Runtime                     │
       │  Claude (Sonnet 4.6) + tool orchestration │
       │  Interleaved thinking enabled             │
       │  Planner loop: intent → sub-goals → tools │
       └────────────────┬─────────────────────────┘
                        │
         ┌──────────────┼──────────────┐
         ▼              ▼              ▼
  ┌────────────┐ ┌────────────┐ ┌────────────┐
  │ Household  │ │ Fasting/   │ │ Constraint │
  │ Memory     │ │ Festival   │ │ Solver     │
  │ (Postgres  │ │ Calendar   │ │ (budget×   │
  │ + pgvec)   │ │ (rule KB)  │ │ nutrition× │
  │            │ │            │ │ variety)   │
  └────────────┘ └────────────┘ └────────────┘
                        │
                        ▼
       ┌──────────────────────────────────────────┐
       │         MCP Client Layer                  │
       │  (Anthropic Claude SDK MCP support)       │
       └────────┬──────────────────┬──────────────┘
                │                  │
                ▼                  ▼
       ┌───────────────┐  ┌───────────────┐
       │ Swiggy Food   │  │ Swiggy        │
       │ MCP           │  │ Instamart MCP │
       │ mcp.swiggy.   │  │ mcp.swiggy.   │
       │ com/food      │  │ com/im        │
       └───────────────┘  └───────────────┘
```

### Key components

**Channel Adapter Layer.** Normalises voice and text into canonical user intents. Handles Hinglish phonetic ambiguity ("dal" vs "dahl", "roti" vs "chapati" vs "phulka"). Critical component — voice is the whole differentiator.

**Agent Runtime.** Claude Sonnet 4.6 with MCP tool use. Interleaved thinking enabled so the model reasons between tool calls. A planner loop decomposes compound intents ("plan this week") into sub-goals (restock groceries, plan Thursday dinner, check Friday fast).

**Household Memory.** Postgres with pgvector. Stores:
- Family graph (members, relationships, ages)
- Dietary rules (per member: veg/non-veg, allergies, health restrictions)
- Fasting calendar (per member: Ekadashi, Karwa Chauth, Jain paryushan)
- Consumption patterns (dal: 300g/week; rotis: 20/day)
- Preference embeddings (what they liked last month)

**Fasting/Festival Calendar.** Rule knowledge base indexed by date. Sources: Panchang data, Islamic lunar calendar, Christian calendar. Rules express what's restricted (no onion, no root veg) and what's required (sabudana, kuttu).

**Constraint Solver.** Given a week's plan, solves for:
- Budget ≤ ₹X total
- Nutrition balanced (rough macros per meal)
- Variety (no same cuisine within 48h)
- Fasting days respected
- Member preferences satisfied

**MCP Client Layer.** Uses the Anthropic Claude SDK's native MCP support. Two servers registered: `swiggy-food` and `swiggy-instamart`. Agent can chain tools across both in a single reasoning chain.

---

## MCP tool usage plan

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | When restocking a category ("dal", "atta") |
| `update_cart` | Add each restock item |
| `get_cart` | Confirm cart contents before checkout |
| `checkout` | Execute order after user confirmation |
| `track_order` | Post-order delivery updates |
| `get_orders` | Reference past orders for preference learning |

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Find candidates matching cuisine + fasting rules |
| `search_menu` | Look up a dish across restaurants |
| `get_restaurant_menu` | Filter by dietary constraint (veg, no-onion, Jain) |
| `update_food_cart` | Build multi-item order |
| `get_food_cart` | Final confirmation |
| `place_food_order` | Execute after user confirmation |
| `track_food_order` | Delivery updates |

### Example chained flow for "plan Friday dinner" (user is observing Ekadashi)

```
1. Consult fasting calendar → Friday is Ekadashi for this household
2. Constraint: no onion, no garlic, ideally sattvic
3. Food MCP: search_restaurants(query="sattvic OR jain OR fasting")
4. Food MCP: get_restaurant_menu(top 3 results)
5. Filter menus client-side for Ekadashi compatibility
6. Cross-check Instamart MCP: do we have sabudana + potatoes at home?
   → get_orders(last 3 days) to infer pantry state
7. If pantry is low: Instamart MCP: update_cart(sabudana, potatoes)
8. Suggest plan: "Order sabudana khichdi + sukhi aloo from [restaurant].
   Also restocking sabudana for tomorrow. Confirm?"
9. On "haan, confirm" → place_food_order + checkout (Instamart)
```

This is the single-intent-spans-two-servers flow. It's the thing that separates Rasoi from every generic "food AI" on the example list.

---

## The hard parts

### 1. Hinglish voice pipeline

**Problem:** Indian voice data has code-switching mid-sentence ("aaj ke liye ek masala dosa mangwa do please"). Off-the-shelf English ASR (Whisper) hallucinates; off-the-shelf Hindi ASR struggles on English words.

**Approach:**
- Primary ASR: Sarvam AI's Shuka (Indian-first, Hinglish-native)
- Fallback: Whisper with custom Hinglish post-processor (rule-based phonetic disambiguation)
- TTS: Sarvam Bulbul for warm Hindi voice; ElevenLabs multilingual as backup
- Turn latency target: <1.5s (anything over 2.5s feels broken in voice UX)

### 2. Household memory graph

**Problem:** Six-person household × 30+ dietary rules × evolving preferences × festival calendar is not a simple table schema.

**Approach:**
- Relational table for static facts (members, hard dietary rules)
- pgvector table for preference embeddings (liked dishes, avoided dishes)
- Event-sourced log of orders (source of truth for consumption rate inference)
- Nightly job recomputes household "fingerprint" (preferred cuisines, average spend, meal-timing pattern)

### 3. Constraint solver under ambiguity

**Problem:** "Plan this week" has dozens of valid answers. Too constrained = brittle; too free = bad recommendations.

**Approach:**
- Soft-constraint optimiser (weighted): budget (high), fasting rules (hard), variety (medium), taste match (medium)
- Explain-why in output: "Suggesting Punjabi Thursday because you last had it 9 days ago and Mrs. Gupta's favourite"
- Allow user to override any individual choice; the agent learns the override

### 4. Money-moving action safety

**Problem:** COD orders can't be cancelled. A hallucinated order is a real loss.

**Approach:**
- Every order has an explicit confirmation step ("bol do ya type karo: haan / no")
- Voice confirmation requires clear "haan" — ambiguous responses retry
- Hard cap on single-order size (₹2000 for first month)
- Audit log of every tool call for post-mortem

---

## 4-week solo-dev demo plan

### Week 1 — Foundation
- [ ] Vercel Next.js project + domain (`rasoi.app` or similar)
- [ ] Swiggy OAuth redirect URI wired (placeholder)
- [ ] WhatsApp Cloud API setup + webhook
- [ ] Claude SDK with MCP support (placeholder MCP servers until keys arrive)
- [ ] Postgres schema for household model

### Week 2 — Food MCP integration
- [ ] Swiggy Food MCP connected
- [ ] Single-intent text flow: "order me [dish]" → place_food_order
- [ ] Confirmation loop before any tool call that moves money
- [ ] Basic household member model (1 user)

### Week 3 — Instamart + multi-server chaining
- [ ] Swiggy Instamart MCP connected
- [ ] Chained intent: "plan Friday dinner" → both servers
- [ ] Fasting calendar rule KB (Ekadashi + 3 major festivals)
- [ ] Multi-member household (3+ people with dietary rules)

### Week 4 — Voice surface + demo video
- [ ] Twilio Voice + Sarvam ASR/TTS integration
- [ ] Hindi voice conversation for order placement
- [ ] Record demo video: real grandmother completing an order via WhatsApp voice
- [ ] Architecture one-pager for the Swiggy review

### Stretch (v2, post-acceptance)
- Festival planner (Diwali, Karwa Chauth multi-day coordination)
- Adult-child copilot (kids see their parents' order log)
- Multi-household support (separate Patna parents + Bangalore own household)

---

## Naming & branding

- **Rasoi** (रसोई) — "kitchen" in Hindi. Warm, home, female-coded, instantly understood by every Indian. Not tech-branded.
- Tagline candidate: *"Aap boliye, Rasoi kar dega."* ("You say it, Rasoi does it.")
- Never call it a "food ordering AI." Call it a "household agent." The framing is the product.

---

## Metrics Swiggy will ask about

Anticipate these in a follow-up conversation:

| Metric | Answer |
|---|---|
| Target weekly active households | 50 by Week 8 post-launch |
| Average orders/week/household | 3-5 (1 Instamart + 2-4 Food) |
| Target age of primary user | 55+ (the under-served wedge) |
| Retention hypothesis | D30 ≥ 60% (households don't churn like single users) |
| Monetisation intent | No direct monetisation during program; long-term: premium tier for multi-household (NRI adult children) |

---

## What Swiggy gets from featuring this

- A story: "Meet Sushila aunty, 62, who ordered her first groceries online yesterday — on Swiggy."
- A marketing hook: Tier-2/3 expansion narrative.
- Proof that MCP enables new demographic unlocks.
- A potential hire (per their "we hire from this program" line).

---

## If Swiggy pushes back

**"Isn't this just voice ordering? Already on our example list."**
→ Voice ordering is the channel. Rasoi is an agent that plans a week, not transcribes a single order. It uses two MCP servers chained, maintains household memory, and handles fasting/festival reasoning no one has touched.

**"Too complex to ship solo."**
→ Week 4 demo is text+voice, single household, single fasting day type (Ekadashi). Complexity is in the memory + constraint layers, which are 800-line files, not microservices.

**"What's your moat once we open MCP to more developers?"**
→ The India-specific knowledge graph (fasting rules × doshic preferences × regional cuisine × festival calendar) is built once and compounds. A Bay Area team won't build it because they can't read the source material.

**"Safety concern — an agent placing orders for elderly users."**
→ Hard confirmation step. Order size cap. Voice confirmation requires unambiguous "haan". Audit log + 24h refund policy for honest mistakes (matches Swiggy's own stance).
