# 10 — Samuh: Full Deep Dive

The WhatsApp-native group-ordering bot. B2B-lite wedge with massive per-install volume. Solves the one problem every Indian office and hostel has at 12:45pm.

---

## The one-sentence pitch

**Samuh** is a WhatsApp bot you add to any office or hostel group — it parses Hinglish lunch replies from 20 people, finds a single restaurant that satisfies everyone under budget and dietary constraints, places one consolidated order via Swiggy Food MCP, and generates per-person UPI deep-links so every teammate pays their exact share in two taps.

---

## The 90-second pitch

Every Indian office team and college hostel has the same 12:45pm ritual. Somebody types "lunch?" in the WhatsApp group. Eight people reply in Hinglish over the next 15 minutes — "mujhe chicken biryani", "same as Rohan", "kuch bhi veg", "biryani but no onion", "I'll have what they had yesterday", "skip me today". The designated organiser (usually the newest hire or whichever intern is unlucky) opens Swiggy, opens a Google Sheet, copy-pastes, does mental math on the subtotal, places one order, then spends the next 40 minutes chasing 7 people for exact-to-the-rupee UPI payments. By 1:30pm the food is cold, the spreadsheet has errors, and one person paid ₹340 instead of ₹310 and nobody is going to figure out the ₹30 delta.

Samuh replaces the organiser. Add `+91 Samuh` to the group. At 12:45pm the bot posts: *"Lunch time. Reply with your order."* It parses every Hinglish reply into a structured item (`user: Rohan, item: chicken biryani, veg: false, notes: "no onion"`). It runs a constraint solver against available restaurants — `min_veg_count: 3, max_per_head: ₹350, distance: ≤4km, all-items-available-in-one-restaurant: true`. It picks one restaurant, confirms the full cart back in the group, places the order through Swiggy Food MCP on one person's account, and immediately generates 8 UPI deep-links (one per person with their exact share) which the bot sends as individual WhatsApp DMs: *"Your share: ₹287. Tap to pay."*

The magic moment is that it runs entirely in the group's native channel. Nobody installs anything. Nobody opens a new app. The WhatsApp thread is both the UI and the distribution mechanism — a new team member joining the group just sees the ritual happen and imports it to their next team. College hostels amplify this 10× because the hostel WhatsApp culture is the operating system of Indian hostel life.

This is a B2B-lite wedge that gets every installed group to become a daily Swiggy touchpoint without anyone needing to download or configure anything.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Samuh scores |
|---|---|
| MCP composition | ✔ Food primary + Dineout for team dinners (v2) |
| Agent architecture | ✔ Group NLU + preference aggregator + constraint solver + UPI split engine |
| Hard sub-problem | ✔ Hinglish group-chat NLU, UPI per-person deep-link generation at scale |
| Specific user | ✔ Office teams (8-40) and hostel groups (20-100) |
| Distribution hypothesis | ✔ Bot-added-to-group is zero-CAC viral by definition |
| Compounding usage | ✔ Daily lunch → ~22 workdays per month per group |
| India-depth | ✔ Hinglish, UPI, WhatsApp group culture, Indian office/hostel ordering rituals |
| Banned-list clean | ✔ No aggregation, no brand hiding, no scraping |

---

## Target user (persona)

**"Rahul Sharma, 26, Bengaluru, QA engineer at a mid-size SaaS company."** He works in a 14-person engineering team on the 3rd floor of a WeWork in Bellandur. The team has a WhatsApp group called "Backend Bhaiyon" that does not contain any of the company's managers. Every weekday at 12:45pm one of four rotating volunteers does the lunch order. Rahul is tired of being one of the four.

The team has two hard vegetarians, one Jain, three who only eat chicken (no red meat), one who is doing keto, and one who announces new dietary experiments every 3 weeks. Budget is unspoken but understood to be around ₹300-350/person. Delivery must land by 1:15pm so they can eat before the 1:30pm standup. The organiser of the day has to handle all of this while also writing a PR description.

When Rahul hears about Samuh from his cousin's office in Mumbai, he adds it to the group that evening. The next day at 12:45pm the ritual runs itself. By Thursday the group has added Samuh to two other team groups in the same company. Within two weeks four teams in the building use Samuh. This is how it spreads.

---

## Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                       User Channel                              │
│              WhatsApp group (the entire product)                │
│         Direct bot DMs for payment links (per-user privacy)     │
└─────────────────────┬──────────────────────────────────────────┘
                      │
                      ▼
       ┌─────────────────────────────────────────────────┐
       │           Group Message Intake                   │
       │   WhatsApp Cloud API group webhook               │
       │   12:45pm cron trigger per group                 │
       │   Reply-window collector (default 10 min)        │
       └──────────────────────┬──────────────────────────┘
                              │
                              ▼
       ┌─────────────────────────────────────────────────┐
       │       Hinglish Group NLU Engine                  │
       │   Claude Sonnet 4.6 + structured output schema   │
       │   Per-message → (user, intent, item, modifiers)  │
       │   "same as X" resolution                         │
       │   "change to..." update handling                 │
       └──────────────────────┬──────────────────────────┘
                              │
                              ▼
       ┌─────────────────────────────────────────────────┐
       │          Constraint Solver                       │
       │   Inputs: N structured orders, group config      │
       │           (budget, veg_count, max_distance)      │
       │   Output: one restaurant + per-person menu map   │
       └──────────────────────┬──────────────────────────┘
                              │
                              ▼
       ┌─────────────────────────────────────────────────┐
       │              Agent Runtime                       │
       │     Claude Sonnet 4.6 + MCP tool use             │
       │     Ordering + payment orchestration             │
       └───────────────┬──────────────────┬──────────────┘
                       │                  │
                       ▼                  ▼
              ┌────────────────┐  ┌───────────────────┐
              │ Swiggy Food    │  │ UPI Split Engine  │
              │ MCP            │  │ (Razorpay UPI +   │
              │ (one           │  │  deep-link        │
              │  consolidated  │  │  generator per    │
              │  order)        │  │  person)          │
              └────────────────┘  └───────────────────┘
```

### Key components

**Group Message Intake.** WhatsApp Cloud API with group-level webhook. Cron trigger at configurable time per group (default 12:45pm weekdays). Opens a 10-minute reply window, collects every reply, closes the window, emits to the NLU.

**Hinglish Group NLU Engine.** The defining hard part. Every reply is free-form Hinglish. Claude Sonnet 4.6 with a structured-output schema (`user_id`, `item_canonical`, `is_veg`, `modifiers[]`, `same_as_reference?`, `opt_out?`). Handles:
- *"mujhe chicken biryani"* → `{item: "chicken biryani", veg: false}`
- *"veg thali chalegi"* → `{item: "veg thali", veg: true}`
- *"same as Rohan"* → resolve to Rohan's order
- *"skip me"* → opt out
- *"kuch bhi veg, ₹200 se kam"* → constraint-style freeform → `{veg: true, max_price: 200}`
- *"actually biryani nahi, paneer le lo"* → change previous order

**Constraint Solver.** Given N structured orders and group config, find a single restaurant where every item is available and total per-head ≤ group budget. If no single restaurant satisfies, fall back to split ordering (2 restaurants) with explicit group consent.

**Agent Runtime.** Claude Sonnet 4.6. Calls Swiggy Food MCP for search → menu → cart → place. Then calls UPI Split Engine to mint per-person deep-links.

**UPI Split Engine.** Razorpay UPI link-per-payer API (or equivalent). Each person gets a unique intent URL `upi://pay?pa=samuh@hdfc&pn=Samuh&am=287&tn=LunchTueOct8&tr=grp123user4`. Deep-link opens GPay/PhonePe/Paytm/BHIM directly with the exact amount pre-filled. Bot tracks settlement per person and nudges the laggers.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | After constraint-solver computes the group's aggregate requirements |
| `get_restaurant_menu` | Fetch menus for top 3 candidate restaurants, cross-check every item availability |
| `search_menu` | Look up specific requested items ("chicken biryani", "paneer thali") across candidates |
| `update_food_cart` | Build the consolidated cart with every person's exact item |
| `get_food_cart` | Render back to the group for 30s confirmation window |
| `place_food_order` | Execute on explicit group confirmation |
| `track_food_order` | Delivery ETA broadcast to the group |

### Swiggy Dineout MCP (v2 — team dinners)

| Tool | When called |
|---|---|
| `search_restaurants_dineout` | Friday evening team-dinner use case |
| `get_available_slots` | Check availability for team of N |
| `book_table` | Reserve |

### Example chained flow for a Tuesday group lunch order

```
12:45pm:
  Bot posts: "Lunch time. Reply with your order in the next 10 min.
              Today's budget: ₹350/person. Need min 3 veg."

12:45-12:55pm (group activity):
  Rohan:   "veg biryani"
  Priya:   "paneer tikka thali"
  Ankit:   "chicken biryani"
  Sneha:   "same as Rohan"
  Kabir:   "jain thali please, no potato no onion"
  Meera:   "skip me, leaving early"
  Rahul:   "chicken biryani, extra raita"
  Neha:    "keto wala kuch, meat based"
  Vikram:  "kuch bhi veg"
  Arjun:   "actually chicken biryani nahi, paneer bhurji mangwa do"

12:55pm:
  NLU emits 9 structured orders (Meera opted out)
  Summary posted:
    "9 orders — 5 veg incl 1 Jain, 4 non-veg incl 1 keto-ish.
     Solving for 1 restaurant, ≤₹350/head..."

12:56pm:
  Food MCP: search_restaurants(
    pincode="560103", veg_available=true, jain_available=true,
    chicken_available=true, open_now=true, rating>=4.0
  )
  → 3 candidates

  Food MCP: get_restaurant_menu(top 3)
  Cross-check: all 9 items available → "Punjabi Rasoi, Bellandur"

12:57pm:
  Food MCP: update_food_cart with all 9 exact items
  Bot posts to group:
    "Found it — Punjabi Rasoi. Cart:
      Rohan, Sneha:    Veg biryani x2 = ₹540
      Priya:           Paneer tikka thali = ₹320
      Kabir:           Jain thali (no potato/onion note added) = ₹290
      Ankit, Rahul:    Chicken biryani x2 = ₹600
      Neha:            Chicken tikka plate = ₹340
      Vikram:          Paneer butter masala + roti = ₹280
      Arjun:           Paneer bhurji = ₹260
     Subtotal ₹2,630 + delivery ₹30 + tax ₹132 = ₹2,792
     Split ≈ ₹310/person. ETA 1:18pm.
     Type 'confirm' in 30s to place."

12:57:28pm:
  Ankit: "confirm"
  Bot: Food MCP → place_food_order → OK
  Bot: UPI Split Engine mints 9 per-person links
  Bot DMs each person: "Your share: ₹XXX. Tap to pay.
                        [upi://pay?...]"

1:18pm:
  Delivery landed. Bot posts: "Food here. Settlement: 6 paid, 3 pending."
  Bot auto-nudges pending at 1:30pm, 2:30pm.
```

This is the flow that makes every team in the building install it by week two.

---

## The hard parts

### 1. Hinglish group-chat NLU

**Problem:** Group chat is not well-formed intent. It is code-switched, casual, punctuation-free, interrupted, reference-heavy ("same as Rohan"), and updated mid-stream ("actually change my order"). Off-the-shelf NLU breaks on this.

**Approach:**
- Claude Sonnet 4.6 with a structured-output schema (JSON mode) parsing each message to a canonical order object
- Explicit reference resolver: any `same_as_X` is resolved after the window closes, not mid-stream
- Update-aware parsing: track `message_id` and handle `"actually ..."` by updating the most recent order from the same user
- Cuisine-lexicon fallback: Indian-dish name dictionary (~2,000 entries) catches typos and shorthand ("bryani", "pnr tikka", "dal-chwl")
- Confidence threshold: if parsing confidence < 0.85, bot quotes the message back publicly and asks "did I get you right?"
- Regression corpus: 500 real group-chat lunch threads (collected from volunteer offices with consent) used as a test set; NLU passes ≥95% before shipping

### 2. UPI per-person deep-link generation at scale

**Problem:** UPI deep-links with pre-filled amounts are the whole UX delight. But generating 20 unique links per group per day, tracking settlement per link, handling partial-payments, refunds, and reconciling with one actual Swiggy order — this is a real payment engineering problem.

**Approach:**
- Razorpay UPI link API (or Cashfree as alternative) — each link tied to a collection account
- Per-link tracking webhook for settlement confirmation
- Bot DMs (not group posts) for amount privacy
- Auto-nudge cadence: 45 min, 3 hours, next morning
- Settlement dashboard: group admin (the person whose Swiggy account placed the order) sees who has paid
- Edge cases: cancelled orders trigger refund-flow per link; partial-group orders (only 6 of 9 paid) trigger a covering-payer designation in v2
- Zero storage of user UPI IDs — deep-links are stateless

### 3. One-restaurant-satisfies-all constraint solving

**Problem:** 9 people × freeform dietary preferences × budget × availability → find one restaurant. Naive solution is combinatorial. Real users need an answer in <5 seconds.

**Approach:**
- Pre-filter by hard constraints (veg availability, Jain availability, chicken availability) at the `search_restaurants` call
- Fetch menus for top 3 ranked candidates in parallel
- For each candidate: check that every requested item (or a close canonical substitute) exists in that menu
- Score by: (a) satisfies-all, (b) lowest total price, (c) rating, (d) ETA
- Fallback: if no single restaurant satisfies, propose 2-restaurant split with explicit consent
- Caching: same-group, same-time-of-day, same-constraint-profile → cache a 30-minute "probable candidates" shortlist to speed up the common case

### 4. "Actually change my order" chaos

**Problem:** Real group chats have people changing their mind after the solver has already run. Handling this without restarting the whole flow is the difference between a lovable product and an annoying one.

**Approach:**
- Two clear phases: `OPEN` (10-min window, all changes accepted) and `CONFIRMING` (30-s window after solver posts the cart)
- During `OPEN`: any message parses, latest wins
- During `CONFIRMING`: changes are rejected with a clear message ("cart locked for 30s — wait or reply 'reopen'")
- `reopen` command restarts the reply window (costs time, everyone can see the cause)
- Per-group "last-minute grace" setting (0-60s configurable by admin)

---

## 4-week solo-dev demo plan

### Week 1 — WhatsApp + NLU foundation
- [ ] WhatsApp Cloud API group-webhook setup with a verified business number
- [ ] Bot onboarding flow: add-to-group → group config collection (budget, dietary minimums, default lunch time)
- [ ] Postgres schema for group, member, order, window
- [ ] Hinglish NLU v1: Claude Sonnet 4.6 + structured output
- [ ] Regression corpus v1 (100 sample group threads)

### Week 2 — Swiggy Food MCP + constraint solver
- [ ] Swiggy Food MCP wired
- [ ] Constraint solver v1 (one-restaurant-satisfies-all)
- [ ] Single-group end-to-end flow: replies → solve → propose cart → on confirm place order
- [ ] Confirmation window with 30s lock

### Week 3 — UPI split engine
- [ ] Razorpay UPI link API integration
- [ ] Per-person deep-link generation
- [ ] DM-based delivery of payment links
- [ ] Settlement tracking + auto-nudge cadence
- [ ] Settlement dashboard for the order-placing account

### Week 4 — Polish + demo
- [ ] Update-handling (`actually...`, `change to...`, `skip me`)
- [ ] `reopen` command
- [ ] Dineout MCP stub for v2 Friday-team-dinner flow
- [ ] Demo video: real office group (14 people) doing a full lunch order end-to-end
- [ ] Architecture one-pager for the Swiggy review

### Stretch (v2)
- Team dinner mode via Dineout MCP (Friday 6pm trigger)
- Multi-restaurant split when single-restaurant fails
- Hostel mode (100+ person groups with round-wise ordering)
- "Lunch-pattern" learning per person (stored preference reduces reply burden over time)
- Company-wide admin dashboard (engineering leads see their team's group activity)

---

## Naming & branding

- **Samuh** (समूह) — "group, assembly" in Sanskrit/Hindi. Clean, dignified, instantly meaningful. Not a cute pun, not an English word forced into a Hindi costume.
- Tagline candidate: *"Team ka order, ek click mein."* ("Team's order, one click.")
- English tagline: *"Group ordering, without the group chat exhaustion."*
- Positioning: a bot, not an app. The bot-ness is the product. No App Store page, no onboarding screens, no notifications settings — just `+91 Samuh` in a WhatsApp group.
- Tone: efficient, slightly playful, never corporate. The bot says *"solving..."* not *"Please wait while we aggregate responses."*

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target installed groups in first 90 days | 300 groups (200 office, 100 hostel) |
| Average orders per group per month | 18-22 (workdays only, minus optouts) |
| Average group size | 14 (office), 35 (hostel) |
| Orders-per-group-per-month | 18-22 lunches |
| Per-order GMV | ₹2,500-₹5,000 (14 × ₹180-350 average) |
| Monthly GMV at 300 groups | ₹1.3-3 crore |
| Settlement rate (UPI links paid) | Target ≥ 95% within 24h |
| Spread-factor (new group adds per installed group) | Target 1.8× per month (the virality claim) |
| Monetisation intent | Free during program; team plan ₹999/group/month with admin dashboard + analytics, post-program |

---

## What Swiggy gets from featuring this

- Zero-CAC B2B-lite wedge — every installed group is a daily Swiggy touchpoint at lunchtime with no marketing spend
- Natural upsell lane to Swiggy for Business (corporate accounts, invoicing, subsidised-meal programs)
- Entry into the hostel/college market which is a long-term Tier-2 demographic Swiggy wants
- A demo video that photographs perfectly: a WhatsApp screen, the bot doing the work, 14 UPI payments landing in a minute
- Payment-behaviour data that strengthens Swiggy's UPI-native ordering narrative
- A concrete example of MCP unlocking a channel (WhatsApp group) that the Swiggy app has no presence in today

---

## If Swiggy pushes back

**"Isn't this the Slack/Teams group-ordering bot from the example list?"**
→ The example list suggests Slack/Teams. Samuh is WhatsApp-native, which is ~10× the TAM in India. Slack/Teams are corporate-SaaS tools used by a slice of Indian offices. WhatsApp is the default communication layer for every office, hostel, and social group in the country. The channel choice is the whole product. Plus: Slack/Teams don't have UPI integration; WhatsApp + UPI deep-links is uniquely Indian.

**"Group orders are edge cases — most Swiggy orders are solo."**
→ True in aggregate. But the lunch-group use case is recurring daily for an estimated 500K+ Indian office teams and 100K+ hostel groups. Same 14 people, same time, same dynamic. Lock in one team and you have 22 orders/month recurring indefinitely. Retention on a group install dwarfs retention on a solo user.

**"UPI payment splitting touches financial compliance — risky."**
→ Samuh does not hold money. Each UPI deep-link is a direct peer-to-peer (or peer-to-collection-account) payment. Razorpay/Cashfree handle the actual compliance. Samuh only mints the deep-link URLs and tracks settlement webhooks. Zero custody, zero KYC burden, zero money-movement beyond standard UPI consumer rails.

**"What's stopping 20 teams from using one Swiggy account for the actual order placement?"**
→ Nothing initially — the order-placing account per group is whoever authorised Samuh in that group, which is the natural admin. This is by design: it mirrors current behaviour (one person pays, others settle via UPI). In v2 we can add per-group billing addresses for companies that want to expense lunch. Short-term it's a feature: every group has a real Swiggy-authenticated primary user, and Samuh grows that user's order frequency rather than fragmenting it.
