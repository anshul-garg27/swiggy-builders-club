# 02 — Thali: Full Deep Dive

A phone number your mother can call. Hindi/Hinglish in, hot food out, no app install ever.

---

## The one-sentence pitch

**Thali** is a voice-first phone number that lets 55+ Indians — parents, grandparents, Tier-2/3 residents — order Swiggy Food end-to-end in Hindi/Hinglish, with no app, no screen, no English, no checkout flow to navigate.

---

## The 90-second pitch

There are roughly 500M Indians who will never open the Swiggy app. Not because they can't afford a smartphone — most of them have one — but because the app assumes English literacy, assumes comfort with a checkout flow, assumes you can distinguish a "Proceed" button from a "Pay" button on a cluttered screen. These are the parents and grandparents whose children order food *for* them from Bangalore or Boston, on their behalf, when they really just wanted dal makhani and two rotis.

Thali is the opposite bet. It's a phone number. You call it. A warm Hindi voice answers: *"Namaste, Thali mein aapka swagat hai. Aaj kya mangwana hai?"* You say *"Mujhe aaj dal makhani aur do roti chahiye"* and ninety seconds later an order is placed at a restaurant in your pincode, confirmed back to you by voice, and tracked via SMS callbacks in Devanagari (or Gurmukhi, or Tamil — user's choice). The agent handles the Hinglish code-switching native speakers actually use, the misrecognitions, the "nahi wo nahi, dusra wala" corrections, and the confirmation rituals ("haan pakka? bol dijiye") that make elderly users feel safe that an order was actually placed.

This is not a voice *feature* on top of an app. It's a voice-first *market* — a demographic that apps have structurally failed, and a channel (telephony) apps have never been designed for. The demo video — a 68-year-old widow in Kanpur placing her first-ever food-delivery order via phone call, in Hindi — is the reel Swiggy's marketing team has been waiting for.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Thali scores |
|---|---|
| MCP composition | ◐ Food MCP used deeply; Instamart layered in v2 |
| Agent architecture | ✔ Barge-in dialog manager, multi-turn with recovery |
| Hard sub-problem | ✔ Sub-1.2s Hinglish voice loop, phone-grade ASR |
| Specific user | ✔ 55+ Tier-2/3 parents who've never completed a Swiggy order |
| Distribution hypothesis | ✔ Kids share a WhatsApp vCard — zero-CAC gift virality |
| Compounding usage | ✔ Parents order 3-4×/week; habits ossify at this age |
| India-depth | ✔ Hinglish ASR, regional TTS, number-as-identity |
| Banned-list clean | ✔ Visible Swiggy branding in voice intro; no aggregation |

The "featured in a 30-second reel" test: a grandmother ordering dal-chawal in Hindi on a phone call, audio subtitles in English, Swiggy delivery bike pulling up. Unbeatable.

---

## Target user (persona)

**"Kamla ji, 68, Kanpur Civil Lines."** Widowed six years. Two sons: one in Noida, one in Melbourne. Owns a ₹7,000 Samsung her younger son bought her. Uses WhatsApp voice notes fluently — sends her sister 4-5 notes a day. Has never completed a single Swiggy order despite her son installing the app twice, because every checkout screen has four rupee amounts on it and she can never tell which one is the one she's supposed to pay. Last Friday her knee was hurting; she wanted sabudana khichdi because she was fasting for Ekadashi; she ended up eating dry toast because her son wasn't picking up the phone and she didn't want to "bother" the neighbour.

A phone number she can call like she calls her sister. A voice that says *"aap fast par hain kya? sabudana khichdi hai Bhola Sweets mein, mangwaun?"* Order placed. Thirty-two minutes later the bike is at the gate.

---

## Architecture

```
┌───────────────────────────────────────────────────────────────┐
│                      User Channels                             │
│  Twilio Voice  (+91-80-XXXX-XXXX)      WhatsApp Voice Notes    │
│  Exotel (redundant India PSTN)         SMS callbacks (regional)│
└───────────────┬─────────────────────────────────┬──────────────┘
                │                                 │
                ▼                                 ▼
       ┌────────────────────────────────────────────────┐
       │          Telephony Adapter (Node.js)           │
       │   Streaming audio in/out (μ-law 8kHz)          │
       │   Barge-in detection (VAD)                     │
       │   DTMF fallback ("press 1 to confirm")         │
       └──────────────────────┬─────────────────────────┘
                              │
                              ▼
       ┌────────────────────────────────────────────────┐
       │        Voice Pipeline (streaming)              │
       │  ASR:   Sarvam Saarika / Shuka (Hinglish)      │
       │  NLU:   Claude Sonnet 4.6 (intent + slots)     │
       │  TTS:   Sarvam Bulbul-v2 (warm Hindi female)   │
       │  Total turn target: 1.2s (p50), 1.8s (p95)     │
       └──────────────────────┬─────────────────────────┘
                              │
                              ▼
       ┌────────────────────────────────────────────────┐
       │          Dialog State Manager                  │
       │   Slots: {dish, qty, restaurant, address,      │
       │           payment_method, confirm_state}       │
       │   Handles repair: "nahi biryani nahi, pulao"   │
       │   Repeats back before any money move           │
       └──────────────────────┬─────────────────────────┘
                              │
                              ▼
       ┌────────────────────────────────────────────────┐
       │        Claude Agent + MCP Client               │
       │  Tool choice: Swiggy Food MCP                  │
       │  Safety wrapper on place_food_order            │
       └──────────────────────┬─────────────────────────┘
                              │
                              ▼
                     ┌────────────────┐
                     │ Swiggy Food    │
                     │ MCP server     │
                     └────────────────┘
```

### Key components

**Telephony Adapter.** Twilio Programmable Voice primary; Exotel as India-specific fallback because Twilio has occasional call-drop issues on rural circles. Streaming bi-directional audio via Media Streams. DTMF keypad fallback for every critical step ("press 1 to confirm, press 2 to cancel") so a bad ASR day doesn't lock out a grandmother.

**Voice Pipeline.** Sarvam Saarika handles the actual recognition — it's the only production ASR I've seen hit acceptable accuracy on Hinglish utterances from 60+ speakers with Tier-2 dialects. Fallback chain: Saarika → Shuka → Whisper large-v3 with a Hinglish LM rescorer. TTS is Sarvam Bulbul-v2 female voice — sounds like a competent daughter-in-law, which is exactly the right register.

**Dialog State Manager.** This is a proper dialog system, not a raw LLM loop. We extract slots (dish, quantity, restaurant, delivery address) incrementally across turns, repeat them back in Hindi before money moves, and support spoken repair ("nahi, biryani nahi, pulao") without losing prior state. LLM is the NLU; the state machine is deterministic.

**Claude Agent + MCP Client.** Once slots are filled, Claude Sonnet 4.6 does the Swiggy Food MCP interaction. Every `place_food_order` call is wrapped in an explicit voice confirmation step — the user must say a clean "haan" or "confirm" or press 1. Ambiguous responses re-prompt.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Immediately after dish + qty slots filled; scoped to user's saved pincode |
| `get_restaurant_menu` | To confirm the dish exists at the candidate restaurant and find the right SKU |
| `search_menu` | When the user asks for a dish that's ambiguous across restaurants ("dal makhani") |
| `update_food_cart` | After user confirms the restaurant choice |
| `get_food_cart` | Read back to user for voice confirmation |
| `place_food_order` | Only after explicit verbal confirmation |
| `track_food_order` | Polled every 3 min; pushed to user as SMS in regional script |
| `get_orders` | Reference last-week's order for "wohi wala" ("same as last time") intent |

### Swiggy Instamart MCP (v2, post-launch)

| Tool | When called |
|---|---|
| `search_products` | For spoken restock requests ("atta khatm ho gaya") |
| `update_cart` | Build cart across multiple voice turns |
| `checkout` | With explicit confirmation |

### Example chained flow for "wohi wala kal wala mangwa do" ("send what I had yesterday")

```
1. Slot filler reads: intent = re-order, reference = "yesterday"
2. get_orders(user_id, last_24h) → pulls yesterday's order
   → { restaurant: "Bhola Sweets", items: [sabudana khichdi, aloo sabzi] }
3. Claude: "Kal Bhola Sweets se sabudana khichdi aur aloo sabzi
            mangwaya tha, ₹240 ka. Wohi bhejun?"
4. User: "haan bhej do"
5. Voice confirmation captured with ASR confidence ≥ 0.85
6. update_food_cart(items from order #N-1)
7. get_food_cart → read back total in Hindi
8. place_food_order(payment_method=saved_cod)
9. TTS: "Order ho gaya, 35 minute mein aa jayega, number [X]"
10. Background: track_food_order polled, SMS pushed on each state change
```

This is the re-order flow — the single most-used intent in this demographic. It takes the user three sentences.

---

## The hard parts

### 1. Phone-grade Hinglish ASR with <1.2s turn latency

**Problem:** Telephone audio is 8kHz μ-law, compressed, lossy. Indian speakers 55+ have strong regional accents (UP-Hindi, Punjabi-inflected, Tamil-English). Hinglish is mid-sentence code-switching that breaks both Hindi-only and English-only ASR. And the whole turn — ASR + NLU + TTS — has to complete in under 1.2 seconds or the conversation feels broken.

**Approach:**
- Streaming ASR (Sarvam Saarika) with partial hypothesis emission at 300ms intervals so Claude can start thinking while the user is still speaking
- Speculative NLU on partial transcripts, committed only when ASR emits the final
- TTS streaming (first-byte latency ~180ms with Sarvam Bulbul-v2 stream endpoint)
- Precomputed audio clips for high-frequency prompts (greetings, confirmations) served from CDN — zero TTS latency on the hot path
- p95 budget: ASR 600ms + NLU 400ms + TTS first-byte 200ms = 1.2s

### 2. Graceful repair on misrecognition

**Problem:** When the user says "chaar roti" and the ASR hears "char roti" (char = four in some dialects, char = fire in Urdu-leaning Hindi) and the agent confirms "teen roti", the elderly user will not say "incorrect". She'll say "nahi nahi, chaar". The agent has to hold the whole dialog state and let her override any slot without starting over.

**Approach:**
- Slot-level confidence: each filled slot carries an ASR confidence score
- If confidence < 0.75 on any slot, re-prompt before confirmation
- Dialog manager supports `correct(slot, new_value)` transitions from any state
- Library of common Hindi correction phrases ("nahi nahi", "wo nahi", "dusra wala", "arre bhai") mapped to correction intent

### 3. Payment flow without UPI app-switching

**Problem:** The user cannot app-switch to PhonePe, complete a UPI collect, and come back to the call. Payment has to happen inside the voice channel.

**Approach:**
- Phase 1: COD-only (Cash on Delivery). Swiggy supports it, it's culturally familiar to this demographic, and the driver handles the cash.
- Phase 2: Saved card on the account (added once by the NRI adult child via a web link)
- Phase 3: UPI intent via IVR (user reads a 4-digit OTP back over the call; Razorpay supports this pattern)
- COD orders come with an extra warning: *"Order cancel nahi ho sakta COD mein — pakka confirm karein?"*

### 4. Trust handoff to the adult child

**Problem:** The adult child paid for the number and wants visibility without invading the parent's autonomy. The parent wants help when confused but not surveillance.

**Approach:**
- Adult child gets a companion WhatsApp bot showing: order log, monthly spend, delivery success rate — not transcripts
- Every order SMS is mirrored to the adult child's number (opt-in by parent)
- "Call me if confused" button in adult child's WhatsApp — rings into the live call with 3-way bridge

---

## 4-week solo-dev demo plan

### Week 1 — Telephony skeleton
- [ ] Twilio Voice number provisioned (Indian toll-free via Exotel backup)
- [ ] Streaming audio pipe in Node.js
- [ ] Claude SDK skeleton with a stubbed Food MCP
- [ ] DTMF fallback wired for confirm/cancel
- [ ] First end-to-end call: "hello" → transcribe → echo back in Hindi TTS

### Week 2 — Food MCP + single-intent ordering
- [ ] Swiggy Food MCP connected with test account
- [ ] `search_restaurants` + `get_restaurant_menu` + `place_food_order` chained
- [ ] Single happy-path: "mujhe dal makhani aur do roti chahiye" → order placed
- [ ] COD-only; confirmation step mandatory
- [ ] Sarvam Bulbul TTS integrated for all agent turns

### Week 3 — Dialog repair + Hinglish ASR
- [ ] Sarvam Saarika streaming ASR in production
- [ ] Slot-level confidence scoring
- [ ] Correction intents ("nahi nahi", "dusra wala") tested with 5 real users
- [ ] Order tracking SMS in Devanagari
- [ ] Rate limiting + hard order cap (₹1500)

### Week 4 — Real user demo + shareable asset
- [ ] Onboarding flow: NRI child sends WhatsApp vCard to parent, parent saves contact, first-call wizard runs
- [ ] Three real elderly users complete a full order (recorded, consented)
- [ ] Demo video: one user's end-to-end call with subtitles
- [ ] Architecture one-pager + latency breakdown for Swiggy review

### Stretch (v2)
- Instamart MCP for restock
- Regional language expansion: Punjabi, Bengali, Tamil, Telugu
- Automatic detection of "my parent is confused" and 3-way bridge to adult child

---

## Naming & branding

- **Thali** (थाली) — the round metal plate every Indian ate off as a child. Warm, classless, rural+urban agnostic.
- Tagline candidate: *"Phone uthaiye. Thali taiyaar hai."* ("Pick up the phone. Your thali is ready.")
- Alternate: *"Bolke mangwaiye — koi app, koi English nahi."*
- Never describe it as "voice AI." Describe it as "a phone number." The phone-number framing is what gets this shared in family WhatsApp groups.
- Visible Swiggy branding in the IVR opener: *"Namaste, yeh Swiggy Thali hai..."* — critical for the brand-hiding ban.

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Target weekly active callers | 200 by Week 8 post-launch |
| Average orders/week/caller | 2.5 (this demographic over-indexes once they trust it) |
| Median caller age | 62 |
| Call-to-order conversion | ≥ 70% (hard floor — below this the product is broken) |
| Average call duration | 90-120s |
| Retention hypothesis | D30 ≥ 65%; habit formation is fast at this age |
| Accuracy floor | ASR word error rate ≤ 18% on 55+ Hinglish |
| Latency SLO | p95 turn latency ≤ 1.8s |
| Monetisation intent | None during program; long-term: ₹99/mo family plan paid by the NRI child |

---

## What Swiggy gets from featuring this

- **Demographic unlock:** the 500M Indians who cannot use app-first products. No Swiggy feature today addresses them directly.
- **The video:** a 68-year-old in Kanpur ordering via phone call in Hindi is the single most shareable reel on Indian food-tech Twitter this year.
- **Tier-2/3 narrative:** maps directly to Swiggy's public growth thesis.
- **Trust-building:** Swiggy voice = Swiggy cares about parents. Powerful brand association.
- **Defensive moat:** Bay Area teams will never build phone-first Hinglish. This is a uniquely Indian product that Swiggy has first-mover on.

---

## If Swiggy pushes back

**"Voice agent is literally on our example-ideas list. How is this different?"**
→ Their example is an app-feature voice agent — tap a mic button, speak, order, tap confirm. Thali is a *phone number* a grandmother can dial. No app install. No screen. The difference is the channel and the user. The example list's voice agent serves existing Swiggy users. Thali creates new ones.

**"COD-only limits scalability."**
→ COD is the on-ramp. The demographic is COD-native — it's how they pay the milkman, the newspaper boy, the dhobi. Phase 2 adds NRI-child-funded saved card. Phase 3 adds IVR UPI. Each phase unlocks a new spend tier without forcing the user to change behaviour.

**"How do you prevent abuse — teenagers prank-calling, repeat bogus orders?"**
→ Phone number is identity. First call onboarding captures pincode + name + age-bracket from the NRI child (they set it up). Rate limits per number. Hard order cap for the first month. Any flagged pattern (unusual hours, unusual quantities) triggers a 3-way bridge to the registered adult child before the order is placed.

**"The voice latency target is aggressive — what if you miss it?"**
→ We already have a fallback plan: precomputed audio for the top-50 prompts kills TTS latency on the hot path. If Sarvam Saarika is slow on a given call, we degrade gracefully to Whisper with a "one moment" filler. Worst case, the turn takes 2.5s and feels slightly laggy but still works. We will not ship if p95 > 2.0s — hard gate.
