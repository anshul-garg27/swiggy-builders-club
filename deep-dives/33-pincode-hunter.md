# 33 — Pincode Hunter: Deep Dive

Tier B — 15/25. Rural / tier-4 "what can I actually order here today?" helper. Growth-narrative for Swiggy. Real risk: Swiggy may not want users discovering the gaps.

---

## The one-sentence pitch

**Pincode Hunter** is a WhatsApp agent for users in partially-served tier-3 and tier-4 Indian pincodes that answers "what can I actually get delivered to my pincode right now?" and tracks serviceability improvements over time.

---

## The 90-second pitch

There are roughly 19,000 pincodes in India. Swiggy serves a meaningful fraction, Instamart far fewer. A user in a town like Chhindwara, Tonk, or Palakkad opens the Swiggy app and sees a patchy grey zone: a few restaurants, no Instamart, Dineout empty. They close it. The next time they think about ordering, they don't even open it.

Pincode Hunter inverts the experience. A user tells it their pincode once. Every evening at 7pm, it sends a WhatsApp message: *"Tonight in [pincode], 14 restaurants can deliver, Instamart is now live with 200 SKUs, here's what's actually available."* Over a week the user builds a mental map of what's possible — and when, 3 weeks later, Instamart adds 50 more SKUs, the agent tells them *"baby food is now deliverable"* the same evening it goes live.

It's a growth-partner agent for Swiggy's edge pincodes. The hypothesis: the blocker for tier-3/4 conversion is not pricing or selection — it's that users don't know what's there today, don't come back to check, and miss the day selection reached viability.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weaknesses:**

1. **Swiggy may not want a spotlight on dead pincodes.** Honest biggest risk. A product that implicitly catalogues "here's what Swiggy doesn't serve in pincode X" is a headline-risk product. Would need explicit Swiggy sign-off on the framing.
2. **Tier-4 users are not heavy MCP-app users either.** The same demographic the product targets is the one least likely to adopt a WhatsApp agent. Distribution is harder than the metro cases.
3. **TAM paradox.** If the pincode fills out, the product becomes redundant. If it doesn't, there aren't enough orders to sustain the user. Narrow window of usefulness per user.
4. **Feels adjacent to "availability scraping."** Must be carefully scoped to serviceability queries the MCP exposes officially, not inferred cataloguing.

**What would promote it:**

- **Flip the framing to partnership.** Pitch as *"new-pincode launch companion"* — Swiggy's growth team uses it as a tool to onboard tier-3 pincodes with guided first-order nudges. B2B tool for Swiggy's own growth org, not a consumer app.
- **Combine with bulk/community buys.** Small town user pools an order with 3 neighbours to cross Swiggy's min-order threshold. Now the product *increases* tier-3 viability instead of surfacing gaps. Tier A-worthy framing.

With the "community buy" variant, this becomes Tier A.

---

## Target user (persona)

**"Ramesh, 38, Chhindwara (M.P.)"** — small-business owner, Tier-3 town, ~150k pop. Has used Swiggy twice when he was in Indore for a wedding. Assumes "Swiggy doesn't work here." His wife manages household groceries through the local kirana. Orders from Amazon for non-food. Would check a WhatsApp number once a week to see what's newly available. Not a daily-orders user. Candidate to become one over 6-12 months.

---

## Architecture sketch

```
┌──────────────────────────────────────────────┐
│   WhatsApp (onboarding + daily digest)       │
└──────────────────┬───────────────────────────┘
                   │
                   ▼
       ┌────────────────────────────┐
       │  Pincode Registry          │
       │  (Postgres: pincode,       │
       │   lat/lng, state, user_id) │
       └──────────────┬─────────────┘
                      │
                      ▼
       ┌────────────────────────────┐
       │  Daily Crawler (cron 6pm)  │
       │  for each active pincode:  │
       │    query serviceability    │
       └──────────────┬─────────────┘
                      │
         ┌────────────┼────────────┐
         ▼            ▼            ▼
   ┌──────────┐ ┌──────────┐ ┌──────────┐
   │ Food MCP │ │Instamart │ │ Dineout  │
   │          │ │ MCP      │ │ MCP      │
   └──────────┘ └──────────┘ └──────────┘
                      │
                      ▼
       ┌────────────────────────────┐
       │  Delta Detector            │
       │  "yesterday vs today"      │
       │  highlight new SKUs /      │
       │  new restaurants           │
       └──────────────┬─────────────┘
                      │
                      ▼
       ┌────────────────────────────┐
       │  Claude Sonnet 4.6         │
       │  writes the daily digest   │
       │  in Hindi/English/regional │
       └────────────────────────────┘
```

---

## MCP tool usage

**Food MCP:**
- `search_restaurants` scoped to user's pincode
- `get_restaurant_menu` for top picks each day

**Instamart MCP:**
- `search_products` for common categories (dal, rice, atta, milk, sabun, diapers) — probes serviceability
- `get_cart` to validate minimum-order thresholds

**Dineout MCP:**
- `search_restaurants_dineout` — often zero results in tier-4; celebrated on the day it first returns something

The product is serviceability-first: it calls search endpoints with pincode context and surfaces *results*, never attempts to enumerate beyond what the API returns. Critical for staying on the right side of the banned list.

---

## The hard parts

### 1. Pincode resolution without phone-number leakage

User gives "Chhindwara" (not a pincode). Agent has to resolve to a specific lat/lng within the town (there are often 3-5 pincodes per tier-3 town). Needs a Postal Index Number resolver (DoP open data) + one-time disambiguation message ("MG Road ya Nagpur Road?"). Must not leak the user's phone-location to the crawler; always parametrise by pincode, not coordinates derived from phone.

### 2. Delta detection with noise

Day-to-day restaurant "available" flags flap — a restaurant might go off-slot for an hour at dinner. The delta detector has to distinguish real additions ("first day ever this SKU delivered") from transient flaps. Use a 7-day rolling window; promote to "new" only after 3 consecutive days of availability. Store daily snapshots in Postgres; compute deltas as LEFT JOIN with yesterday's snapshot.

### 3. Copy tone that's honest without being mean

"Today in Chhindwara, Instamart has only 85 SKUs, no dairy, no baby food" reads as "Swiggy is failing your town." Copy has to frame gaps as upcoming opportunities: "Instamart live with 85 SKUs — dairy coming soon once cold-chain is set up." This requires *official* Swiggy roadmap context, not speculation. Without it, tone is a constant liability. The product should probably be co-built with Swiggy's tier-3 growth team, not shipped as an independent consumer app.

---

## 4-week solo-dev demo plan

**Week 1** — Pincode registry (Postgres). WhatsApp onboarding bot. Resolve 5 tier-3 pincodes (Chhindwara, Tonk, Palakkad, Hardoi, Dhule) via DoP data.

**Week 2** — Daily crawler. Food MCP + Instamart MCP serviceability queries. Store daily snapshots. Build delta detector on 5 days of real data.

**Week 3** — Digest generator. Claude-written daily message template with delta callouts. Hindi/English language toggle. Honest-tone copy framework.

**Week 4** — Pilot with 10 users in 5 pincodes. Demo video: split-screen showing same pincode's "reachability map" growing across a fictional 3-month timelapse. Plus one real-user interview ("I didn't know Instamart was live here").

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Pincode onboarded count | 25 tier-3/4 pincodes by Week 8 |
| Daily digest open rate | ≥50% (WhatsApp baseline for opt-in) |
| First-order conversion (ever-Swiggy-user) | ≥10% of onboarded users place first order within 6 weeks |
| Weekly active pincodes (at least 1 order) | Growing curve matters more than absolute |
| Serviceability delta events surfaced | ≥1 per pincode per week |

---

## If you submit this instead of a Tier S idea

**"Does Swiggy actually want users seeing gaps?"**
→ The honest risk. The answer depends on framing. If you submit it as *"here's what's broken in your pincode,"* it gets rejected. If you submit it as *"a growth companion that notifies users the day their pincode reaches viability,"* it's a tool for Swiggy's tier-3/4 expansion team. Framing is the product.

**"Is this really an MCP-depth application?"**
→ Three servers touched, but shallow (mostly serviceability probes). The MCP-depth score is 3, not 5. The India-depth is strong (tier-3/4 insight is hard to fake), but MCP is the weak axis.

**"Why WhatsApp and not the Swiggy app itself?"**
→ Because the target user doesn't open the Swiggy app. That's the whole premise. A push notification on an app they never open is a zero-percent delivery channel. WhatsApp is 98% delivered-and-read.

**"What if a pincode never fills out?"**
→ The product has a natural graceful-exit: after 12 weeks of zero-delta, agent offers "want to pause updates?" and lets the user opt out. Honest UX — no artificial engagement.

**Recommendation:** this is a great idea to pitch *to Swiggy* as a growth tool, not to submit as a consumer app for the Builders Club. If you want to submit it anyway, pivot hard into the community-buy variant — that side-steps the "spotlighting gaps" risk and becomes a Tier A candidate.
