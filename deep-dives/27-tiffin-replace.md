# 27 — Tiffin Replace: Deep Dive

A Tier B pick. Attacks the ₹3,000/month dabba subscription market from a Swiggy-native angle. Weekly planning complexity is the hard part.

---

## The one-sentence pitch

**Tiffin Replace** is a weekly meal-subscription agent that replaces the local tiffin service for working bachelors and new-to-city professionals with curated Swiggy Food orders — same ₹3,000/month budget, varied regional cuisines, nutrition-balanced across the week, and delivered on a predictable schedule.

---

## The 90-second pitch

The Indian tiffin service is a ₹30,000-crore informal market. A working professional in Bangalore or Gurgaon pays a local dabbawala ₹2,500–₹3,500 a month for lunch delivered to their office or flat. The food is hit-or-miss, the same menu repeats, hygiene is unverified, vacation pauses are awkward. But the format works — one decision per month, predictable delivery, predictable cost.

Tiffin Replace ports that format onto Swiggy. The user configures once — "North Indian lean, 1 veg + 2 non-veg/week, ₹200/meal, delivered to home by 1pm weekdays, vacation mode on the 18th–22nd." The agent then plans a full month of lunches rotating through 20 different restaurants, balances cuisines across the week (no Punjabi twice in three days), respects a rough daily macros target (350–550 kcal, 25g+ protein), and pre-schedules the orders to fire at the right time each day.

The weakness: Swiggy Food doesn't natively support recurring subscriptions. You'd be orchestrating a loop of ad-hoc orders, which is slower and more order-moment risky than the dabbawala model. This is real engineering friction and the reason it scores 16/25 instead of 20.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weakness:**

- Swiggy Food is built for on-demand ordering. Recurring scheduled orders require custom orchestration (cron + ad-hoc order placement), which is unusual for the MCP flow.
- User may feel a monthly subscription framing is unfair when every order is still individual. Refund/cancel logic gets complicated mid-month.
- Competing directly with informal dabbawalas is tough — they're cheaper and have personal relationships with customers.
- Restaurants aren't guaranteed to be open consistently on a delivery schedule. Weekly "favourite places" might close unpredictably.

**Path to promotion:**

- Fold **Instamart grocery pairing** in — dabba lunch + Instamart snack/fruit restock — and it becomes a fuller meal-orchestrator. That's closer to Tier A.
- Focus on a **narrow cohort with high willingness to pay** (PG residents in Bangalore tech hubs, freshers in Gurgaon MNCs) where the dabbawala alternative is actively disliked.
- Add **nutrition tracking + dietary health goals** (weight loss, gym, PCOS-aware) and the product differentiates beyond cost.

---

## Target user (persona)

**"Harish, 26, Gurgaon, Hyderabad-origin software engineer"** — moved to NCR 8 months ago, no family cooking, currently on a Goswami Dabba subscription at ₹3,200/month for 22 working lunches. Cuisine is consistent North Indian, he misses variety, delivery is at 12:30pm regardless of his lunch meeting at 1:30pm, and vacation pauses require awkward WhatsApp negotiation. Would switch tomorrow if he got more variety at the same price.

---

## Architecture sketch

```
┌──────────────────────────────────┐
│  Onboarding (WhatsApp/web)       │
│  - Budget, diet, schedule, veto  │
└───────────────┬──────────────────┘
                │
                ▼
┌──────────────────────────────────┐
│  Weekly Planner Agent             │
│  - Cuisine rotation               │
│  - Nutrition balancer             │
│  - Restaurant pool selector       │
└───────────────┬──────────────────┘
                │
                ▼
┌──────────────────────────────────┐
│  Scheduler (cron/worker)          │
│  - Pre-order trigger              │
│  - Fallback chain (restaurant     │
│    closed → plan B)               │
└───────────────┬──────────────────┘
                │
                ▼
┌──────────────────────────────────┐
│  Swiggy Food MCP                  │
│  search_restaurants               │
│  place_food_order                 │
│  track_food_order                 │
└──────────────────────────────────┘
```

---

## MCP tool usage

Swiggy Food MCP:

- `search_restaurants` — weekly planning pulls a candidate pool
- `get_restaurant_menu` — filter by dietary + budget
- `update_food_cart` — constructed deterministically from plan
- `place_food_order` — executed by scheduler at pre-configured time
- `track_food_order` — delivery update ping
- `get_orders` — confirm previous days succeeded, feed preference learning

Optional Instamart MCP for paired fruit/snack restock weekly.

---

## The hard parts

### 1. Recurring-order orchestration on an on-demand platform

Swiggy Food doesn't expose a native subscription. You run a scheduler that fires an order X minutes before the user's desired delivery time. Approach: a Postgres-backed job queue with idempotency keys (don't fire twice), a pre-execution check (user hasn't paused today, restaurant is open, cart is still valid), and a hard manual-confirm window in the first 2 weeks of a user's subscription before you fully auto-pilot.

### 2. Weekly cuisine rotation + nutrition balance

Generating 20+ distinct meals a month within budget, respecting dietary constraints, with no cuisine repeat in 48h, is a real constraint problem. Approach: a soft-constraint optimiser with weighted objectives (variety, budget, nutrition, user taste). Re-solve weekly. Expose the plan to the user every Sunday so they can veto or swap before it goes live.

### 3. Fallback when restaurant closes mid-week

Your planned Tuesday biryani place is closed on Tuesday. The scheduler has to fail over gracefully. Approach: every scheduled order carries a "plan B" and "plan C" alternative from the same cuisine bucket. If plan A search returns closed/unavailable, fallback triggers automatically. Log the fallback so the user sees "switched to X because Y was closed" transparently.

---

## 4-week solo-dev demo plan

**Week 1 — Planner prototype**
- Onboarding flow (budget, diet, schedule, 20-question setup)
- Weekly plan generator (standalone, no MCP yet)
- Nutrition macro estimator per dish (rough kcal/protein table)

**Week 2 — Food MCP + single-day orders**
- Swiggy Food MCP integration
- End-to-end order placement for one day's plan
- Cart reproducibility (same plan → same cart across runs)

**Week 3 — Scheduler + fallbacks**
- Job queue with idempotency
- Fallback chain on closed restaurants
- User pause/resume flow

**Week 4 — Demo**
- Full week's execution in accelerated time (demo mode)
- Record one real user's Monday-to-Friday lunch subscription
- Comparison chart: dabba vs Tiffin Replace (variety + cost)

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target subscribers | 100 by Month 4 |
| Avg monthly GMV per subscriber | ₹3,000–₹4,000 |
| Fallback rate (plan A unavailable) | Expect 10–15% of weekday orders |
| Retention | Monthly churn ≤ 8% (subscription inertia helps) |
| Unit economics | Break-even on ₹100/user/month margin if you monetise later |

---

## If you submit this instead of a Tier S idea

**"Why not build native subscription support into Swiggy?"**
→ Swiggy could. But the user research around weekly nutrition balance, cuisine rotation, and plan-B handling is non-trivial product work. A MCP-builder can validate this in 4 weeks; Swiggy's product team iterates slower.

**"What if the planner's weekly plan doesn't match what the user wants on a random Wednesday?"**
→ Users can override any single day with a WhatsApp message up to 90 minutes before delivery. The agent learns the override and re-plans the following week accordingly.

**"Isn't this cannibalising Swiggy's own on-demand?"**
→ No — it's converting a ₹30k-crore informal dabba market onto Swiggy's rails. These users aren't ordering Swiggy today for lunch; they're ordering dabbawala.

**"Order-flow safety concern — scheduler could place unwanted orders."**
→ Three safeguards: (1) user confirms the week's plan every Sunday; (2) each daily order has a 30-minute cancel window via WhatsApp; (3) first 2 weeks of any new user's subscription require manual per-order confirmation before full auto-pilot.

**"Nutrition estimates from restaurant menus aren't accurate."**
→ True. I will label them as estimates, not promises, and surface disclaimers. For users with actual medical dietary needs (diabetes, PCOS), the product recommends a consult with a registered dietician rather than relying on Tiffin Replace's numbers.
