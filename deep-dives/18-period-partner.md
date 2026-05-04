# 18 — Period Partner: Full Deep Dive

Discretion is the product. A women's health Instamart agent where the privacy architecture is the feature Swiggy can't build without spending six months on it.

---

## The one-sentence pitch

**Period Partner** is a discreet Instamart agent that predicts a woman's monthly cycle, quietly pre-stages sanitary products, cramp comfort food, and painkillers on the right day, and delivers it all through an unbranded-on-the-outside flow that leaks nothing to family members reading UPI notifications, delivery messages, or the shared home inbox.

---

## The 90-second pitch

For half a billion Indian women, the monthly period is still a private matter that the Indian home is not yet built to accommodate. Sanitary pads get wrapped in newspaper at the kirana. UPI transactions are visible to fathers, husbands, and in-laws in joint families. The delivery guy calls out "pads aaye hain" loud enough for the building watchman to hear. "Swiggy Instamart — Whisper Ultra Maxi Pack" arrives as a push notification on a phone that might be sitting face-up on a shared kitchen counter.

Period Partner is an Instamart agent built dignity-first. It lives in WhatsApp under a neutral name the user chooses ("Grocery List" is the default). It learns a private cycle calendar from either manual input or gentle passive signals. Three days before flow it asks, one-tap, "usual delivery?" — meaning a specific bundle the user has approved once. Delivery notes request discreet packaging. The UPI reference line is generic. The delivery partner never says what's in the bag. The user gets what she needs on the day she needs it, and no one else in the household has to know any of it happened.

It is not a period-tracker. Dozens of those exist. It is the first agent that makes the supply chain around a period as discreet as the tracker already is.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Period Partner scores |
|---|---|
| MCP composition | ✔ Instamart primary + Food for comfort meals + pharmacy category |
| Agent architecture | ✔ Cycle model + proactive scheduler + privacy gateway |
| Hard sub-problem | ✔ Privacy-preserving UX; delivery-notes automation; consent modeling |
| Specific user | ✔ Woman 16–45 in joint households, Tier 1–3 |
| Distribution hypothesis | ✔ Woman-to-woman referral; women's-college + campus circles |
| Compounding usage | ✔ Every 28 days forever. Compounds harder than any other idea. |
| India-depth | ✔ Joint-family privacy reality; taboo-aware copy in Hindi + 4 regionals |
| Banned-list clean | ✔ No scraping, no brand-hiding (Swiggy-branded with an alias display) |

**Note on brand-hiding:** the app is clearly Swiggy-powered in onboarding, terms, and the "powered by Swiggy Instamart" byline on every checkout. The *display name* the user chooses for the WhatsApp contact is neutral. That's user-side customisation, not brand-hiding — analogous to labelling a folder "Work" instead of "Salary Slips" on your own phone.

---

## Target user (persona)

**"Priya, 23, Lucknow"** — engineering student living at home with parents, married uncle's family, and a grandmother. Shares a bathroom with her mother and two cousins. Buys pads from the kirana in black polythene twice a month. The kirana owner is a family friend. She once ordered pads on Instamart during her uncle's visit; the delivery partner called out the order contents at the door; she has not ordered again. She owns her own phone but it frequently sits on the shared dining table.

**"Anusha, 31, Bangalore"** — PM at a startup. PMS-aware, tracks her cycle in three apps, hates that she has to open three apps to plan a week. Would happily pay for an agent that quietly stages her needs on the right day without her re-ordering.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                   User Channels                                   │
│   WhatsApp (primary, user-aliased)    Web PWA (cycle logger)      │
└──────────────────┬──────────────────────────────┬────────────────┘
                   │                              │
                   ▼                              ▼
       ┌────────────────────────────────────────────────────┐
       │          Identity + Consent Layer                   │
       │  Per-user alias for WhatsApp contact name           │
       │  Opt-in consent record for cycle tracking           │
       │  Deletion + export controls (DPDP-aligned)          │
       └──────────────────┬─────────────────────────────────┘
                          │
                          ▼
       ┌────────────────────────────────────────────────────┐
       │          Cycle Intelligence                          │
       │  User-logged + inferred cycle model                  │
       │  Phase prediction: menstrual / follicular / ovulat / │
       │                   luteal / premenstrual              │
       │  Confidence score; never acts below threshold        │
       └──────────────────┬─────────────────────────────────┘
                          │
                          ▼
       ┌────────────────────────────────────────────────────┐
       │          Proactive Scheduler                          │
       │  T-3 days: confirm bundle                             │
       │  T-1 day: final reminder                              │
       │  Day-of: dispatch order                               │
       │  Quiet-hours aware (no 7am notifications)             │
       └──────────────────┬─────────────────────────────────┘
                          │
                          ▼
       ┌────────────────────────────────────────────────────┐
       │          Agent Runtime (Claude Sonnet 4.6)            │
       │  Bundle selection, substitution logic                 │
       │  Privacy-safe reply composition                       │
       └──────────────────┬─────────────────────────────────┘
                          │
          ┌───────────────┼─────────────────┐
          ▼               ▼                 ▼
   ┌────────────┐  ┌────────────┐    ┌────────────┐
   │ Instamart  │  │ Food MCP   │    │ Privacy    │
   │ MCP        │  │ (comfort   │    │ Gateway    │
   │ (pads,     │  │  food:     │    │ - delivery │
   │ painkill-  │  │  chai,     │    │   notes    │
   │ ers, heat  │  │  khichdi,  │    │ - UPI      │
   │ patches)   │  │  chocolate)│    │   alias    │
   └────────────┘  └────────────┘    └────────────┘
```

### Key components

**Identity + Consent Layer.** Before any cycle data is stored, the user is shown a plain-Hindi/English consent screen: what we track, where it lives, how to export, how to delete. The default contact name in WhatsApp is "Grocery List" — the user can rename it to anything. No push notification shows the word "period."

**Cycle Intelligence.** A small probabilistic model. Primary input is user-logged. Secondary is inferred from past orders (if user bought pads on day X of 3 cycles, day 28 ± 3 is likely). Never acts below a confidence threshold; instead of a silent wrong-day delivery, it asks.

**Proactive Scheduler.** Time-aware. T-3: "Ready to reorder for this cycle?" — quiet, single tap. T-1: last chance to skip. Day-of: dispatch. All notifications sent between user-configurable quiet hours (default 10am–8pm, never during family dinner).

**Privacy Gateway.** The unglamorous but essential piece.
- **Delivery notes** auto-populated with discreet-packaging request: "opaque outer bag, do not call out contents, leave with guard if unavailable."
- **UPI reference line** set to "Swiggy Instamart order" — no item-level leak (Instamart default already anonymises line items on the UPI side, the gateway validates this).
- **Order confirmation SMS** suppressed where possible; in-app notifications titled generically ("Your grocery order").
- **Delivery partner instructions** passed as structured notes.

**Agent Runtime.** Claude Sonnet 4.6 with MCP tool use. Small prompt footprint, respectful tone. Never uses the word "period" unsolicited; uses user's chosen term if any.

---

## MCP tool usage plan

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Category + brand preference resolution |
| `update_cart` | Assemble bundle on T-3 preview |
| `get_cart` | User review step before checkout |
| `checkout` | With delivery-note overrides and bundle hash for idempotency |
| `track_order` | Delivery status, replies via generic-worded updates |
| `get_orders` | Past-order inference for cycle learning |

### Swiggy Food MCP (comfort layer)

| Tool | When called |
|---|---|
| `search_restaurants` | Comfort-food candidates for cramp days (khichdi, soup, hot chocolate) |
| `get_restaurant_menu` | Filter by warmth / ease-of-digest tags |
| `update_food_cart` | Optional add-on to the monthly bundle |
| `place_food_order` | On explicit user ask, never auto |

### Example flow (monthly cycle, hands-off)

```
1. Day 25 of cycle. Scheduler fires at 11:30am (user's quiet-hour window).
2. WhatsApp message (contact name: "Grocery List"):
   "Shall I place this cycle's order for delivery on the 28th?
    [✓ yes, same as last time] [edit] [skip this month]"

3. User taps yes.

4. Agent runtime:
   - Instamart MCP: search_products for stored brand preferences
     (pads — 1 Whisper Ultra, 1 heat patch, 1 ibuprofen pack, 1 dark chocolate)
   - update_cart with 4 line items
   - Apply delivery-notes override: "opaque outer packaging, do not announce"
   - checkout with scheduled-delivery slot for Day 28 9–11am

5. Day 28: delivery partner arrives. App-level note shown to partner:
   "opaque bag; hand to customer only." No contents preview.

6. UPI auto-debit triggers with reference "Swiggy Instamart #XXXXX" —
   no pad / painkiller words in reference.

7. WhatsApp message after delivery: "Your order arrived." No item list.

8. Optional prompt 48h later: "Want khichdi tonight?"
   - If yes: Food MCP: search_restaurants near user, khichdi filter,
     place_food_order after confirmation.
```

---

## The hard parts

### 1. Zero-leak privacy across a multi-surface pipeline

**Problem:** A single leak (a push notification saying "Whisper delivered," a UPI SMS quoting the item name, a delivery guy holding up the bag) breaks the entire value prop. The leak can happen on any one of 8+ surfaces.

**Approach:**
- Map every surface: WhatsApp name, WhatsApp preview, push notifications, SMS, UPI reference, delivery partner screen, package label, box exterior, calling script, review prompt email.
- For each, define the redaction/substitution. If Swiggy's current MCP doesn't expose delivery-note overrides, this application is both a surface and a roadmap item for Swiggy's own product team.
- Automated test suite: for a sample order, run through every surface and assert no sensitive keyword leaks.

### 2. Cycle prediction under sparse data

**Problem:** Most users will log 1–3 cycles before expecting the agent to be useful. Cycles have natural variability (±5 days is normal).

**Approach:**
- Confidence-gated automation. Below threshold, the agent asks instead of assuming.
- The T-3 preview is framed as "ready to reorder" — neutral whether the predicted day is right or not.
- Fallback: user-triggered "need this today" mode bypasses prediction entirely.

### 3. Culturally-respectful copy at scale

**Problem:** The tone of an English-first period-tracker app does not translate. Hinglish "period coming" is wrong. "Mahine ka" is colloquial but imperfect. The user should pick their term; the agent echoes it.

**Approach:**
- Onboarding asks: "What term do you prefer?" with defaults ("this month", "cycle", "period", "custom").
- Agent prompt stores this per-user and only uses the chosen term.
- Language pack: English, Hindi, Marathi, Tamil, Bengali to start. No hallucinated religious/cultural framing.

### 4. The consent and data-protection audit trail

**Problem:** Women's health data is sensitive under India's DPDP Act and any self-respecting ethical bar. Sloppy handling kills the product legally and morally.

**Approach:**
- Data minimisation: store cycle day, not full health history. No fertility/pregnancy inference.
- Encryption at rest for cycle-log column (separate KMS key from rest of DB).
- Export + delete flows one tap away in settings.
- Never share with third parties; never enrich with advertising profiles.
- Clear statement in onboarding: "This data lives in Swiggy's vendor environment, is used only to deliver your orders, and is deleted on request within 24 hours."

### 5. Failure-mode dignity

**Problem:** When an order fails (stock-out, delivery delay), the current Swiggy flow sends generic explanatory notifications. In this product, "your Whisper Ultra pack is delayed" arriving as a preview on a shared phone is a failure.

**Approach:**
- All failure messages use the generic order-level nouns ("your grocery order," not item names).
- Delays routed through WhatsApp, not SMS, because WhatsApp previews are user-controllable.
- Alternative-product suggestions never name the original product in notification text.

---

## 4-week solo-dev demo plan

### Week 1 — Privacy foundations first

- [ ] Next.js + WhatsApp Cloud API + domain with proper privacy policy
- [ ] Postgres with separate encryption for cycle-log table
- [ ] Consent flow + DPDP-aligned rights surfaces (export, delete)
- [ ] User-chosen contact alias stored in profile

### Week 2 — Instamart integration + Privacy Gateway

- [ ] Swiggy Instamart MCP connected
- [ ] Bundle builder: store user's approved bundle once, reuse
- [ ] Delivery-notes override tested end-to-end
- [ ] UPI reference validation: assert no item-name leak

### Week 3 — Cycle intelligence + scheduler

- [ ] Manual-log cycle UI
- [ ] Probabilistic next-period model (conservative)
- [ ] Scheduler: T-3/T-1/Day-of with quiet-hours respect
- [ ] Food MCP comfort-food add-on (optional path)

### Week 4 — Real beta + demo video

- [ ] Beta with 5 consented friends across 3 cities
- [ ] Verify all 8 privacy surfaces in real orders
- [ ] Demo video: a user in a joint household completes a silent monthly cycle end-to-end, with voice-over explaining the privacy choices (face / identity blurred)
- [ ] Privacy one-pager for Swiggy review

### Stretch

- Partner access (for a spouse or supportive family member) with user-controlled sharing granularity
- PMS meal-plan (luteal-phase heavier carbs, iron-rich foods day 1–3)
- Teen-daughter mode: mother configures, daughter uses

---

## Naming & branding

- **Period Partner** — working name, used on the landing page. Internal shorthand is "PP." The *user-facing WhatsApp contact name is user-chosen*, default "Grocery List."
- Tagline candidate: *"Dignity delivered."*
- Marketing visual language: calm neutrals, no red, no pink-shock. One female illustration, minimal.
- Never position this as "empowerment" — it's plumbing for a real daily-life need.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target user cohort | Women 16–45 in Indian urban households |
| Orders per user per year | 12 cycles × 1 Instamart + ~4 comfort-food = 16+ orders |
| Retention hypothesis | D90 ≥ 75% (biological recurrence is the strongest retention signal imaginable) |
| Expansion path | PMS meal plans, postpartum care, menopause support (category of one) |
| Monetisation posture | Zero during program; long-term: partnership with FMCG brands for bundle curation (never data sharing) |

---

## What Swiggy gets from featuring this

- Proof that Instamart can serve a demographic that currently prefers the kirana for privacy reasons — a genuinely new TAM segment.
- A marketing narrative that differentiates on dignity, not discount. (Rare and valuable in Indian e-commerce.)
- A roadmap contribution to Swiggy's own platform: delivery-notes API, UPI-ref controls, and redaction primitives that benefit every Swiggy app.
- An engineering portfolio demonstrating that the developer can *think about users whose lives don't look like theirs* — which is the rare hire signal.

---

## If Swiggy pushes back

**"This is a sensitive category — liability risk."**
→ That's why every interaction is consent-gated, data is minimised, and the user has one-tap export/delete. The legal surface is smaller than a generic wellness app because we store less.

**"The 'alias contact name' is brand-hiding."**
→ No. The app is branded Swiggy end-to-end in the UI, terms, and payment flow. The *WhatsApp contact name* is a display preference in the user's own address book — like naming a folder on their own phone. Swiggy's brand equity is fully visible in every action that matters (payment, support, delivery).

**"Why WhatsApp instead of the Swiggy app?"**
→ Because 100% of the target users already have WhatsApp open in the background with notifications that can be previewed. The Swiggy app they might not have installed, and its notification template is less user-controllable. Meeting the user where they live is the whole point.

**"Can't Instamart just add a 'discreet packaging' checkbox?"**
→ It could, and it should. But the checkbox doesn't build the cycle model, schedule the reminder, anonymise the UPI reference, redact the delivery-partner screen, or compose the WhatsApp message with the right tone. The feature is the *whole pipeline*, not the packaging request.
