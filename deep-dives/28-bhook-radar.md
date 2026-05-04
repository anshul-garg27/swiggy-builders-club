# 28 — Bhook Radar: Deep Dive

A Tier B pick. Pleasing anticipatory-UX demo; privacy concern is non-trivial and ethically loaded.

---

## The one-sentence pitch

**Bhook Radar** is an agent that learns your personal hunger rhythm from order history, time patterns, and light context signals, pre-loads a Swiggy cart at the moment you're about to be hungry, and asks "bhook lagi? order this?" with one-tap confirmation.

---

## The 90-second pitch

Every person has a circadian hunger pattern — the 4pm snack window, the 9pm dinner crash, the Sunday-brunch 11am trigger. Most order flows are reactive: you feel hunger, you open the app, you scroll, you decide. That "decide" step costs 10–15 minutes of decision fatigue at your most irritable moment of the day.

Bhook Radar inverts the order. It observes your historical orders, your typical ordering times, and lightweight context (day of week, weather, calendar if you opt in), and pre-builds a likely cart slightly before your hunger hits. A WhatsApp ping or notification arrives: "Looks like dinner time — dal makhani + 2 rotis from Punjab Grill, ₹380, deliver in 32 min?" One tap confirms. Zero decision load.

The product is a genuinely nice anticipatory-UX demo. The problem is that "learning when you're hungry" feels surveillance-adjacent in a way users notice, and the review team will ask about it. The honest answer has to be good.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weakness:**

- **Privacy perception.** A product that learns your hunger rhythm sounds creepy even when it isn't. Users will describe it as such in feedback.
- Dependent on users having a fairly consistent rhythm. Shift workers, parents with young kids, and irregular schedules break the model.
- Narrow insight — it's really "predictive cart" which is one feature. Overlaps with Khaana Forecast (#38).
- Cold-start problem. A user with 2 Swiggy orders in history can't be predicted meaningfully.

**Path to promotion:**

- Pair with **Salary Day Rasoi (#16)** and **Monsoon Shield (#14)** to become a broader "contextual anticipatory agent" — hunger rhythm is just one signal among many.
- Add **shared-household rhythm learning** (not just you, your whole family's pattern) and it becomes more useful and less surveillance-feeling because it's collective.
- Focus explicitly on **calorie-restricted or diabetic users** where meal timing has medical importance — that reframes the privacy story from "surveillance" to "care."

---

## Target user (persona)

**"Neha, 29, Mumbai product manager"** — lives alone, works 10am–7pm, orders dinner via Swiggy 4–5 evenings a week, snacks around 4:30pm, orders brunch on Sundays at 11. Her hunger rhythm is regular enough to predict but her "decide what to eat" phase is a real time-sink she'd gladly outsource. Would value an opt-in that says "tap once, food arrives."

---

## Architecture sketch

```
┌──────────────────────────────────┐
│  Signal Sources (opt-in)          │
│  - Swiggy order history           │
│  - Time-of-day                    │
│  - Day-of-week                    │
│  - Weather (optional)             │
│  - Calendar busy-time (optional)  │
└───────────────┬──────────────────┘
                │
                ▼
┌──────────────────────────────────┐
│  Rhythm Model                     │
│  - Per-user bimodal time dist     │
│  - Day-of-week conditioning       │
│  - Simple exp-smoothing forecast  │
└───────────────┬──────────────────┘
                │
                ▼
┌──────────────────────────────────┐
│  Agent (Sonnet 4.6)               │
│  - Pre-build cart at T-15         │
│  - Nudge message                  │
│  - 10-minute confirm window       │
└───────────────┬──────────────────┘
                │
                ▼
┌──────────────────────────────────┐
│  Swiggy Food MCP                  │
│  search_restaurants               │
│  update_food_cart                 │
│  place_food_order (on confirm)    │
└──────────────────────────────────┘
```

---

## MCP tool usage

Swiggy Food MCP:

- `get_orders` — historical orders for rhythm modelling (this is the critical dependency)
- `search_restaurants` — restaurant candidate pool at the predicted hunger time
- `get_restaurant_menu` — pre-build a cart with the user's most-likely items
- `update_food_cart` — stage the cart, don't place it
- `place_food_order` — only on user confirmation

Instamart MCP for stretch v2 — predictive snack restock (chai-leaves, namkeen, cold drinks).

---

## The hard parts

### 1. Rhythm model under sparse data

Most users have maybe 30–80 Swiggy orders in their history. That's enough to find a rough time-of-day distribution but not fine-grained prediction. Approach: a Gaussian mixture model on order-time per day-of-week, with a fallback to population priors for cold-start users. Keep predictions probabilistic — "70% chance you want dinner in the next 60 min" is honest.

### 2. Privacy framing and consent

The product knows when you're hungry. That's a data surface users care about. Approach: strictly opt-in. Only use data the user already generated on Swiggy (orders, times) — no calendar scraping, no location tracking, no device sensors. Every rhythm prediction is transparent ("based on your last 8 Tuesday evenings"). Easy one-tap opt-out. State all of this in the app's first screen and in the Swiggy application.

### 3. Decision-reversal when the user isn't actually hungry

The agent was wrong 30% of the time — user isn't hungry tonight, doesn't want to order. Approach: the nudge message is a soft suggestion, not a pre-checkout. "Order this? yes / no / later" — if user says no, rhythm model down-weights today's signal. If user says later, snooze 45 minutes and re-check.

---

## 4-week solo-dev demo plan

**Week 1 — Rhythm model prototype**
- Ingest synthetic order history
- Per-user time-of-day distribution via GMM
- Prediction API endpoint

**Week 2 — Food MCP + cart staging**
- `get_orders` → rhythm model
- `search_restaurants` + `update_food_cart` at T-15
- Staged cart, not yet placed

**Week 3 — Nudge UX + confirm loop**
- WhatsApp nudge at predicted time
- Confirm / decline / snooze flow
- Model update on feedback

**Week 4 — Demo**
- 5 real users with 2+ weeks of tracked orders
- Screenshot reel of "the exact moment Bhook Radar got dinner right"
- Privacy one-pager in README

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Prediction accuracy | ≥ 70% precision on "user will order in next 60 min" |
| Nudge → order conversion | Target 40% |
| Latency from prediction to nudge | ≤ 60 seconds |
| Opt-out rate | ≤ 20% after first month |
| Privacy-complaint rate | Monitor closely; target zero escalations |

---

## If you submit this instead of a Tier S idea

**"Isn't this surveillance-y?"**
→ Only if we use data the user didn't generate themselves. We stick to their Swiggy order history — data they already consented to when using Swiggy. No calendar, no location, no device sensors. We surface every prediction with its reasoning.

**"What if the user doesn't want the cart pre-built?"**
→ It's opt-in with one-tap opt-out. Defaults to nudge-only (no staging) for the first 2 weeks. User graduates to pre-staged carts after 5 confirmations.

**"Doesn't Khaana Forecast (#38) cover this already?"**
→ Yes, with overlap. Bhook Radar's differentiator is the circadian-timing signal plus proactive nudge. Forecast (#38) is a button the user taps when ready. Bhook Radar is a nudge that arrives without being asked for. You'd typically pick one, not both.

**"Cold-start problem — new users have no data."**
→ Fall back to population priors (typical dinner is 8pm, typical lunch is 1:15pm). Predictions are honestly weaker for the first month; communicate that to the user. After 20+ orders the model personalises meaningfully.

**"False-positive nudges annoy users fast."**
→ Aggressive cap: max 2 nudges per day, max 1 per meal window, auto-pause if user declines 3 in a row. Treat the attention budget as scarce.

**"This feels more like a feature than a product."**
→ Fair. The product thesis is: once you have the rhythm model, you layer contextual signals on top (weather, festivals, salary day) to become a real anticipatory agent. Bhook Radar is just the first wedge.
