# 37 — Pyaasa: Deep Dive

Tier B — 15/25. Beverage-specific restock agent. Small category, high recurrence. Narrow but honest.

---

## The one-sentence pitch

**Pyaasa** is a beverage-only Instamart restock agent — chai leaves, bottled water, coffee beans/powder, soft drinks, juices — that learns household drinking rhythm and auto-restages cart at consumption thresholds without nagging about groceries the user has a different system for.

---

## The 90-second pitch

Every Indian kitchen has a steady beverage rhythm that is completely separate from the rest of the grocery list. Chai leaves deplete weekly. The 20L Bisleri jar empties every 4 days in summer, 6 days in winter. Nescafé jar lasts a month. Soft drinks spike around weekends and dry up Monday morning. Most households track these in their head, notice the scarcity, rush to the kirana.

Pyaasa is a focused WhatsApp agent that only does beverages. Onboarding is one question per category: "kitne log?", "kaunsi chai pasand hai?", "paani — nal ya bottle?". From then on it learns consumption rates from actual order history (chai jar → days-to-empty curve) and auto-stages a cart at 2 days before empty. One WhatsApp tap confirms. On hot days it adjusts water orders upward; on weekends it bumps cola; during Ramadan it pre-stages dates-and-rooh-afza. It never talks about atta, dal, or vegetables. Those are someone else's problem.

The narrow scope is the feature. Whole-household agents (Rasoi) take weeks to earn trust. Pyaasa earns trust in 3 orders because its scope is 4 SKUs and it never gets them wrong.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weaknesses:**

1. **Category is small.** Beverages are 5-8% of a household's Instamart spend. Even perfect retention in the category is not a big revenue product.
2. **Already solved by Instamart's Subscribe feature.** Swiggy likely has (or will have) a native "subscribe & save" for regular items. Pyaasa's differentiator is predictive-rescheduling (weather, weekend), which is thin above a simple subscription.
3. **Low engineering signal.** Consumption-rate inference from order history is a regression, not a hard problem. Weather adjustment is one API.
4. **Weak MCP depth.** Instamart only. A few endpoints. One-axis depth score.
5. **Hard to demo spectacularly.** "Bottled water arrived on time" is not reel-worthy.

**What would promote it:**

- **Expand to water-specific delivery logistics.** The 20L bottled-water jar is a whole industry (Bisleri, Aquafina, local dealers). If Instamart doesn't reliably serve 20L jars, a hybrid agent that coordinates between Instamart (regular water) and local jar dealers would be a real wedge. But that risks brand-hiding / non-Swiggy inventory — tricky.
- **Pair with festival drink coordination.** Holi = thandai. Diwali = cold drinks for 40 guests. Ramadan = rooh afza + dates. Now it's a cultural rhythm tracker, not a water bottle reminder. Ties into Prasad (Tier A #11).
- **Office-bay refill mode.** Office coffee-beans + office water + office snacks-drawer. B2B micro-SaaS. High-recurrence, easier distribution, bigger AOV.

With the office-refill variant, this becomes a small but real Tier A B2B wedge.

---

## Target user (persona)

**"Karthik, 29, Chennai"** — new-apartment renter, 3 roommates. Recently moved, still figuring out groceries. Runs out of chai leaves every other week and spends 5 minutes in the kirana each time cursing. Would genuinely pay for a "tea and water just show up on time" service and not think about it again. Not a grocery enthusiast — treats beverages as utility infrastructure.

Secondary: the 4-person family where the patriarch is the beverage-buyer by habit but has never made a list. The kids would set up Pyaasa for him.

---

## Architecture sketch

```
┌──────────────────────────────────────────────┐
│  WhatsApp (onboarding + pre-order confirm)   │
└───────────────┬──────────────────────────────┘
                │
                ▼
     ┌──────────────────────────────────┐
     │  Beverage Profile                 │
     │  - chai brand + rate (g/day)      │
     │  - coffee brand + rate            │
     │  - water (type + L/day)           │
     │  - soft-drink cadence             │
     └────────────────┬─────────────────┘
                      │
                      ▼
     ┌──────────────────────────────────┐
     │  Consumption-Rate Learner         │
     │  - fits curve per SKU from        │
     │    Instamart order history        │
     │  - updates on every fresh order   │
     └────────────────┬─────────────────┘
                      │
                      ▼
     ┌──────────────────────────────────┐
     │  Trigger Engine                   │
     │  every 12h: any SKU ≤ 2 days of   │
     │  stock? → stage cart              │
     │  weather hook (IMD): >32°C adds   │
     │  20% water buffer                 │
     │  weekend hook: adds soft drinks   │
     └────────────────┬─────────────────┘
                      │
                      ▼
             ┌─────────────────┐
             │  Instamart MCP  │
             │  search_products│
             │  update_cart    │
             │  checkout       │
             └─────────────────┘
```

---

## MCP tool usage

**Instamart MCP (only):**
- `search_products` — category: beverages, filtered by user's brand preferences
- `update_cart` — stage the restock
- `get_cart` — confirm before send
- `checkout` — user one-tap approval executes
- `get_orders` — feedback loop into rate learner

Single-server, narrow depth. Four core tools used in a tight loop.

---

## The hard parts

### 1. Consumption-rate learning with small data

The first 6 weeks of a household have too few orders to fit a reliable curve per SKU. Cold-start solution: prior from category defaults (chai: 100g/week/person is a reasonable baseline). Update with Bayesian inference as real orders arrive. By order 4-5, the prior is swamped by real data. Has to be robust to outliers (someone had guests, bought 2× water) — use median-based estimators, not means.

### 2. Weather + weekend signal integration

IMD forecast is free-tier accessible but noisy. Weekend is a day-of-week constant. The honest challenge is not integrating these signals — it's not over-weighting them. A 34°C forecast on Tuesday should not trigger a water order if stock is healthy. Trigger only when both (stock is marginal) AND (signal is strong). Keep the signal contributions transparent in the WhatsApp message so the user can override ("no guests this weekend, skip").

### 3. The interruption budget

Pyaasa sends a WhatsApp message when a restock is staged. More than 2 messages per week = annoying. Solution: bundle. Wait until at least 2 SKUs are below threshold; send one combined message with all items staged. Max cadence: once every 5 days per household. Anything more frequent breaks the "set and forget" feeling that is the whole product.

---

## 4-week solo-dev demo plan

**Week 1** — Instamart MCP integration. Postgres schema for beverage profile + SKU rate-curves. Simple WhatsApp bot skeleton with onboarding flow.

**Week 2** — Rate learner v1 with Bayesian priors. 4-week backfill on developer's own Instamart history (or 3 friends' histories). Trigger engine.

**Week 3** — Weather hook (IMD API). Weekend hook. Cadence bundling logic. Integration tests for over-triggering edge cases.

**Week 4** — Pilot with 5 households. Demo video: real 10-day timelapse showing "chai ran out but agent had it staged, user tapped, arrival within 30 min." Overlay the rate-curve graph for nerdy legitimacy.

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Active beverage profiles | 100 by Week 8 |
| Orders per household per month | ≥2.5 |
| "Ran out of X before restock" rate | ≤5% (freshness KPI) |
| AOV on Pyaasa-staged orders | ₹400-800 |
| Incremental vs replacement | Need 12 weeks of data vs non-Pyaasa control |

---

## If you submit this instead of a Tier S idea

**"Category is small."**
→ Yes. Beverages are a foothold, not a business. The argument is: this is the simplest agent in the list. It can ship in 3 weeks. It converts trust. From there, adjacent categories (snacks, dairy) are modest extensions. But as a first-demo scope, intentionally narrow is a feature.

**"Won't Instamart's native Subscribe kill this?"**
→ Plain subscription doesn't adjust for weather or weekend. Pyaasa does. But I admit the edge is thin. If Swiggy launches "smart subscribe" natively, Pyaasa is mostly obsolete. The MCP developer version exists to prototype the feature that might become native.

**"Where's the engineering signal?"**
→ Weak. Bayesian rate fitting is undergrad-level. The signal integration is basic. This is a product-design submission, not an engineering-flex submission. Don't dress it up.

**"Demo video?"**
→ Honestly: boring. "Water bottle arrived on time" is not reel-bait. This idea scores low on the curation-funnel test. A strong version shows the rate-curve prediction visually and beats the user's own intuition — that's the closest to "oh, interesting" the demo can get.

**"Why not just do Rasoi and include beverages?"**
→ Precisely the question. If you can build Rasoi (Tier S #1), do that — it's strictly more interesting, includes Pyaasa as a subset, and scores 8 points higher. Pyaasa is honest-sized for someone who genuinely cannot ship Rasoi in 4 weeks and wants a narrow, shippable product instead.

**Recommendation:** submit only as a strictly-narrower fallback. The review team will see this as a MVP-scoped feature, not a product. If you want to build something this small, lean hard into the office-refill B2B variant — it's a more defensible business and the distribution story ("one office installs, 50 people become Swiggy for Business users") is better.
