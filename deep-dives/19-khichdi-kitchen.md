# 19 — Khichdi Kitchen: Full Deep Dive

When you're sick enough that picking a restaurant is too many decisions, an agent that just *knows* what you need is genuinely useful. The hard part is the condition-to-food knowledge graph — a medical-adjacent problem that Indian grandmothers have solved for 3,000 years and nobody has coded up.

---

## The one-sentence pitch

**Khichdi Kitchen** is a one-sentence symptom-to-order agent that maps "I'm sick" to the right comfort food, pharmacy essentials, and hydration — drawing on a curated Indian-grandmother knowledge graph (cold → tulsi chai + ginger honey; stomach bug → banana + curd rice + ORS; menstrual cramps → khichdi + jaggery + heat patch) across Swiggy Food and Instamart so a sick person makes zero decisions past "I feel awful."

---

## The 90-second pitch

When you're healthy, ordering food is a dopamine game — scrolling, comparing, treating yourself. When you're sick at 2pm with a stomach bug and a 101°F fever, it's an obstacle. You don't want to browse. You don't want to read reviews. You don't want to make 40 micro-decisions about paneer vs chicken when you can barely keep water down. You want someone to show up with khichdi, curd, a bottle of ORS, and paracetamol, and leave.

Khichdi Kitchen is that someone. The user sends one message: "pet kharab hai" or "cold + headache" or "cramps day 1." The agent cross-references a condition-to-remedy graph built from Indian household medicine (not Bay Area wellness influencers), determines what helps and what to avoid, composes a combined Food + Instamart order, and asks a single confirm. Delivery prioritised. Sick-friendly (quiet delivery, leave-at-door). Thirty minutes later you're eating khichdi and not questioning your life choices.

The hard engineering is the knowledge graph. The hard product is the restraint: resist the temptation to make this a medical product. It's comfort food with common sense, not telehealth.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Khichdi Kitchen scores |
|---|---|
| MCP composition | ✔ Food (khichdi/soup/curd-rice) + Instamart (ORS, paracetamol, electrolyte) in one flow |
| Agent architecture | ✔ Symptom parser → condition classifier → remedy planner → fulfilment |
| Hard sub-problem | ✔ Ayurveda-aware food-condition knowledge graph, safety disclaimers |
| Specific user | ✔ Sick-today adults 20–50 living alone in urban India |
| Distribution hypothesis | ✔ Used once, remembered forever; WhatsApp forward when a friend falls sick |
| Compounding usage | ✔ Average adult has 6–10 minor illness days a year; household pooling pushes it higher |
| India-depth | ✔ Khichdi, jaggery-water, tulsi-kadha, saunf tea, kanji, moong dal khichdi — no Western parallel |
| Banned-list clean | ✔ Pure Swiggy catalog; clear "not a medical product" disclaimer |

---

## Target user (persona)

**"Rohit, 28, Bangalore"** — software engineer, lives alone in HSR Layout. Catches a stomach bug every three months from questionable office food. Currently: opens Swiggy, stares at biryani for 15 minutes, orders biryani, regrets biryani. If a bot said "I'll send khichdi + ORS + crackers in 40 minutes?" he would say yes every single time.

**"Neha, 33, Pune"** — working mother of two. Her kids catch colds in rotation six months of the year. "Cold-and-cough for a seven-year-old, no dairy" is a lookup she does on WhatsApp to her mother who lives in Nagpur. Khichdi Kitchen is that WhatsApp forward, codified.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                   User Channels                                  │
│   WhatsApp (primary, voice + text)    SMS fallback              │
└────────────────┬──────────────────────────────┬───────────────┘
                 │                              │
                 ▼                              ▼
       ┌─────────────────────────────────────────────────┐
       │          Symptom Parser (Claude Sonnet 4.6)      │
       │  Free-text → structured symptom cluster          │
       │  Handles Hinglish: "pet kharab", "bukhaar",      │
       │  "jukaam", "sardard", "cramps", "loose motions"  │
       │  Hedges confidently below threshold              │
       └──────────────────┬──────────────────────────────┘
                          │
                          ▼
       ┌─────────────────────────────────────────────────┐
       │          Condition-to-Remedy Graph                │
       │  Curated YAML: conditions × recommended foods    │
       │                 × avoid foods × OTC essentials   │
       │  Sources: Ayurveda + allopathic nutrition + home  │
       │           remedy canon (cited)                    │
       │  Safety-gate rules (escalate to doctor)           │
       └──────────────────┬──────────────────────────────┘
                          │
                          ▼
       ┌─────────────────────────────────────────────────┐
       │          Remedy Planner Agent                     │
       │  Composes a basket:                               │
       │    - food options (Food MCP)                      │
       │    - pharmacy essentials (Instamart MCP)          │
       │    - hydration / electrolytes                     │
       │  Cross-checks user preferences + allergies        │
       └──────────────────┬──────────────────────────────┘
                          │
          ┌───────────────┼────────────────┐
          ▼               ▼                ▼
   ┌────────────┐  ┌────────────┐   ┌────────────┐
   │ Food MCP   │  │ Instamart  │   │ Safety     │
   │ - soft     │  │ MCP        │   │ Escalator  │
   │   veg      │  │ - ORS      │   │ - red-flag │
   │ - khichdi  │  │ - para-    │   │   symptom  │
   │ - soup     │  │   cetamol  │   │   detector │
   │ - curd-    │  │ - crackers │   │ - "see a   │
   │   rice     │  │ - hydralyte│   │   doctor"  │
   └────────────┘  └────────────┘   └────────────┘
```

### Key components

**Symptom Parser.** Free-text in, structured symptom out. Hinglish-native; handles voice-note input. Built as a Claude Sonnet 4.6 prompt with a strict output schema (JSON). Ambiguous input ("I feel weird") triggers a clarifying question, not a guess.

**Condition-to-Remedy Graph.** The IP. A curated YAML file (version-controlled, reviewed by a clinical-nutritionist advisor) mapping ~25 common conditions to:

- Foods that help
- Foods to avoid
- OTC essentials to have on hand
- Hydration strategy
- Red-flag symptoms that should escalate to a doctor

Example snippet:

```yaml
stomach_bug:
  aliases: ["loose motions", "pet kharab", "diarrhoea", "upset stomach"]
  recommend_food:
    - curd_rice
    - moong_dal_khichdi_no_spice
    - banana
    - toast_dry
    - kanji
  avoid_food: [fried, spicy, dairy_heavy_paneer, coffee, alcohol, salad]
  instamart_essentials:
    - ors_packets
    - electrolyte_drinks
    - bananas
    - curd_small_pack
    - probiotic_yoghurt
  hydration: "ors every 2h, clear fluids, avoid dairy-heavy milk"
  red_flags: ["blood in stool", "fever >39C", ">24h no water retention"]
```

**Remedy Planner Agent.** Takes a condition and the user's known preferences (veg/non-veg, lactose intolerance, food allergies, what's nearby) and composes a basket. It's constraint-satisfaction with a strong preference for familiar and simple.

**Safety Escalator.** Hard-coded rules. If red-flag symptoms appear in the user message, the agent does not place an order — it recommends the user see a doctor and offers to call a hospital ambulance service (a callable API, not a gimmick). "Not a medical product" is a visible statement at every step.

**Food + Instamart MCPs.** Same servers as Rasoi, different usage pattern — speed-first (soonest delivery slot), gentleness-first (filters for "simple," "no spice," "kids-friendly" where relevant).

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Filtered by distance (fastest delivery) + cuisine tags for comfort foods |
| `search_menu` | Keyword search for "khichdi", "moong dal", "curd rice", "soup" across nearby restaurants |
| `get_restaurant_menu` | Verify no-spice / eggless / plain variants exist |
| `update_food_cart` | Assemble with single main + safe side |
| `place_food_order` | Post-confirmation only, priority delivery where available |

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `search_products` | ORS, paracetamol, electrolyte drinks, crackers, bananas |
| `update_cart` | Bundle pharmacy + hydration + snack |
| `checkout` | Combined with expected 15–20 min delivery in urban areas |
| `track_order` | Real-time updates, user can sleep through them |

### Example chained flow: "pet kharab hai" at 2pm

```
1. User WhatsApp voice note: "Yaar pet kharab hai subah se,
   kuchh khana chahiye jo ok rahe."

2. Symptom Parser → {primary: stomach_bug, severity: mild,
   hinglish_idiom: "pet kharab"}

3. Graph lookup → recommendation set:
   - foods: curd_rice | moong_dal_khichdi | banana
   - avoid: fried, spicy, heavy dairy
   - essentials: ORS sachets, electrolyte bottle, plain biscuits

4. Remedy Planner:
   - Food MCP: search_restaurants near user, filter by "thali/south
     indian/home-style", fastest delivery
   - search_menu("curd rice") + search_menu("moong dal khichdi")
   - Top candidates: 2 restaurants within 15 min delivery
   - Instamart MCP: search_products(["ORS", "electrolyte", "banana"])
   - Compose bundle: 1 curd rice (28 min) + Instamart (ORS x4, bananas
     x6, plain biscuits x1) — 18 min

5. WhatsApp reply (generated by agent, in matching Hinglish register):
   "Curd rice + ORS + kela bhej deta hun — 30 min. Aaram kar.
    Spicy/fried bilkul nahin. Confirm?"

6. User: "haan"

7. Parallel tool calls:
   - update_food_cart + place_food_order (curd rice)
   - update_cart + checkout (Instamart bundle)

8. Track both. Send gentle updates only at key milestones
   (out-for-delivery, delivered). No spam.

9. 6 hours later, check-in: "Kaisa feel ho raha hai? Need anything else?"
   - If user says worse: safety escalator kicks in → hospital helpline.
```

---

## The hard parts

### 1. Building the condition-to-remedy graph defensibly

**Problem:** This is a medical-adjacent knowledge claim. "Eat curd rice for stomach bug" is broadly safe; "eat X for Y" that accidentally contradicts medical advice is not.

**Approach:**
- Scope hard to: common minor illnesses (cold, cough, stomach upset, menstrual cramps, mild headache, seasonal fatigue, post-workout soreness). Excluded: anything serious.
- Reviewed by a clinical nutritionist and an AYUSH practitioner.
- Every entry cited: either Ministry of AYUSH / WHO / NIN / ICMR guidance or a named household-cookery source (e.g., Tarla Dalal, Sanjeev Kapoor on khichdi).
- Visible at every step: "This is comfort food guidance, not medical advice. If you're not better in 24 hours, see a doctor."

### 2. Hinglish symptom parsing across regional idiom

**Problem:** "Pet kharab" is North Indian; "vayittu kashtam" (Tamil) or "vayiraala aasai illa" (Kannada) convey the same thing. Voice notes often mix languages and include "non-medical" context ("khaana acha nahin laga raha").

**Approach:**
- Per-region synonym dictionary (aliases in the YAML).
- Claude Sonnet 4.6 with few-shot Hinglish symptom-parsing examples.
- Voice note → Sarvam Shuka transcription → text parse.
- Low-confidence parses escalate to a clarifying question rather than guess.

### 3. Speed-first fulfilment for a user who feels bad

**Problem:** Average Swiggy delivery is 28–45 minutes. A person with a stomach bug should not wait 45 minutes for ORS.

**Approach:**
- Instamart's 10–15 minute delivery slots get priority for pharmacy essentials.
- Food MCP queries filtered by delivery-time-ascending, not rating-descending.
- Parallelise: pharmacy arrives in 15 min, food in 28 min — user has ORS the moment it matters most.

### 4. The safety-escalation problem

**Problem:** A user types "I have chest pain and can't breathe" into a food agent. The wrong response is "Would you like some soup?"

**Approach:**
- Hard-coded red-flag detector runs before the remedy planner.
- Red flags: chest pain, can't breathe, fainting, blood in stool/vomit, high fever >39°C sustained, severe dehydration, pregnancy-with-bleeding, any child <2y with symptoms.
- Response pattern: "This sounds serious. Please call [local emergency number] or go to the nearest hospital. Do you want me to help find one?" → falls back to Dineout-like hospital search (if Swiggy ever exposes that) or a static emergency-info card.

### 5. The "sick people can't confirm clearly" UX problem

**Problem:** The user is cognitively impaired by illness. A verbose confirmation flow fails.

**Approach:**
- One-tap confirm. Yes / No. That's it.
- Default to the most likely basket; expose "tweak" as a secondary action.
- Leave-at-door delivery note auto-enabled; user doesn't have to think about opening the door in pyjamas.

---

## 4-week solo-dev demo plan

### Week 1 — Graph + parser

- [ ] YAML knowledge graph for 25 conditions with citations
- [ ] Claude Sonnet 4.6 symptom parser with few-shot Hinglish examples
- [ ] Red-flag rule engine
- [ ] Domain + privacy policy + "not medical advice" statement

### Week 2 — Single-MCP happy path

- [ ] WhatsApp Cloud API integration
- [ ] Swiggy Food MCP connected
- [ ] End-to-end: text symptom → single food recommendation → order placed
- [ ] Simple user profile (veg/non-veg + allergies)

### Week 3 — Dual-MCP composition

- [ ] Swiggy Instamart MCP connected
- [ ] Parallel food + pharmacy orders with unified tracking
- [ ] Speed-first ranking on both servers
- [ ] Priority-delivery flags where exposed

### Week 4 — Voice + demo

- [ ] Sarvam Shuka voice-note parsing
- [ ] Gentle post-order check-in (6h later)
- [ ] Demo video: user on bed with stomach bug sends one voice note, 30 min later eats khichdi
- [ ] Architecture + knowledge-graph one-pager

### Stretch

- Household mode: parent orders for child with age-appropriate filters
- Integration with fitness / period trackers for passive symptom context
- Regional dialect pack: Tamil, Kannada, Marathi, Bengali, Malayalam
- Return-to-wellness re-check sequence

---

## Naming & branding

- **Khichdi Kitchen** — khichdi is the universal Indian sick-day food. Instantly understood. Non-medical.
- Tagline candidate: *"Tum bimaar ho. Hum khichdi laa rahe hain."* ("You're sick. We're bringing khichdi.")
- Visual: soft, warm, home-kitchen aesthetic. No hospital blue. No medical iconography.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target user cohort | Urban 20–50, living alone or in small nuclear families |
| Orders per user per year | 6–12 (illness-triggered) |
| AOV | ₹250–₹500 (food) + ₹200–₹400 (Instamart essentials) |
| Retention hypothesis | D365 ≥ 80% — once you've used it when sick, you remember forever |
| Conversion from WhatsApp share | Very high — the "send this to a sick friend" moment is the viral loop |
| Monetisation posture | Zero markup during program; long-term: partnership with electrolyte / OTC brands (no data sharing) |

---

## What Swiggy gets from featuring this

- A genuinely heartwarming story: "the app sent khichdi to my son when I was stuck at work and he was running a fever" — marketing gold.
- Proof that the Food + Instamart chain has non-obvious high-value use-cases.
- A product category nobody else is building because it requires Indian culinary + medical knowledge a Bay Area team cannot produce.
- A demonstration that the Swiggy MCPs can be used as a caring-adjacent service, not just convenience.

---

## If Swiggy pushes back

**"You're one lawsuit away from being a medical product."**
→ Disclaimers at every step. Scope restricted to common minor illness. Red-flag escalator built-in. Graph reviewed by clinical advisor. Compared to a grandmother saying "beta khichdi kha le," we are the more conservative party — we say "and also see a doctor if not better in 24 hours."

**"Won't scale past a few conditions."**
→ Twenty-five conditions covers 90% of minor illness incidents per Indian GP survey data. Each new condition is a YAML entry, not a re-architecture. The graph is the asset; it compounds.

**"Why not just let the user pick from a menu?"**
→ Because a sick person can't. The whole UX premise is collapsing decisions from 40 to 1. Two restaurants, seven menu items, five pharmacy SKUs is more than the user has brainpower for. The agent is the friend who orders for you.

**"Is the Instamart pharmacy category ready for this?"**
→ ORS, paracetamol, electrolyte drinks, crackers are already on Instamart. We're not asking for prescription pharmacy. We're using what's there.
