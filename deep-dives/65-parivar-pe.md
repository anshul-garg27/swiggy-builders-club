# 65 — Parivar Pe: Full Deep Dive

Cross-continent Indian family food coordination. Extended Indian families span India, the US, the UK, the Gulf, Australia, and Singapore. Food is the glue — festivals, birthdays, Sunday rituals, death anniversaries. Parivar Pe is the agent team that keeps a dispersed family eating together.

---

## The one-sentence pitch

**Parivar Pe** is a multi-agent household-federation system that coordinates food rituals across an extended Indian family spread over four to eight time zones — one agent per family branch, a time-zone coordinator, a festival calendar service, and a multi-currency payment orchestrator that books Swiggy in India while charging Stripe in the US or Razorpay for a UK cousin's contribution, so that every branch eats the same dish on the same day even though "the same day" ends at different clock times in Boston, London, Dubai, Melbourne, and Patna.

---

## The 90-second pitch

Picture a Patel family. Ba (grandmother) lives in Ahmedabad. Her three children are in Dubai, London, and Edison, NJ. Grandchildren are scattered across Singapore, Sydney, and Houston. Every year on Janmashtami they used to all be under one roof; today they are eleven time zones apart. On Karwa Chauth the women of the family still fast together — but the Gujarat aunties break fast at 7:30pm IST while the daughter in San Jose is still mid-workday. On the grandfather's death anniversary the daughter in London wants to send puran poli to everyone in India; the son in Dubai wants the same for his kids in Sharjah.

The coordination today is a nightmare. Four WhatsApp groups. Four time zones. Four currencies. Three food apps. One aunt who can never figure out UPI and three cousins who don't have Indian phone numbers. Someone always misses.

Parivar Pe replaces that coordination with a single agent team. Each family branch has its own coordinator agent. A time-zone service ensures simultaneous rituals fire at the right local moment. A festival calendar drives proactive suggestions. A multi-currency payment orchestrator splits the bill — Stripe for the US cousin, Razorpay for the London cousin's Indian card, UAE-issued Mastercard for the Dubai uncle — and settles the Swiggy order in INR. Everyone eats the same dish on the same ritual day, even when the clock disagrees.

---

## Why this wins the review

| Signal Swiggy rewards | How Parivar Pe scores |
|---|---|
| Multi-agent architecture | Per-branch agents + coordinator + payment + messaging; genuinely multi-agent |
| MCP composition | Food + Instamart + Dineout — Instamart for festival DIY, Food for delivered dishes, Dineout when a branch wants to eat out at "the same restaurant concept" |
| Hard sub-problem | Cross-timezone orchestration + multi-currency payment split + ritual-aware calendar |
| Specific user | Extended Indian families with 3+ international branches; roughly 30M households |
| Distribution hypothesis | Gift link sent by the one "group admin" cousin; viral within family trees |
| Compounding usage | Festival calendar drives at least 30 ritual moments/year; birthdays add dozens more |
| India-depth | Indian festival depth × NRI reality |
| Banned-list clean | No aggregation; Swiggy is the Indian-side delivery engine, named plainly |

---

## Target user (persona)

**"The group-admin cousin"** — usually a 35-45 year old who ended up as the unofficial family coordinator because they're technical, organized, and patient. In our reference family: **Mihir, 38, San Francisco**, product manager at a startup, grew up in Vadodara, has 14 relatives he actively coordinates with: parents in Vadodara, sister in Ahmedabad, aunt-uncle in London, cousin in Sharjah, two cousins in Houston, another in Melbourne.

Today Mihir runs "Patel Family" WhatsApp group. For Diwali he personally calls his mom three times about sweets. For his nani's death anniversary he tries to remember to send prasad to everyone in India. He routinely forgets or gets the date wrong for US branches. He'd pay for a service that stops him being the glue.

Secondary persona: **"Ba"** — the grandmother who's the emotional center of the family but doesn't use apps. She's happy to receive a WhatsApp voice note from the agent: "Ba, aaje Janmashtami chhe, badha ghar ma thepla ane shrikhand jashe 7 vage. Tame tamari recipe lakhava mate kahesho?" ("Ba, today is Janmashtami, every home is getting thepla and shrikhand at 7, will you record your recipe for us?")

---

## The agent team (the hero section)

The defining thing about Parivar Pe is that each branch of the family has its own persistent agent with long memory of that branch's members, preferences, local constraints, and currency. The coordinator layer above synchronizes them.

### 1. Per-Branch Family Agent (one instance per branch)

A dedicated agent that knows one branch of the family deeply. Branches are defined by geography plus household unit: "Ahmedabad grandparents," "Vadodara parents + unmarried brother," "London uncle-aunt + their two kids," "Dubai cousin's family," "Edison cousin's family," "Houston cousin's family."

**Stores:**
- Branch members: name, DOB, dietary rules (e.g., Jain, diabetic), language preferences (Gujarati, Hindi, English)
- Local context: city, pincode, time zone, local festival observance (London Diwali observes differently from Ahmedabad Diwali), local delivery rails (Swiggy available? which local equivalent in Dubai / London?)
- Payment instruments: cards linked for that branch, preferred currency, preferred payment processor
- Relationship graph: who this branch is especially close to across the family (Mihir's mom calls her sister every day; this matters for ritual pairing)

**Powers:**
- Speaks to the branch in its preferred channel (WhatsApp Business for India branches, WhatsApp or iMessage for US/UK, WhatsApp for Gulf)
- Places orders via whichever delivery rail applies (Swiggy MCP for India)
- Confirms preferences in the branch's language

**Claude model:** Sonnet 4.6 for primary reasoning; Haiku 4.5 for simple status messages.

### 2. Time-Zone Coordinator Agent

The "Mission Control." Translates a ritual event into per-branch local times and orchestrates the fan-out.

**Example:** A Karwa Chauth fast ends at 8:07pm IST in Ahmedabad when the moon is sighted. For the London branch, that corresponds to 2:37pm GMT; for the Edison branch, 9:37am EST; for the Melbourne branch, 12:37am AEDT (next day). Some of those make sense to observe together; some don't. The coordinator uses a rule book — written with each family — to decide what the family wants synchronized versus what's an Ahmedabad-only observance.

**Rules it carries:**
- "Ritual anchor": where the "true" time is (usually the oldest branch, e.g., Ahmedabad grandparents)
- "Synchronous" vs "Sympathetic" observances: synchronous means everyone fires at the same wall-clock moment regardless of local hour; sympathetic means each branch fires at an equivalent local moment (sunset for sunset-based rituals, etc.)
- Timezone math with proper DST handling (the number of families that have been embarrassed by DST-off-by-one on Diwali is non-trivial)

### 3. Festival & Ritual Calendar Agent

A knowledge base of Indian festival observance — Hindu, Muslim, Sikh, Christian, Jain, Parsi — indexed by date and by family observance rules. Not every family observes every festival; this agent carries what each family does.

**Inputs:** Indian Panchang, Islamic lunar calendar, Christian liturgical calendar, family-declared annual events (death anniversaries, birthdays, wedding anniversaries).

**Outputs:** "Here are the next 14 days of observances for this family," delivered to the coordinator 14 days out, 3 days out, and on the morning of.

**Special handling:**
- Regional variation (Makar Sankranti in Gujarat vs Pongal in Tamil Nadu — if the family has branches in both, both observances are tracked)
- Multi-day observances (Navratri is 9 days, each with a different color and dish recommendation)
- Fasting rules per member (see also: `13-ekadashi.md`)

### 4. Multi-Currency Payment Orchestrator

The under-appreciated hard part. A Parivar Pe transaction might look like this:

- Total order cost: ₹18,400 (meals to five Indian branches for Janmashtami)
- Split: Mihir pays 40% from the US, Dubai uncle 20%, London cousin 20%, Ahmedabad brother 20%
- Processors: Mihir via Stripe (USD → INR settlement), Dubai uncle via Stripe (AED → INR), London cousin via Stripe (GBP → INR), Ahmedabad brother via Razorpay (direct INR)
- Final INR settlement to Swiggy via Razorpay as the merchant of record

**Agent responsibilities:**
- Quote FX live at the moment of confirmation (rates move; lock rate for 30 seconds)
- Handle each branch's preferred processor and card
- Retry failures per processor's rules (Stripe 3DS flows in the UK, Razorpay for Indian cards)
- Ensure the total never under-settles to Swiggy; hold if any leg fails
- Receipt each branch in their local currency for their records (useful for NRI tax)

**Why this is its own agent:** payment logic is safety-critical and benefits from being isolated. A single agent failure here costs real money; the rest of the system degrades gracefully but this one cannot.

### 5. Cross-Branch Messaging Agent

Runs the WhatsApp family group (or per-branch DMs). Handles:

- "Ritual is tomorrow" reminders in each branch's language (Gujarati for the Ahmedabad grandparents, English for the Melbourne cousin)
- Collects confirmations: "Are you in for Janmashtami? Confirm your branch's count by 6pm IST tomorrow"
- Posts the final orchestration summary: "here's what every branch will eat today, here's what each person paid"
- Post-ritual photos: asks each branch to send a photo of the meal; assembles a family collage and posts back to everyone

**Why separate:** this agent's job is emotional choreography, not logistics. Keeping the prose in one place (with its own tone guide per branch's language) keeps the product feeling warm. Logistics agents make this one soft.

**Model:** Claude Sonnet 4.6 for the composition; Sarvam Bulbul for Gujarati/Hindi voice notes when a branch prefers voice over text.

### Orchestration diagram

```
                     ┌───────────────────────────────────────┐
                     │       Parivar Coordinator              │
                     │  (daily wakeup, reads festival cal)    │
                     └───────────────┬───────────────────────┘
                                     │
           ┌─────────────────────────┼─────────────────────────┐
           ▼                         ▼                         ▼
   ┌───────────────┐         ┌───────────────┐        ┌──────────────────┐
   │  Festival &   │         │   Time-Zone   │        │  Cross-Branch    │
   │   Ritual KB   │         │  Coordinator  │        │  Messaging Agent │
   └───────────────┘         └───────┬───────┘        └────────┬─────────┘
                                     │                         │
                                     ▼                         │
                    ┌────────────────┴──────────────────┐      │
                    │                                   │      │
             ┌──────▼───────┐ ┌──────▼───────┐ ┌──────▼───────┐
             │ Branch Agent │ │ Branch Agent │ │ Branch Agent │
             │  Ahmedabad   │ │   London     │ │   Edison NJ  │
             │   (INR)      │ │  (GBP)       │ │   (USD)      │
             └──────┬───────┘ └──────┬───────┘ └──────┬───────┘
                    │                │                │
                    ▼                ▼                ▼
            ┌───────────────────────────────────────────┐
            │       Multi-Currency Payment              │
            │           Orchestrator                    │
            │   Stripe (US/UK/UAE) ─┐                   │
            │   Razorpay (IN)       │──▶ Swiggy ₹       │
            └─────────────────┬─────────────────────────┘
                              │
                              ▼
                     ┌────────────────┐
                     │  Swiggy Food + │
                     │  Instamart MCP │
                     └────────────────┘
```

---

## MCP tool usage plan

### Swiggy Food MCP — the core delivery engine

| Tool | Usage |
|---|---|
| `search_restaurants` | Find the same dish concept in multiple Indian cities simultaneously (Patna, Ahmedabad, Vadodara) |
| `get_restaurant_menu` | Lock in identical-spec orders across branches |
| `update_food_cart` | Per-branch cart building by the branch agent |
| `place_food_order` | Synchronized fan-out placement after all branches confirm |
| `track_food_order` | Post back delivery ETA per branch to the messaging agent |

### Swiggy Instamart MCP — DIY festival cooking

| Tool | Usage |
|---|---|
| `search_products` | Branch does Janmashtami thepla from scratch; Instamart delivers ingredients |
| `update_cart` | Recipe-linked carts (see also `11-prasad.md`) |
| `checkout` | Per-branch, INR direct via Razorpay |

### Swiggy Dineout MCP — "same restaurant concept" outings

| Tool | Usage |
|---|---|
| `search_restaurants_dineout` | When the family chooses "everyone go to a Gujarati thali place tonight" |
| `book_table` | Per-branch booking for the same evening |

### Example chained flow — Grandmother's death anniversary (pitr paksha)

```
1. Festival & Ritual Calendar fires at 14-days-out: "Patel family: nani's
   death anniversary falls on Oct 3."
2. Coordinator asks the family (messaging agent): "We plan to send puran
   poli + daal bhaat to all four Indian branches at 7pm IST on Oct 3.
   Each overseas branch will observe with the same meal at their local
   sunset. Please confirm by Oct 1."
3. Confirmations come in via WhatsApp: 4 yes, 1 modify ("Sharjah cousin
   wants chutney instead of pickle").
4. Each Branch Agent builds its cart:
   - India branches (4): search_restaurants for "Gujarati thali near
     [pincode]", get_restaurant_menu, update_food_cart
   - Overseas branches (3): local equivalent delivery or DIY via
     Instamart scheduled for their local sunset
5. Payment Orchestrator quotes FX, locks for 30s, collects:
   - Mihir (US, 40%): Stripe USD → INR
   - Dubai uncle (20%): Stripe AED → INR
   - London cousin (20%): Stripe GBP → INR
   - Vadodara brother (20%): Razorpay INR direct
6. On full-settlement, Time-Zone Coordinator schedules the place_food_order
   fan-out: 7:00pm IST for India (4 orders), 6:30pm local for London branch
   (delivery ~ 7pm GMT), etc.
7. Delivery updates posted back to the family group by the Messaging Agent.
8. Each branch sends a photo of the meal; Messaging Agent collages them.
9. Next year, the whole thing reruns with any preference updates the
   Branch Agents have learned in the meantime.
```

---

## The hard parts

### 1. Multi-currency payment orchestration at ritual precision

**Problem:** Five people paying in four currencies with different processors for a single INR transaction that must either fully clear or fully fail is a non-trivial distributed-systems problem. A partial-clear would be a catastrophe — imagine the Swiggy order goes out but one payer's card was declined after the fact.

**Approach:**
- Two-phase commit. Phase one: authorize each leg (Stripe auth holds, Razorpay pre-auth). Phase two: capture after all auths succeed.
- Hard FX lock: quote INR totals, lock each payer's FX for 30s, require confirm-within-window. If anyone stalls, reset.
- Idempotency keys across the whole stack so retries are safe.
- Reconciliation agent (out of band, runs hourly) verifies Swiggy invoice matches sum of settled legs.
- Named safety rail: `max_order_total_inr = 50000` for the first 6 months of launch.

### 2. Timezone + ritual semantics

**Problem:** "Same day" means five different things. "Same moment" means everyone's awake at 3am somewhere. The family has to declare which rituals are synchronous vs sympathetic, but the default must be sensible.

**Approach:**
- Default rules per festival type (Karwa Chauth sympathetic-to-local-moonrise, Janmashtami synchronous-to-India-midnight, death anniversaries sympathetic-to-local-dinner).
- The group-admin cousin can override defaults during family setup.
- Every ritual fires with a human-readable summary: "Fires 7pm Ahmedabad / 2:30pm London / 9:30am NJ. DST-aware."
- DST transitions tested quarterly. India doesn't observe DST; US, UK, and Australia do (and differ).

### 3. Per-branch language and tone

**Problem:** The Ahmedabad grandparents want Gujarati voice notes in a reverent tone. The Melbourne cousin wants three-word English texts. The Dubai kid wants memes.

**Approach:**
- Each branch agent has a declared tone profile at setup: language + formality + preferred channel + preferred length.
- Messaging templates are composed, not generated from scratch, for critical rituals — the family-configured message gets light personalization, not a full rewrite, so reverent moments stay reverent.
- Voice notes via Sarvam Bulbul (Gujarati, Hindi, Marathi, Tamil, Bengali, Punjabi).

### 4. Privacy between branches

**Problem:** Branches don't all want the same visibility. The Edison cousin might not want the Ahmedabad grandparents to know what he paid. The London aunt might not want her health restrictions visible to the younger generation.

**Approach:**
- Per-branch privacy settings on every field. Default: visible to the branch plus the group-admin cousin.
- Payment amounts can be "privately settled" (only the orchestrator and the payer see the amount; everyone else sees "settled").
- Health/dietary restrictions are shared with meal-logic agents but not echoed to other branches in messaging.

### 5. Edge cases — members with no Swiggy access

**Problem:** Not every branch has Swiggy. Dubai does not; London has limited. The system has to gracefully handle "this branch participates emotionally but eats via a different rail."

**Approach:**
- Per-branch delivery-rail adapter. In India: Swiggy MCP. Abroad (v1): branch confirms their own DIY cooking with a photo; messaging agent treats it as an equivalent to a delivered meal.
- Phase 2: integrate with local delivery APIs where feasible (e.g., Deliveroo UK, Talabat UAE). Never in a way that competes with Swiggy — always additive for non-Indian branches.

---

## Money-moving safety

Parivar Pe is the most money-moving-heavy product of the five. Every ritual involves real money across currencies. Safeguards:

- Every order requires explicit multi-branch confirmation. Coordinator won't place orders without the full settlement cleared.
- Hard cap per order: ₹50,000 for first six months.
- Hard cap per month per family: ₹5,00,000 until we see two full festival cycles.
- 24h delivery SLA; if a branch's order fails, automatic partial refund pro-rated to its payers.
- Audit log of every payment decision. Exportable per-branch for NRI tax purposes.

---

## 4-week solo-dev demo plan

Solo-dev v1 launches with **one real family** — my own or a friend's — as the test case. Full scale is post-acceptance.

### Week 1 — Foundation
- Monorepo + Vercel deployment
- Postgres schema for families, branches, members, rituals
- WhatsApp Business API + Twilio (for Indian branches' voice notes)
- Stripe + Razorpay sandbox accounts
- Claude SDK wired

### Week 2 — Branch Agent + Festival KB
- Branch Agent abstraction with per-branch memory
- Festival & Ritual Calendar with 20 major Hindu + 10 Muslim/Sikh/Christian observances
- Demo: single-branch (India only) orders Janmashtami meal for one family

### Week 3 — Multi-branch + Time-Zone Coordinator
- Time-Zone Coordinator with sympathetic / synchronous rule logic
- Three-branch family (Ahmedabad + London + NJ) synchronized meal
- Multi-currency payment flow (Stripe USD/GBP + Razorpay INR) sandboxed end-to-end
- FX lock window tested

### Week 4 — Messaging + demo
- Cross-Branch Messaging Agent in English + Gujarati + Hindi
- Voice notes for grandparents via Sarvam
- Demo video: a real 4-branch family doing Janmashtami together, live, on camera
- Architecture one-pager + payment-flow safety case for Swiggy review

### Stretch (post-acceptance)
- Dineout integration for "go out together" rituals
- Pre-seeded festival calendars for Parsi, Buddhist, Jain calendars
- Family-tree onboarding flow that scrapes a family WhatsApp group with permission
- B2B variant: Indian wedding planners use Parivar Pe for guest-family coordination

---

## Naming & branding

- **Parivar Pe** (परिवार पे) — "on the family." Warm, Hindi-first but understood across India. The "pe" echoes PhonePe, which every Indian internet user knows — subtly positions as a family-payment product.
- Tagline candidate: *"Dur rah ke bhi, saath khayen."* ("Eat together, even from afar.")
- Brand colour: turmeric yellow #E4B04A with deep green #2F4F3E — festival palette, not startup palette.
- Typography: Fraunces + Noto Sans Devanagari + Noto Sans Gujarati + Noto Sans Latin.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target families by month 6 | 500 (each family = 3-8 branches) |
| Branches per family average | 5 |
| Rituals per family per year | ~40 (20 religious + birthdays + anniversaries) |
| Orders per ritual average | 3-4 Indian branches per ritual (diaspora branches may be non-Swiggy) |
| Average order size | ₹3,500 per Indian branch per ritual |
| Monetisation intent | 3% convenience fee on international-to-India splits; zero fee on India-only |
| Retention target | D365 ≥ 70% (families don't churn between festivals) |

---

## What Swiggy gets from featuring this

- Direct wedge into NRI remittance-via-food, a category no one owns.
- Brings international-card transaction volume to Swiggy that the Indian app cannot process today.
- Featured story: "Mihir in San Jose, Priya in London, and Ba in Ahmedabad eat thepla together. Three countries. One Swiggy order per household. One family ritual."
- Natural partnership with Indian wedding industry (13M weddings/year, extended family logistics identical).

---

## If Swiggy pushes back

**"Payment orchestration across five processors is terrifying."**
→ Agreed. That's why it's an isolated agent with a formal state machine, two-phase commit, and FX locks. The first six months run with ₹50k order caps; expansion only after two full festival cycles without a reconciliation break. A failing payment orchestrator downgrades gracefully: rituals still fire emotionally, delivery holds until settle.

**"Why not just have each branch place its own Swiggy order separately?"**
→ Because "separately" is what the family does today and it's where the failure mode lives. Half the branches forget; the Ahmedabad grandparents' meal arrives while London's hasn't been placed; the ritual collapses. Coordination is the product. The agent team is the minimum structure that makes coordination reliable.

**"Does Swiggy's existing international UPI solution cover this?"**
→ Partially, but UPI-international covers payment rails only. Parivar Pe sits on top as the orchestration layer: ritual calendar, multi-branch agents, same-dish-same-day synchronization. It consumes payment rails; it doesn't replace them.

**"Isn't this just Remit Khaana scaled?"**
→ Remit Khaana (`04-remit-khaana.md`) is a single NRI → single parents flow. Parivar Pe is N-to-N across an extended family with ritual semantics. Different team structure, different user, different economic model. Remit Khaana is the child of Parivar Pe; Parivar Pe is the full family.

**"What if a branch goes offline during a ritual?"**
→ Coordinator detects missing confirmations by a deadline, notifies the group-admin cousin, and either proceeds without that branch (with its pro-rated payment released) or holds the ritual. Family-declared default at setup.
