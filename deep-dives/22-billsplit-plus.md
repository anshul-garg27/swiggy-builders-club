# 22 — BillSplit++: Full Deep Dive

The two-act restaurant agent. Act I — before you arrive, it handles booking and learns what everyone wants. Act II — after the bill arrives, it OCRs it and splits fairly, per-item, per-person, tax and tip properly distributed. The hard part is stitching Act I to Act II so the same preference-sampling becomes the split context.

---

## The one-sentence pitch

**BillSplit++** is a Dineout group-dinner agent that handles a restaurant visit end-to-end — samples everyone's preferences on WhatsApp two days before, books the right table, pre-filters the menu for dietary rules, and after dinner OCRs a phone-camera photo of the final bill, splits it per-item by who actually ate what, computes fair tax/service/tip distribution, and sends UPI deep-links to each person for their exact amount.

---

## The 90-second pitch

Group dinners at Indian restaurants fall apart in two places. The first is before you arrive — the founder's birthday dinner for 8, one vegan, one diabetic, two who can't eat eggplant, the host who's been to this restaurant once and doesn't know if they have enough veg mains. The group WhatsApp becomes 80 messages of "can we go to that place near HSR," three dropped menus, and a booking made at 5:40pm for 7:30pm after the restaurant confirmed over phone.

The second is after the bill arrives — eight people, a ₹12,400 bill with 18% GST and a 10% service charge, the veg members paid ₹800 while the non-veg one ordered the ₹2,200 seafood platter, and everyone stares at the bill until someone says "just ₹1,550 each" and the non-drinkers quietly seethe.

BillSplit++ owns both acts. Pre-dinner: it runs a lightweight preference-sampling poll on the group WhatsApp, picks a restaurant via Dineout MCP that matches everyone's constraints and budget, books the table, and pre-filters the menu so at the table everyone knows what's safe to order. Post-dinner: the host takes one photo of the printed bill, the agent OCRs it, lines up each item with who ate it (using the pre-sampled ordering), computes the fair split including tax and tip, and sends UPI payment links per person.

Under the hood: Dineout MCP for booking, a multimodal OCR pipeline for bills, and a pairing engine that stitches Act I's "who said they wanted what" to Act II's "what got ordered."

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How BillSplit++ scores |
|---|---|
| MCP composition | ✔ Dineout primary + Food MCP for add-on desserts / extras |
| Agent architecture | ✔ Pre-dinner sampler + booking agent + post-dinner OCR + splitter |
| Hard sub-problem | ✔ Multimodal bill OCR + per-item ownership inference + UPI split generation |
| Specific user | ✔ Group-dinner host in friend/colleague groups, age 22–40 |
| Distribution hypothesis | ✔ Pays-for-itself-on-first-use viral moment; shared in every dinner group |
| Compounding usage | ✔ Every social dinner, birthday, catch-up, team offsite |
| India-depth | ✔ Veg/non-veg split norms + Jain/no-onion dietary mapping + service-charge custom |
| Banned-list clean | ✔ Uses Dineout MCP (under-demoed) — no scraping, no aggregation |

This is the only idea on the apply-worthy list that makes *heavy* use of Swiggy's Dineout MCP, which the program-decoded doc notes is under-featured in most applications.

---

## Target user (persona)

**"Shrey, 28, Mumbai"** — product manager at a SaaS startup. Hosts monthly dinners for his college friend group (8 people across Lower Parel / Bandra / Andheri). Every dinner has the same choreography: WhatsApp group, 30+ messages, one friend always shows up 20 minutes late, and at the end a messy "uska chicken tha, mera paneer tha, service charge kaun leta hai" debate.

**"Ayesha, 31, Delhi"** — engineering manager. Organises team offsites for a 12-person squad. Budget matters (some items flagged as "company-paid, rest personal"). Preferences matter (three vegetarians, one non-alcoholic, one gluten-free). The split needs to be clean for expense reports.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                     User Channels                                 │
│   WhatsApp Group (primary)       Web dashboard (host)            │
└──────────────────┬───────────────────────────┬──────────────────┘
                   │                           │
       ┌───────────┴──────┐        ┌──────────┴────────┐
       │   ACT I          │        │    ACT II          │
       │   Pre-dinner     │        │    Post-dinner     │
       └───────┬──────────┘        └──────────┬─────────┘
               │                              │
               ▼                              ▼
    ┌──────────────────────┐      ┌──────────────────────┐
    │  Preference Sampler   │      │  Bill OCR Pipeline    │
    │  Poll participants    │      │  Camera → Claude      │
    │  Dietary + alc + budget│      │  Vision → structured  │
    │  Convert to hard +    │      │  line-item JSON       │
    │  soft constraints     │      │  Tax/service extract  │
    └──────────┬───────────┘      └──────────┬───────────┘
               │                              │
               ▼                              ▼
    ┌──────────────────────┐      ┌──────────────────────┐
    │  Booking Agent        │      │  Ownership Stitcher   │
    │  Dineout MCP          │      │  Match bill lines to  │
    │  - search venues      │      │  participants using   │
    │  - slot availability  │      │  Act I preference     │
    │  - book_table         │      │  + at-table overrides │
    └──────────┬───────────┘      └──────────┬───────────┘
               │                              │
               ▼                              ▼
    ┌──────────────────────┐      ┌──────────────────────┐
    │  At-Table Menu View   │      │  Fair-Split Engine    │
    │  Share filtered menu  │      │  - per-item ownership │
    │  with each diner via  │      │  - shared items rule  │
    │  WhatsApp link        │      │  - tax proportional   │
    │  Diners tap → final   │      │  - service equal-split│
    │  orders recorded      │      │  - tip optional       │
    └──────────┬───────────┘      └──────────┬───────────┘
               │                              │
               └──────────────┬───────────────┘
                              │
                              ▼
                ┌──────────────────────────────┐
                │  UPI Payment Dispatcher        │
                │  Per-person deep-links         │
                │  Settle-up tracking            │
                │  Host sees green check per pp  │
                └──────────────────────────────┘
```

### Key components

**Preference Sampler.** Lightweight WhatsApp poll: "Dinner Thursday 8pm — any dietary notes? budget/person?" Each participant replies individually; the sampler normalises into constraints (veg/non-veg, Jain, no-eggplant, alcohol-or-not, ceiling ₹X/person). Hard constraints (Jain) must be satisfied; soft ones (budget) optimise.

**Booking Agent.** Dineout MCP. Searches venues by cuisine + area + headcount; filters by the aggregate constraint set; checks `get_available_slots`; books via `book_table`. If no single venue satisfies all hard constraints, the agent negotiates with the group ("Place A is 7/8 happy — veg options are fewer; continue?").

**At-Table Menu View.** Pre-arrival the agent pulls the restaurant menu, filters per-diner according to their preferences, and sends each participant a WhatsApp link to their personalised menu. At the table, diners can tap items they're ordering. This Act-I record becomes Act II's ownership-hint.

**Bill OCR Pipeline.** After dinner, the host takes a photo. Claude Sonnet 4.6 (multimodal) receives the image and a strict JSON schema; returns line items with price, tax rate, service-charge flag, and any mid-bill offers/discounts. Handles:
- Standard printed bills (easy)
- Handwritten kot bills (harder, fallback to clarification)
- Tax already applied vs tax on subtotal (two formats)
- Service charge mandatory/optional (regional variation)

**Ownership Stitcher.** Pairs each bill line item with a participant using:
1. At-table orders from the Menu View (strongest signal)
2. Pre-poll preferences as fallback (veg-only participant can't own the chicken biryani line)
3. Explicit host override for ambiguous items
Unclaimed items → shared, split equally among eligible diners.

**Fair-Split Engine.** Computes per-person total:
- Items ordered by you: full cost
- Shared items (appetisers, bread basket): equal split
- Tax: proportional to your sub-bill (not equal — this is the actual Indian GST model)
- Service charge: equal split by default (customary, adjustable)
- Tip: optional round-up flag per person

**UPI Payment Dispatcher.** Generates per-participant UPI deep-link with exact amount and a reference ("Dinner at Masque, 20-Oct, your share"). Host sees a dashboard of 8 amounts, 8 links; fires one group message with individual links. Paid participants turn green.

---

## MCP tool usage plan

### Swiggy Dineout MCP

| Tool | When called |
|---|---|
| `search_restaurants_dineout` | Constraint-filtered venue candidates (cuisine, area, party size) |
| `get_restaurant_details` | Menu preview, features (outdoor seating, pet-friendly, alcohol) |
| `get_available_slots` | Confirm slot before booking |
| `book_table` | Atomic booking with party size + name + contact |
| `get_booking` | Day-of reminder, any edits |
| `cancel_booking` | Last-minute revisions |

### Swiggy Food MCP (secondary)

| Tool | When called |
|---|---|
| `search_restaurants` | If group wants delivery for post-dinner desserts at host's home |
| `place_food_order` | Rare — when Dineout option unavailable and group pivots to home-dinner |

### Example flow — full dinner lifecycle

```
DAY -2: Shrey messages the 8-person group:
  "Plan: dinner Thursday 8pm, Lower Parel area."
  Bot enters and says: "Got it. I'll collect preferences.
   Each of you, quick DM with any dietary/alcohol/budget notes."

DAY -2 to -1: Bot DMs each of 8 people privately. Responses:
  - 3 veg (1 Jain strict)
  - 2 prefer non-alcoholic
  - 1 no seafood allergy
  - budgets: ₹1,200 to ₹2,000/pp

DAY -1:
  - Dineout MCP: search_restaurants_dineout(area="lower parel",
      party=8, cuisine="multi-cuisine", jain_available=true)
  - Ranks 3 candidates. Top: Masque-casual (has Jain menu items).
  - get_available_slots for Thu 8pm → 8:15pm confirmed
  - book_table(8 pax, 8:15pm)

  Group message: "Booked Masque-casual 8:15pm Thursday, 8 pax.
    Jain/veg/non-veg all covered. Filtered menus coming individually."

  Per-diner DM with personalised menu link.

DAY 0 (at restaurant):
  - Diners tap items ordered on their personalised menu view.
  - Shared items flagged by the host (bread basket, appetiser platter).

DAY 0 (after bill):
  - Host snaps photo of the printed bill.
  - OCR pipeline → structured JSON: 22 line items, ₹10,800 subtotal,
    ₹540 service (5%), ₹1,890 GST, total ₹13,230.
  - Ownership Stitcher pairs:
      • 18 items matched to specific diners via Menu View taps
      • 3 items flagged shared (appetiser, bread, cake)
      • 1 item ambiguous ("2 butter chicken" but only 1 non-veg)
        → host clarifies "Rohan had both."
  - Fair-Split computes per-person totals:
      • Rohan (non-veg, 2 mains): ₹2,840
      • Priya (Jain veg, 1 main): ₹1,240
      • ... etc
  - Tax proportional, service equal-split, tip +5% opt-in.

  Bot in group: "Your share: @Rohan ₹2,840 [UPI LINK]
    @Priya ₹1,240 [UPI LINK] ... Tap to pay."

  Host sees 8 boxes; 5 turn green within 10 min.

DAY +1: Bot nudges the 3 who haven't paid.
```

---

## The hard parts

### 1. Bill OCR accuracy across India's messy restaurant receipts

**Problem:** Printed thermal bills with faded ink, handwritten kots at dhabas, bills in Hindi/Marathi alongside English, tax-inclusive vs tax-exclusive formats, a "Cess" line sometimes present. Claude Sonnet 4.6 multimodal is strong but not infallible.

**Approach:**
- Strict output schema forces the model to produce structured JSON with confidence per field.
- Post-OCR sanity checks: subtotal + tax + service ± ₹1 must equal total. If not, flag to host for manual review.
- Self-review loop: the model re-reads the image once against its JSON output and flags discrepancies.
- Fallback: host can manually edit any line before the split is computed. No silent errors.

### 2. Stitching Act I to Act II without intrusion

**Problem:** Asking each diner to "tap what you ordered" at the table is friction. Nobody wants to be on their phone during dinner.

**Approach:**
- Make Menu View view-only by default (no tapping required).
- The host silently places actual orders with the waiter. The OCR step is primary; Menu View is the *hint* layer.
- If a diner did tap, their claim is higher-confidence; if not, the stitcher infers from Act I preferences + item type.
- Tax-calculation works fine even if ownership is partial — unclaimed items default to equal split among eligible diners (veg items to veg diners, etc).

### 3. Fair-split math under real-world rules

**Problem:** Service charge in India: some restaurants charge it, some don't, some claim it's mandatory (CCPA guidance says it isn't). GST is applied on the pre-service subtotal in most places, post-service in some. Tip is cultural: round-up to nearest ₹50 or ₹100 is common.

**Approach:**
- Two models for service charge: equal-split (default, customary) or proportional (opt-in).
- Tax distributed proportional-to-sub-bill (matches the legal GST structure).
- Tip: opt-in per person; host can suggest an amount.
- Transparent breakdown shown to each diner: "₹1,240 = ₹1,040 your items + ₹145 GST share + ₹55 service + ₹0 tip."

### 4. UPI payment friction at the settle-up step

**Problem:** Eight people settling up via UPI can still fail — someone's app times out, someone pastes a wrong amount, someone just forgets.

**Approach:**
- Payment links are specific-amount links (Razorpay/Cashfree) — the diner cannot accidentally send ₹1,245 instead of ₹1,240.
- Settle-up dashboard polls link status; auto-green when paid.
- Reminder sequence at +4h, +24h, +48h. Then the app stops nudging and leaves a manual note for the host.
- Export CSV for expense reports (Ayesha's use-case).

### 5. Dineout MCP coverage gaps

**Problem:** Dineout has strong coverage in Tier-1 metros but thinner in Tier-2/3. The agent must degrade gracefully.

**Approach:**
- If Dineout returns no match, fall back to phone booking assistance: the agent prepares the booking script and calls the restaurant (or coaches the host to call), then records the confirmation manually.
- Split engine works regardless of booking source — Act II is independent from Act I if needed.

---

## 4-week solo-dev demo plan

### Week 1 — Act I: Pre-dinner flow

- [ ] WhatsApp Business API + group + DM flows
- [ ] Preference sampler with per-user DM and normalisation
- [ ] Swiggy Dineout MCP connected
- [ ] Single-intent: "book dinner for 6 Thursday Lower Parel veg-friendly"

### Week 2 — At-table menu + booking

- [ ] Personalised menu view generator (per-diner WhatsApp link)
- [ ] Claim-tap interface (optional, view-only by default)
- [ ] Booking confirmation + day-of reminder
- [ ] Real test: an 8-person dinner booked end-to-end

### Week 3 — Act II: OCR + split engine

- [ ] Claude Sonnet 4.6 multimodal pipeline with strict JSON schema
- [ ] Ownership stitcher (pre-pref + menu-view taps + host override UI)
- [ ] Fair-split engine with GST + service + tip math
- [ ] Razorpay payment-links integration, per-person deep-links

### Week 4 — Real dinner + demo

- [ ] Run a real 6-person dinner through both acts
- [ ] Settle-up dashboard, reminder cadence, export CSV
- [ ] Demo video: the full arc — WhatsApp preference poll at T-2 days, booking confirmation, at-table menu, bill photo, 60-second settle-up
- [ ] Architecture one-pager + Dineout MCP usage highlight

### Stretch

- Corporate mode: HR-expense-report CSV export, GSTIN invoice parsing
- Multi-host split (some items company-paid, some personal)
- Repeat-group templates ("same Thursday group, book again")
- Cross-meal memory: "this group loves mutton seekh, always order 2x"

---

## Naming & branding

- **BillSplit++** — the "++" signals "it's not just splitting." Honest about the product ambition.
- Tagline candidate: *"Book, eat, settle."*
- Visual: restaurant-receipt-paper aesthetic (cream, monospace numerals), not flashy.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target user cohort | Urban 22–40 social group hosts; corporate team leads |
| Group size sweet spot | 4–15 diners |
| Events per host per year | 10–25 (friend dinners, team outings, birthdays) |
| Dineout booking conversion | ≥ 80% of pre-poll groups actually book via the agent |
| OCR accuracy target | ≥ 95% line-item extraction on printed bills |
| Settle-up completion | ≥ 90% of participants paid within 48h |
| Retention hypothesis | D180 ≥ 65% (hosts reuse once it saves the first argument) |

---

## What Swiggy gets from featuring this

- Heavy usage of the Dineout MCP server — the one most applicants underuse.
- A marketing moment targeting the urban group-dinner demographic that is Swiggy's growth edge for Dineout.
- A clear product demonstration: two halves of the problem solved by one agent. The "ta-da" moment of the bill split is the kind of 30-second reel the program team wants.
- A path into the corporate-expense category: offsite-dinner splits are a natural upsell to Swiggy for Business.

---

## If Swiggy pushes back

**"Lots of bill-splitting apps exist (Splitwise, CRED, etc.)."**
→ Yes, and none of them book the table or remember the dietary constraint from Wednesday when the bill arrives on Thursday. The value is the end-to-end loop with Dineout at its centre — not bill-splitting alone.

**"OCR on Indian bills is hard."**
→ Granted. The schema + post-OCR sanity check + host-edit fallback make it robust enough. And the ownership stitcher works even if OCR misses 2 of 22 lines — the host fills those two manually.

**"What about BYOB or loyalty-coupon complications?"**
→ The splitter exposes every line. Any line can be marked shared, owned, or excluded. Loyalty discounts apply proportional-to-subtotal by default, overridable.

**"Privacy — the bot seeing everyone's WhatsApp dietary data."**
→ DMs only, opt-in per person, deleted 30 days after event. Host never sees individual preferences — only the aggregate constraint set.

**"Not India-specific enough."**
→ It is. Jain dietary constraints in Act I, GST-split + service-charge customs in Act II, UPI deep-links as the payment substrate, Hinglish poll parsing throughout. A Bay Area clone would miss every one of these.
