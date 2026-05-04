# 15 — Watch Party Baba: Full Deep Dive

Every IPL match is a coordinated commerce event happening in 5M Indian WhatsApp groups. Today that coordination is a mess of "bhai, kya mangaye?" messages and one person texting the order in solo. Watch Party Baba turns the group itself into the agent.

---

## The one-sentence pitch

**Watch Party Baba** is a WhatsApp group bot that takes user-declared watch events — cricket, football, politics, film-release nights, big-final episodes — polls the group in Hinglish for food preferences during the natural window before the event, and places a single batched Food + Instamart order timed to arrive at kickoff with UPI split-links per person.

---

## The 90-second pitch

India has roughly 300 IPL matches worth of watch-party energy per year between IPL + World Cup + football final nights + big political election result evenings + big film release weekends. Each one looks the same: a WhatsApp group of 6-12 friends, 3 hours of scattered messages about who's coming and what to order, one volunteer ("bhai main kar deta hoon") who ends up placing the order and chasing UPI transfers until midnight.

Watch Party Baba replaces the volunteer. It's a bot you add to a WhatsApp group. Someone in the group declares an event — "IPL final tomorrow 7:30pm at Rohit's place, 8 of us" — and Baba takes over. Two hours before kickoff, it drops a message: "RCB v KKR in 2 hours. What's everyone eating? Reply with dish + quantity. I'll stop taking orders at 7:00pm." It parses Hinglish replies ("mujhe chicken biryani", "veg thali for me", "same as Arjun"), consolidates to one batched order from the optimal restaurant, confirms the total with the group, places the Food order + a single Instamart order for beverages/snacks, and sends per-person UPI links at checkout.

Crucially — and this is non-negotiable per the program guidelines — Watch Party Baba does not scrape match schedules. The event is user-declared. This is not a weakness; it is the right product shape. Friends deciding to watch together is the social primitive, and the bot respects that rather than pushing notifications based on scraped fixtures.

India has ~700M WhatsApp users, ~50M of them in group-watching behaviour during big events. Watch Party Baba's distribution is viral by construction: the bot executes in front of the group, every member sees it work, and the office-Slack-bot analogue for WhatsApp India is an open wedge.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Watch Party Baba scores |
|---|---|
| MCP composition | ✔ Food MCP primary, Instamart for beverages/snacks, chained on one event |
| Agent architecture | ✔ Multi-user group state machine + Hinglish preference aggregation + batch-optimisation |
| Hard sub-problem | ✔ Group NLU + UPI deep-link split + constraint-satisfying restaurant pick |
| Specific user | ✔ 20-30 friend groups in metro cities doing match-night orders |
| Distribution hypothesis | ✔ Viral per-group; each install sees 10+ members → exponential spread |
| Compounding usage | ✔ IPL season + World Cups + film nights = 20+ events/year per group |
| India-depth | ✔ Hinglish order parsing, WhatsApp-native, UPI split, cricket culture |
| Banned-list clean | ✔ No schedule scraping, no aggregation, just group-triggered orchestration |

Scored 19/25. Seasonal peak during cricket (March-May IPL, Oct-Nov World Cups) but the broader "events" framing carries it year-round.

---

## Target user (persona)

**"Rohit and his 'Pitch Report' WhatsApp group, Bengaluru."** Eight software engineers, mid-20s to early-30s, all from different parts of India now in Koramangala. They watch IPL together at whichever flat has the biggest TV. Every match night is the same pattern: the group chat erupts at 6pm, there's a vote on biryani vs pizza that takes 40 minutes, someone says "bhai I'll do the Swiggy" and then spends 15 minutes in DMs with the 8 of them collecting preferences, another 10 placing the order, and three days chasing ₹340 from the guy who always forgets to UPI.

Rohit is tired. He has volunteered 14 times this IPL season. He wants a bot. The group wants a bot. Nobody has gone and built it because every builder thinks of it as "just a group-ordering app" and misses that the product is the group, not the app.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                   WhatsApp Cloud API Webhook                   │
│   Group-scoped messages, bot mention detection                 │
└────────────┬─────────────────────────────────────────────────┘
             │
             ▼
     ┌──────────────────────────────────────────────────────┐
     │    Event Declaration Parser                           │
     │  User-declared (BANNED to scrape fixtures):           │
     │    "@Baba IPL final tomorrow 7:30pm at Rohit's 8 of us"│
     │    → {event: IPL_final, time: 2026-05-24 19:30, host: │
     │       Rohit, attendees_expected: 8,                   │
     │       location_pincode: 560034}                       │
     └────────────┬─────────────────────────────────────────┘
                  │
                  ▼
     ┌──────────────────────────────────────────────────────┐
     │    Group State Machine                                │
     │  Phases:                                              │
     │  IDLE → DECLARED → POLLING → CONSOLIDATING →          │
     │  CONFIRMING → ORDERING → DELIVERED → SPLITTING        │
     └────────────┬─────────────────────────────────────────┘
                  │
                  ▼
     ┌──────────────────────────────────────────────────────┐
     │    Hinglish Preference Parser                         │
     │  Ingests individual member messages during POLLING:   │
     │    "mujhe chicken biryani"     → {Arjun, biryani×1}   │
     │    "veg thali for me"          → {Meera, thali×1}     │
     │    "same as Arjun"             → {Rahul, biryani×1}   │
     │    "skip me"                   → {Kavya, none}        │
     │    "+1 extra biryani for Neha" → {Neha (guest),       │
     │                                   biryani×1}          │
     └────────────┬─────────────────────────────────────────┘
                  │
                  ▼
     ┌──────────────────────────────────────────────────────┐
     │    Restaurant Optimiser                               │
     │  Given N preferences → find restaurant(s) satisfying: │
     │    — all dishes available                             │
     │    — pincode deliverable                              │
     │    — budget constraint (group-set or default)         │
     │    — arrival time ≈ event start                       │
     │  Prefers 1 restaurant; falls back to 2 if no single   │
     │  restaurant covers both veg + non-veg cleanly         │
     └────────────┬─────────────────────────────────────────┘
                  │
          ┌───────┴───────┐
          ▼               ▼
  ┌───────────────┐  ┌───────────────┐
  │  Food MCP     │  │ Instamart MCP │
  │  (the meal)   │  │ (beverages,   │
  │               │  │  chips, ice)  │
  └───────┬───────┘  └───────┬───────┘
          │                  │
          └──────────┬───────┘
                     ▼
     ┌──────────────────────────────────────────────────────┐
     │    UPI Split Generator                                │
     │  Per-person amount calc (their items + share of      │
     │    delivery + share of Instamart beverages)           │
     │  Deep-link per person: upi://pay?pa=host@upi&am=340  │
     │  Posted into group as individual links tagged to each │
     │    WhatsApp member                                    │
     └──────────────────────────────────────────────────────┘
```

### Key components

**Event Declaration Parser.** A short LLM call that turns a free-text declaration into a structured event record. Rejects implicit events (the bot never guesses that "hey guys match tomorrow" means an IPL match — it asks "when? how many? whose place?"). The user-declared constraint is a feature: explicit events are consensual, scraped events are not.

**Group State Machine.** The product behaves differently depending on where the group is in the event lifecycle. IDLE accepts new events. POLLING accepts preference replies. CONFIRMING waits for a thumbs-up/HAAN before placing. Bot messages are terse and the state is always visible ("Poll closes at 19:00. 5 of 8 replied.").

**Hinglish Preference Parser.** The hard NLU piece. Real group-chat messages look like:

- "bhai mujhe same as last time"
- "yaar kuch bhi veg, spicy ho"
- "skip me, I'm late"
- "one extra biryani for Neha she's coming too"
- "dal makhani + 2 naan"

A fine-tuned smaller model or Claude Haiku with a focused prompt handles this. Confidence scoring gates the parse — low-confidence messages get a reply-question ("Arjun, you said 'same as last time' — did you mean chicken biryani like last Friday?") rather than a wrong-order bet.

**Restaurant Optimiser.** Given the aggregated preference list, searches Food MCP for restaurants that can fulfill. Preference for a single-restaurant order to minimise delivery fee. If veg/non-veg requirements conflict (common — veg-pure places don't do chicken), fall back to 2 orders coordinated. Budget is a group-set variable ("max ₹400/person") that filters early.

**UPI Split Generator.** This is a real production concern — Watch Party Baba needs per-person deep links that open the user's UPI app with correct amount pre-filled. Payee is the host (whoever placed the order); per-person amount = their items + equal share of delivery + equal share of shared Instamart. Deep link format: `upi://pay?pa=host@bank&am=340.50&tn=Baba-IPL-May24`. Posted into the group as individual mentions — `@Arjun, your share ₹340 [pay]`.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Find candidates matching aggregated cuisine + pincode + time |
| `get_restaurant_menu` | Confirm all requested dishes available |
| `search_menu` | For "find X" fallback queries ("find a place that does paneer lababdar") |
| `update_food_cart` | Build consolidated cart |
| `place_food_order` | Execute on HAAN from event host |
| `track_food_order` | Live ETA tracking, posted to group |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Beverages, snacks, ice, paper plates |
| `update_cart` | Build beverage-plus-snacks cart |
| `checkout` | Fire in parallel with Food order |
| `track_order` | Give group visibility on drinks ETA |

### Example chained flow for "IPL final tomorrow 7:30pm"

```
1. 18:05 day-of — Rohit: "@Baba IPL final today 7:30pm my place 8 of us"
2. Parser → {event, time, host: Rohit, attendees: 8, pincode: 560034}
3. State → DECLARED. Bot: "Got it. Poll opens at 17:30."
4. 17:30 — Bot: "RCB v KKR 7:30pm at Rohit's. What are you eating?
   Reply with dish. Poll closes 18:30. Skip = 'skip me'."
5. 17:30-18:30 — 8 group messages parsed:
   "chicken biryani" "biryani same" "veg thali" "skip"
   "paneer biryani + 1 butter naan" "biryani" "biryani" "skip"
6. Aggregated: 5 chicken biryani, 1 paneer biryani, 1 thali, 1 butter naan
7. Bot: "5 chicken biryani, 1 paneer biryani, 1 veg thali.
   Beverages: 4 cokes, 2 limca, ice. Total ~₹2,400 + ₹240 delivery.
   Reply HAAN Rohit to confirm."
8. Food MCP: search_restaurants for biryani places in 560034,
   ETA < 50min
9. Restaurant "Paradise Biryani" matches all items
10. update_food_cart, confirm unavailable-item fallbacks
11. Instamart MCP: parallel beverage cart
12. 18:34 — Rohit: "HAAN"
13. place_food_order + checkout fire in parallel
14. Bot: "Order placed. ETA 19:15 food, 19:10 beverages.
    Splits posted."
15. Per-person UPI links posted as individual mentions
16. 19:18 — food arrives. Bot: "Enjoy the match, bhai."
```

---

## The hard parts

### 1. Hinglish group-chat NLU

**Problem:** Preference messages are ambiguous, elliptical, and code-switched. Parsing "same as Arjun" requires group context; "kuch bhi veg spicy" requires inferring an actual dish.

**Approach:**
- Model: Claude Haiku with a structured output schema + few-shot examples covering 30 common message patterns
- Context buffer: last N order summaries per member for "same as last time" resolution
- Low-confidence fallback: bot asks clarification in-group rather than guessing
- Explicit escape hatch: "@Baba type-this-for-me: [menu]" lets a user circumvent the parser entirely

### 2. Group coordination state

**Problem:** Multiple members replying simultaneously, one member editing their order, another saying "actually I'm not coming", a guest joining late. Classic multi-user state with no transactional guarantees in WhatsApp.

**Approach:**
- Explicit poll window (opens at T-2h, closes at T-45m) so chaos is bounded in time
- Last-write-wins per member with an explicit edit syntax ("@Baba change mine to thali")
- CONFIRMING phase requires host to review the final list before anything fires
- "Add Neha" guest syntax handled separately ("+1 for Neha guest biryani") and surfaced in the split

### 3. UPI split-link generation

**Problem:** UPI deep-links have bank-specific quirks (PhonePe, GPay, Paytm handle `upi://pay` slightly differently; amount precision matters; some banks truncate long `tn` fields).

**Approach:**
- Strict payload format following NPCI UPI spec
- Per-app test matrix (PhonePe, GPay, Paytm, Cred, Amazon Pay) — manual test each
- Amount rounded to 2 decimals with explicit `.00`
- Compressed transaction note (`Baba-IPL-Event123`) to avoid truncation
- Fallback: post a plain-text amount + host UPI ID if deep-link fails

### 4. One-restaurant-satisfies-all constraint

**Problem:** Groups of 8 often have 2 vegetarians who need options. A biryani-only place leaves them out. A generalist place has worse biryani.

**Approach:**
- Optimiser prefers single-restaurant single-ETA for same-arrival
- If single restaurant fails the veg-non-veg test, cleanly splits into 2 restaurant orders with the constraint "same ETA window ±15 min"
- User-visible reasoning: "Paradise Biryani can't do your thali; adding Udupi Upahar for Meera's thali, same ETA"

### 5. Event time accuracy without scraping

**Problem:** Per program guidelines, we cannot scrape match schedules or fixture calendars.

**Approach:**
- User-declared events only — always
- Event time is part of the declaration ("7:30pm tomorrow"). The bot parses natural-language time into an ISO timestamp.
- Optionally, the host can attach a screenshot of their own calendar entry as a bot-visible confirmation. We do not fetch from any public fixture source.

---

## 4-week solo-dev demo plan

### Week 1 — WhatsApp bot + event parser

- [ ] WhatsApp Cloud API + group-scoped webhook
- [ ] Event declaration parser (Claude Haiku + structured schema)
- [ ] Group state machine skeleton
- [ ] "Add to group, declare event, bot acknowledges" happy path

### Week 2 — Preference polling + parser

- [ ] Poll opening/closing logic
- [ ] Hinglish parser for 30+ message patterns
- [ ] Last-write-wins edit semantics + "same as X" context resolution
- [ ] Consolidation output

### Week 3 — MCP execution + UPI split

- [ ] Food MCP + restaurant optimiser (1-restaurant preferred, 2-restaurant fallback)
- [ ] Instamart MCP for beverages
- [ ] Parallel order firing
- [ ] UPI split-link generation + per-member posts

### Week 4 — Real match demo

- [ ] Orchestrate a real IPL match night with Rohit's group
- [ ] Demo video showing full group flow from declaration to UPI splits
- [ ] Architecture one-pager
- [ ] Post-order chat-transcript PDF as audit artefact

### Stretch (post-acceptance)

- Office-team variant (work WhatsApp groups, Friday team lunch)
- College-hostel variant (bigger groups 15-40, dorm-floor orders)
- Event type expansion (political election nights, film-release nights, Oscar night)
- "Same as last match" one-tap re-order for recurring groups

---

## Naming & branding

- **Watch Party Baba** — Baba as the affectionate "wise uncle" framing; Watch Party for the universal use case. Hinglish-native, memorable, conversational.
- Tagline: *"Baba bolega, order lagega."* ("Baba decides, order fires.")
- Visual: chai cup + remote control + whistle emoji energy. Unapologetically playful.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Groups using Baba by Week 8 | 40 (target by focused cricket-community outreach) |
| Events per group per IPL season | 15-20 (matches + knockouts + finals) |
| Avg order ticket per event | ₹2,000–₹4,000 |
| UPI split completion rate | Target 85%+ within 24h |
| Parser accuracy on Hinglish preferences | Target 90%+ with clarification fallback |
| Retention | D-season-over-season ≥ 70% (groups rarely disband) |
| Off-IPL utility | Cricket World Cup + football finals + film nights + birthdays (~40 events/year/group) |

---

## What Swiggy gets from featuring this

- A B2C wedge into WhatsApp group commerce — a channel Swiggy doesn't natively own
- Per-group per-event order volume that dwarfs individual ordering
- A naturally viral product: every group that uses Baba exposes 8-12 members to it
- A highlight reel during IPL season — the bot in action on a live match night is a 30-sec marketing gold
- UPI split functionality that strengthens the "group ordering" narrative Swiggy's own example list already flags

---

## If Swiggy pushes back

**"Can't you just scrape fixture calendars?"**
→ No — and that's a design commitment, not a limitation. Per program banned-list: data scraping beyond API scope. Watch Party Baba is explicitly user-declared. The declaration is a 12-word message; it's not friction. It's consent — the group decides "we're watching this together", Baba doesn't push itself on them.

**"This is just group ordering, already on your own example list."**
→ The Swiggy example is "Group Ordering Slack/Teams bot" — office-coded, Slack/Teams native. Watch Party Baba is WhatsApp-native, event-triggered, Hinglish-native, and UPI-split integrated. The infrastructure overlap is maybe 30%. The product use case (friends watching a match) is a different market than office lunch coordination.

**"Seasonal — only IPL."**
→ IPL is 8 weeks. Add ICC tournaments (T20 World Cup, ODI World Cup) — 12 more weeks. Football finals (Champions League, FIFA, ISL) — another 6-10 weeks of use. Film-release Fridays (maybe 10 blockbuster releases/year), political event nights, Oscars, Friends rewatch groups. The event model generalises; cricket is the acquisition hook, not the ceiling.

**"Parser accuracy risk."**
→ 90%+ accuracy on focused patterns is achievable; the 10% gets a clarification round, not a wrong order. Bot never auto-guesses a dish on low-confidence parses — it asks. Worst-case UX is one extra message round-trip, not a wrong biryani.

**"UPI split compliance."**
→ Using official UPI deep-link standard per NPCI spec. Payee is always the human host (Rohit); Baba never takes money. Tested across 5 major UPI apps. If a particular member's bank app rejects the deep link, fallback to plain text with amount + host UPI ID. No payment-processor integration, no licensing complications.

**"What if one member dominates the order?"**
→ Explicit budget-per-person cap in the poll ("max ₹400/person"). Host can veto during the CONFIRMING phase. Group norms enforce themselves because every member sees the consolidated list before HAAN fires.
