# 63 — Khoj: Full Deep Dive

A 500-agent fleet that scouts, contacts, and onboards restaurants in India's Tier-3 and Tier-4 cities — directly executing Swiggy's stated growth strategy for the long tail of India's restaurant supply.

---

## The one-sentence pitch

**Khoj** is a city-scoped agent team that runs one autonomous scout per target Tier-3/4 city — roughly 500 cities from Bhilwara to Balasore to Bhimavaram — discovering unlisted restaurants via Google Maps + Instagram + WhatsApp Business directories and the FSSAI public registry, contacting owners in their local language, walking them through FSSAI compliance and Swiggy onboarding, negotiating first-order commission, and digitising their menu via OCR + translation + description — all at a throughput no manual sales team can match.

---

## The 90-second pitch

Swiggy's growth is not in Mumbai or Bangalore. It is in the 500+ cities with populations between 100K and 1M — Bhilwara (Rajasthan), Hosur (Tamil Nadu), Balasore (Odisha), Bhimavaram (Andhra Pradesh), Purnia (Bihar), Solapur (Maharashtra), Bathinda (Punjab). In each of these cities there are roughly 400–1,800 active restaurants. The vast majority are not yet on Swiggy. Some are on Zomato. Most are not on any platform, because the owner didn't speak English to the last onboarding visit, or because the FSSAI license lapsed, or because the field team assigned to that district is already stretched across 12 cities and hasn't reached this one.

Swiggy has publicly committed to expanding into these cities. The math problem: manual onboarding takes a field sales person 4–8 hours per restaurant (travel, conversation, paperwork, photos, menu digitisation, bank details, first-order setup). A field team of 40 people covers maybe 2,000 new restaurants a quarter. The opportunity is 200,000+.

Khoj is a fleet of agents that does the pre-work. One agent per city. Each agent — call it the Scout — runs continuously, discovering restaurants via four public-data channels, qualifying them, contacting owners via WhatsApp or voice in their regional language, walking them through FSSAI license status check, pre-filling the Swiggy partner onboarding form, doing a first-pass menu digitisation from the owner's printed menu (via OCR + translation into Hindi/regional-language), suggesting commission terms based on the city cohort, and handing off to the Swiggy partner-success team only the restaurants that are ready to sign.

500 cities × 1 Scout agent each = 500 parallel agents. Each Scout spawns short-lived sub-agents per restaurant it works on (roughly 10–30 concurrent per city at steady state). At fleet level, Khoj is performing the pre-work that 40 field staff cannot — and it does it in the restaurant owner's own language, on his own timezone, through WhatsApp rather than a site visit.

This is the most directly-pitchable idea in the entire Builders Club portfolio because it maps one-to-one onto a stated Swiggy priority: Tier-3/4 expansion.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Khoj scores |
|---|---|
| MCP composition | ✔ Swiggy Partner MCP + Google Maps + FSSAI registry + WhatsApp + Sarvam voice |
| Agent architecture | ✔ 500-agent fleet at national scale, per-city Scout + per-restaurant sub-agents |
| Hard sub-problem | ✔ Menu OCR + multi-language translation + FSSAI registry parsing + owner dialog |
| Specific user | ✔ Unlisted restaurant owner in Tier-3/4 + Swiggy's own partner-success team |
| Distribution hypothesis | ✔ Direct pipeline into Swiggy growth team — no external distribution needed |
| Compounding usage | ✔ Every city's data compounds; onboarded restaurants become daily active supply |
| India-depth | ✔ 500-city language coverage, FSSAI process knowledge, regional market norms |
| Banned-list clean | ✔ Uses public APIs only; no competitive platform observed; Swiggy-internal tool |

---

## Target user (persona)

**"Mohan Tiwari, 47, Chhapra (Bihar)."** Owns "Tiwari Chaat Bhandar," a 22-year-old snack-and-sweets shop near Chhapra Railway Station. 11 staff including two cousins. Daily customer count ~280. Menu is a printed A4 laminated sheet, updated last in 2022, 34 items in Hindi only. FSSAI license: he has one from 2019, has not renewed in the last two cycles. He is not on any food delivery platform. He has heard of Swiggy from his nephew in Patna. He has never tried to join because (a) he doesn't know how, (b) the one field visit he recalls was conducted in English, (c) the commission numbers his cousin quoted him sounded unreasonable and he dropped it.

A Khoj Scout for Chhapra city discovers Tiwari Chaat Bhandar in week 2 of operation — listed on Google Maps, 4.3 rating, 287 reviews, photos showing good-quality chaat. It cross-references WhatsApp Business directory (number listed). It sends a message in Bhojpuri-Hindi hybrid:

> "Namaste Tiwari ji, main Swiggy ka digital sahayak hoon. Aapki dukaan Google par dekh ke message kar raha hoon. Kya aap Swiggy par apna khana beyonda chahenge? Process 3 din mein ho jata hai, aur hum aapki madad karenge. Jawab dijiye ya WhatsApp call kariye."

Mohan replies "hn batao." The Scout starts a 20-minute WhatsApp voice-dialog-supported onboarding. FSSAI status is checked — expired, the agent walks him through renewal (the 5-page government form is pre-filled from his inputs, handed off to a FSSAI consultant partner for ₹1,800 all-in). Menu photos from his printed sheet are OCR'd, translated into Hindi standard + English, augmented with descriptions by the Description-Writer agent (reused from Darshan). First-order commission is negotiated based on the Chhapra cohort (new-merchant 10% for first 3 months, then 18%). Delivery radius, store hours, payment setup, all configured via dialog.

The Scout hands off a fully-prepared package to Swiggy's partner-success team. A real human visits Mohan's shop on Day 7 for final verification, bank KYC, and equipment pickup (the Swiggy partner tablet). Mohan is live on Swiggy on Day 10.

Without Khoj, this restaurant doesn't join Swiggy for 18–24 months, if ever.

The second persona is **Swiggy's growth team** — a regional growth lead managing 80+ cities wants a dashboard showing her fleet of 80 Scout agents' pipeline: prospects discovered, conversations active, onboardings in-flight, completed this week, blockers (FSSAI issues, menu quality, bank KYC stuck).

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    Swiggy Growth Team Console                            │
│  Fleet dashboard · Per-city drill-down · Per-restaurant trace            │
│  Regional growth lead view · Escalation queue · Launch-readiness report  │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │
                               ▼
              ┌──────────────────────────────────────┐
              │     Fleet Coordinator Agent           │
              │   One instance across 500 cities      │
              │   Load-balances Scout workload        │
              │   Cross-city learning feedback loop   │
              └──────────────────┬───────────────────┘
                                 │
              ┌──────────────────┼────────────────────┐
              │                  │                    │
              ▼                  ▼                    ▼
       ┌────────────┐     ┌────────────┐       ┌────────────┐
       │ Scout      │     │ Scout      │  ...  │ Scout      │
       │ Agent      │     │ Agent      │       │ Agent      │
       │ Chhapra    │     │ Bhilwara   │       │ Bhimavaram │
       │ (Hindi+    │     │ (Hindi+    │       │ (Telugu+   │
       │  Bhojpuri) │     │  Mewari)   │       │  English)  │
       └──────┬─────┘     └──────┬─────┘       └──────┬─────┘
              │                  │                    │
   per-restaurant fanout (10–30 concurrent sub-agents per Scout)
              │                  │                    │
      ┌───────┴─────────────────────────────────────┐
      │                                              │
      ▼                                              ▼
┌───────────────┐ ┌───────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐
│ Discovery     │ │ Outreach      │ │ FSSAI-     │ │ Menu-OCR   │ │ Commission │
│ Sub-Agent     │ │ Sub-Agent     │ │ Navigator  │ │ Sub-Agent  │ │ Negotiator │
│ (Maps, IG,    │ │ (WhatsApp,    │ │ Sub-Agent  │ │            │ │ Sub-Agent  │
│  WA Business, │ │  voice call,  │ │            │ │            │ │            │
│  FSSAI index) │ │  SMS)         │ │            │ │            │ │            │
└───────────────┘ └───────────────┘ └────────────┘ └────────────┘ └────────────┘
                                 │
                                 ▼
              ┌──────────────────────────────────────┐
              │   Onboarding-Contract Sub-Agent       │
              │   Final package → Swiggy partner team │
              └──────────────────┬───────────────────┘
                                 │
                                 ▼
              ┌──────────────────────────────────────┐
              │        Shared Memory Layer            │
              │  Postgres + pgvector + S3 (evidence)  │
              │  Per-city state, per-restaurant trace │
              └──────────────────┬───────────────────┘
                                 │
                                 ▼
              ┌──────────────────────────────────────┐
              │          MCP Client Layer             │
              └──┬─────────┬─────────┬──────────┬────┘
                 │         │         │          │
                 ▼         ▼         ▼          ▼
           ┌──────────┐┌─────────┐┌─────────┐┌──────────────┐
           │ Swiggy   ││ Google  ││ WhatsApp││ FSSAI Public │
           │ Partner  ││ Maps MCP││ Cloud   ││ Registry API │
           │ MCP      ││         ││  API    ││              │
           └──────────┘└─────────┘└─────────┘└──────────────┘
```

---

## Claude Code Agent Team Architecture

Khoj's hero claim is fleet-scale parallelism. 500 cities × 1 Scout agent. Each Scout manages 10–30 concurrent per-restaurant sub-agent cascades. At steady state the fleet runs ~6,000–12,000 concurrent agent traces, all coordinated through a shared state spine.

### Fleet Coordinator *(single global instance)*

The top of the tree. Responsibilities:

- Instantiate Scout agents for the 500 target cities, phased rollout (100 cities/month).
- Global quota management (API rate limits on Google Maps, WhatsApp Cloud API, FSSAI registry).
- Cross-city learning feedback — when Scout Chhapra discovers that Bhojpuri-Hindi greeting gets 40% higher response than Standard Hindi, this learning propagates to other Bhojpuri-speaking cities (Siwan, Gopalganj, Motihari).
- Cost budgeting — each city Scout has a monthly token budget proportional to that city's expected yield (Tier-3 cities with 1,200+ eligible restaurants get larger budgets than Tier-4 cities with 300).

### Scout Agent *(one per city, 500 total)*

The core unit. Long-lived — this agent runs for the Swiggy-level lifetime of the city-expansion effort, potentially years.

Each Scout has:

- **City profile** — population, language mix, dominant cuisine types, existing Swiggy partner count, estimated unlisted-restaurant pool, FSSAI compliance rate, internet penetration, WhatsApp-Business density.
- **Language configuration** — primary (e.g. Tamil for Hosur, Bhojpuri-Hindi for Chhapra, Telugu for Bhimavaram), secondary (English as fallback), special dialects.
- **Target list** — the running pipeline of discovered restaurants in that city.
- **State** — which prospects are in which stage of the funnel.

The Scout runs a daily cycle:

1. **Discovery pass (morning)** — spawn Discovery Sub-Agents to scan sources, dedupe, score.
2. **Outreach pass (midday, evening — owner-awake hours)** — launch outreach to newly qualified prospects.
3. **In-flight check (continuous)** — progress on prospects already in onboarding.
4. **Handoff pass (end of day)** — mature prospects handed to Swiggy partner-success queue.
5. **Reflection (nightly)** — learn from today's conversion patterns, update local priors.

### City fleet — realistic mix

To make the fleet concrete, here's a 50-city slice representative of the full 500:

| Tier | Cities (illustrative) | Primary language(s) |
|---|---|---|
| **Tier-3 North** | Bhilwara, Bathinda, Kurukshetra, Meerut, Moradabad, Saharanpur | Hindi + Mewari / Punjabi |
| **Tier-3 East** | Chhapra, Muzaffarpur, Bhagalpur, Balasore, Rourkela, Durgapur, Siliguri | Hindi + Bhojpuri / Odia / Bengali |
| **Tier-3 West** | Solapur, Kolhapur, Nanded, Akola, Bhuj, Junagadh, Mehsana | Marathi / Gujarati |
| **Tier-3 South** | Hosur, Tiruchirappalli, Thanjavur, Bhimavaram, Warangal, Mangaluru, Udupi | Tamil / Telugu / Kannada |
| **Tier-4 mix** | Barmer, Purnia, Begusarai, Tumkur, Sircilla, Hisar, Latur, Ratnagiri | Local-dialect heavy |

Each Scout's language model is calibrated per city. Bhilwara Scout speaks Hindi primarily but understands Mewari phonetic inputs. Hosur Scout speaks Tamil + Kannada (border town). Mangaluru Scout speaks Tulu + Kannada + Konkani.

### Discovery Sub-Agent *(per Scout, frequent)*

Spawned multiple times per day. Runs in parallel across four sources:

**Google Maps** (Places API + Nearby Search):
- Query radius expanding in rings from city centre.
- Filter: food-category places (restaurant, cafe, sweet-shop, chaat, dhaba, bakery, mess, tiffin-centre).
- Fetch: name, address, phone, rating, review count, photos, open/closed status, price range.
- Rate limits: ~5,000 queries/city/day budgeted.

**Instagram Business profiles** (public profile metadata via allowed endpoints):
- Geo-filtered search for food businesses.
- Pull: follower count, post volume, location tags, bio-listed phone.
- Only where profile is public and business-categorised.

**WhatsApp Business directory** (public listings):
- Category: Restaurants.
- Geo-filtered by city.
- Rich metadata: business hours, menu link (if published), response time.

**FSSAI Public Registry**:
- Scrapes the public FSSAI search (licensed restaurants by city).
- Cross-references against discovered names to (a) enrich existing prospects and (b) surface licensed-but-unlisted-anywhere restaurants.

**Dedup + qualification scoring**:
- Address/phone matching across sources (fuzzy match, Sarvam transliteration for name variants).
- Qualification score: hours open × rating × review count × cuisine × photo quality × FSSAI status.
- Minimum score to enter outreach queue: 0.62.

Output: new prospects pushed to the Scout's pipeline.

### Outreach Sub-Agent *(per prospect)*

Short-lived, one spawned per restaurant prospect. The most linguistically sensitive agent.

Step 1 — channel select:
- WhatsApp Business contact exists → WhatsApp message (preferred).
- Google Maps phone number only → WhatsApp message to that number (70% of Indian small businesses have WhatsApp on their business line) with SMS fallback.
- Only voice → voice call via Twilio + Sarvam Bulbul TTS for local-language IVR.

Step 2 — initial message in the Scout's configured language:

Example for Chhapra (Bhojpuri-Hindi hybrid):
> "Namaste Tiwari ji. Main Swiggy ka digital sahayak bot hoon. Aapki dukaan 'Tiwari Chaat Bhandar' Chhapra mein Google par dekh ke sampark kar raha hoon. Agar aap apna khana online beyonda chahte hain toh main aapko WhatsApp par hi Swiggy par add karne ka tarika bata sakta hoon. Teen din mein process ho jata hai. Kya aap interested hain?"

Example for Hosur (Tamil):
> "வணக்கம். நான் ஸ்விக்கி டிஜிட்டல் உதவியாளர். உங்கள் ஹோட்டல் 'ஸ்ரீ லட்சுமி விலாஸ்'-ஐ கூகிளில் பார்த்து தொடர்பு கொள்கிறேன். உங்கள் உணவை Swiggy-ல் விற்க விரும்பினால், நான் WhatsApp-ல் உதவுகிறேன். 3 நாட்களில் முடிந்துவிடும். ஆர்வம் உள்ளதா?"

Step 3 — dialog management:
- Branches: YES / MAYBE / NO / QUESTION / NO-REPLY.
- MAYBE branch: surface common objections, answer (commission terms, equipment, delivery radius, FSSAI help).
- QUESTION branch: route to FAQ knowledge base; unknown questions escalate to human.
- NO-REPLY: retry after 48h with a different angle (successful local peer example: "Sharma Mithai Bhandar, 2km from you, joined last month, doing 40 orders/day").
- NO: mark and do not contact for 6 months. Respect opt-out.

Step 4 — once engaged, sequence:
- Soft qualification (storefront type, operating hours, estimated orders/day)
- FSSAI status check (trigger FSSAI-Navigator Sub-Agent)
- Menu capture (trigger Menu-OCR Sub-Agent)
- Commission discussion (trigger Commission-Negotiator Sub-Agent)
- Final package handoff (Onboarding-Contract Sub-Agent)

Uses **Sarvam AI** as the core multilingual stack (ASR for voice notes, TTS for voice calls, translation for any inter-language bridging needed).

### FSSAI-Navigator Sub-Agent *(per prospect, triggered on FSSAI step)*

Specialised knowledge agent. Tasks:

- Look up existing FSSAI license status on the public registry using restaurant name + address + owner phone.
- Interpret: registered / renewed / expired / never-registered.
- Walk owner through the specific path:
  - Never-registered: FSSAI Basic Registration (annual turnover < ₹12L) or FSSAI State License (₹12L–₹20Cr). Links to online form; agent pre-fills what it can from discovered data.
  - Expired: renewal form, timeline, cost (₹100–₹2000/year depending on category).
- Hand off to a FSSAI-consultant partner network for complex cases (₹1,500–₹2,500 paid service, owner's choice).
- Track state: `FSSAI_STATUS = {active, renewal_in_progress, pending_new, not_required}`.

The FSSAI flow is a real blocker for ~35% of Tier-3/4 restaurants. Handling it in-dialog instead of referring the owner to a government portal is a significant conversion lever.

### Menu-OCR Sub-Agent *(per prospect, triggered on menu step)*

Takes photos of the owner's printed menu (owner sends via WhatsApp — 1-8 photos typical).

Pipeline:

1. **Image preprocessing** — deskew, denoise, contrast normalise (critical for crumpled laminated menus photographed under yellow tube light).
2. **OCR pass** — primary **Google Cloud Vision OCR** for multi-script support, fallback **Tesseract** with regional-language models, plus **Surya OCR** for Indic scripts with challenging layouts.
3. **Multi-script detection** — many Tier-3/4 menus are half-English / half-Devanagari / half-Tamil. Each block detected and routed to appropriate post-processor.
4. **Dish extraction** — parse price + dish name from rows. Handles Indian menu conventions (footnoted Jain symbols, spicy indicators, bestseller stars).
5. **Normalisation** — "Chiken Bryani Full" → "Chicken Biryani (Full)" via a spelling-normaliser built on a 12K-Indian-dish canonical list.
6. **Translation** — cross to Hindi + English (always) + one regional language based on city.
7. **Description generation** — short, Swiggy-voice descriptions via the same Description-Writer pattern as Darshan.
8. **Owner review loop** — first-cut digitised menu sent back on WhatsApp: "Here is your menu digitised. Please confirm or edit any item." Owner replies with edits. Agent applies, re-confirms.

Output: a structured menu ready for Swiggy Partner MCP's `create_menu` + `add_menu_items` tools.

Accuracy target: ≥ 94% item capture, ≥ 91% price accuracy pre-owner-review, 99%+ post-review.

### Commission-Negotiator Sub-Agent *(per prospect, triggered on terms)*

Swiggy's commission structure varies by city tier, cuisine, merchant size, and launch-incentive programs. The Commission-Negotiator:

- Knows the current Swiggy commission framework for the city (Tier-3/4 new-merchant programs).
- Offers the standard package first.
- Handles counter-proposals from the owner ("pehle 3 mahine koi commission nahi?") by checking the negotiation envelope.
- Stays within pre-approved discount bands — cannot offer anything Swiggy hasn't authorised.
- Explicitly flags to the owner: "Yeh terms 3 mahine ke liye promotional hain. 4th month se standard rate lagu hoga."

Transparent, disclosed, logged.

### Onboarding-Contract Sub-Agent *(per prospect, final)*

The last step. Assembles the complete package:

- Restaurant profile (name, address, hours, cuisine type)
- FSSAI status + license number (or in-progress reference)
- Bank KYC (collected via dialog + document upload)
- Menu (digitised, translated, descriptions)
- Owner contact + alternate contact
- Commission terms (agreed)
- Equipment request (partner tablet, delivery-bag kit)
- Go-live date

Submits to Swiggy Partner MCP's onboarding endpoint. Sends the completed package to the regional Swiggy partner-success queue with a `READY_FOR_FIELD_VERIFICATION` flag. A human from Swiggy's team does the final site visit — KYC confirmation, signs paperwork, hands over equipment.

---

## How the agent team coordinates

Event bus: Redis Streams with per-city streams + a global stream.

Per-restaurant pipeline has explicit stages:

```
DISCOVERED → QUALIFIED → OUTREACH_INITIATED → RESPONDED → ENGAGED
  → FSSAI_RESOLVED → MENU_DIGITIZED → TERMS_AGREED → PACKAGED
    → HANDOFF_TO_SWIGGY → FIELD_VERIFIED → LIVE
```

Each state transition emits an event logged in the city's stream. The Scout tracks pipeline counts per state. Fleet Coordinator aggregates across cities for the growth team's dashboard.

Cross-city learning flows back through Fleet Coordinator:

```
Chhapra Scout discovers: Bhojpuri greeting converts 40% better
  → Fleet Coordinator notifies Siwan, Gopalganj, Motihari, Ara Scouts
  → Those Scouts A/B test, confirm, update local template
  → Aggregate win: ~17% pipeline-wide uplift
```

Cost budget per city Scout:

- Haiku 4.5 for Discovery (high volume, low complexity).
- Haiku 4.5 for early Outreach dialog (template-driven).
- Sonnet 4.6 for deeper conversations (objection handling, negotiation).
- Sonnet 4.6 for Menu-OCR refinement (spelling + translation quality).
- Opus 4.7 reserved for Fleet Coordinator's weekly cross-city learning pass.

Estimated cost per successful onboarding: ₹240–₹480 (vs. ₹2,800–₹4,200 for a manual field visit).

---

## MCP tool usage plan

### Swiggy Partner MCP (primary, write-heavy)

| Tool | Agent |
|---|---|
| `create_merchant_draft` | Onboarding-Contract Sub-Agent |
| `add_menu_items` | Onboarding-Contract (via Menu-OCR output) |
| `submit_commission_terms` | Commission-Negotiator |
| `upload_fssai_document` | FSSAI-Navigator |
| `submit_for_field_verification` | Onboarding-Contract |
| `check_merchant_status` | Scout (polling) |

### Google Maps Platform

| Endpoint | Agent |
|---|---|
| `places.searchNearby` | Discovery Sub-Agent |
| `places.getDetails` | Discovery Sub-Agent |
| `places.getPhotos` | Discovery + Menu-OCR (preliminary) |

### WhatsApp Cloud API

| Endpoint | Agent |
|---|---|
| `messages` (outbound template) | Outreach |
| `messages` (outbound free-form, within 24h window) | Outreach + Menu-OCR + Commission |
| `media` (upload/download) | Menu-OCR |
| `webhooks` (inbound) | Outreach (dialog state) |

### FSSAI Public Registry

- Public search endpoint (rate-limited, respectful crawling).
- Caching layer — one registry pull per (name + address) fingerprint, refreshed monthly.

### Sarvam AI

| Tool | Agent |
|---|---|
| `sarvam.translate` | Outreach (all cities), Menu-OCR (translation step) |
| `sarvam.asr` | Outreach (voice-note parsing), FSSAI-Navigator (voice dialog) |
| `sarvam.bulbul_tts` | Outreach (voice calls) |

### OCR stack

- **Google Cloud Vision** — primary for multi-script Indian menus.
- **Surya OCR** — open-source Indic-script specialist, secondary.
- **Tesseract** with `hin`, `tam`, `tel`, `ben`, `kan`, `mar`, `guj`, `pan` language packs — fallback.
- **Bedrock Claude 3.5 Sonnet vision** — for menus where layout OCR fails (e.g., a chalkboard menu in a photo, unusual layouts).

### Example chained flow: Chhapra, Day 12

```
09:14  Discovery Sub-Agent pulls fresh Google Maps results for Chhapra.
        New: "Tiwari Chaat Bhandar." Score 0.78. Enters OUTREACH queue.
11:02  Outreach Sub-Agent sends WhatsApp Bhojpuri-Hindi template.
11:49  Mohan replies "hn batao."
11:50  Outreach switches to free-form dialog. Soft qualifies: 280 orders/day,
        open 8am-10pm, no FSSAI online check done.
12:05  FSSAI-Navigator pulls FSSAI registry. License expired 2022.
        Agent walks Mohan through renewal. He agrees to partner-consultant
        path (₹1,800). Payment link sent. Paid.
12:31  Menu-OCR requests "please send 2-3 photos of your menu." Mohan sends 4.
12:34  OCR processes. 34 items detected. Prices extracted.
        Hindi standard + English translation complete.
        Draft menu sent back to Mohan for review.
13:02  Mohan replies with 3 edits ("samosa ₹15 not ₹12, litti-chokha should say
        'Bihari special', remove jalebi we don't do anymore"). Applied.
14:15  Commission-Negotiator offers Tier-3 new-merchant package.
        Mohan asks for 3 months zero-commission. Agent counters: 3 months at
        8%, then 18% standard. Mohan agrees.
15:30  Bank KYC collected via document upload + dialog.
16:45  Onboarding-Contract Sub-Agent packages everything. Submits via
        Partner MCP. Status: READY_FOR_FIELD_VERIFICATION.
Day 15  Swiggy field rep visits, confirms, hands tablet.
Day 18  Tiwari Chaat Bhandar goes live on Swiggy.
```

Total agent time: ~5 hours 30 minutes of elapsed wall-clock across 3 days, ~42 minutes of actual compute. Manual-equivalent effort: 6–10 hours of field staff time.

---

## Realistic onboarding metrics

Targets at steady state (month 6 of operation, 100-city pilot):

| Metric | Target |
|---|---|
| Discovery throughput per city/day | 40–120 candidates |
| Qualified prospects per city/month | 180–600 |
| Outreach response rate | 28–38% |
| Engaged-to-packaged conversion | 42–55% |
| Packaged-to-live conversion | 78–88% (field rep validates) |
| Onboarded restaurants per city/month | 18–45 |
| 100-city pilot total/month | 2,500–4,500 onboardings |
| 500-city fleet at steady state/month | 12,000–22,000 onboardings |
| Cost per successful onboarding | ₹240–₹480 |
| Cost savings vs field-only | ~85% |

For comparison, Swiggy's current field-sales-only pipeline in these tiers does ~6,000/quarter.

---

## The hard parts

### 1. Language coverage at fleet scale

**Problem:** 500 cities cover ~18 primary languages plus many regional dialects (Bhojpuri, Awadhi, Mewari, Tulu, Konkani, Sambalpuri, Chhattisgarhi, Marwari). One-size-fits-all Hindi loses conversions outside the Hindi belt.

**Approach:**
- Sarvam AI is the multilingual backbone — Indic-first design.
- Per-city language config with primary + secondary + allowed dialects.
- Dialect-aware greetings (the Scout in Chhapra starts in Bhojpuri-Hindi; fallback to Standard Hindi; English as safety net).
- Owner's preferred language detected from first reply — Scout adapts for remainder of conversation.

### 2. Avoiding spam perception

**Problem:** WhatsApp template messages at scale can trip spam heuristics, damage Swiggy's business-number reputation, and annoy recipients.

**Approach:**
- Meta-approved message templates only.
- Per-recipient opt-out respected globally (6-month cool-down).
- Outreach only during owner-awake hours for the local timezone (avoid 1am messages during server-side processing).
- Rate limits per number: max 1 initial + 2 retries + all replies within 30 days.
- Explicit "reply STOP to opt out" footer on every template.

### 3. FSSAI data reliability

**Problem:** FSSAI public registry is slow, sometimes down, sometimes returns stale data.

**Approach:**
- Cache + refresh monthly at low-priority hours.
- Treat registry as informative, not authoritative — always confirm status with owner before advising renewal.
- Partner with a FSSAI-consultant network for expert handling on complex cases (interstate licenses, category transitions).

### 4. Menu-OCR accuracy on real menus

**Problem:** Tier-3/4 menus are laminated-and-faded, handwritten, multi-script, often bad photos (owner's phone in low light).

**Approach:**
- Multi-pass OCR with fallback — Cloud Vision → Surya → Tesseract → Claude vision.
- Explicit confidence threshold; anything below triggers a "please re-take photo" dialog.
- Always confirm final menu with owner — no silent errors go live.
- Canonical dish lexicon of 12K Indian dishes to cover spelling normalisation ("Parotta" / "Parota" / "Porotta" → canonical).

### 5. Commission-negotiation boundaries

**Problem:** An agent offering terms outside Swiggy's approved envelope is a liability.

**Approach:**
- Commission-Negotiator has a hard-coded envelope per city tier, updated from Swiggy's growth-policy API.
- Out-of-envelope requests escalate to a human partner-success manager.
- Every negotiation logged with a timestamped audit trail.
- Owner receives a signed digital copy of agreed terms before final package submission.

### 6. Scam and fraud risk

**Problem:** Bad actors impersonating Khoj could scam restaurant owners. Worse, Khoj could accidentally onboard fraudulent storefronts.

**Approach:**
- Initial Khoj message always identifies as "Swiggy ka digital sahayak" and includes a Swiggy-verified phone number.
- Owner verification step — picture of storefront + FSSAI certificate + bank passbook.
- Field-rep final visit always gates go-live — no purely remote onboarding.
- Dedicated fraud-detection sub-agent flags suspicious patterns (multiple restaurants claiming same phone, FSSAI mismatch, suspicious bank details).

---

## 4-week solo-dev demo plan

### Week 1 — Single Scout (Chhapra pilot)
- [ ] Fleet infra: Next.js + Postgres + Redis Streams + S3
- [ ] Swiggy Partner MCP placeholder + OAuth
- [ ] Google Maps Places API integrated, pulls Chhapra restaurant candidates
- [ ] WhatsApp Cloud API + Meta approved template
- [ ] Discovery Sub-Agent + scoring model

### Week 2 — Outreach + FSSAI
- [ ] Sarvam AI integrated, Bhojpuri-Hindi dialog templates
- [ ] Outreach Sub-Agent with branch logic (YES/MAYBE/NO/QUESTION)
- [ ] FSSAI-Navigator scraping public registry + dialog walk-through
- [ ] 10 Chhapra prospects engaged manually (for feedback calibration)

### Week 3 — Menu OCR + Commission
- [ ] Menu-OCR pipeline (Cloud Vision + Surya) for 5 real Chhapra menus
- [ ] Hindi + English menu output + description generation
- [ ] Commission-Negotiator with envelope config
- [ ] Onboarding-Contract Sub-Agent, packaged submission

### Week 4 — Multi-city fleet + demo
- [ ] Deploy 3-city fleet: Chhapra (Bhojpuri-Hindi), Hosur (Tamil), Solapur (Marathi)
- [ ] Fleet Coordinator with cross-city learning loop
- [ ] Growth-team dashboard (pipeline counts per city)
- [ ] Demo video: Mohan Tiwari-style narrative — discovery → outreach → live in 3 days
- [ ] Architecture one-pager for Swiggy growth team

### Stretch (v2, post-acceptance)
- 10-city pilot with real Swiggy field-rep integration
- Cross-handoff to Darshan (Swiggy-aligned content pipeline for newly-onboarded restaurants)
- Cross-handoff to Chai Pani (new restaurants get cost-tracking from day 1)
- Regional growth-lead mobile app — Scout command centre

---

## Naming & branding

- **Khoj** (खोज, Hindi/Urdu) — "search" or "discovery." Active, curious, forward-moving. Feels like fieldwork, not desk-work — which is exactly the framing Swiggy's growth team will recognise.
- Tagline candidate: *"Har sheher, har dukaan."* ("Every city, every shop.")
- Never consumer-facing. Internal tool with partner-facing WhatsApp surface. The word "Khoj" appears on operator dashboards only; restaurant owners see "Swiggy ka digital sahayak."

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Cities covered Week 12 | 25 cities across 5 states |
| Onboarded restaurants from pilot | 800–1,200 |
| Cost per onboarding vs field-baseline | ₹340 vs ₹3,200 |
| Response rate to outreach | 34% vs ~18% cold-call baseline |
| Field-rep-hours saved | 2,400+ hours/month at pilot scale |
| 6-month restaurant retention on platform | ≥ 82% (matched against field-sourced cohort) |
| Target at fleet scale | 500 cities, 12K–22K onboardings/month, 140K–260K/year |

---

## What Swiggy gets from featuring this

- Direct execution of a stated strategic priority: Tier-3/4 expansion.
- A tool that doesn't replace the field team — it feeds them. Field reps stop doing cold discovery and start doing high-value verification + relationship building.
- A story: *"Tiwari Chaat Bhandar, 22 years old in Chhapra, joined Swiggy last Tuesday. The first interaction was an agent message in Bhojpuri-Hindi at 11:02am."*
- A measurable 10x in onboarding throughput per field-staff headcount.
- The most directly-pitchable project in the entire Builders Club cohort — it maps 1:1 onto Swiggy's growth OKRs.
- A moat: the 500-city language, FSSAI, and cohort-commission-negotiation data compounds rapidly and is genuinely hard to replicate.

---

## If Swiggy pushes back

**"Our field team needs to do the visit. How does an agent help?"**
→ The field team still does the visit. Khoj does the *pre-work* that consumes 70% of their current time — discovery, cold outreach, FSSAI status check, menu digitisation, preliminary commission conversation. Field rep walks in with a pre-agreed package, signs paperwork, leaves. Field productivity goes 3–5x.

**"Is Google Maps / Instagram scraping within terms of service?"**
→ Google Maps: Places API is the licensed path (paid). Instagram: only public business-profile metadata via Graph API (licensed path). No scraping beyond API terms. The FSSAI registry is a public government resource.

**"Agents impersonating Swiggy — legal risk?"**
→ Agents always identify as "Swiggy ka digital sahayak" with a Swiggy-verified number. Every conversation logs consent. Restaurant owner can always ask to speak to a human — routed to the regional partner-success team.

**"Language quality isn't good enough for owner trust."**
→ Sarvam AI is Indic-first, outperforming OpenAI/Google Translate on Indian-language idioms. Native-speaker curation of regional dialect templates per city. Early cohort tested by regional growth leads before scale.

**"What about existing restaurants on Zomato — is this cross-platform?"**
→ No. Khoj sources from Google Maps, Instagram, WhatsApp Business, and FSSAI — all neutral public sources. Swiggy does not observe Zomato. If a restaurant is on Zomato and Khoj independently discovers it via Maps, that's the market.

**"This is the most ambitious idea on the list. Why start here?"**
→ Because it's the idea with the clearest path from working demo to Swiggy line-item P&L impact. The 4-week demo proves the single-city loop (Chhapra). The 500-city scaling is a deployment exercise, not a research problem. The agent-team architecture is already proven in the Rasoi, Chai Pani, Darshan, and Ummeed designs. Khoj composes those patterns for the biggest Swiggy-internal opportunity.
