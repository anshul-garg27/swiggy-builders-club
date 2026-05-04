# 05 — Aushadhi Sathi: Full Deep Dive

Daily food + medicine + grocery coordination for parents living alone in Tier-2 cities, run by the adult child in Bangalore or Boston.

---

## The one-sentence pitch

**Aushadhi Sathi** ("medicine companion") coordinates doctor-prescribed diets, medicine-timed meals, Instamart household restocks, and a weekly Hindi check-in voice call for aging parents living alone in Tier-2 India — with the adult child in Bangalore or Boston as the quiet configurator watching from their phone.

---

## The 90-second pitch

India's elderly population will double by 2050 and is already scattered across a generation gap that no product has taken seriously. The ritual is now: parent in their late 60s or 70s living alone in Patna or Indore or Coimbatore, adult child in Bangalore or Singapore, a doctor's prescription taped to the fridge with "low sodium" and "take BP medicine 30 min after food" written in the margin, and a weekly phone call in which the child asks "did you eat" and the parent always says "haan haan, khaya."

Today three separate failure modes stack up. First, the doctor's diet advice is never actually encoded into what gets ordered — the parent orders what they've always eaten, because who translates "low-sodium" into a menu filter? Second, medicine timing depends on meal timing in ways nobody tracks — BP meds 30 minutes after food, thyroid 1 hour before breakfast, diabetes meds with food — and if the parent skips lunch because they're tired, the medicine schedule cascades into nonsense. Third, the Instamart basics (flour, milk, oil, vegetables) run out at random intervals and the parent either lives without for a day or overpays at the kirana because they don't want to bother their children.

Aushadhi Sathi is a two-sided agent. The adult child configures once — prescriptions uploaded (OCR parsed), dietary restrictions set, pharmacy info saved, emergency contacts listed, household staples defined. From then on, the parent-facing surface is a WhatsApp number + a phone callback that lets them order meals in Hindi without knowing what "low-sodium" means (the agent filters for them), reminds them of medicine timing without being nagging ("aapne lunch kar liya? 25 minute mein BP ki dawai ka time hoga"), and quietly restocks the house from Instamart on a cadence that matches their actual consumption. Once a week, a 3-minute voice call in Hindi: "how was the week, kuch taklif toh nahi, kuch badlaav chahiye?" — transcribed, summarised, sent to the adult child as a one-paragraph English digest every Sunday night.

It's a coordination product wearing a food product's clothes. The hard engineering is in the constraint solver (meal × medicine × dietary × fasting × budget), the prescription parser, and the cross-generational UX where one surface must work for a Bangalore engineer and the other for a 74-year-old grandfather who thinks apps are for young people.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Aushadhi Sathi scores |
|---|---|
| MCP composition | ✔ Food + Instamart chained around medical constraints |
| Agent architecture | ✔ Persistent memory + constraint solver + dual-surface agent |
| Hard sub-problem | ✔ Rx OCR + medical knowledge graph + generational UX |
| Specific user | ✔ Parents 60-80 in Tier-2; adult children 30-45 in metros/abroad |
| Distribution hypothesis | ✔ Senior-living communities + geriatric clinics + NRI groups |
| Compounding usage | ✔ Daily coordination; churn is life-event bound |
| India-depth | ✔ Tier-2 + Hindi + traditional diets + Indian pharma/diagnostics |
| Banned-list clean | ✔ Swiggy-branded, no aggregation, no scraping |

Bonus: this addresses a demographic megatrend (India's elderly population doubling). Swiggy can cite it in investor materials as evidence the platform is building for the next decade's customer mix, not just the millennial present.

---

## Target user (persona)

**"Rekha Sharma, 72, Indore Palasia."** Husband passed four years ago. Lives alone in a 2BHK. Son in Bangalore (37, married, one kid), daughter in Melbourne (41). Takes eight medicines a day: metformin twice for type-2 diabetes, amlodipine once for BP, levothyroxine on empty stomach at 6am, a statin, two supplements, one painkiller as needed for her knee. Her cardiologist said "low-sodium, no red meat, avoid deep fried." Her endocrinologist said "high-fibre, low-glycaemic-index." Her son in Bangalore has both prescriptions screenshotted in his gallery.

Today Rekha orders Swiggy Food about twice a week when her knee is too sore to cook. She orders what sounds familiar — biryani, paneer butter masala, a parotta — none of which respect the diet her doctors prescribed. She forgets her 6am thyroid tablet roughly once a week because there's no one to remind her. Her Instamart orders are reactive: she realises she's out of atta on a Tuesday evening and orders when the nearest shop is closed. Her son feels vaguely guilty about all of it but can only do so much from 1,400 km away.

**Parallel persona: "Rohit, 38, Koramangala Bangalore."** Rekha's son. Engineering manager. Two-year-old daughter. Married to a doctor (ironic). Wants Rekha to eat correctly and take her medicines on time without feeling surveilled. Would pay ₹499/month without thinking if it worked. Currently manages the coordination via WhatsApp messages to Rekha + occasional shared-screen sessions trying to teach her how to use the Swiggy app, which do not work.

---

## Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                    Adult Child Surface                          │
│  Web dashboard (configuration, Rx upload, weekly digest)        │
│  iOS/Android push (alerts, weekly digest)                       │
└─────────────────────────────┬──────────────────────────────────┘
                              │
                              ▼
       ┌──────────────────────────────────────────────┐
       │           Shared Agent Runtime               │
       │  Claude Sonnet 4.6 + persistent memory       │
       │  Dual-surface: configurator vs operator      │
       └──────────────────────┬───────────────────────┘
                              │
   ┌──────────┬───────────┬───┴────────┬─────────────┬────────────┐
   ▼          ▼           ▼            ▼             ▼            ▼
┌──────┐  ┌────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│ Rx   │  │ Meds   │ │ Diet     │ │ Pantry   │ │ Weekly   │ │ Alert    │
│ OCR  │  │ Schedu │ │ Constr   │ │ State    │ │ Voice    │ │ Policy   │
│ +    │  │ ler    │ │ Solver   │ │ (infer   │ │ Check-in │ │ (escal-  │
│ KG   │  │ (meal- │ │ (low-    │ │ from     │ │ (Hindi)  │ │ ation to │
│(LOINC│  │ linked │ │ Na,      │ │ orders + │ │          │ │ adult    │
│ + IN │  │ cron)  │ │ low-GI,  │ │ days-to- │ │          │ │ child)   │
│ SNOMD│  │        │ │ soft,    │ │ exhaust) │ │          │ │          │
│ subset)│ │        │ │ sattvic) │ │          │ │          │ │          │
└──────┘  └────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘
                              │
                              ▼
       ┌──────────────────────────────────────────────┐
       │              Parent Surface                  │
       │  WhatsApp (voice notes + text, Hindi)        │
       │  Twilio Voice (inbound calls)                │
       │  Weekly outbound call in Hindi               │
       └──────────────────────┬───────────────────────┘
                              │
                              ▼
       ┌──────────────────────────────────────────────┐
       │              MCP Client Layer                │
       └──────────┬───────────────────────┬───────────┘
                  │                       │
                  ▼                       ▼
         ┌────────────────┐      ┌──────────────────┐
         │ Swiggy Food    │      │ Swiggy           │
         │ MCP (diet-     │      │ Instamart MCP    │
         │ filtered       │      │ (staples, fruits,│
         │ menus)         │      │ dairy, restock)  │
         └────────────────┘      └──────────────────┘
```

### Key components

**Rx OCR + Medical Knowledge Graph.** Prescriptions in India are often handwritten, mixed English + Devanagari, abbreviated brand names. OCR layer uses Google Document AI for print + a fine-tuned model on Indian handwriting for cursive scripts. Output is structured: `{drug_name, generic, dose, frequency, timing_relation_to_meal}`. Backed by a knowledge graph that maps drugs to dietary interactions (metformin → avoid alcohol; levothyroxine → take 60min before food; MAO inhibitors → avoid aged cheese; warfarin → consistent vitamin-K) and meal-timing constraints. Sourced from RxNorm + Indian pharmacopeia + public databases (Drugs.com API surface).

**Meds Scheduler.** Per-parent, per-drug cron. Each entry is meal-linked: `metformin_morning` fires 15 minutes after breakfast eaten-signal; `levothyroxine` fires at 6am only if previous day's last meal was >3 hours before bedtime (to ensure empty stomach). Eaten-signal comes from (a) Swiggy Food order state (delivered), (b) parent's WhatsApp confirmation, or (c) a soft ping if no signal for 4 hours around expected meal window.

**Diet Constraint Solver.** Translates prescriptions into concrete filter rules applied to Swiggy menus. "Low sodium" = filter dishes with pickles, pappad, high-salt gravies. "Low-GI" = filter out white rice in large portions, sweets. "Soft diet" (post-surgery) = filter to khichdi, dal-chawal, suji-halwa. Filters are applied at menu-fetch time, not at restaurant-list time (so we don't exclude a restaurant that has one compliant dish).

**Pantry State.** Infers current household stock from order history. "Ma ordered atta 10 days ago, she uses ~1kg/week → she'll be out in 3 days → flag for restock." Basic subtraction with time-decay; works well enough for the top-20 staples that drive most restock events.

**Weekly Voice Check-in.** Every Sunday 11am local time, Twilio outbound call in Hindi: *"Namaste aunty ji, Aushadhi Sathi se baat kar rahe hain. Aap kaisi hain is hafte? Knee theek hai? Dawai regular le rahin hain? Kuch badlaav karein khane mein?"* Transcribed, sentiment-analysed, summarised, pushed as a Sunday-evening digest to the adult child in English.

**Alert Policy.** Escalation to adult child only when needed: (a) missed medicine >2h past window, (b) no meal signal for 14+ hours, (c) parent voice-note indicates distress ("tabiyat theek nahi"), (d) unusually low order frequency for 3+ days. Threshold tuning per parent to avoid alert fatigue.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Scoped to parent's pincode, filtered by diet constraint result |
| `get_restaurant_menu` | Post-filter on medical constraints (low-Na, low-GI, soft, etc.) |
| `search_menu` | For "aaj khichdi mangwa do" dish-specific intents |
| `update_food_cart` | Build meal respecting diet + calorie budget |
| `place_food_order` | After parent's verbal/WhatsApp confirmation |
| `track_food_order` | Parent doesn't need tracking UI; agent uses for meds scheduler "eaten" trigger |
| `get_orders` | For pantry state inference + preference learning |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | Proactive restock triggers from pantry state |
| `update_cart` | Build restock cart per household staple list |
| `get_cart` | Adult-child dashboard shows pending restock for approval |
| `checkout` | Auto-checkout on approved recurring list; manual approval for new items |
| `track_order` | Delivery confirmation feeds pantry-state update |
| `get_orders` | Source of truth for pantry inference |

### Example chained flow for a Wednesday afternoon scenario

```
Scenario: Wednesday 1pm, parent hasn't messaged for lunch.
         She had metformin at breakfast; next dose is with lunch.

1. Agent notices: no meal signal for 5h; metformin due with next meal
2. WhatsApp voice note to parent: "Aunty ji, lunch karna hai?
   Cardiologist ne low-sodium bola tha. Agar haan, khichdi ya dal-chawal?"
3. Parent replies (voice note): "haan beta, dal chawal mangwa do"
4. Food MCP: search_restaurants(pincode=parent, cuisine=north_indian)
5. Diet Constraint Solver: apply low-sodium filter
6. Food MCP: get_restaurant_menu(top 3 candidates)
7. Pick: Khana Khazana, dal tadka (filtered low-Na variant) + jeera rice
8. WhatsApp confirm: "Khana Khazana se dal tadka + jeera rice, ₹180, theek?"
9. Parent: "haan"
10. Food MCP: place_food_order
11. 35 min later: track_food_order → delivered
12. Meds Scheduler: schedule metformin reminder for 1:55pm (25min post meal)
13. At 1:55pm, WhatsApp reminder: "Aunty ji, BP ki nahi, metformin ka time.
    Khana ke saath liya kya?"
14. Parent confirms: "haan le liya"
15. Adult child dashboard: green tick on today's meds compliance
16. Pantry: note ~200ml rice cooked (meal size inferred) → rice stock -200g
```

This is the quiet, repeating daily rhythm that the product exists to orchestrate. No intent is dramatic; all of it matters.

---

## The hard parts

### 1. Prescription OCR for Indian handwritten Rx

**Problem:** Indian doctor's prescriptions are notoriously hard to read, often mix print and cursive, mix English drug names with Devanagari instructions, abbreviate doses ("1-0-1" means morning-none-evening, "BBF" means before breakfast, "HS" means at bedtime). Off-the-shelf OCR fails on all of this.

**Approach:**
- Two-stage pipeline: Google Document AI for the print portion + layout detection, then a domain-fine-tuned Vision model for the cursive portions (Claude Sonnet 4.6 with vision does surprisingly well on this when prompted with Indian Rx conventions)
- Abbreviation resolver: hard-coded table of Indian Rx conventions (`1-0-1`, `BBF`, `HS`, `SOS`, `stat`) mapped to structured schedule
- Human-in-the-loop: adult child confirms parsed prescription in the dashboard before it takes effect. We never auto-apply a parsed Rx without a human check.
- Backstop: hand-enter option with drug-name autocomplete powered by Indian brand database

### 2. Medicine-meal timing that isn't nagging

**Problem:** Get this wrong and the parent turns off notifications within a week. Parents in this demographic will silence anything that feels like surveillance. But getting it right is also a real medical concern — levothyroxine absorbed with food loses 30-40% bioavailability.

**Approach:**
- Gentle language in Hindi, not clinical: *"Aunty ji, dawai ka time hogaya"* not *"You are due for medication."*
- Single reminder per dose. If parent doesn't acknowledge in 20 min, one polite follow-up, then silence. No barrage.
- Acknowledgment is liberal — "haan", "le liya", "1", any confirmation counts. No authentication theatre.
- Weekly compliance report to adult child is the escalation surface, not real-time alerts (which cause alert fatigue on the child's side too)

### 3. The two-surface UX (parent vs adult child)

**Problem:** The adult child expects a dashboard with graphs, logs, configurability, exportable reports. The parent expects a conversation with a warm daughter-in-law voice. The same underlying system has to drive both surfaces without the parent ever seeing a dashboard or the adult child ever seeing a voice call.

**Approach:**
- Strict separation of concerns in the agent runtime: one persona config per surface, one tool-access config per surface. Adult child can view all parent data; parent sees no adult-child data unless they explicitly ask ("Rohit ne kya bola is week?")
- Data-model level: every record is tagged by actor (who configured it) and by visibility (parent can see, adult-child can see). Enforced in the retrieval layer, not at UI layer.
- Language switches automatically by surface: English for child, Hindi for parent. Never crossed.

### 4. Emergency vs non-emergency classification

**Problem:** Elderly parents sometimes have real emergencies. Sometimes they have small aches they'd usually mention to a family member. An agent misclassifying either direction causes real harm.

**Approach:**
- Conservative triage: any mention of chest pain, breathlessness, fall, severe headache, or any red-flag symptoms → immediate escalation to adult child + suggestion to call 108 (Indian emergency)
- Non-emergency aches are logged in the weekly digest, not real-time alerts
- Clear boundary: the agent does not try to diagnose. It only surfaces. The message to the adult child is "Ma mentioned [X] at [time] during today's check-in" — the child decides.
- Fallback emergency number (`108` emergency, saved doctor's number) is always one WhatsApp quick-reply away on the parent's surface

---

## 4-week solo-dev demo plan

### Week 1 — Dual-surface foundation
- [ ] Next.js adult-child dashboard (configuration, Rx upload, recipient profile)
- [ ] WhatsApp Cloud API webhook for parent surface
- [ ] Postgres schema: Household, Member, Rx, Medication, Meal-Log, Pantry-State
- [ ] Claude SDK integrated; persona switcher (config vs operator)

### Week 2 — Food MCP + diet constraint solver
- [ ] Swiggy Food MCP connected
- [ ] Diet constraint library (low-Na, low-GI, soft, sattvic, diabetes-friendly)
- [ ] Constraint solver applied at menu-fetch time
- [ ] Single-parent happy path: Hindi voice note → diet-compliant order placed

### Week 3 — Rx OCR + meds scheduler + Instamart
- [ ] Rx OCR pipeline (Document AI + Vision LLM + abbreviation resolver)
- [ ] Human-in-the-loop Rx confirmation in adult-child dashboard
- [ ] Meds Scheduler with meal-linked timing
- [ ] Swiggy Instamart MCP connected
- [ ] Pantry state inference + proactive restock proposals

### Week 4 — Weekly voice check-in + demo
- [ ] Sunday outbound Hindi voice call (Twilio + Sarvam Bulbul)
- [ ] Transcription + sentiment + summary → Sunday digest to adult child
- [ ] Alert policy tuned with 5 real households (dog-fooding)
- [ ] Demo video: 72-year-old parent + 38-year-old adult child, full week orchestrated
- [ ] Security/consent one-pager (DPDP + medical data handling)

### Stretch (v2)
- Tele-pharmacy integration (PharmEasy / 1mg) for Rx refill
- Doctor-visit prep (agent generates "here's what mom reported this month" summary for next appointment)
- Multi-parent households (both parents, split responsibilities)
- Regional language expansion (Tamil, Telugu, Bengali, Punjabi)

---

## Naming & branding

- **Aushadhi Sathi** (औषधि साथी) — "medicine companion" in Hindi. Respectful, warm, unambiguously medical without being clinical.
- Alternate: **Sewa Sathi** (सेवा साथी — "service companion"), **Maata-Pita Care**
- Tagline candidate (adult child surface, English): *"You're in Bangalore. Ma's dinner is taken care of."*
- Tagline (parent surface, Hindi): *"Jaise beti hoti hai, waise hi."* ("Just like a daughter would be.")
- Brand positioning: caregiving-product, not food-product. Swiggy is the logistics backbone; the product is Aushadhi Sathi.
- Visible Swiggy branding in every delivery confirmation and restock receipt — critical for the brand-hiding ban.
- Logo concept: a small diya (lamp) + a medicine bottle, warm palette. Not techy.

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Target active households | 100 by Week 12 post-launch |
| Orders/household/month | Food: 12-18; Instamart: 6-8; combined 18-26 |
| Average order value (Food) | ₹200-350 (smaller portions, single-person meals) |
| Average order value (Instamart) | ₹800-1,200 (staples + fruits + dairy) |
| Medication compliance uplift | +15% compared to self-reported baseline |
| Adult-child weekly digest open rate | ≥ 85% |
| Parent-side acknowledgment rate | ≥ 70% of voice nudges |
| D90 retention | ≥ 75% (very sticky once installed) |
| Monetisation | ₹499/month family plan paid by adult child (post-program) |

---

## What Swiggy gets from featuring this

- **Demographic megatrend.** India's 60+ population is 150M today and 250M by 2050. This is the next decade's user base.
- **Extreme retention.** Unlike millennial users who churn, elderly parents on a coordinated-care product don't churn — life events do.
- **Narrative.** Swiggy as a platform that takes care of families, not just delivers biryani. Powerful repositioning.
- **Cross-MCP composition.** Food + Instamart chained around real medical constraints demonstrates MCP-as-orchestration at the highest level.
- **NRI upsell.** Same product, paid by the child abroad, delivered to the parent at home. Opens NRI-wallet capture.
- **Ecosystem embedding.** Hospitals, geriatric clinics, senior-living communities become distribution partners. B2B2C wedge.

---

## If Swiggy pushes back

**"Medical data handling is regulatory quicksand. Are you sure?"**
→ We are. DPDP Act 2023 is the binding frame; Rx data is sensitive personal information under the Act. Our posture: explicit consent at onboarding, granular per-category consent (diet, meds, location), right-to-erasure in one tap, data minimisation (we store structured Rx, not Rx images, after parse-and-confirm), end-to-end encryption for Rx uploads, audit log for every adult-child read of parent data. No diagnosis, no treatment recommendation — we translate already-prescribed diet rules into Swiggy filters. Low regulatory surface area by design.

**"Isn't this scope creep — Food + Instamart + phone calls + Rx OCR + dashboards?"**
→ It is and it isn't. The user experience is simple (parent: WhatsApp; child: dashboard). The engineering is heavy because it has to be — coordinating a parent's day is inherently cross-domain. But we chose the 4-week demo to ship a vertical slice (one parent, one Rx, one diet constraint, one week of orchestration) that proves the architecture. Full feature surface is v2+.

**"What about parents who won't consent or feel surveilled?"**
→ We optimise the parent experience first. The parent-facing agent feels like help, not surveillance — warm Hindi voice, opt-out on every feature, no alerts sent to the child without the parent's knowledge, transparent "Rohit ne yeh dekha" disclosure when the child has accessed any log. If the parent says "band kar do", the product stops. We want the product to be chosen by the parent, not imposed on her.

**"Is this really a four-week demo or a 12-month product?"**
→ Four-week demo ships the minimum convincing loop: one parent persona, one Rx-parsed dietary constraint, one week of coordinated meals + restocks + meds reminders, one Sunday digest. Enough to prove the architecture works and earn access. Full product roadmap is 12-18 months — and the reason it's worth building is precisely that it's a multi-quarter commitment, not a weekend hackathon trick.
