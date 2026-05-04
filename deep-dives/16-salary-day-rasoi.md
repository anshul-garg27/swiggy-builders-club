# 16 — Salary Day Rasoi: Full Deep Dive

Middle-class Indian household cashflow is monthly-cyclical and brutally unforgiving. The first of the month is abundance; the 25th is dal-rice-only by necessity. No food app respects this rhythm. Salary Day Rasoi is the first that does.

---

## The one-sentence pitch

**Salary Day Rasoi** is a month-end cashflow-aware household commerce agent that infers your salary-credit day from order-history patterns (or accepts user-declaration), executes a bulk Instamart restock in the abundance window after payday, and switches Food/Instamart suggestions into frugal-mode in the last week of the month — a financial-literacy layer on top of Swiggy that respects how middle-class India actually spends.

---

## The 90-second pitch

Middle-class salaried India lives on a monthly cycle that retail doesn't acknowledge. Salary hits on the 1st (or 27th, or the last working day, depending on employer). For the first week there's abundance: orders cluster, big groceries arrive, Food deliveries spike. Around the 15th, spending moderates. By the 25th, the household is budget-conscious, often unconsciously — the user skips a Swiggy order they would have placed on the 5th, or switches from Starbucks to Nescafe without thinking about it. The 28th and 29th are dal-rice days by necessity. Then salary hits and the cycle resets.

Every food app treats this as noise. The user who ordered a ₹600 biryani on the 4th is the same user who typed "cheap dal" on the 27th, and the app responds to both as isolated queries with the same UX. No reminder that rent is due, no frugal-mode nudge, no "you've already spent ₹4,200 on Food this month, here are cheaper options that still taste good", no proactive bulk-buy on payday when the user could genuinely save ₹800 on ghee and atta.

Salary Day Rasoi is a household agent calibrated to this rhythm. It infers your salary day from order history (or you declare it in setup), and its behaviour changes across the month. On payday it suggests the high-value bulk Instamart restock you'd be doing anyway. Mid-month it's a neutral planner. Last-week it quietly switches to budget mode — frugal recipe suggestions, Instamart own-brand substitutes, smaller Food order sizes with same-restaurant loyalty for cashback. At month-end it shows a receipt: "October: ₹12,400 spent. You saved ₹1,900 vs September by bulk-buying on the 2nd."

Financial literacy is the angle that makes this the only idea on the list that reviewers haven't seen before. It positions Swiggy as an agent that respects middle-class economic reality, not just appetite.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Salary Day Rasoi scores |
|---|---|
| MCP composition | ✔ Food + Instamart with spend-aware routing |
| Agent architecture | ✔ Cashflow inference + temporal-cycle state machine + budget constraint solver |
| Hard sub-problem | ✔ Salary-day inference from order-history patterns without PII exposure |
| Specific user | ✔ Salaried middle-class Indian 25-50, especially dual-income households |
| Distribution hypothesis | ✔ Personal finance Twitter/YouTube, Zerodha Varsity crowd, office WhatsApp |
| Compounding usage | ✔ Monthly cycle forever; every payday reinforces the habit |
| India-depth | ✔ Understands Indian salary structure (monthly credit + rent cycle + festival advance) |
| Banned-list clean | ✔ No aggregation, no competitive benchmarks, single-platform spend analytics |

Scored 19/25. The weak axis is India-depth vs Rasoi/Ekadashi — the cashflow insight is India-resonant but not India-unique (though the specific spending rhythm is). The financial literacy positioning recovers the gap.

---

## Target user (persona)

**"Priya and Arjun, late 20s, dual-income Bangalore couple."** She's a UX designer, he's a backend engineer. Combined income ₹3.2 lakh/month. Rent ₹45,000. Home loan EMI ₹32,000. They live in a 2BHK in HSR Layout. Their Swiggy+Instamart combined spend is ₹22,000/month.

Their order pattern is textbook Indian millennial. First week of October: ₹2,400 bulk Instamart on the 2nd, four Food orders of ₹600-900 each, one weekend Dineout ₹2,800. Second week: steady, three Food orders. Third week: "trying to cook more this week" — two Instamart orders for vegetables. Fourth week: one Food order on Sunday, Priya's "haaye kyun ordered kiya", a small Instamart for milk-and-eggs. Then Nov 1: salary hits, Arjun orders a ₹750 biryani because "yaar relief", Priya does a ₹3,100 Instamart bulk run because "stock up before we blow it all".

They are not bad with money. They are financial-literate — Priya has an SIP, Arjun tracks expenses in a Notion. But no food app has ever shown them this pattern. If one did, and did it gently, they'd thank it. Salary Day Rasoi is for them.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                   Interface                                   │
│   WhatsApp chat (primary)    Monthly email receipt            │
└────────────┬─────────────────────────────────────────────────┘
             │
             ▼
     ┌──────────────────────────────────────────────────────┐
     │    Salary-Day Inferrer                                │
     │  Signal sources (ranked):                             │
     │    1. User declaration (if volunteered)               │
     │    2. Order-amount step-change inference              │
     │       (7-day moving avg spend vs trailing 30)         │
     │    3. Order-frequency step-change                     │
     │    4. "First of month" prior + dominant payroll date  │
     └──────────┬────────────────────────────────────────────┘
                │
                ▼
     ┌──────────────────────────────────────────────────────┐
     │    Monthly Cycle State Machine                        │
     │    Phases (dynamic, centred on salary day):           │
     │    ABUNDANCE  (day 0-4 after salary)                  │
     │    NEUTRAL    (day 5-18)                              │
     │    TIGHTENING (day 19-25)                             │
     │    FRUGAL     (day 26-salary)                         │
     └──────────┬────────────────────────────────────────────┘
                │
                ▼
     ┌──────────────────────────────────────────────────────┐
     │    Household Budget Profile                           │
     │    monthly_food_budget (user-set or inferred)         │
     │    monthly_grocery_budget                             │
     │    must-have protein/dairy SKUs (not flexible)        │
     │    flex-down tiers:                                   │
     │      restaurant-premium → restaurant-mid              │
     │      premium-SKU → Instamart-brand                    │
     │      meat-heavy day → veg day                         │
     └──────────┬────────────────────────────────────────────┘
                │
                ▼
     ┌──────────────────────────────────────────────────────┐
     │    Spend Tracker                                      │
     │  Running tally this month across Food + Instamart     │
     │  Via `get_orders` on both MCP servers                 │
     │  Surfaces: "₹8,900 spent of ₹15,000 budget, day 18"   │
     └──────────┬────────────────────────────────────────────┘
                │
          ┌─────┴─────────────────────────┐
          ▼                                ▼
  ┌───────────────────┐          ┌───────────────────┐
  │ ABUNDANCE: Bulk   │          │ FRUGAL: Budget    │
  │ Instamart restock │          │ filter on both    │
  │ auto-prompt on    │          │ servers           │
  │ salary day        │          │                    │
  └───────────────────┘          └───────────────────┘
                │                                │
                └────────────┬───────────────────┘
                             ▼
     ┌──────────────────────────────────────────────────────┐
     │    MCP Execution Layer                                │
     │    Food MCP   │   Instamart MCP                       │
     │    get_orders (cross-server for spend-analytics)      │
     └──────────────────────────────────────────────────────┘
                             │
                             ▼
     ┌──────────────────────────────────────────────────────┐
     │    Monthly Receipt Generator                          │
     │   End-of-cycle PDF: spend, categories, delta vs       │
     │   previous month, what the agent did to help          │
     └──────────────────────────────────────────────────────┘
```

### Key components

**Salary-Day Inferrer.** The hardest signal-engineering piece. We cannot read bank transactions; salary day must be inferred from Swiggy behaviour alone. Three observable patterns:

1. **Amount step-change**: 3-day average order amount jumps when salary hits ("I'll treat myself"). A simple change-point detector over the `get_orders` amount series identifies the shift.
2. **Frequency step-change**: orders/week drops markedly in the week before salary (compared to the monthly baseline) and rises after. Same change-point logic on order count.
3. **Weekday dominance**: salary credits mostly hit on 1st, 7th (last working day of prev month bundled with 1st), or 30th/31st. Prior-weight these dates.

Combined into a Bayesian-ish score with a confidence output. Low confidence → ask the user directly in onboarding. Never silent-assume when the data is thin.

**Monthly Cycle State Machine.** Instead of calendar date, uses days-since-salary as its clock. Phases:

- **ABUNDANCE** (days 0-4 after salary): bulk Instamart prompt, permissive Food suggestions
- **NEUTRAL** (days 5-18): normal agent behaviour, no opinion on budget
- **TIGHTENING** (days 19-25): subtle nudges ("you've used 78% of your food budget — want to cook 2 days this week?")
- **FRUGAL** (days 26-salary): active cheap-alternative surfacing, reduced-size order suggestions, ingredient-to-cook hand-offs over restaurant orders

**Household Budget Profile.** Explicit budget or inferred from 3 months of trailing spend. Crucially, not a rigid cap — a soft target. The agent never refuses to place an order; it shows the over-budget state gently ("this takes you ₹300 over. Proceed?").

**Spend Tracker.** Month-to-date across Food + Instamart by calling `get_orders` on both servers. Categorises by meal type (dinner out, groceries, breakfast, treats). Surfaces as a simple WhatsApp-ready summary on demand and in weekly digests.

**ABUNDANCE bulk restock.** On salary-day +1, the agent surfaces a pre-built Instamart restock based on trailing 3-month consumption — staples (atta, rice, dal, ghee, oil), household (detergent, soap), user-specific (their actual preferred brands). One-tap confirms.

**FRUGAL filter.** When in FRUGAL phase, Food MCP searches bias toward ≤₹400 orders, ≥4.0 rating restaurants, no premium-cuisine suggestions. Instamart surfaces own-brand alternatives ("Instamart Select atta ₹180 vs Ashirvaad ₹220 — save ₹40"). The framing is matter-of-fact, not preachy.

**Monthly Receipt.** End-of-cycle artefact. A 2-page PDF or WhatsApp card: "October — ₹18,240 spent, ₹19,000 budget. 42 orders, avg ₹434. Best decision: salary-day bulk saved ₹640. Tough week: 22-25 at ₹320 over budget. Agent suggestion for Nov: shift one weekend Food to cook-at-home." Shareable — financial literacy is share-worthy content.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `get_orders` | Spend-tracker running total + salary-day inference |
| `search_restaurants` | Price-filtered in FRUGAL phase, open in others |
| `get_restaurant_menu` | For mid-phase menu browsing |
| `search_menu` | Frugal-menu search ("thali", "combo", "value") in FRUGAL |
| `update_food_cart` | Build cart |
| `place_food_order` | Execute after confirmation |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Bulk-restock list compilation; own-brand alt surfacing |
| `get_orders` | Grocery spend tracker |
| `update_cart` | ABUNDANCE-phase bulk cart |
| `checkout` | Fire after user confirms bulk restock |
| `track_order` | Standard delivery tracking |

### Example chained flow for "salary day bulk restock"

```
1. Salary-day inferrer: user's salary hits on the 1st (high confidence)
2. Nov 1 morning — state machine transitions → ABUNDANCE
3. Agent compiles bulk restock from 3-month consumption history:
   - Instamart MCP: get_orders for trailing 90 days
   - Aggregate: "atta 5kg/month, dal 1.2kg/week, ghee 500g/month, ..."
   - Current pantry: inferred from days since last order per category
4. Instamart MCP: search_products for each category, picking user's
   historically preferred brand (Ashirvaad atta, etc.)
5. update_cart → 14 items, total ₹3,240 estimated
6. WhatsApp prompt 10am Nov 1:
   "Payday. Your monthly restock (same as Oct 2nd):
    14 items, ₹3,240. This pattern saved you ₹580 last month
    vs small-orders spread. Fire? [HAAN / EDIT / SKIP]"
7. User: HAAN
8. checkout → Instamart order fires
9. Confirmation + delivery ETA + "Have a great month"
10. State machine enters NEUTRAL after day 4
```

### Example flow for FRUGAL-phase dinner

```
1. Day 27 of cycle — state = FRUGAL
2. User: "dinner kya karein"
3. Agent responds with budget-aware framing:
   "Budget this month: ₹1,100 left for 3 more days.
    Suggested:
    (a) Cook sabzi + roti at home (you have atta, onions,
        potatoes from Instamart Nov 1 bulk). 20 min.
    (b) Food: Biryani Blues combo ₹320 (vs your usual
        ₹520 Paradise order — same taste tier)
    (c) Food: 3 thali restaurants under ₹280. [view]
    Which?"
4. User picks (b)
5. Food MCP: place_food_order for the combo
6. Tracker updates. Agent logs: "saved ₹200 vs usual order"
```

---

## The hard parts

### 1. Salary-day inference accuracy

**Problem:** Getting salary day wrong means ABUNDANCE fires on the wrong day, which is worse than firing never. User trust evaporates.

**Approach:**
- Three-signal combination (amount, frequency, weekday prior) + Bayesian confidence
- Honest UX: only auto-infer above 80% confidence; below, ask ("we see your orders shift around the 1st — is that your salary day?")
- User-override always wins
- Re-validate monthly: if inferred day stops matching observed pattern (job change), drop back to ask mode

### 2. Privacy / financial-data sensitivity

**Problem:** Inferring cashflow from order history is one step short of bank-account data. Users are rightly cautious.

**Approach:**
- Never call bank APIs. Only Swiggy-visible data used.
- Salary day is "payroll day" inference, never an amount
- Monthly receipt stays local to the user — not shared, not sold, not used for ad targeting
- Explicit opt-in to the cashflow features during setup; user can run Salary Day Rasoi in "neutral planner mode" without the cycle-awareness turned on
- Privacy statement stated prominently in tech-stack field of the Builders Club application

### 3. FRUGAL without preaching

**Problem:** A nagging agent that says "don't order biryani on the 28th" is a product nobody uses. Budget nudges must feel like useful information, not judgment.

**Approach:**
- Reframe budget signals as information, not restriction ("you've used 78% of your budget")
- Never refuse or gate an order. Always surface alternatives without blocking.
- Tone calibrated in voice: matter-of-fact, not preachy. Hinglish helps here ("bhai ye combo sasta hai similar taste" vs "you should choose the cheaper option")
- User can disable budget nudges entirely in a single tap; nudges return next month unless permanently off

### 4. Bulk-restock accuracy

**Problem:** ABUNDANCE bulk restock suggesting 2kg ghee when the household already has 1kg is annoying and over-spends the exact money we're supposed to protect.

**Approach:**
- Pantry-state inference from order history — how many days since last atta order, vs typical consumption rate
- Explicit "skip this item" edit in the prompt
- 24-hour cancellation window after order fires (align with Swiggy's own refund policy)
- Conservative first month — agent suggests half the fully-historical restock; grows confidence as user trust grows

### 5. Irregular-salary users

**Problem:** Freelancers, gig workers, commission-based sales folks don't have a single monthly credit day. Their cashflow is lumpy.

**Approach:**
- Inferrer detects multi-modal order patterns → flags as irregular → turns off cycle automation, keeps the spend-tracker and FRUGAL-mode features user-activatable
- Optional user-declared "income events" for freelancers who want to trigger ABUNDANCE manually when a big invoice clears
- This segment is explicitly v2 — v1 targets salaried households where the signal is clean

---

## 4-week solo-dev demo plan

### Week 1 — Salary-day inference + spend tracking

- [ ] Seed test data (synthetic 6-month order histories for 5 personas)
- [ ] Change-point detector + Bayesian salary-day classifier
- [ ] `get_orders` integration across both servers
- [ ] Unified spend tracker

### Week 2 — State machine + ABUNDANCE

- [ ] Monthly cycle state machine
- [ ] Bulk-restock compiler from 3-month consumption
- [ ] ABUNDANCE WhatsApp prompt with HAAN/EDIT/SKIP
- [ ] Single-user end-to-end ABUNDANCE dry run

### Week 3 — FRUGAL mode + budget profile

- [ ] Household budget profile onboarding
- [ ] FRUGAL filter on Food + Instamart
- [ ] Own-brand alt surfacer on Instamart
- [ ] TIGHTENING gentle nudges

### Week 4 — Monthly receipt + demo video

- [ ] PDF + WhatsApp-card end-of-month receipt
- [ ] Privacy copy + setup flow with opt-in
- [ ] Demo video: Priya's full month, salary day fires, FRUGAL kicks in day 26, receipt lands day 31
- [ ] Architecture one-pager

### Stretch (post-acceptance)

- Joint-account household with two salary earners
- "Big bill coming up" mode (school fees, EMI, car service) that temporarily tightens budget
- Festival-advance integration (many Indian employers give ₹5-10K festival advance — ABUNDANCE window captures it)
- Integration with Zerodha Varsity / INDmoney for combined financial-literacy story

---

## Naming & branding

- **Salary Day Rasoi** — the name does the work. "Rasoi" is kitchen, "Salary Day" is the one sentence every middle-class Indian viscerally understands. No explanation needed.
- Tagline: *"Pehli tareekh se aakhri tak, Rasoi hai saath."* ("From the first of the month to the last, Rasoi is with you.")
- Visual: calendar-first-of-month bold, rupee-gradient accent, warm brown kitchen palette. Not spreadsheet-coded; household-coded.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Active users by Week 8 | 120 (salaried middle-class, dual-income segment) |
| Salary-day inference accuracy | Target 85%+ high-confidence after 60 days of data |
| ABUNDANCE bulk-restock conversion | Target 55%+ HAAN rate |
| Avg monthly spend visible to agent | ₹12,000-₹25,000 per household |
| Claimed month-over-month savings | Target 8-12% on same-baseline households |
| Retention | D60 ≥ 70% (every payday re-anchors the relationship) |
| Distribution | Personal finance Twitter, Zerodha Varsity audience, office WhatsApp |

---

## What Swiggy gets from featuring this

- Positioning win: Swiggy as a financial-literacy-aware platform, not just a delivery app
- Higher-trust relationship unlocks long-term wallet share from the segment that is price-sensitive on the 27th and impulse-buys on the 2nd
- A reel that a Zerodha/Groww audience would share: "this food app knows when I'm broke and doesn't judge"
- Higher Instamart bulk-order volume concentrated on salary days — better logistics predictability for Swiggy's dark-store operations
- A distribution channel (personal finance creators) Swiggy hasn't tapped before

---

## If Swiggy pushes back

**"We don't want to be a finance app."**
→ Neither do we. Salary Day Rasoi is a food agent that happens to respect cashflow. The financial literacy is a positioning layer on the user-facing copy; under the hood it's Food + Instamart MCP with a spend-tracker and a phase-aware suggestion layer. No accounting, no tax, no investment advice. Just food + timing + respect.

**"Inferring salary is creepy."**
→ Explicit opt-in during setup. "Run in cycle-aware mode or neutral mode — your choice." Most users volunteer their salary day when shown the value ("we'll prompt your bulk restock and protect your budget last week — when's payday?"). The inference is a fallback for users who didn't declare, and it's always surfaced as "we think your payday is the 1st — correct?" never silent.

**"What if you trigger ABUNDANCE on the wrong day?"**
→ Bulk-restock prompt is always gated by user HAAN. No silent firing. First-month conservative restocks keep stakes low while inference calibrates. 24-hour cancellation aligned with Swiggy's refund policy. Worst case is an unused bulk order — same as the user ordering themselves by accident, and infrequent.

**"Narrow to salaried users."**
→ Honest admission: v1 targets ~60M urban salaried households. Large market, well-defined, under-served by current food apps. v2 opens to irregular-income users via manual-trigger ABUNDANCE and a separate interaction shape. The wedge is salaried because the signal is clean there; the expansion is natural.

**"Tone risk — preachy about budgets."**
→ Explicit product decision: never refuse, never gate, always surface alternatives without moralising. Budget signals are information, not restriction. User can disable nudges in one tap. Hinglish copy tested for warmth before shipping.

**"Why not just show spend analytics in the Swiggy app?"**
→ Because analytics aren't action. A "you spent ₹18,000 this month" banner doesn't change anyone's behaviour. An agent that pre-emptively plans your bulk restock on payday and quietly surfaces ₹280 thali alternatives on day 27 does. The product is the intervention, not the data.

**"Is financial-literacy framing a real hook or just copy?"**
→ Real hook. India's personal finance creator ecosystem is 30M+ engaged (Zerodha Varsity, Ankur Warikoo, CA Rachana Ranade, Pranjal Kamra). None of them have a food partnership. Salary Day Rasoi is the first product that gives them a genuine crossover story. One creator endorsement is worth six months of paid growth.
