# 29 — Zero-Waste Rasoi: Deep Dive

A Tier B pick with a strong ESG narrative. The user-input friction is the hard honest weakness.

---

## The one-sentence pitch

**Zero-Waste Rasoi** is an agent that tracks what you buy on Instamart versus what you actually cook, learns your household's real consumption rate for each ingredient, and right-sizes future orders to cut food waste by 30–40% — framed as both a household savings story and a sustainability narrative.

---

## The 90-second pitch

Indian middle-class households throw out an estimated 50 kg of food per person per year. The fridge rot cycle is predictable: you buy 2kg tomatoes, use 1.2kg, 800g goes soft by Friday and into the bin on Sunday. You order a kg of paneer "because it's on offer", use half, freeze a block that you'll never thaw, and eventually discard. Nobody tracks this because tracking it feels like homework.

Zero-Waste Rasoi makes tracking ambient. After each Instamart order, the agent nudges: "You got 2kg tomatoes on Tuesday. How much is left this Sunday?" A voice note or a quick number input suffices. Over 4–6 weeks the agent builds a per-ingredient consumption rate for your household. Next order, quantities are suggested *from actual usage*, not from a default SKU size. The agent also nudges about ingredients going stale ("your dhania from Wednesday won't last past Saturday — need a chutney recipe?").

It's a genuinely honest product, high-ESG narrative, cost savings, and a healthy retention loop. The catch: it only works if users actually do the cooking-log input. That friction is the reason it's Tier B.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weakness:**

- **User input friction.** The model is only as good as the weekly "how much did you use" logs. If a user stops responding, the model drifts and quantities become wrong.
- No natural virality. Sustainability + savings is a rational appeal, not an emotional one.
- Hard to differentiate from a spreadsheet — a motivated user already does this manually.
- ESG narrative is valuable to Swiggy's marketing but doesn't necessarily bring a user back tomorrow.

**Path to promotion:**

- Pair with **CV-based fridge scan** (from Pantry Vision, #24) so input becomes a 10-second camera capture, not a voice log. That removes most friction and raises the score materially.
- Frame as **household savings tool first, sustainability second** — the ₹800/month saved for a family of 4 is more motivating than the CO₂ story.
- Partner with an **NGO like No Food Waste or Robin Hood Army** so unused ingredients auto-route to donation — adds a real altruism loop that's hard to replicate.

---

## Target user (persona)

**"Kavita, 36, Pune, working mother of two"** — runs a household of 4, orders Instamart 2x/week, spends ₹8,000–₹10,000/month on groceries. Uses a notes app to track "what's in the fridge" sporadically. Has read about food waste in a Guardian article and felt a pang of guilt. Would try this product if it saved her ₹500–₹800/month and didn't add more than 30 seconds of work per week.

---

## Architecture sketch

```
┌──────────────────────────────────┐
│  Post-Order Nudge (WhatsApp)     │
│  "How much tomatoes are left?"   │
└───────────────┬──────────────────┘
                │
                ▼
┌──────────────────────────────────┐
│  Consumption Log Service          │
│  - Per-SKU running average        │
│  - Staleness estimator            │
└───────────────┬──────────────────┘
                │
                ▼
┌──────────────────────────────────┐
│  Agent (Sonnet 4.6)               │
│  - Right-size next order          │
│  - Stale-warning nudges           │
│  - Monthly savings report         │
└───────────────┬──────────────────┘
                │
                ▼
┌──────────────────────────────────┐
│  Swiggy Instamart MCP             │
│  get_orders (history)             │
│  search_products (resize)         │
│  update_cart                      │
└──────────────────────────────────┘
```

---

## MCP tool usage

Swiggy Instamart MCP:

- `get_orders` — last N orders per SKU for consumption rate
- `search_products` — find smaller pack sizes when the household consumes less than the default
- `update_cart` — right-size the next restock
- `get_cart` / `checkout` — standard order flow

Swiggy Food MCP for stretch — recipe suggestions that *specifically* use ingredients about to go stale.

---

## The hard parts

### 1. Getting users to log consumption at all

The product lives and dies on the weekly log. Approach: minimise input to one tap where possible. "How many tomatoes left? [None] [Half bag] [More than half] [Skip]". Voice-note shortcut: "aadha kilo bacha hai" parsed into a numeric estimate. Skip-friendly with no guilt. After 3 skips in a row the nudges pause for a week (attention budget respected).

### 2. SKU-level consumption modelling

A household doesn't consume "paneer" — they consume 200g of paneer on Tuesday butter-masala night and 100g on Sunday paratha day. Approach: per-SKU running average with exponential smoothing (last 6 weeks weighted heaviest), plus day-of-week conditioning where variance is high. Surface the prediction to the user with transparency: "Your family eats ~450g paneer/week on average — suggesting one 500g pack instead of two."

### 3. Staleness prediction per ingredient

Coriander leaves go stale in 3 days; dal lasts months. The agent has to know. Approach: a static ingredient → shelf-life table for the top 200 SKUs. Expiry nudges fire on day-of-stale-threshold. For edge cases (fresh paneer vs vacuum-packed paneer), the SKU details from Instamart MCP carry shelf-life metadata where available.

---

## 4-week solo-dev demo plan

**Week 1 — Consumption log + nudges**
- WhatsApp Cloud API post-order nudge
- Consumption logging (one-tap + voice note)
- Per-SKU running average in Postgres

**Week 2 — Instamart MCP + right-sizing**
- `get_orders` integration
- Suggested quantity engine
- In-chat "order resize" preview before checkout

**Week 3 — Stale-warnings + recipe suggestions**
- Shelf-life table for top 200 SKUs
- Proactive stale-nudge
- Food MCP recipe hints for about-to-stale ingredients (optional)

**Week 4 — Monthly savings report + demo**
- PDF or image of "you saved ₹X this month, reduced waste by Y kg"
- Real 6-week user case with before/after order sizes
- Demo video framed as "Kavita saved ₹640 last month without trying harder"

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Log response rate | ≥ 40% of nudges get a response (target to beat; real risk) |
| Waste reduction | Target ≥ 25% by Month 3 per active household |
| Monthly savings per user | ₹400–₹800 |
| Retention | D30 ≥ 55% (lower than Tier S — input friction is the tax) |
| ESG claim | "Prevented X kg of food waste" — reportable for Swiggy's sustainability comms |

---

## If you submit this instead of a Tier S idea

**"The user-input model is fragile."**
→ Fully honest — it is. Two mitigations: (1) one-tap responses keep the friction minimal, (2) even with only 40% log response rate, the right-sizing model still improves monthly by ~10–15% vs no-log baseline. The product is useful even when users are half-engaged.

**"Why would a user bother when they already know the fridge is wasteful?"**
→ Because the savings are visible and personal. The monthly report is a WhatsApp card showing ₹X saved and Y kg not-wasted. Behavioural evidence (e.g., Finland's Kauppahalli studies) shows visible feedback of this kind changes buying behaviour materially.

**"This feels more like a Swiggy native feature than a standalone product."**
→ Swiggy could build it, yes. The value of this as an MCP submission is that it proves the pattern — per-user consumption modelling across a grocery catalog — with a working reference. If Swiggy absorbs the pattern, that's still a career win.

**"ESG narrative doesn't create retention by itself."**
→ Correct. Retention comes from the savings and the "your cart right-sized itself" convenience. ESG is the marketing wrapper; the mechanic is cost + laziness.

**"What about seasonal produce where quantities change naturally?"**
→ The model conditions on week-of-year for fresh produce categories (tomatoes, greens, fruit). A mango buyer ordering 2kg in April isn't flagged as over-ordering even if January baseline was 400g.

**"Could this misfire and under-order, leaving the household short?"**
→ All suggestions are editable before checkout. Defaults to "lean" quantities with a visible "increase" option. Under-ordering nudges the user to manually add more — we fail in the direction of slight inconvenience, not wasted food.
