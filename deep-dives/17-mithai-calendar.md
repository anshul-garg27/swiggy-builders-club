# 17 — Mithai Calendar: Full Deep Dive

The festive bulk-gifting coordinator. The hard idea that nobody builds because multi-address logistics is brutal — which is exactly why Swiggy should want it.

---

## The one-sentence pitch

**Mithai Calendar** is a festive gifting agent that takes one input ("50 Diwali hampers for my relatives") and orchestrates a staged multi-address rollout across Swiggy Instamart and Swiggy Food — respecting each recipient's city, dietary profile, deliverable window, and the sender's budget — turning a two-week annual nightmare into a single approved plan.

---

## The 90-second pitch

Diwali, Rakhi, Bhai Dooj, Eid, Christmas. Every Indian family with a business, a joint extended family, or professional obligations sends 20–100 gift packages in a 10-day window. The current workflow is: a spreadsheet, three WhatsApp groups, a cousin in Delhi who "handles that side," a mithai shop owner on speed dial, and three frantic evenings of driving between two shops because the one you liked ran out of kaju katli.

Mithai Calendar replaces that with an agent that owns the gift list as a durable artifact. You upload last year's recipient list once. The agent knows Ramesh uncle in Pune prefers no-sugar options because he's diabetic, the Agarwal family in Indore is strictly Jain, and the Bangalore office deserves a premium hamper because they closed the deal. On October 10, you say "plan Diwali." On October 28, 50 different hampers arrive at 50 different doorsteps, each one right.

Under the hood it's a constraint-satisfaction problem over multiple Swiggy catalogs, staggered over a delivery calendar, with per-recipient personalisation. It's not a single-order app dressed up for festivals — it's a logistics agent for one human running a small private distribution operation.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Mithai Calendar scores |
|---|---|
| MCP composition | ✔ Instamart + Food chained per-recipient, fan-out pattern |
| Agent architecture | ✔ Recipient graph + per-city planner + staged executor |
| Hard sub-problem | ✔ 50 concurrent carts, staggered scheduling, rollback on failure |
| Specific user | ✔ The household's "gift-in-charge" — usually the wife/eldest daughter-in-law |
| Distribution hypothesis | ✔ Seasonal viral (Rakhi → siblings share → Diwali) |
| Compounding usage | ✔ Rakhi, Bhai Dooj, Diwali, New Year, Eid, Christmas — 6+ events/year |
| India-depth | ✔ Regional mithai preferences + Jain/diabetic/veg rules + city-specific delivery |
| Banned-list clean | ✔ Pure orchestration; Swiggy-native catalogs only |

---

## Target user (persona)

**"Ritu bhabhi, 41, Jaipur"** — runs the home side of a mid-sized family jewellery business. Diwali means 60 hampers: 18 relatives across five cities, 22 regular clients, 12 staff homes, 8 local politicos and suppliers. Last year she made a spreadsheet in May, started ordering in early October, ran out of the good kaju katli twice, forgot the Bangalore cousin entirely, and spent ₹11,000 on last-minute porter runs. She doesn't want a discount. She wants the whole thing *handled*.

Secondary persona: **"Arjun, 34, Gurgaon marketing lead"** — 35 client hampers annually. Has a budget of ₹70,000 and a strict compliance policy (each hamper ≤ ₹2,000 per gifting-law guidance). Today he offloads it to his EA; next year his EA could offload it to Mithai Calendar.

---

## Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                   User Channels                                 │
│   Web dashboard (primary)           WhatsApp (approvals)        │
└─────────────────┬────────────────────────┬────────────────────┘
                  │                        │
                  ▼                        ▼
       ┌──────────────────────────────────────────────┐
       │         Recipient Graph                       │
       │  Postgres: people, addresses, preferences     │
       │  CSV import + year-over-year enrichment       │
       │  Per-recipient: city, pincode, dietary, tier  │
       └──────────────────┬───────────────────────────┘
                          │
                          ▼
       ┌──────────────────────────────────────────────┐
       │         Planner Agent (Claude Sonnet 4.6)     │
       │  Input: event + budget + recipient list       │
       │  Output: 50-row hamper manifest               │
       │  ├─ hamper composition                        │
       │  ├─ source MCP (Food vs Instamart per city)   │
       │  ├─ delivery window per pincode               │
       │  └─ per-recipient note text                   │
       └──────────────────┬───────────────────────────┘
                          │
                          ▼
       ┌──────────────────────────────────────────────┐
       │         Approval Gate (human)                  │
       │  Web UI: review manifest, edit, approve        │
       │  Dry-run cost estimate across all 50           │
       └──────────────────┬───────────────────────────┘
                          │
                          ▼
       ┌──────────────────────────────────────────────┐
       │         Staged Executor (workflow engine)      │
       │  Temporal / Inngest: one durable workflow     │
       │  ├─ fan-out: 50 parallel order sagas           │
       │  ├─ per-saga: prepare → confirm → place → track│
       │  ├─ retry + rollback on per-saga failure       │
       │  └─ progress dashboard + SMS alerts            │
       └──────────────────┬───────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
   ┌────────────┐  ┌────────────┐  ┌────────────┐
   │ Swiggy     │  │ Swiggy     │  │ City       │
   │ Food MCP   │  │ Instamart  │  │ Deliver-   │
   │ (mithai    │  │ MCP        │  │ ability    │
   │  shops)    │  │ (packaged  │  │ checker    │
   │            │  │  gifts)    │  │            │
   └────────────┘  └────────────┘  └────────────┘
```

### Key components

**Recipient Graph.** The durable asset. Each recipient is a row: name, relationship, pincode, address, preferred mithai or fallback category, dietary flags (Jain, diabetic, veg/non-veg is not a mithai concern but matters for savoury hampers), gift tier (A/B/C corresponding to ₹ budget band), notes ("ask about his daughter's wedding"). Enriched year over year.

**Planner Agent.** A single Claude Sonnet 4.6 reasoning pass. Given the event ("Diwali"), the budget envelope, and the recipient list, produces a manifest — one row per recipient with a proposed hamper composition and the source MCP server for each. A Jaipur relative gets a Food-MCP order from a local kandoi; a remote cousin in a Tier-3 town where Swiggy Food mithai coverage is thin gets an Instamart-MCP packaged gift box.

**Approval Gate.** The most important non-technical component. No orders are placed without an explicit human approval of the manifest. The user can edit any row (swap hamper, bump tier, remove recipient). The gate exists because 50 orders placed wrong is 50 phone calls worth of damage.

**Staged Executor.** A durable workflow engine (Temporal or Inngest). One parent workflow spawns 50 child sagas. Each saga is: create cart → verify deliverability → confirm → place order → track. Sagas are independent — if the Chennai delivery can't be fulfilled today, that saga rolls forward to tomorrow's window without blocking the other 49. The workflow is durable so a crash resumes where it left off.

**Deliverability Checker.** Swiggy's coverage is not uniform. Before the planner commits to "Food MCP for recipient in Ratlam," the checker queries current deliverability via `search_restaurants` with the recipient's pincode. If nothing acceptable is returned, it falls back to Instamart or flags the recipient as "needs manual handling."

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Per-recipient city: find mithai shops matching tier + cuisine |
| `get_restaurant_menu` | Filter items by dietary rules (no-sugar, Jain, eggless) |
| `update_food_cart` | Compose hamper as a multi-item cart |
| `place_food_order` | Execute post-approval, one call per recipient |
| `track_food_order` | Per-saga delivery monitoring |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Packaged gift hampers, dry fruits, premium chocolates for remote cities |
| `update_cart` | Build per-recipient cart with the correct delivery address |
| `checkout` | Fan-out call, once per recipient-saga |
| `track_order` | Delivery confirmation loop |

### Example chained flow for Diwali rollout (3 of 50 recipients shown)

```
1. User approves manifest on Oct 25. Target delivery: Oct 28–30 staggered.

2. Saga: Ramesh uncle, Pune, diabetic, Tier A (₹2,000)
   → Food MCP: search_restaurants(pincode=411001, q="mithai premium")
   → get_restaurant_menu filter: no-sugar OR sugarfree keywords
   → update_food_cart: 500g sugar-free kaju katli + 250g dry-fruit laddoo
   → scheduled delivery: Oct 28 evening window
   → place_food_order on Oct 28 at 3pm, track_food_order until delivered

3. Saga: Agarwal family, Indore, Jain, Tier A (₹2,000)
   → Food MCP: search_restaurants(pincode=452001, q="jain mithai")
   → get_restaurant_menu filter: no onion/garlic/root veg flag
   → Composition: 500g mawa barfi + 250g chakli + 250g mathri
   → Note: "Jai Jinendra. From the Sharma family."
   → place_food_order on Oct 29

4. Saga: Menon cousin, Kochi, non-mithai-region, Tier B (₹1,200)
   → Food MCP returns thin coverage for traditional mithai
   → Fallback: Instamart MCP
   → search_products(q="diwali gift hamper premium", pincode=682001)
   → update_cart: packaged dry-fruit box + chocolate assortment
   → checkout on Oct 28

5. Parent workflow dashboard shows 50 sagas: 47 green, 2 yellow (delivery
   window unavailable, rescheduled), 1 red (pincode uncovered, flagged for
   manual). User gets WhatsApp: "Diwali rollout: 47/50 delivered. 2 in
   transit. 1 needs your input — tap to resolve."
```

---

## The hard parts

### 1. Fan-out to 50 concurrent carts without losing state

**Problem:** MCP clients are stateful per session. Running 50 independent carts simultaneously is not a single-session operation. A naive loop is fragile: rate limits, partial failures, half-placed orders, orphaned carts.

**Approach:**
- Use a durable workflow engine (Temporal). Each recipient is a saga with checkpoints.
- Each saga holds its own MCP session handle.
- Idempotency keys on every order to prevent double-placement on retry.
- Parent workflow collects results; failed sagas flagged, never silently dropped.

### 2. Per-recipient dietary and cultural personalisation

**Problem:** A Jain Gujarati family in Indore and a Bengali family in Kolkata want fundamentally different hampers. A generic "premium hamper" is the lazy answer that makes gifts feel impersonal.

**Approach:**
- Recipient graph carries dietary + regional tags.
- Prompt library per region: Gujarati → soan papdi + mohanthal; Bengali → sandesh + mishti doi; Punjabi → pinni + besan laddoo; Marathi → modak + chikki.
- Jain hard filter: no onion/garlic/root-veg, no honey by some traditions.
- Diabetic filter: sugar-free variants with explicit keyword check on menu items.

### 3. Staged delivery calendar under real-world fulfilment constraints

**Problem:** 50 orders placed at once would arrive in one chaotic same-day blob. Some recipients prefer evening; some addresses (office complexes) only accept 10am–5pm. Festivals have surge pricing and delivery-partner scarcity.

**Approach:**
- Manifest includes a preferred delivery window per recipient (learned or user-set).
- Sagas are not placed simultaneously; they're scheduled against a per-pincode delivery queue.
- Surge-aware: the planner flags "pricing 1.4× of estimate" before executing and asks for re-approval on the delta.

### 4. Partial-failure recovery without burning money

**Problem:** A saga that places the order then loses network before recording success is the worst case: money moved, app doesn't know it. Repeat = duplicate order.

**Approach:**
- Every `place_food_order` call uses an idempotency key derived from (recipient-id, event-id, attempt-nonce).
- Post-failure recovery does a `get_orders` query to verify state before retrying.
- The audit log is append-only; every tool call recorded with request + response.

### 5. The recipient-list cold start

**Problem:** The first year, the user has no recipient graph. Manual entry of 50 addresses is the friction that kills adoption.

**Approach:**
- CSV import from last year's gifting-Excel (almost every user has one).
- Google Contacts import with address enrichment.
- Progressive capture: send the first 10 gifts with minimal data, refine the graph as you go.

---

## 4-week solo-dev demo plan

### Week 1 — Foundation + recipient graph

- [ ] Next.js app on Vercel (`mithaicalendar.in`)
- [ ] Postgres schema: recipients, events, hampers, sagas
- [ ] CSV import + Google Contacts OAuth
- [ ] Swiggy OAuth redirect URI wired (non-localhost)
- [ ] Temporal Cloud workspace provisioned (free tier)

### Week 2 — Planner + approval UI

- [ ] Claude Sonnet 4.6 planner call: recipient-list → manifest
- [ ] Manifest rendered as editable table in Next.js
- [ ] Per-row swap, budget rebalance, dietary tag editor
- [ ] Dry-run cost estimate across all recipients

### Week 3 — Staged executor + MCP integration

- [ ] Temporal workflow: parent + per-recipient saga
- [ ] Swiggy Food MCP connected, first real single-order saga
- [ ] Swiggy Instamart MCP connected, fallback logic
- [ ] Idempotency keys, retry policy, audit log

### Week 4 — Real 10-recipient rollout + demo video

- [ ] Execute a live 10-recipient Rakhi or pre-Diwali test (real money, real addresses, real recipients who consented)
- [ ] Dashboard showing 10 concurrent sagas progressing
- [ ] Demo video: user approves manifest → watches 10 hampers deliver across 6 cities
- [ ] Architecture one-pager

### Stretch (v2)

- Multi-year recipient CRM with relationship notes
- Corporate edition (HR runs Diwali gifting for employees)
- Auto-regional personalisation via menu-item embeddings per pincode

---

## Naming & branding

- **Mithai Calendar** — pairs the emotionally warm ("mithai" = sweets, universally Indian) with the pragmatic ("calendar" = this is a planning tool).
- Tagline candidate: *"One list. All year. Every celebration."*
- Never position this as "gift-hamper e-commerce." Position it as a *personal festive operations assistant*.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target power-user segment | Households + small-business owners gifting 20+ annually |
| Orders/user/year | 60–120 across all events (Rakhi 10, Bhai Dooj 5, Diwali 50, Eid/Christmas/NY 20) |
| AOV per recipient hamper | ₹800–₹2,500 depending on tier |
| Expected seasonality | 60% of volume in Oct–Nov Diwali window |
| Retention hypothesis | Y2 return rate ≥ 85% (the graph is the lock-in) |
| Monetisation posture | Zero markup during program; premium tier later for corporate edition |

---

## What Swiggy gets from featuring this

- A very high per-user annualised AOV on a user cohort Swiggy doesn't currently serve well (bulk-gift buyers go offline today).
- A seasonal demand smoothing tool: converting frantic Oct-26-to-29 scramble orders into a planned Oct-10-to-30 staggered sequence helps Swiggy's own capacity planning.
- Unlocks a genuinely new use-case category: "Swiggy as a private distribution operator."
- A beautiful marketing reel: one mother in Jaipur, 50 doorsteps lighting up across India on Diwali evening, all powered by one approval tap.

---

## If Swiggy pushes back

**"This is a CRM, not a Swiggy use-case."**
→ The CRM is the input surface. The engineering is fan-out across two Swiggy MCPs with staged fulfilment — exactly the multi-MCP composition your rubric rewards. Without Swiggy's catalogs this is a spreadsheet.

**"Too niche — only works at festival season."**
→ Rakhi (Aug), Diwali (Oct–Nov), Bhai Dooj (Nov), Christmas (Dec), New Year (Jan), Eid (varies), Ganesh Chaturthi (Aug–Sep), Holi (Mar), Onam (Aug–Sep). The Indian calendar has a festival every 4–6 weeks. Plus birthdays, anniversaries, death anniversaries, weddings. The feature surface is "bulk gifting any time."

**"What if a recipient hates the hamper?"**
→ The manifest-approval step puts the user in the loop. The agent does not pick without explicit sign-off. Post-delivery, the recipient-graph annotation ("Pune uncle didn't love last year's kaju katli, try mawa barfi") closes the feedback loop for Year 2.

**"Risk of 50 bad orders in a failure mode."**
→ Exactly why each recipient is an independent saga with its own idempotency key. A global failure can't happen; the worst case is one saga stuck in yellow awaiting user input.
