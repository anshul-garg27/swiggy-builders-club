# 30 — Visitor Chef: Deep Dive

A Tier B pick. Culturally rich, narrow trigger window, moderate retention.

---

## The one-sentence pitch

**Visitor Chef** is an agent that handles the household surge when relatives visit — understands Indian hospitality norms (guests eat first, make extra for leftovers, one "special" dish per visit), and orchestrates the full Food + Instamart plan for the visit duration.

---

## The 90-second pitch

In an Indian household, when Masi comes to stay for 5 days, the kitchen doesn't just scale — the rules change. You make more. You make "better" (nicer spices, extra ghee, the special preparation your grandmother used to do). You keep sweets in stock because no Indian guest leaves without mithai. The host eats last. If the guest is vegetarian and you're a non-veg household, every meal reshapes around them. If the guest is your partner's mother, every meal has a subtle test in it.

Visitor Chef is the agent that holds all of that context. "Masi is coming Friday evening till Tuesday morning, she's my mum's sister, strict vegetarian, diabetic, loves Gujarati food." The agent plans the 5 days: Instamart restock Friday morning (extra atta, jeera, besan, ghee, sugar-free mithai), Food orders on the two nights you don't want to cook (Gujarati thali place, not what you usually order), breakfast delivery on Tuesday morning to send her off with a full stomach.

It's culturally rich — which is the moat — but the trigger window is narrow (guests visit a few times a year, not every week), and retention per household is modest. That's the honest Tier B reality.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weakness:**

- **Narrow trigger window.** A household uses this 4–8 times a year. Low monthly active usage.
- Much of the logic overlaps with Rasoi (#1) — if you build Rasoi properly, "visitor mode" is just a toggle inside it.
- Hospitality norms vary wildly by region and community. A pan-India solution needs rules for Marwari hosts, Bengali hosts, South Indian hosts, Punjabi hosts — meaningful work for narrow payoff.
- "Guest is coming" is usually a last-minute trigger; users may not plan ahead enough to use the agent proactively.

**Path to promotion:**

- Fold into **Rasoi** as a visitor-mode toggle. It becomes a strong sub-feature of a Tier S product instead of a standalone.
- Frame as **Festival + Visitor orchestrator** — combine with Prasad (#11) and Wedding Week (#9) to address all "household surge" events. That broadens the trigger to ~20 events/year.
- Add **guest-preference memory** across visits ("Masi's second visit → agent remembers she liked the Surti dhokla place, auto-suggests it"). Turns one-shot planning into compounding memory.

---

## Target user (persona)

**"Rohini, 34, Bangalore, hosts her mother-in-law twice a year"** — dual-income family, 2BHK in Whitefield, her Jaipur-based MIL visits for 5–7 days at a time. Rohini feels genuine pressure to "get it right" — stocked kitchen, the right kind of sev, breakfast on time, daily sabzi variety. Currently juggles 3 WhatsApp chats with her husband, his mum, and the local kirana. Would happily outsource the whole thing to an agent that understands the norms.

---

## Architecture sketch

```
┌──────────────────────────────────┐
│  Visit Setup (WhatsApp)          │
│  - Guest identity + relation     │
│  - Dates + duration              │
│  - Dietary + preferences         │
│  - Regional context              │
└───────────────┬──────────────────┘
                │
                ▼
┌──────────────────────────────────┐
│  Hospitality Rule KB              │
│  - Regional norms per community  │
│  - Guest-etiquette constraints   │
│  - Special-dish suggestions       │
└───────────────┬──────────────────┘
                │
                ▼
┌──────────────────────────────────┐
│  Agent Planner                    │
│  - Day-by-day meal plan           │
│  - Restock list                   │
│  - "Special" touches              │
└───────────────┬──────────────────┘
                │
                ▼
┌─────────────┐    ┌───────────────┐
│ Instamart   │    │ Food MCP      │
│ MCP         │    │               │
│ bulk pre-   │    │ multi-meal    │
│ visit       │    │ during visit  │
└─────────────┘    └───────────────┘
```

---

## MCP tool usage

Both Swiggy Food and Instamart MCPs:

- Instamart `search_products` + `update_cart` + `checkout` — pre-visit bulk restock
- Food `search_restaurants` + `get_restaurant_menu` — find cuisine-matched places for guest's regional taste
- Food `place_food_order` + `track_food_order` — meals during the visit
- Instamart `update_cart` mid-visit — "we need more paneer, guest ate more than expected"

---

## The hard parts

### 1. Encoding hospitality norms across Indian communities

A Marwari host serves sweets first. A Bengali host serves mishti doi at the end. A Tam Brahm host won't serve onion to a traditional elder guest. Approach: build a small rule knowledge base for 8–10 major communities, each with 10–15 dinner-table rules. Let the user override. Seed the rules from published community cookbooks and a handful of interviews. Accept that coverage won't be perfect; make it clear the agent learns from user corrections.

### 2. "Extra for leftovers" quantity logic

Indian hosts buy 1.5x what they need. The agent has to do the same without feeling wasteful. Approach: a per-meal quantity multiplier that conditions on guest count + visit-day-number (Day 1 tends to have maximum food, Day 5 tapers). Pair with Zero-Waste Rasoi (#29) logic for the waste-reduction counter-pressure so you don't stock for a month.

### 3. "Special dish" moment

Every Indian visit has one "I made this for you" moment. The agent can't cook it, but it can scaffold the day: a special Instamart restock (good paneer, real saffron, fresh pudina), a Food order for a specific regional dish the host wouldn't normally order, a calendar nudge to the host ("tomorrow is the 'make it special' day"). Approach: pattern-match the guest profile (regional origin + age + relation) to a short "special-dish" suggestions list. User picks one.

---

## 4-week solo-dev demo plan

**Week 1 — Visit setup + rule KB**
- WhatsApp onboarding flow for visit context
- Hospitality rule KB seed for 4 communities (Punjabi, Gujarati, Bengali, South Indian Tam Brahm)
- Guest profile model

**Week 2 — Pre-visit Instamart restock**
- `search_products` for bulk staples
- Quantity logic based on visit duration + rules
- Confirm flow before checkout

**Week 3 — In-visit Food MCP orchestration**
- `search_restaurants` filtered by guest's regional cuisine
- Multi-meal plan across visit days
- Mid-visit dynamic adjustments ("guest is staying 2 extra days")

**Week 4 — Demo**
- Scripted 5-day visit scenario (MIL visiting a Bangalore household)
- Full Instamart + Food orchestration
- Special-dish moment highlighted in the video

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Visits per household per year | 4–8 (narrow) |
| Avg GMV per visit | ₹4,000–₹7,000 (Instamart + Food combined) |
| Retention | Active on visit weeks only; not daily. D90 ≥ 60% |
| Referral rate | Visiting guest often asks "how did you organise this?" — natural WoM trigger |
| Seasonal peak | Festival season (Oct–Jan) + summer holidays (May–Jun) |

---

## If you submit this instead of a Tier S idea

**"Isn't this just a Rasoi feature?"**
→ Yes, honestly. If you build Rasoi, visitor mode is a toggle. Submitting Visitor Chef as a standalone only makes sense if you're worried Rasoi is too broad to ship in 4 weeks and you want to scope down to a narrower, shippable slice. It's a hedged submission.

**"The trigger is too infrequent for meaningful monthly retention."**
→ True. The reframe is GMV-per-event, not DAU/MAU. A household using this 6 times a year generates ₹30,000+ in GMV, which is comparable to many "daily" products over the same period.

**"Hospitality norms vary too much to encode generally."**
→ Correct — perfect coverage is impossible. The product starts with 8 community profiles, explicit user overrides for every suggestion, and a "learn from correction" loop where the agent updates its rules per-household after 2–3 visits.

**"What if the user is non-religious or doesn't follow regional norms?"**
→ "Casual host" is a valid preset — skips the cultural rules layer entirely, just does quantity + restaurant planning. Users self-select at setup.

**"Distribution is unclear — how does someone find this?"**
→ Partnerships with joint-family-household WhatsApp communities, mummy-influencer Instagram (the "how to host MIL" content category is real), and the natural word-of-mouth when a guest notices the execution quality. Not viral, but concentrated.

**"Could overlap with Wedding Week (#9)?"**
→ Yes, at the edges. Wedding Week is a 7-day catered spike with bulk orders. Visitor Chef is a 3–7 day household-scale visit. Different quantities, different kitchen assumption (DIY-first vs catered-first). If you submit Visitor Chef, be clear on the scope to avoid reviewer confusion.
