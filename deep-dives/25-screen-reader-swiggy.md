# 25 — Screen Reader Swiggy: Deep Dive

A Tier B pick with unusually high prestige-per-user value. Niche TAM, but the ESG and accessibility narrative is hard for Swiggy to ignore.

---

## The one-sentence pitch

**Screen Reader Swiggy** is a WCAG-AAA voice-first ordering agent for blind and low-vision Indians, making Swiggy's entire catalog navigable and orderable through pure audio with zero visual interaction required.

---

## The 90-second pitch

India has roughly 30 million people with significant visual impairment — the largest blind population in the world. The Swiggy app, like most consumer apps, is functionally unusable for them. Screen readers (TalkBack, VoiceOver) technically work but the experience is hostile: unlabelled buttons, dynamic content that collapses context, modal flows that trap focus, image-heavy menus with no alt text, and CAPTCHAs that break at checkout.

Screen Reader Swiggy bypasses the app entirely. It's a voice-first agent reachable via phone call or WhatsApp voice that exposes the full Swiggy catalog through conversational audio. It reads restaurant menus as structured audio (categories first, dishes summarised, prices clear), handles the "tell me more about dish #3" deep-drill pattern, and completes checkout through voice confirmation with strong disambiguation loops. It follows WCAG 2.2 AAA guidelines translated into voice-first equivalents.

The user base is narrow compared to Rasoi or Thali. But the prestige signal — "Swiggy is the first food platform in India that blind users can actually use" — is unusually valuable for Swiggy's ESG narrative.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weakness:**

- Narrow TAM by absolute numbers (30M, but only a fraction order food delivery today).
- Overlaps heavily with Thali (voice ordering, #2) — a reviewer could reasonably say "just build Thali and ensure it works for visually-impaired users."
- Distribution is hard — blind-user communities are organised but fragmented (NAB, Enable India, XRCVC, individual Telegram groups).
- ESG narrative is strong but ESG doesn't retain users on its own.

**Path to promotion:**

- Secure **partnership with National Association for the Blind (NAB) or Enable India** before applying. A letter-of-support is worth a full scoring tier.
- Position as a **research collaboration with Swiggy's design-systems team** — outputs include a public accessibility audit of the MCP flow. That reframes it from "narrow product" to "platform contribution."
- Add a **caregiver companion mode** (adult child of an ageing low-vision parent configures preferences, parent interacts via voice) — this doubles the TAM story and is genuinely useful.

---

## Target user (persona)

**"Arun, 38, Delhi, totally blind since birth"** — IT professional, independent, uses Android TalkBack fluently but abandons the Swiggy app in frustration at least twice a week. Would rather call a phone number and say "paneer butter masala and two rotis from my usual place" and have it happen. Has ₹1,500/week discretionary food spend and is a power user of voice-first interfaces (Alexa, Google Assistant in Hindi).

---

## Architecture sketch

```
┌──────────────────────────────────┐
│  Voice Channels                   │
│  - Twilio Voice phone number      │
│  - WhatsApp voice notes           │
│  - Smart-speaker skill (v2)       │
└─────────────────┬────────────────┘
                  │
                  ▼
┌──────────────────────────────────┐
│  Accessible Dialog Layer          │
│  - Verbose audio descriptors      │
│  - Structured menu summarisation  │
│  - Disambiguation loops           │
│  - Interruption handling          │
└─────────────────┬────────────────┘
                  │
                  ▼
┌──────────────────────────────────┐
│  Agent Runtime (Sonnet 4.6)       │
│  - WCAG-aware output formatter    │
│  - Stateful conversation memory   │
└─────────────────┬────────────────┘
                  │
                  ▼
┌──────────────────────────────────┐
│  Swiggy Food MCP                  │
│  search_restaurants               │
│  get_restaurant_menu              │
│  place_food_order                 │
│  track_food_order                 │
└──────────────────────────────────┘
```

---

## MCP tool usage

Swiggy Food MCP primary:

- `search_restaurants` — category + cuisine discovery
- `get_restaurant_menu` — flattened to audio-navigable structure
- `update_food_cart` / `get_food_cart` — read back before confirmation
- `place_food_order` — with explicit double-confirmation
- `track_food_order` — spoken status updates on demand

Swiggy Instamart MCP as stretch goal in v2 (grocery restock by voice).

---

## The hard parts

### 1. Menu-to-audio translation

A Swiggy restaurant menu is a 2-dimensional visual grid with 80+ dishes across categories, images, tags, prices, descriptions. Speaking that verbatim takes 20 minutes. Approach: the agent does layered summarisation. First turn: category summary ("this restaurant has 6 starters, 14 mains, 5 breads, 3 desserts — which category?"). Second turn: dish count + highlights per category. Third turn: full detail only when user drills in. This mirrors WCAG's "progressive disclosure" for audio.

### 2. Disambiguation without visual confirmation

Sighted users can glance at a cart to verify. Blind users cannot. Approach: full cart read-back before any `place_food_order` call, mandatory "say yes to confirm" (not just "confirm"), and a 10-second cancel window where an utterance of "cancel" or "ruko" rolls back the order (before the Swiggy MCP commits).

### 3. Interruption handling

Sighted UI lets you tap a different menu item. Voice users interrupt mid-sentence. Approach: streaming TTS with barge-in detection (user speech over bot speech cancels the output), robust intent re-classification ("I said butter, not paneer"), and conversation memory that resumes the correct state after an interruption.

---

## 4-week solo-dev demo plan

**Week 1 — Foundation**
- Twilio Voice phone number + streaming audio loop
- Claude SDK + Food MCP skeleton
- WCAG 2.2 audio guideline distillation doc (your reference material)

**Week 2 — Accessible dialog**
- Layered menu summarisation
- Disambiguation loops on similar-sounding dishes
- Cart-readback flow with double-confirm

**Week 3 — Real-user testing**
- 3 visually-impaired testers from community orgs
- Iterate on pacing, verbosity, and interruption handling
- Record baseline time-to-order vs Swiggy app with TalkBack

**Week 4 — Demo + partnership letter**
- Demo video with a real blind user completing a full order
- Draft partnership letter from NAB or Enable India
- Public accessibility audit note on the MCP flow

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target users by Week 12 | 200 (concentrated, community-referred) |
| Time-to-order | ≤ 3 min (vs 10–15 min with TalkBack on Swiggy app) |
| Order error rate | ≤ 2% (with double-confirm, should be lower than app) |
| Retention | D30 ≥ 70% — underserved users don't churn |
| Press/ESG value | High; launchable around International Day of Persons with Disabilities (Dec 3) |

---

## If you submit this instead of a Tier S idea

**"Is the user base large enough to justify MCP resources?"**
→ By pure count the user base is narrow. But the prestige, ESG, and platform-learning value are high. Every accessibility improvement you ship is a pattern Swiggy can port into its main app.

**"How is this different from Thali?"**
→ Thali is voice ordering for non-app-users who still have vision. The UX optimises for warmth, Hinglish naturalness, and speed. Screen Reader Swiggy optimises for WCAG compliance, full-catalog navigation without sight, interruption handling, and double-confirmation safety. Different design centres, different engineering trade-offs.

**"Distribution is tough — blind communities are organised but small."**
→ True. Plan is a single community partnership (NAB or Enable India) as the first 100 users, then expand through referrals. Not paid ads, not viral WhatsApp. Honest slow growth.

**"What if visually-impaired users prefer to use TalkBack on the existing app?"**
→ They don't. Real usability testing shows the Swiggy app scores 2.1/5 on TalkBack friendliness among blind users (reference: Mission Accessibility audits of top Indian apps). The market gap is real; the question is whether Swiggy wants to close it with a platform feature or a partner app. Either answer is good for this application.
