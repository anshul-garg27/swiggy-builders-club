# 31 — Khaana Memories: Deep Dive

Tier B — 15/25. Emotional re-engagement product. Interesting, but a feature in drag.

---

## The one-sentence pitch

**Khaana Memories** is a nostalgia agent that mines your Swiggy order history and surfaces "you ordered this exactly five years ago today" moments, re-orderable in one tap, with small human stories attached to old favourites.

---

## The 90-second pitch

Every heavy Swiggy user has a five-year order trail. Somewhere in it is the biryani you ordered the night before your wedding, the khichdi from the week you were sick in college, the paani puri you shared with your now-ex. Nobody mines this. The Swiggy app surfaces "reorder from last week." It does not surface "reorder from this day, five years ago."

Khaana Memories is a small WhatsApp agent that sends one message a day: *"On this day in 2021, you ordered mutton biryani from Paradise, Hyderabad. Bring it back tonight?"* One tap re-orders. Over time it also lets you annotate old orders with a short note ("the night Rohit came over"), so the nostalgia compounds. On birthdays, anniversaries, and monsoon first-rains, it digs deeper and surfaces the dish you associated with that season.

It's a compound-memory product. The emotional hook is real — Spotify Wrapped proved this category — but the commercial signal is thin: most replay-orders are one-tap conversions of demand that would have existed anyway.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weaknesses:**

1. **"This is a feature, not an app."** Swiggy's own app already has "Reorder." Khaana Memories is a better-framed version of an existing button. The review team will immediately ask: why does this need a separate MCP developer to build?
2. **Demand cannibalisation.** A nostalgia nudge that converts an order the user was going to place anyway adds zero GMV. Swiggy cares about incremental orders.
3. **Distribution depends on Swiggy sharing history.** Order history is the most private data in the catalogue. The MCP server may or may not expose it richly.
4. **No hard engineering.** Memory graph is nice but not novel. No voice, no constraint solving, no multi-MCP chaining.

**What would promote it:**

- **Pair it with gifting.** "Send Rohit the biryani you two used to share" → cross-user, cross-payment. Now it's a social product, not a diary.
- **Add a cohort layer.** "This month in 2020, the average Bangalore user's top dish was X" — shared cultural memory, not just personal. Edges into "Wrapped" territory.
- **Festival-memory overlay.** Combine with Diwali/Eid dates. "Your family ordered 40 gulab jamuns last Diwali — do it again?" That's a real bulk-order trigger.

With either of those, this becomes Tier A.

---

## Target user (persona)

**"Arjun, 31, Bangalore"** — five-year Swiggy Gold user. Heavy foodie, 200+ orders/year, used to live in Hyderabad before moving to Bangalore. Misses the specific Paradise biryani. Scrolls Swiggy occasionally out of habit but doesn't actively search. Posts his food on Instagram. Would absolutely share a "5 years ago today" card if it hit his feelings right.

Not the user: the once-a-month orderer. There's not enough history to mine.

---

## Architecture sketch

```
┌───────────────────────────────────────────────────┐
│  User channel: WhatsApp (daily 6pm message)       │
└────────────────────┬──────────────────────────────┘
                     │
                     ▼
       ┌─────────────────────────────────┐
       │  Memory Curator (cron)          │
       │  - pulls today's date offsets   │
       │    (1y / 2y / 3y / 5y ago)      │
       │  - scores candidates            │
       └──────────┬──────────────────────┘
                  │
                  ▼
       ┌─────────────────────────────────┐
       │  Order History Store            │
       │  (Postgres, pulled from Food    │
       │   MCP get_orders + annotations) │
       └──────────┬──────────────────────┘
                  │
                  ▼
       ┌─────────────────────────────────┐
       │  Claude Sonnet 4.6              │
       │  - picks the best memory        │
       │  - writes the line of copy      │
       │  - checks restaurant still live │
       └──────────┬──────────────────────┘
                  │
                  ▼
       ┌─────────────────────────────────┐
       │  Food MCP                        │
       │  - search_restaurants            │
       │  - update_food_cart              │
       │  - place_food_order (on confirm) │
       └─────────────────────────────────┘
```

---

## MCP tool usage

**Swiggy Food MCP (only server needed):**

- `get_orders` — pull full history, run nightly delta
- `search_restaurants` — verify the old restaurant still exists + delivers to current pincode
- `get_restaurant_menu` — confirm the exact dish still on menu
- `update_food_cart` + `place_food_order` — one-tap reorder
- `track_food_order` — standard delivery updates

Single-server usage is the honest floor here. Attempting to force Instamart in (restock the ingredients of a memory?) feels contrived and weakens the pitch.

---

## The hard parts

### 1. Memory scoring — which old order is worth surfacing?

Not every order is a memory. The chicken wrap from an average Tuesday is not. The "ordered at 2am on Dec 31, ₹1800, 4 items" probably is. Need a scorer that weights: unusual time-of-day, unusual basket size, first-ever order of a dish, orders on date-anniversaries (birthday, marriage reg date, first-order anniversary), and long gaps since last reorder. Tune on a labelled seed set of the developer's own orders. A bad day-one notification ("you ordered aloo paratha, reorder?") kills the product in one push.

### 2. Restaurant-churn handling

Restaurants close. Menus change. A memory pointing at a closed restaurant is a broken promise. Nightly job revalidates the top 50 memory candidates per user via `search_restaurants` + `get_restaurant_menu`. When the original is dead, the agent has to choose: surface a nearby substitute ("Paradise closed on MG Road — try Bawarchi?") or skip silently. Silent skip is safer; substitute is better product but risks disappointing the user. Default to silent skip unless substitute has ≥0.9 embedding similarity.

### 3. Annotation capture without friction

The product compounds only if users attach notes to old orders ("Rohit's birthday"). Asking users to annotate is a drag. The trick: when the agent surfaces a memory, offer "remember why?" as a one-tap button. Thirty seconds of voice note → Claude summarises to a one-liner → stored as annotation. Now the *next* time this order resurfaces, the line of copy references the note. Compounding moat.

---

## 4-week solo-dev demo plan

**Week 1** — Food MCP auth + `get_orders` pull of developer's own history. Postgres schema: orders, annotations, memory_scores. Cron skeleton.

**Week 2** — Memory scorer v1. Label own history manually, tune weights. Daily WhatsApp message pipeline (WhatsApp Cloud API). "On this day X years ago" copy generation via Claude.

**Week 3** — One-tap reorder flow. Restaurant-alive validation. Annotation capture (voice note → Claude summary → store). Onboard 3 friends with ≥3y of Swiggy history.

**Week 4** — Demo video: real user gets a real 5-year-old memory, taps reorder, food arrives, reacts on camera. Write the follow-up annotation. Second-day video showing the annotation resurfacing.

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Daily message open rate | ≥40% (WhatsApp baseline) |
| Reorder CTR on memories | ≥8% (vs ~2% for generic reorder) |
| Incremental vs replacement orders | Honest unknown — need 8 weeks of cohort data |
| Annotation capture rate | ≥15% of surfaced memories |
| Eligible-user base | Users with 50+ orders over 2+ years |

---

## If you submit this instead of a Tier S idea

**"Why not just ship this as a feature in the Swiggy app?"**
→ Fair. Honest answer: this is a proof-of-concept a small team can build to show the *framing* works, then Swiggy integrates it as a native surface. I'd pitch it as a wedge, not a standalone business.

**"Where's the MCP depth?"**
→ Thin. One server, five tools. This scores 3 on MCP-depth at best.

**"Will users actually want nostalgia pushed at them?"**
→ Spotify Wrapped is 80M+ annual shares. BeReal's throwback feature retained heavily. Food has stronger emotional anchoring than music. The pattern generalises. But the failure mode — a creepy "we remember everything you ate" vibe — is real and needs careful copy.

**"Is this just a better-worded Reorder button?"**
→ Partially. The difference is curation and cadence. The daily cadence + one-at-a-time selection + annotation layer creates a different product experience than a list of past orders. But I won't pretend it's a moat.

**Recommendation:** if you have a stronger Tier S idea, pick that. If you specifically want to ship something fast and emotional, the gifting variant ("send Rohit the biryani you two used to share") is a materially stronger version — go there instead.
