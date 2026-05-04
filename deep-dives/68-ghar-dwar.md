# 68 — Ghar Dwar: Full Deep Dive

Agent-negotiated vendor verification. A synthetic-voice agent calls each new restaurant listing before it goes live on Swiggy — verifies the menu is actually available, that the operation is legitimate, that this isn't a ghost kitchen running off someone else's FSSAI license. One agent per new listing. The voice caller identifies itself as an AI verification agent. The restaurant operator always knows they're talking to Swiggy's automated verifier, never a human pretending to be a human.

---

## The one-sentence pitch

**Ghar Dwar** (घर द्वार — "home's doorway") is a vendor-verification agent team for Swiggy's new-listing onboarding: a synthetic-voice caller agent (Sarvam Bulbul + Twilio) dials each new restaurant within 24 hours of listing submission, speaks with the operator in Hindi or English after announcing itself as an automated Swiggy verifier, cross-checks claimed menu items against the live catalog, runs ghost-kitchen risk scoring (photo consistency, review pattern anomaly, FSSAI license cross-check), and either approves the listing, routes it to human review, or temporarily blocks it.

---

## The 90-second pitch

Today, onboarding a new restaurant to Swiggy is a hybrid of digital forms and a lot of goodwill. A small percentage of listings are ghost kitchens — multiple brand names running out of one cloud kitchen, often using a single FSSAI license against regulation. Some menus have items listed that the kitchen doesn't actually make. Some photos are stock images. Some listings are shell operations set up to boost delivery driver incentives before being shuttered. These issues are real, rare, and extremely difficult for human ops to catch at Swiggy's onboarding volume.

Ghar Dwar fixes this with an agent team where the hero is a synthetic voice. One agent per new listing: the caller dials the restaurant's registered number within 24 hours, says *"नमस्ते, मैं Swiggy का automated verification agent हूँ। क्या आपके पास 2 मिनट हैं?"* ("Hello, I am Swiggy's automated verification agent. Do you have 2 minutes?"), and if the operator consents, walks through a structured verification: is this address correct, are these items on your menu right now, what are your operating hours today, what's your FSSAI number. Parallel agents cross-check photos against a reverse-image-search, run the FSSAI number against the public database, score the review pattern for anomalies. Results merge: approve, human-escalate, or block.

Ghost kitchens become harder to hide. Stock-image menus get caught. The 1-5% of bad listings that cause most complaints shrink significantly. And the operator knows from sentence one of the call that they're speaking with an AI — no deceptive personation.

---

## Why this wins the review

| Signal Swiggy rewards | How Ghar Dwar scores |
|---|---|
| Agent architecture | Per-listing team of 5 agents (caller, cross-checker, risk scorer, blocker, human-escalation) |
| MCP composition | Food MCP read-side (catalog cross-check) + external public data (FSSAI, reverse image search) |
| Hard sub-problem | Synthetic-voice dialog in Hindi/English + ghost-kitchen detection + ethical call disclosure |
| Specific user | Swiggy's own vendor-onboarding ops team (B2B-internal), protecting end-users indirectly |
| Distribution hypothesis | Embedded in Swiggy's listing pipeline; no external distribution |
| Compounding usage | Every new listing; 1000+ per day in steady state |
| India-depth | Hindi voice agent, FSSAI integration, Indian ghost-kitchen patterns |
| Banned-list clean | Not adversarial; this is a network-integrity product for Swiggy |

Key appeal: this is a "network-integrity" product Swiggy would likely adopt. It shifts an expensive human-ops process to a scalable agent process, while raising quality. It's the kind of builder-club output that looks like a genuine hire pipeline.

---

## Target user (persona)

**Primary (the operator on the other end):** **"Mohan bhaiya, 48, Vadodara"** — runs a 20-seat Gujarati thali place and just listed on Swiggy. He gets a phone call from a Bengaluru number the day after he signs up. The voice says it's an AI. Mohan is a little skeptical but curious; the voice sounds natural, and the questions are sensible. The call takes 90 seconds. His listing goes live that evening. This is his first positive Swiggy touchpoint.

**Secondary (internal user):** **"Priya, 29, Vendor Onboarding Ops at Swiggy"** — reviews the escalations from Ghar Dwar. Instead of 500 new listings to check per day across her team, she sees only the 25-40 the agent team flagged. She reads the agent's rationale, spot-checks, and clears or blocks.

---

## The agent team (the hero section)

Per new listing, a team of five agents spins up. The team is ephemeral — once the listing is approved or blocked, the team tears down and its artifacts are archived.

### 1. Verification-Caller Agent (the hero)

A voice-synthesis agent that places an outbound call to the restaurant's registered number. Uses Twilio Voice for telephony, Sarvam Bulbul for Hindi/English TTS (warm, natural), and Sarvam Shuka or an equivalent ASR for the operator's responses. Claude Sonnet 4.6 drives dialog.

**Call script (opening — identical every time, never varied):**

> *"नमस्ते. मैं Swiggy का automated verification agent हूँ, AI से बात कर रहा हूँ। आपकी listing verify करनी है, कुल 2 minute का काम है। क्या आप बात कर सकते हैं अभी?"*
>
> *("Hello. I am Swiggy's automated verification agent, speaking as AI. I need to verify your listing — about 2 minutes of work. Can you talk now?")*

**Identity disclosure is the first sentence.** No exceptions. The agent never claims to be human. If the operator asks "are you a person?" at any point, the agent says "No, I am an AI system run by Swiggy. If you'd like to speak with a human, I can transfer you." Consent is explicit.

**If operator declines or asks to call back:** the agent schedules a callback at the operator's preferred time and disconnects. No hard-sell, no second-attempt within the same hour.

**If operator consents, the script covers:**

1. Address confirmation: "Your address is listed as [addr]. Is this correct?"
2. Hours confirmation: "What are your operating hours today?"
3. Menu sampling: reads 3-5 items from the listed menu at random ("Do you serve [item X]? Is it available today? Roughly what price do you charge?")
4. FSSAI confirmation: "Can you confirm your FSSAI license number starts with [first 5 digits from registered number]?"
5. Photo confirmation: "We have photos of [shop front / thali / kitchen] in your listing. Would you like us to remove any of these?"
6. Operating context: "How many people work in the kitchen?" (ghost-kitchen heuristic signal)
7. Close: "Thank you. We'll finish your verification and email you within 24 hours."

**Conversation design:**
- Max call length: 3 minutes. Hard timeout.
- Barge-in enabled (operator can interrupt, agent yields gracefully)
- If any claimed menu item is "not available today," the agent asks for a plausible explanation and logs it — not disqualifying on its own but relevant for risk scoring.
- If the agent can't understand three answers in a row (ASR failure), it apologizes and routes to human callback.
- Every call is recorded (with disclosure at the start); recording stored encrypted, retained 90 days.
- Calls are never made outside 10am-7pm local time.
- Maximum two attempts per listing over 3 days.

**TTS quality:** Sarvam Bulbul for Hindi; natural prosody is critical. A robotic voice makes operators hang up. Real-world tests suggest Sarvam outperforms Eleven Labs' Hindi on prosody and regional acceptability for this use case.

**Language handling:** starts in Hindi. If operator answers in English, switches to English. If operator speaks regional language the agent doesn't support (Tamil, Telugu, Bengali, Marathi), the agent gracefully offers "I can transfer to a human in your language" and hands off.

### 2. Menu-Cross-Checker Agent

Compares the claimed catalog listing against what the operator says during the call.

**Inputs:**
- Listing's claimed menu (from Food MCP catalog)
- Transcript of menu-confirmation portion of the call

**Output:**
- Match score: % of sampled items confirmed available, price consistency score
- Anomaly flags: items listed but operator says "not available ever" (not just today)

**Why separate:** this agent can be rerun if the caller has to retry. Keeps the caller stateless and focused on dialog.

### 3. Risk-Scoring Agent (ghost-kitchen detection)

The heavy analytical lift. Runs in parallel with the caller, synthesizing multiple signals.

**Signals it computes:**

1. **Photo consistency check.** Reverse-image search (Google Vision or Bing Visual Search API) on each listing photo. If a "kitchen photo" or "shop front" appears elsewhere on the internet as a stock image or on another restaurant's Instagram, that's a major flag. Flux-generated or AI-generated images are also detected via a simple AI-image classifier.

2. **FSSAI license cross-check.** The FSSAI public database is queryable. Ghost kitchens often reuse one license across multiple brand names at the same address. The risk scorer queries FSSAI with the claimed license number and flags if:
   - License belongs to a different business name
   - License location is more than 500m from claimed restaurant address
   - License is already associated with 3+ other Swiggy listings (not automatically disqualifying, but escalation-worthy)
   - License is expired, suspended, or flagged by FSSAI

3. **Review-pattern anomaly.** If the listing is claimed to be an existing restaurant (not brand new), reviews on the Swiggy catalog or publicly available review signals are analyzed for:
   - Sudden burst of identical-length reviews (review farming)
   - Reviews from accounts with suspicious patterns (rare given Swiggy's review integrity but worth checking)
   - Drastic rating shifts near onboarding

4. **Kitchen-scale sanity.** Based on the caller's ask "how many people work in the kitchen?" combined with the claimed menu size (if 6 people and 200 menu items, flag).

5. **Geolocation consistency.** Claimed address vs FSSAI address vs GPS of the owner's phone during the call (with operator consent to share location during verification — this is optional and declining doesn't disqualify, just lowers the confidence score).

**Output:** a risk score 0-100 with a structured breakdown of each signal. A threshold (e.g., >40 = human review; >70 = block).

**Claude model:** Opus 4.7 for the synthesis step. Each individual signal is computed by cheap deterministic tools; Opus reasons over the combined evidence.

### 4. Listing-Blocker / Reviewer Agent

Takes the final risk score and the caller's transcript, and issues one of three verdicts:

- **Approve:** risk score low, caller got clean answers, menu matches. Listing goes live.
- **Human review:** risk score moderate or signals ambiguous. Route to Priya's team with a full packet (transcript, risk breakdown, photos, FSSAI data).
- **Block:** risk score high, major red flags. Listing held; operator notified with reason; appeal path offered.

**Important:** this agent does not auto-block on its own. Even "block" verdicts are reviewed by a human within 24 hours. The agent's job is to hold the listing pending human decision. This is an ethical and legal requirement — blocking a legitimate small business based on AI judgment alone is not acceptable.

### 5. Human-Escalation Agent

Runs the escalation queue for Priya's ops team.

**Responsibilities:**
- Prioritizes escalations (highest risk first)
- Packages the evidence for fast human review (transcript, risk signals, photos, FSSAI lookup)
- Tracks SLA (4-hour review target for blocks; 24-hour for human-review tier)
- Sends reminders when escalations stale

**UI:** a simple dashboard for Priya and her team. Queue, evidence, one-click approve/block/hold.

### Orchestration diagram

```
┌──────────────────────────────────────────────────────────────┐
│              New Restaurant Listing submitted                 │
└────────────────────────────┬─────────────────────────────────┘
                             │
                             ▼
                ┌───────────────────────────┐
                │  Verification Pipeline     │
                │  Coordinator (spin up)     │
                └─────────────┬─────────────┘
                              │
         ┌────────────────────┼────────────────────┐
         ▼                    ▼                    ▼
 ┌────────────────┐  ┌────────────────┐  ┌────────────────┐
 │  Verification  │  │   Risk-Scoring │  │  Menu-Cross-   │
 │  Caller Agent  │──│     Agent      │  │  Checker       │
 │  (Twilio+TTS+  │  │   (Opus over   │  │  (Sonnet)      │
 │   ASR+Sonnet)  │  │   signals)     │  │                │
 │                │  │                │  │                │
 └────────┬───────┘  └────────┬───────┘  └────────┬───────┘
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │
                              ▼
                ┌─────────────────────────┐
                │  Listing-Blocker /       │
                │  Reviewer Agent          │
                │  verdict: approve /      │
                │  human_review / block    │
                └─────────────┬───────────┘
                              │
                ┌─────────────┴───────────┐
                ▼                         ▼
   ┌─────────────────────┐   ┌─────────────────────────┐
   │   Listing goes       │   │  Human-Escalation       │
   │   live (approve)     │   │  Agent → Priya's queue  │
   └─────────────────────┘   │  24h SLA for review     │
                             └─────────────────────────┘
```

---

## MCP tool usage plan

### Swiggy Food MCP — read-side

| Tool | Usage |
|---|---|
| `get_restaurant_menu` | Pull the listing's claimed menu for cross-checking |
| `search_restaurants` | Check if the operator's claimed address/FSSAI already matches existing listings (same-kitchen detection) |

No write operations to Swiggy's catalog. Ghar Dwar does not create or modify listings; it gates them. The final create/approve step is done by Swiggy's internal onboarding pipeline with Ghar Dwar's verdict attached.

### External tools
- **Twilio Voice** — outbound calls in India (local number, local carrier compliance)
- **Sarvam Bulbul** — Hindi/Indic TTS
- **Sarvam Shuka or Whisper-Indic** — Hindi/Indic ASR
- **FSSAI Public License Database API** — license lookup
- **Google Cloud Vision + Reverse Image Search** — photo consistency check
- **AI-image classifier** (e.g., a simple CLIP-based detector) — flag Flux/SDXL-generated imagery
- **Bedrock / Flux** — NOT used for generation; only used if we need to produce a marketing image for Swiggy's own post-verification flow (post-approval, "verified badge" creation). Mentioning here for completeness.

### Example flow for one new listing

```
T+0 — Listing submitted to Swiggy (restaurant operator signed up)
T+0 — Coordinator spins up verification team
T+0 to T+30min — Risk scorer runs in parallel:
  - Reverse image search on 5 photos: all original, clean
  - FSSAI lookup: license 10021057000123, registered to claimed
    business name, matches address within 200m, no prior flags
  - Review pattern: N/A (brand new listing)
  - Provisional risk score: 12 (low)

T+2 hours — Caller schedules call at 11am next morning (operator
  said 10am-7pm window in signup)

T+24 hours — Caller dials:
  - Opens with identity disclosure
  - Operator consents
  - Confirms address ✓
  - Hours: "10am to 11pm, closed Tuesdays" — matches listing ✓
  - Menu sample: 4 of 5 items confirmed available, 1 "available
    after 6pm only" — flag but not disqualifying
  - FSSAI first-5 digits: operator answers correctly ✓
  - Kitchen scale: "3 people, we do 60-80 orders a day"
  - Close

T+24h 10min — Menu cross-checker reconciles transcript with listing:
  97% match score

T+24h 15min — Risk scorer merges signals:
  Final risk score: 8 (low)

T+24h 16min — Blocker/Reviewer verdict: APPROVE
  Listing goes live

Total human ops touch: zero.
```

Contrast with a ghost-kitchen case:

```
T+0 — Listing submitted
T+30min — Risk scorer:
  - Reverse image search: 2 of 5 photos found elsewhere on the
    internet (stock images of a different restaurant's shop front)
  - FSSAI lookup: license belongs to a business 4.2 km away, and
    is already associated with 3 other Swiggy listings
  - Provisional risk score: 71 (high)

T+24 hours — Caller dials:
  - Operator consents reluctantly
  - Address confirmation: operator hesitates on the address
  - Menu sample: 2 of 5 items "we don't make that"
  - FSSAI first-5 digits: operator reads out a different FSSAI
    number than the one registered
  - Kitchen scale: "12 people, we do 600 orders a day"

T+24h 15min — Menu cross-check: 40% match, major anomaly

T+24h 20min — Risk scorer final: 84
  Verdict: BLOCK
  Route to human escalation with full packet

T+26 hours — Priya reviews packet, confirms block, sends operator
  the appeal instructions
```

---

## The hard parts (and the ethics of the voice caller)

### 1. Voice agent ethics: announcing "I am AI" and consent

**Problem:** An AI that calls a small-business owner is powerful. Misuse is serious. An AI that claims to be human to a 50-year-old Gujarat thali shop owner is a trust catastrophe for Swiggy.

**Approach:**
- **Always announce as AI in the first sentence.** Never varies. This is enforced at the prompt level AND verified by a post-call audit (random sample of 2% of calls are human-QA'd; deviation triggers emergency stop of the caller fleet).
- **Explicit consent to continue.** Operator must say yes. No implicit consent.
- **One-click opt-out at any point.** "Stop" / "human please" / "mujhe call mat karo" all cut the call and route to human scheduling.
- **Call recording disclosure upfront.** Legal in India under standard telephony rules; disclosed anyway.
- **No sales, no upsell, no cross-promotion.** The call is strictly verification; nothing else.
- **Restricted hours.** 10am-7pm operator-local only. Never weekends without opt-in. Never Sunday without opt-in.
- **DND respected.** If the operator's phone is on DND, the agent schedules a callback; doesn't force-dial.

### 2. Hindi/Indic TTS prosody

**Problem:** Robotic-sounding Hindi makes people hang up. Every ghost-kitchen operator would prefer to deal with a robot they can outwait.

**Approach:**
- Sarvam Bulbul as primary (best-in-class Indic prosody today).
- A small library of pre-recorded "courtesy bits" in a real human voice for greetings and closings ("नमस्ते," "धन्यवाद," "आप बताइए") that feel warm without being deceptive.
- Intentional short pauses and natural disfluencies modeled on real verification calls.
- User research: 50 operator calls tested in three dialects (Marathi-accented Hindi, Gujarati-accented Hindi, Delhi Hindi) before production rollout.

### 3. ASR under real-world phone audio

**Problem:** Background kitchen noise, poor cell reception, accented speech, code-mixing mid-sentence.

**Approach:**
- Primary ASR: Sarvam Shuka (Indic-first, noise-robust).
- Fallback: Whisper-large-v3 with an India-trained adapter.
- Tolerate uncertainty: when confidence is low on a critical field (FSSAI number, address), re-ask with a different phrasing rather than guess.
- Graceful escalation: 3 consecutive low-confidence transcriptions → apologize + schedule human callback.

### 4. Ghost-kitchen detection without false-positives against legitimate small operators

**Problem:** Many legitimate small restaurants share kitchens with family businesses or run small-scale multi-brand operations. They are not "ghost kitchens" in the problematic sense. False positives would be a Swiggy revenue hit and a bad experience for honest operators.

**Approach:**
- Risk score is multi-signal; no single signal disqualifies.
- Threshold tuned conservatively: we'd rather route to human review than auto-block.
- Explicit "legitimate multi-brand cloud kitchen" category: if the FSSAI shows multiple brand names registered openly, that's fine (it's legal and disclosed). Flag only if brands are registered under a different entity's license.
- Monthly audit of blocked listings: were they actually ghost? If false-positive rate exceeds 5%, recalibrate thresholds.

### 5. FSSAI database reliability

**Problem:** FSSAI's public database is slow, sometimes down, and has typos in historical records.

**Approach:**
- Aggressive caching (24h TTL on license lookups).
- Retry with exponential backoff.
- If FSSAI is down for >2 hours, the pipeline falls back to "verification incomplete" and routes to human review rather than guessing.
- Phase 2: a partnership request to FSSAI for a more reliable API is a natural next step.

### 6. Legal compliance for outbound calls

**Problem:** Indian telemarketing regulations under TRAI TCCCPR 2018 govern commercial outbound calls. Verification calls fall into a different bucket (transactional) but require careful compliance.

**Approach:**
- All calls placed from a DLT-registered principal entity (Swiggy).
- Entire call script and header registered with TRAI's DLT.
- DND registry checked before each outbound call.
- Time-of-day restrictions respected.
- Legal review of call script and TTS output before production rollout.

---

## Money-moving safety

Ghar Dwar does not move money. Its output gates listing approval, not commerce. The closest it comes to commerce is delaying a listing's go-live by up to 24 hours, which has a small opportunity cost to the operator but no direct money flow.

The safety-critical path is the call: an errant call, an un-disclosed AI call, or a harassing call sequence could cause real damage. The safeguards above address those risks explicitly.

---

## 4-week solo-dev demo plan

Solo-dev v1 launches with **50 test listings** (sourced from volunteer small-restaurant operators in Bangalore and Ahmedabad who agreed to participate).

### Week 1 — Foundation + caller skeleton
- Twilio account + DLT registration (this is the long-lead item; start day 1)
- Sarvam Bulbul + Shuka integration
- Claude SDK with MCP placeholder for Swiggy Food read-side
- Postgres schema for listings, calls, risk scores, verdicts
- First test call: I call myself as a simulated operator, test full script

### Week 2 — Caller production quality + menu cross-checker
- Full dialog flow with interruption handling, graceful fallback
- 20 test calls with friends simulating operators, including hostile scenarios
- Menu cross-checker agent
- ASR accuracy benchmarks on recorded Hindi/English samples

### Week 3 — Risk scorer + FSSAI + photo check
- FSSAI public API integration
- Reverse-image search pipeline
- AI-image classifier for stock/generated photos
- Risk scorer (Opus) synthesizing signals
- End-to-end flow on 10 real test listings (real small-restaurant volunteers)

### Week 4 — Blocker/human-escalation + demo
- Blocker/reviewer verdict logic with threshold tuning
- Human-escalation dashboard v1
- Demo video: a real volunteer restaurant's listing flowing through the full pipeline — the call happens live on camera, risk score displays, verdict issued
- Architecture one-pager with ethics section front-and-center for Swiggy review

### Stretch (post-acceptance)
- Tamil, Telugu, Marathi, Bengali TTS/ASR for regional operators
- Re-verification agents: periodic re-calling for listings older than 90 days
- Fraud-pattern learning: feedback loop from post-listing complaints into risk model
- Operator appeals flow: AI-assisted appeal processing with human review

---

## Naming & branding

- **Ghar Dwar** (घर द्वार) — "home's doorway" or "doorstep." Suggests the moment of first entry, of verification at the threshold. Warm, traditional, not tech-branded.
- Tagline candidate (internal): *"हर नई listing, एक सच्ची रसोई।"* ("Every new listing, a real kitchen.")
- Internal-facing primarily; brand is subdued, functional.
- Operator-facing touchpoints (callback SMS, appeal email) use Swiggy's brand, with "Ghar Dwar verification" as a small trust mark.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| New listings verified per day (steady state) | 1000-1500 |
| Call answer rate | Target ≥ 60% |
| Call completion rate (consented + finished) | Target ≥ 80% of answered |
| Average call duration | 90-120 seconds |
| Verification latency (listing → verdict) | Median 18h, P95 < 48h |
| Auto-approval rate | Target 75% (low risk, clean call) |
| Human-escalation rate | Target 20% |
| Auto-hold-for-human-block rate | Target 5% |
| False-positive rate on blocks | Target < 5% |
| Ghost kitchen detection lift | Target 3-5x vs baseline ops team |
| Operator NPS on the verification experience | Target ≥ 40 |
| Cost per verification (all-in) | ~₹15-25 per listing (call + compute + external APIs) |

---

## What Swiggy gets from featuring this

- A scalable, auditable network-integrity product for vendor onboarding.
- Dramatically lower human-ops cost per listing at higher quality.
- A synthetic-voice agent that demonstrates a non-consumer application of voice AI — useful as a reference architecture for other Swiggy workflows (fraud callbacks, delivery-partner re-onboarding, etc.).
- A public story when it lands well: "Swiggy's AI verification agent caught X ghost kitchens in its first quarter."
- A hire signal: the applicant can spec a real B2B-internal system with genuine ethical considerations baked in.

---

## If Swiggy pushes back

**"An AI calling small business owners — is that a PR risk?"**
→ Only if mishandled. Our defaults are strict: AI-disclosure first sentence, explicit consent, operator can demand a human transfer at any point, call recording disclosed, hours restricted, 2% random human audit. The risk is managed by design. We'd argue the reverse PR risk — Swiggy ships yet another ghost-kitchen scandal story — is larger.

**"Why voice instead of a form?"**
→ Ghost kitchens specifically game forms. A real operator on the phone produces signal that a form cannot: hesitation on claimed items, inconsistency on FSSAI numbers, background noise (or absence thereof), kitchen-scale answers that don't match claimed volume. Voice is the fraud-signal-rich channel. Forms are the fraud-signal-sparse channel.

**"What if the operator gets angry at being called by an AI?"**
→ Operator can end the call with any of "stop," "no," "human please" in Hindi or English — instantly cuts to a human callback schedule. Second attempt only after 24h pause, operator's preferred window. No operator is forced into an AI interaction; the path to human is one sentence away.

**"Is FSSAI cross-checking legal?"**
→ FSSAI's license database is a public register. Looking up a license number is standard business practice. Swiggy already does this manually at scale; Ghar Dwar automates it. Legal review confirms before production.

**"Bad calls in regional languages?"**
→ v1 is Hindi + English. Regional languages are v2. For non-Hindi/English operators in v1, the caller offers a human transfer immediately. Nothing punitive about not speaking Hindi/English — it just routes to human ops.

**"Can this be abused to systematically deny onboarding to smaller operators?"**
→ No, and this is addressed at the threshold-tuning and auditing layer. The system cannot auto-block; every block goes through a human. Monthly false-positive audit. Bias metrics computed per city, per operator size, per language to ensure no demographic skew in blocks. Any skew triggers recalibration.

**"What about operators who speak but are hard of hearing?"**
→ Operator can request callback on WhatsApp chat instead of voice. Text-based verification is a fallback path. Accessibility isn't an afterthought.

**"Why Opus for risk scoring — expensive?"**
→ Risk scoring runs once per listing, weighing 4-6 heterogeneous signals, with consequences for a small business. Opus's deep reasoning is worth ₹5-8 per listing at Swiggy scale. Sonnet is used for the caller (dialog), Haiku for the menu cross-checker (bulk), Opus only where a mistake costs a real business. Cost balance lands at ~₹15-25 per verification.
