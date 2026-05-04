# 56 — Karyashala: Full Deep Dive

Swiggy has 2M+ restaurant partners. Most cannot afford a customer-support person. A small Darshini owner in Jayanagar, a dhaba family in Ludhiana, a ghar-ka-khana stall in Bhubaneswar — each is one person doing cooking, billing, delivery handoff, and online-reputation management simultaneously. Karyashala gives every one of them a five-agent shopfloor that works 24/7 in the restaurant's own voice.

---

## The one-sentence pitch

**Karyashala** is a per-restaurant suite of five specialist Claude Code agents — review-reply, menu-update, photo-optimization, pricing-suggestion, and complaint-handling — that Swiggy offers to its 2M+ restaurant partners as a premium service (or free to drive retention), working in the restaurant's native voice and escalating to a human rail when necessary, so that a one-person dhaba kitchen in Ludhiana has the same online-operations quality as a 50-cover Bangalore cloud kitchen.

---

## The 90-second pitch

Swiggy's restaurant-partner distribution is fundamentally bimodal. The top 5% are professional operations with marketing budgets, Instagram managers, and dedicated review-response staff. The bottom 95% — small independent restaurants, regional chains, dark kitchens run by a family, home-cooks listed through Swiggy's home-cook program — cannot justify the full-time cost of customer support. And Swiggy pays for that gap. A 1-star review with no reply signals a dying restaurant to future customers, and the restaurant's ranking slides. Menu prices stale against Instamart wholesale inflation. Photos never get refreshed. Seasonal dishes never appear. Complaints to the merchant-support team go unanswered.

The fix is not to hire support staff for 2M restaurants. The fix is a per-restaurant agent suite that does it. Five small sub-agents scoped to one restaurant at a time:
- A **review-reply agent** that responds to every review within 90 minutes, in the restaurant's voice (learned from past replies + owner's onboarding sample), in the customer's language.
- A **menu-update agent** that suggests seasonal additions ("mango kulfi is searching +40% this week in your pincode"), retires SKUs that haven't sold in 45 days, and surfaces typos.
- A **photo-optimization agent** that detects missing or low-quality dish photos, commissions cheap on-site captures via a partner network, and A/B tests thumbnail crops.
- A **pricing-suggestion agent** that watches Instamart wholesale for key ingredients, neighborhood demand curves, and suggests price moves in a hands-off advisory mode (the owner always confirms).
- A **complaint-handling agent** that intercepts 1-2 star reviews, understands the nature of the complaint (cold food? missing item? rider issue?), takes the right corrective action (refund offer within limits, note-to-kitchen, rider feedback), and escalates to Swiggy's human rail when stakes are high (food poisoning, safety, repeated complaints).

This is 2M restaurants × 5 agents. 10M agents. Only a multi-agent, spot-activated, model-routed design makes the economics tractable — Karyashala runs as one coordinator per restaurant with sub-agents invoked per event. The per-restaurant cost target is ₹40/month fully loaded.

Swiggy's framing choice: charge $5/month to 30% of restaurants (revenue line), free for the rest (retention lever). Either way, it is a first-party product Swiggy owns.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Karyashala scores |
|---|---|
| MCP composition | ✔ Food (restaurant-owner side) + Instamart (pricing input) |
| Agent architecture | ✔ Per-restaurant 5-agent suite + central quality audit |
| Hard sub-problem | ✔ Voice-matching per restaurant at scale; graceful escalation |
| Specific user | ✔ Sub-100-cover restaurants on Swiggy Food without full-time support staff |
| Distribution hypothesis | ✔ Swiggy's own partner portal; zero external CAC |
| Compounding usage | ✔ Every review, every menu edit, every complaint; daily recurring |
| India-depth | ✔ Regional voice, multiple languages, FSSAI-compliant escalation |
| Banned-list clean | ✔ Works inside Swiggy's restaurant ecosystem; no competitor data |

Scored 20/25. India-depth comes from regional-voice handling (a Ludhiana dhaba's reply tone is different from a Bangalore cloud kitchen's). The hard-eng axis is the 10M-agent-orchestration scaling problem.

---

## Target user (persona)

**"Karthik Anna, 52, owner of 'Anna Mess' in Jayanagar, Bangalore."** Runs a 12-seat Tamil-Brahmin vegetarian mess. Wife in the kitchen, daughter manages packing, Karthik handles the till + two delivery riders. Listed on Swiggy Food for three years. 4.1 average rating. Serves 180 orders/day, ₹220 average basket. 6 reviews a day, 1-2 negative. Has never replied to a review in his life; doesn't know the merchant-app has that feature; if he did he couldn't type fast enough in English.

Today: Anna Mess's page has 1,400 unanswered reviews. 12% are 1-2 stars. Ranking has drifted down 8 positions in Jayanagar over 6 months. Karthik doesn't know why orders are slowly softening — he blames "the economy".

With Karyashala: 1,400 reviews get warm, Tamil-Brahmin-voice replies within 24 hours of his opt-in. The review-reply agent writes "Nandri, vanga. அடுத்த முறை சாம்பார் கொஞ்சம் கூட்டி கொடுக்கிறோம்" (Thank you, come again. We'll add a bit more sambar next time) in Karthik's daughter's voice — because she dictated three sample replies on onboarding. Ranking recovers over 8 weeks.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│          Event Sources (Swiggy internal feeds)              │
│  Review posted · Order complaint filed · Menu stale check   │
│  Low-rating flag · Pricing-rule violation · Photo-gap scan  │
└──────────────┬──────────────────────────────────────────────┘
               │
               ▼
  ┌───────────────────────────────────────────────────────┐
  │     Per-Restaurant Coordinator (1 per restaurant)     │
  │  Persistent lightweight actor · state = restaurant     │
  │  voice profile + opt-in scopes + escalation rules      │
  │  Spawns sub-agents per event                           │
  └──────────────┬────────────────────────────────────────┘
                 │
      ┌──────────┼──────────┬──────────┬──────────┐
      ▼          ▼          ▼          ▼          ▼
  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
  │Review  │ │Menu    │ │Photo   │ │Pricing │ │Complaint│
  │Reply   │ │Update  │ │Optimize│ │Suggest │ │Handler │
  └────┬───┘ └────┬───┘ └────┬───┘ └────┬───┘ └────┬───┘
       │          │          │          │          │
       └──────────┴──────┬───┴──────────┴──────────┘
                         │
                         ▼
     ┌─────────────────────────────────────────────────┐
     │   Swiggy-wide Quality Audit Agent (global)      │
     │   Samples 0.5% of auto-actions · flags drift    │
     └───────────────────────┬─────────────────────────┘
                             │
                             ▼
                  ┌───────────────────────┐
                  │  Human Escalation Rail │
                  │  Swiggy merchant team  │
                  └───────────────────────┘
```

### Orchestration pattern

**Per-restaurant coordinator, event-driven, with global quality audit.** Each restaurant gets one lightweight actor (~10MB memory, idle most of the time). Events from Swiggy's internal streams (Kafka-like) arrive and wake the coordinator. The coordinator holds the restaurant's **voice profile** — onboarding samples + 30 days of prior agent output marked `approved_by_owner` — and the **opt-in scope** (which agents the restaurant has allowed; by default only review-reply and complaint-handler; menu/photo/pricing are opt-in per concern about autonomous changes).

Sub-agents are spot-activated per event. A new review event activates `review-reply`; a complaint event activates `complaint-handler` + optionally `review-reply` if the customer also left a star rating; a weekly scan triggers `menu-update`, `photo-optimize`, `pricing-suggest` in parallel.

The **global quality audit agent** is a single Opus 4.5 process that samples 0.5% of all auto-actions across Swiggy and rubric-scores them. Drift signals (e.g., one restaurant's reply tone is creeping toward sarcasm) get the coordinator auto-paused for human review.

---

## Claude Code Agent Team Architecture

The hero section for Karyashala.

### Agent 1 — Review-Reply (rr)

**Role.** Respond to every review in the restaurant's voice and language. 90-minute SLA for 3-5 star reviews; 15-minute SLA for 1-2 star (escalates to complaint-handler).

**MCP tool scope.**
- Read: review text, customer's order history with this restaurant, past approved replies, restaurant profile.
- Write: `post_review_reply(review_id, text)`. This is the only tool that publishes user-visible content; it requires the voice-profile similarity gate (reply must score ≥ 0.72 cosine similarity to restaurant's voice embedding, else loops Sonnet for rewrite).

**Model routing.**
- Haiku 4.5 for 3-5 star reviews (~80% of volume). These are routine.
- Sonnet 4.6 for ambiguous cases (2.5-3.4 avg rating) or reviews with multiple concerns.
- Opus 4.5 only for onboarding — synthesizing the restaurant's initial voice profile from the owner's 3-5 sample replies and past approved content.

**Voice profile.** An embedding built from (owner's onboarding samples) + (past human-authored replies still visible on the page) + (weekly refresh on owner-approved agent outputs). Per-language profile (many Indian restaurants reply in 2+ languages — English + Tamil, English + Hindi, English + Bengali).

**Failure mode.** If similarity gate fails after 3 Sonnet rewrites, the reply is queued to the owner's merchant-app for manual approval rather than auto-posted.

### Agent 2 — Menu-Update (mu)

**Role.** Maintain the menu's freshness. Surface seasonal dish suggestions (mango milkshake in summer, gajar halwa in winter, Kerala sadya for Onam). Retire SKUs that haven't sold in 45 days. Flag typos and missing descriptions. Propose descriptive language for dishes that have bare names.

**MCP tool scope.**
- Read: restaurant's current menu, 90-day item-level sales, pincode-level cuisine-search trends (from Swiggy's internal analytics).
- Write: `draft_menu_change(change_spec)` — drafts only; owner must approve in the merchant app. `mu` never auto-publishes menu changes. Safety-critical.

**Model routing.**
- Haiku 4.5 for typo detection, SKU-retirement candidates, seasonal-flag lookups.
- Sonnet 4.6 for dish-description writing and seasonal-addition recommendations.
- Opus 4.5 not used.

**Failure mode.** If a proposed change conflicts with an FSSAI category (e.g., adding a raw-egg mayonnaise that requires cold-chain declarations), `mu` flags the regulatory concern and escalates to human.

### Agent 3 — Photo-Optimization (po)

**Role.** Every dish should have a well-lit photo. Many small restaurants have 40% of dishes with stock photos or none. `po` detects gaps, commissions on-site captures via a partner network (local photographers paid ₹300/shoot), and A/B tests thumbnail crops.

**MCP tool scope.**
- Read: current dish photos with metadata, click-through rates on listings.
- Write: `commission_photo_shoot(restaurant_id, dish_list)` (gated by owner approval), `swap_primary_photo(dish_id, new_ref)` (gated by owner approval), `run_ab_test(dish_id, variant_a, variant_b)` (allowed autonomously; metric-backed rollback).

**Model routing.**
- Haiku 4.5 for gap detection and stock-photo flagging.
- Sonnet 4.6 for photographer-brief generation ("shoot the masala dosa from a 30° angle on a stainless-steel plate with a small chutney dish").
- Opus 4.5 not used.

**Failure mode.** If photographer partner doesn't exist in pincode, `po` returns `NO_PHOTOGRAPHER_COVERAGE` and the gap stays but is surfaced to Swiggy ops for network expansion.

### Agent 4 — Pricing-Suggestion (ps)

**Role.** Watch Instamart wholesale for the restaurant's key ingredients (atta, oil, onions, tomato, pulses, dairy). Watch neighborhood pricing across comparable restaurants (on-Swiggy, same pincode, same cuisine — aggregated, not named). Watch the restaurant's own price-elasticity history (what happened to orders when they last raised prices ₹5). Suggest moves.

**MCP tool scope.**
- Read: Instamart MCP wholesale proxy (public-visible B2B prices where available), own-restaurant menu + 180-day sales, pincode cuisine benchmarks.
- Write: `draft_price_change(item, new_price, rationale)` — owner approves. Never auto-applies.

**Model routing.**
- Haiku 4.5 for ingredient-price tracking.
- Sonnet 4.6 for elasticity reasoning and write-up.
- Opus 4.5 not used.

**Failure mode.** If suggested price exceeds pincode p90 for that dish, `ps` adds a strong warning; if restaurant ignores 3 consecutive suggestions, `ps` auto-pauses further suggestions for 60 days to avoid nagging.

### Agent 5 — Complaint-Handler (ch)

**Role.** The highest-stakes agent. A 1-2 star review hits; `ch` classifies the nature (cold food, missing item, rider behavior, food quality, packaging, wrong order), decides the right response (empathetic reply + refund offer within owner-set limits; note-to-kitchen; rider-feedback flag; safety escalation).

**MCP tool scope.**
- Read: full order context (items, timestamps, rider info, geolocation trace), restaurant's refund-authority limit, past-complaints on this restaurant (pattern detection).
- Write: `post_review_reply`, `issue_refund(order_id, amount, reason)` (bounded by owner's cap, default ₹500/order), `file_rider_feedback`, `escalate_to_swiggy_support(severity, category)` (food poisoning, safety, repeated-pattern).

**Model routing.**
- Sonnet 4.6 primary — this is empathy + judgment territory.
- Opus 4.5 for ambiguous safety cases ("customer says they felt ill after eating" — is this food-poisoning escalation or a routine bad-taste complaint?).
- Haiku 4.5 never — low-stakes cost savings are not worth the miss-rate on stakes-sensitive cases.

**Failure mode.** Safety escalation always goes to Swiggy support human, even if the complaint itself could be "resolved" at the agent level. `ch` prefers escalation over auto-action on anything health-adjacent.

### Global quality audit agent (qa)

**Role.** Swiggy-wide quality safety net. Samples 0.5% of all actions across all restaurant coordinators daily. Rubric-scores on `brand-safety / tone / accuracy / customer-impact`. Flags drift. Auto-pauses restaurants where drift is detected.

**Tools.** Read-only on all action logs. Write on `pause_restaurant_coordinator(restaurant_id, reason)`.

**Model.** Opus 4.5. Batch-run daily.

### Per-restaurant state schema

```
restaurants(id, swiggy_partner_id, name, cuisine[], pincode, languages[],
            subscription_tier [free | 5usd])
voice_profiles(restaurant_id, language, embedding vector(768),
               source_samples_ref, updated_at)
agent_opt_ins(restaurant_id, agent_name, scope, max_autonomy_level,
              refund_cap_inr, updated_at)
events(id, restaurant_id, event_type, payload_jsonb, ingested_at, processed_at)
agent_actions(id, restaurant_id, agent_name, event_id, action_type,
              input_jsonb, output_jsonb, model_used, cost_inr,
              status [pending_owner_approval | auto | escalated],
              similarity_score, created_at)
owner_feedback(action_id, feedback [approve | reject | edit], notes, ts)
audit_flags(action_id, severity, reason, flagged_at, resolved_at)
escalations(id, restaurant_id, category, severity, handed_to_user_id,
            opened_at, closed_at, disposition)
```

### Orchestration pattern specifics

- **Coordinator = Temporal workflow** (one per restaurant), long-lived, signal-driven. Events arrive via signals; workflow persists; sub-agents are activity invocations.
- **Signal ordering:** events per restaurant are ordered (same order they hit the source stream); across restaurants they are independent.
- **Rate-limiting:** per-restaurant max 20 actions/day auto-posted; anything above queues for owner.
- **Opt-in by default closed for write actions:** on onboarding, rr and ch are on; mu, po, ps require explicit owner opt-in. Respect owner sovereignty.

### Cost routing summary

| Agent | Haiku % | Sonnet % | Opus % |
|---|---|---|---|
| rr | 80 | 19 | 1 |
| mu | 70 | 30 | 0 |
| po | 85 | 15 | 0 |
| ps | 65 | 35 | 0 |
| ch | 0 | 85 | 15 |
| qa | 0 | 0 | 100 (daily batch) |

At ~12 events/restaurant/week, avg ₹0.8/event, ₹40/restaurant/month. At 2M restaurants fully loaded: ~₹80Cr/year — a small fraction of Swiggy's merchant-support budget, which Karyashala offsets.

### Failure / handoff protocol

- **Voice-drift detection.** qa catches tone/brand drift; coordinator auto-pauses; human Swiggy reviewer unpauses after audit.
- **Owner rejection spike.** If owner rejects ≥ 40% of agent outputs in a 14-day window, coordinator auto-reduces autonomy (outputs go pending_owner_approval by default) and prompts re-onboarding for voice profile.
- **Catastrophic event.** A restaurant receives a health-dept notice, FSSAI suspension, or media-reported incident — coordinator immediately locks; all agents paused; Swiggy human support takes over until cleared.
- **Owner-unreachable queue.** If an action is queued for owner approval and goes 72h without response, ch/rr have fallback "minimal-harm" templates; everything else expires.

### Eval loop

- **Daily:** qa samples 0.5% actions, Opus-scores, flags drift.
- **Weekly:** Swiggy merchant-support leads review all escalations for right-call adjudication.
- **Monthly:** per-language reviewer (Tamil, Hindi, Bengali, Kannada etc.) audits 100 replies per language for cultural-register correctness.
- **Quarterly:** comparison of rated-review-trajectory for restaurants on vs off Karyashala (causal estimate of impact on ranking).

---

## MCP tool usage plan

### Swiggy Food MCP (restaurant-partner side)
- `list_reviews`, `get_review_detail`, `post_review_reply` (rr, ch).
- `get_menu`, `draft_menu_change`, `publish_menu_change` (mu, gated by owner).
- `get_orders`, `get_order_detail`, `issue_refund` (ch, bounded).
- `file_rider_feedback`, `escalate_to_support` (ch).
- `upload_dish_photo`, `swap_primary_photo`, `run_ab_test` (po).

### Swiggy Instamart MCP (pricing input side)
- `search_products`, `get_product_details` — used by ps for wholesale-price tracking against common ingredients.

### External tools
- Photographer-partner API (commission + payout).
- Sarvam AI for per-language voice-similarity embeddings + multilingual review text.
- Postgres + pgvector for voice profiles and action logs.
- Temporal for per-restaurant coordinator workflows.

---

## The hard parts

### 1. Restaurant voice fidelity

**Problem.** "Generic friendly reply" is worse than no reply. A customer who gets "We appreciate your feedback and hope to serve you better!" smells a bot and docks another star mentally.

**Approach.** Per-restaurant voice profile, onboarded from 3-5 real samples + past approved replies. Similarity gate on every reply. Quarterly re-sync as the owner gives feedback. For restaurants without enough samples, default to a language-cluster baseline (South Indian Brahmin vegetarian dhaba vs North Indian Punjabi dhaba vs Bengali mishti bhandar — clusters the Swiggy team can define).

### 2. Safe autonomy scope

**Problem.** An agent misfiring on a refund, a menu change, or a review reply damages a restaurant's livelihood. Owners must stay in control.

**Approach.** Default-closed autonomy for write-actions. Explicit opt-in per agent. Bounded authority (refund cap, price-change cap, no auto-publish on menu). Every action logged, every owner can review, reject, edit.

### 3. Regional language + code-switching

**Problem.** Tamil reviews reply in Tamil. Hinglish reviews reply in Hinglish. Bengali reviews in Bengali. A Ludhiana dhaba replying to a Kerala customer should ideally reply in English (neutral) with warmth, not in Punjabi (exclusionary).

**Approach.** Language-detection on the review; reply-language policy per restaurant (owner picks: "match review language where covered; default English/Hindi"). Sarvam AI + Claude handle the multilingual generation; per-language voice profile where the restaurant has enough samples.

### 4. Scaling coordinator state to 2M restaurants

**Problem.** 2M long-lived Temporal workflows is a lot.

**Approach.** Coordinators are idle-cheap — no polling, signal-driven only. Temporal supports millions of workflows with proper sharding. Cold-storage of inactive restaurants (<5 events in 30d) into a hibernate state, wake on event.

---

## 4-week solo-dev demo plan

### Week 1 — Coordinator + rr
- [ ] Temporal self-hosted, Postgres + pgvector
- [ ] Per-restaurant coordinator scaffold
- [ ] rr agent with voice-profile bootstrap flow
- [ ] End-to-end: new-review event → auto-reply posted to a pilot restaurant

### Week 2 — ch + mu
- [ ] ch with refund-cap + escalation paths
- [ ] mu with 45-day SKU-retirement + seasonal-flag calendar
- [ ] Merchant-app widget for owner approvals

### Week 3 — po + ps + qa
- [ ] po with photo-gap detection + mock-photographer commissioning
- [ ] ps with Instamart wholesale tracking
- [ ] qa daily sampling + drift-detection

### Week 4 — Multi-language + demo
- [ ] Tamil + Hindi + Bengali voice profiles on 3 pilot restaurants
- [ ] Demo video: Anna Mess in Jayanagar, owner dictates 3 samples, 10 reviews get replied in Tamil, owner approves in merchant app.
- [ ] Scale-plan deck for Swiggy

---

## Naming & branding

- **Karyashala** (कार्यशाला) — "workshop." The backstage shopfloor where the quiet work of running a restaurant gets done.
- Tagline candidate: *"Tumhaari awaaz, humara kaam."* ("Your voice, our work.")
- Positioning: not a chatbot; a co-worker.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target restaurants by Month 3 | 2,000 pilot; 50,000 by Month 6 |
| Review-reply SLA adherence | ≥ 95% within 90 min |
| Owner approval rate on gated actions | ≥ 80% (target; learning-loop tightens over 8 weeks) |
| Rating-trajectory lift on enrolled restaurants | +0.15 avg rating over 8 weeks vs control |
| Cost per restaurant per month | ≤ ₹40 at steady state |
| Revenue model | $5/mo premium tier targeting top 30% of opt-ins |

---

## What Swiggy gets from featuring this

- Retention lever on the 95% long-tail of small restaurants who otherwise slip off the platform.
- Premium-tier revenue line at $5/mo targeting 300k-500k restaurants eventually.
- Reduced pressure on Swiggy's human merchant-support headcount.
- A story: "Small restaurants now operate online with the polish of a 5-star chain."

---

## If Swiggy pushes back

**"Restaurants will hate losing control."**
→ Default-closed autonomy. Every write-action except review-reply is opt-in. Refund caps, price caps, menu-publish gate. Owner is always in the loop; the agent accelerates, never overrides.

**"Voice fidelity is hard; we'll get caught."**
→ The similarity gate is the safeguard. If we can't produce an on-voice reply in 3 tries, we queue for owner. Better a delayed reply than an off-voice one.

**"Safety — what if ch issues a wrong refund?"**
→ Refund bounded by owner's cap. Every refund logged + reversible within 24h. Food-safety complaints always escalate to human. The blast radius is bounded.

**"This is 10M agents at scale — is it ops-feasible?"**
→ Spot activation + event-driven + per-restaurant hibernate. Not 10M-always-running. Cost model in the routing table lands at ₹40/restaurant/month.

**"Could this be seen as competitive with Swiggy's own support team?"**
→ It's additive. Swiggy's support team currently handles ~200k cases/month; that volume will grow with the platform. Karyashala handles the high-volume routine; humans handle the escalations. Expanding capacity, not replacing people.
