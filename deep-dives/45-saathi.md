# 45 — Saathi: Full Deep Dive

Every platform arrives at the same inflection point: the thing you built is too big for one team to fill. Amazon became AWS when it realised it couldn't build every service; Apple became the App Store when it realised it couldn't build every app; Shopify became an agency ecosystem when it realised it couldn't build every theme. Swiggy MCP is at that inflection point now. Saathi is the move that turns Swiggy from a platform into a platform-of-platforms.

---

## The one-sentence pitch

**Saathi** is a marketplace of specialist commerce agents for Swiggy — a "MCP App Store" — where third-party developers publish narrow-domain agents (Fasting Saathi, Wedding Saathi, Diabetes Saathi, IPL Saathi), users subscribe with one tap, agents coordinate through a shared-memory broker, and Swiggy owns the platform economics of agent-commerce the way iOS owns app-commerce.

---

## The 90-second pitch

Swiggy has spent twelve months building three MCP servers covering the largest commerce surfaces in Indian daily life — Food, Instamart, Dineout. Builders Club has invited a thousand-ish developers to build agents on top. That gives Swiggy ~1,000 ideas. But the Indian commerce surface has ~50,000 meaningful specialisations — prakriti-specific wellness agents, cricket-match-day agents, month-end-cashflow agents, pregnant-mother trimester agents, shift-worker sleep-compatible meal agents, marathon-training carb-cycling agents, Kumbh-pilgrimage meal-coordination agents. No single team will build them all. No single Swiggy roadmap will cover them all. The long tail is 95% of the value and 0% of Swiggy's current surface.

Saathi is the App Store for this long tail. Third-party developers build a narrow specialist agent — "Fasting Saathi" for Ekadashi + Shravan + Karwa Chauth + Ramadan + Paryushan — list it with metadata, pricing, and eval reports, and ship. Users in the Swiggy app or on WhatsApp browse the Saathi catalog, subscribe to the ones that match their life ("subscribe to Diabetes Saathi + IPL Saathi"), and those agents now participate in the user's commerce decisions, coordinating with each other through a shared memory broker so the user doesn't have to say "diabetic" five times.

Swiggy owns the platform economics — a 15-20% take on agent subscription revenue, quality curation through an eval agent that gates listings, and the user relationship. Agent developers own their IP and their pricing. Users own their agent stack. It is the model that turned Apple from a phone company into the most profitable company on earth.

Revolutionary because Swiggy has never operated as a platform-of-platforms. Builders Club is the wedge. Saathi is the product that turns the wedge into a durable moat.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Saathi scores |
|---|---|
| MCP composition | ✔ Every specialist agent composes Food/Instamart/Dineout + its own domain logic |
| Agent architecture | ✔ Multi-agent coordination with shared-memory broker — the hardest agent problem |
| Hard sub-problem | ✔ Agent marketplace discovery, eval-gated listing, inter-agent memory protocol |
| Specific user | ✔ Users who want expert-specialist behaviour, developers who want distribution |
| Distribution hypothesis | ✔ Reference catalog at launch (Fasting + Wedding + Diabetes Saathi) + Swiggy MCP dev network |
| Compounding usage | ✔ Users accumulate agent stacks; agents accumulate users; flywheel |
| India-depth | ✔ Launch catalog is explicitly India-specialist (Ekadashi, shaadi, diabetes-prevalence, IPL) |
| Banned-list clean | ✔ Not aggregation — single-platform agent marketplace |

Scored 22/25. Weakest axis: 4-week feasibility — this is ambitious. The defence is that the 4-week demo ships (a) the marketplace primitive (b) three reference agents (c) the broker (d) user-side subscribe UX. The catalog-scale growth is post-program.

Risk note: this pitches Swiggy on a platform play, which requires Swiggy blessing. Frame as co-design, not fait-accompli — the proposal positions Saathi as the developer's contribution to Swiggy's 2026 platform strategy, not a third-party play that bypasses Swiggy.

---

## Target user (persona)

Saathi has two users; each is well-defined.

**User A — the agent developer.** "Ananya, 26, Bangalore, ex-Razorpay SWE, has a side project building a diabetes meal-planner that reads glucose sensor data and recommends safe Swiggy meals. She's built the intelligence. She doesn't want to build user acquisition, payment rails, identity, MCP auth, or compliance. She wants to publish on Saathi, set a ₹99/month price, and let Swiggy's user base discover her agent." There are ~5,000 Ananyas in India in 2026.

**User B — the subscriber.** "Meera, 34, Mumbai, gestational diabetes pregnancy, second trimester. She has subscribed to three Saathis: Diabetes Saathi (Ananya's), Pregnancy Saathi, and Wedding Saathi (her cousin's shaadi is in December). On Tuesday she says 'plan my dinner' and all three agents coordinate via the shared memory broker — Diabetes Saathi gates the cuisine, Pregnancy Saathi enforces second-trimester nutrition priorities, Wedding Saathi reminds her of the lehenga-fitting diet she opted into. One intent; three expert specialists in harmony."

Today neither user is served. Ananya can't ship because distribution is too expensive. Meera can't get that experience because no single agent is expert at three things at once.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                    User Surfaces                                  │
│    Swiggy app (Saathi tab)     WhatsApp ("subscribe")             │
│    saathi.app web (dev console + user marketplace)                │
└──────────────────────────────┬───────────────────────────────────┘
                               │
                               ▼
       ┌──────────────────────────────────────────────────────┐
       │        Marketplace Platform Layer                     │
       │  ┌────────────┐ ┌────────────┐ ┌────────────┐         │
       │  │ Publish    │ │ Discover   │ │ Subscribe  │         │
       │  │ Agent      │ │ Agent      │ │ Agent      │         │
       │  └────────────┘ └────────────┘ └────────────┘         │
       │  ┌────────────┐ ┌────────────┐                        │
       │  │ Billing    │ │ Quality /  │                        │
       │  │ Agent      │ │ Eval Agent │                        │
       │  └────────────┘ └────────────┘                        │
       └───────────────────────┬──────────────────────────────┘
                               │
                               ▼
       ┌──────────────────────────────────────────────────────┐
       │     Shared-Memory Broker (SMB)                        │
       │  Inter-agent context protocol                         │
       │  Per-user memory graph (consented, DPDP-aligned)      │
       │  Conflict resolver (when 2 agents disagree)           │
       └───────────────────────┬──────────────────────────────┘
                               │
                               ▼
       ┌──────────────────────────────────────────────────────┐
       │     Specialist Agents (third-party + reference)       │
       │  Fasting Saathi │ Wedding Saathi │ Diabetes Saathi    │
       │  IPL Saathi     │ Pregnancy …    │ N developer agents │
       └───────────────────────┬──────────────────────────────┘
                               │
                               ▼
       ┌──────────────────────────────────────────────────────┐
       │     Swiggy MCP Layer                                  │
       │     Food │ Instamart │ Dineout                        │
       └──────────────────────────────────────────────────────┘
```

### Key components

**Marketplace Platform Layer.** Five platform-owned agents that handle the operations of the marketplace itself. Each is a first-class agent because publication, discovery, subscription, billing, and quality-curation are recurring, reasoning-heavy tasks that benefit from LLM behaviour.

**Publish Agent.** Ingests a developer's agent manifest (name, description, pricing, required MCP tools, required user-memory scopes, example intents, evaluation fixtures). Validates against the Saathi manifest schema. Runs first-pass eval on the developer's fixtures. If passing, promotes to staging for Quality Agent review.

**Discover Agent.** Powers search + personalised recommendation in the Saathi catalog. When a user says "I'm pregnant and diabetic," it surfaces Pregnancy + Diabetes Saathi. Uses user embedding (consented) × agent embeddings. Explicitly excludes cross-platform aggregation concerns — every Saathi is a Swiggy-native agent.

**Subscribe Agent.** Handles the one-tap subscription flow. Resolves the user-memory scope handshake — each Saathi declares what it needs to read (e.g., Diabetes Saathi needs: glucose sensor, medications, recent orders). User approves scopes individually. Subscription is recurring.

**Billing Agent.** Monthly recurring billing. 80% to the developer, 20% platform take. Handles refunds, proration, failed-payment retries. Transparent to both parties. Uses Razorpay / UPI Autopay rails.

**Quality / Eval Agent.** The most important agent in the marketplace. Runs continuous evals against every live Saathi — user-intent fixtures × gold-standard outputs × Anthropic-style rubric (did the agent respect the user's declared constraints, did it produce a non-generic output, did it make money move safely, did it respect inter-agent context). Agents that fall below 3.5/5 get a warning; below 2.5/5 get delisted. This is the mechanism that prevents the App Store's review-farm problem. Runs on Opus 4.7.

**Shared-Memory Broker (SMB).** The hardest and most interesting primitive. Specialist agents don't own user memory — the user does, the broker brokers access. When Meera says "plan my dinner":

```
1. Subscribe-layer identifies her active Saathis: Diabetes, Pregnancy, Wedding
2. Intent router fans intent to all three with the user's read-only memory slice
3. Each Saathi produces a proposal + constraint set:
   - Diabetes Saathi: GI < 55, carbs 30-45g, no post-7pm carb-heavy
   - Pregnancy Saathi: ≥500kcal, folate-prioritised, no raw fish/soft cheese
   - Wedding Saathi: lehenga-fitting cycle — this week = -200kcal vs baseline
4. Broker receives three constraint bundles + three candidate cuisines
5. Conflict resolver: intersect constraint space → feasible region
6. Primary-agent election: which agent drives the proposal?
   (Policy: the agent with the most stringent hard-constraint wins the drive)
7. Diabetes Saathi (tightest constraint) drives MCP calls
8. Others annotate: "+ add folate, - stay under 1800kcal today"
9. One outgoing message to user, three voices reconciled
```

**Specialist Agents.** Third-party (and three reference agents built in-house for launch). Each has its own Claude model, its own domain knowledge graph, its own MCP tool access (scoped by manifest), and declares its memory-read and memory-write needs.

### Shared state

- `marketplace.agents` — agent manifests, versions, eval scores.
- `marketplace.subscriptions` — per-user active subs + scope grants.
- `smb.memory` — user's consented memory graph (food rules, health facts, household composition).
- `smb.channels` — inter-agent context bus; redis pub/sub per user-session.
- `billing.ledger` — append-only revenue ledger.

---

## Claude Code Agent Team Architecture

Saathi is a multi-agent marketplace of agents — the ideal ground for Claude Code's three-agent harness. Build and run use overlapping but distinct teams.

### Build-time agents (6 sprint weeks, because this is a platform)

Saathi needs an extra two weeks vs a single-agent deep-dive because it ships a platform primitive. Use the Anthropic-harness pattern: Planner produces sprint contracts, Generators ship in parallel, Evaluator gates.

| Build agent | Role | Sprint ownership |
|---|---|---|
| **Platform Planner** | Writes sprint contracts; owns the developer-experience spec; chooses manifest schema (JSON Schema + Zod). Opus 4.7. | Week 0, revisions each sprint |
| **Manifest / Publish Generator** | Ships manifest schema, developer console (saathi.app/console), publish API, staging flow. | Sprint 1 |
| **Discover Generator** | Builds marketplace search + personalised recommendation. | Sprint 2 |
| **Subscribe + Scope Generator** | Ships one-tap subscribe + scope-grant UX + UPI Autopay. | Sprint 2-3 |
| **SMB Generator** | Ships the shared-memory broker, conflict resolver, primary-agent election. Hardest single component. | Sprint 3-4 |
| **Reference-Agent Generators (x3)** | Three parallel Generators each build Fasting Saathi, Wedding Saathi, Diabetes Saathi against the same manifest schema — doubles as a dogfooding test of the platform. | Sprint 4-5 |
| **Eval Harness Generator** | Ships the continuous-eval infrastructure + rubric + the Quality Agent that runs it. | Sprint 5 |
| **Billing Generator** | Revenue split, payouts, Razorpay integration. | Sprint 5-6 |
| **Evaluator** | Grades every sprint. Runs rubric against every reference agent. Opus 4.7. | Every sprint |
| **Platform Safety Reviewer** | Gates every money-flow commit. Validates that the Publish flow cannot list an agent that violates Swiggy's banned-list (no aggregation, no competitive intel, no brand-hiding). | Every sprint |

### Runtime agents (in-production)

Runtime has two planes. The **platform plane** is Swiggy-owned (the five Marketplace Layer agents). The **specialist plane** is third-party (N Saathis). The SMB sits between.

| Runtime agent | Model | Plane | Notes |
|---|---|---|---|
| Publish | Sonnet 4.6 | Platform | Reviews every new submission; triggers eval run |
| Discover | Sonnet 4.6 | Platform | Runs on every user search; personalised recs |
| Subscribe | Haiku 4.5 | Platform | Deterministic flow — cost-routed |
| Billing | Haiku 4.5 | Platform | Deterministic; event-driven |
| Quality / Eval | Opus 4.7 | Platform | Continuous eval; taste-heavy |
| SMB Broker | Sonnet 4.6 with interleaved thinking | Bridge | Coordinates inter-agent context |
| Fasting Saathi | Sonnet 4.6 | Specialist (reference) | Launch catalog |
| Wedding Saathi | Sonnet 4.6 | Specialist (reference) | Launch catalog |
| Diabetes Saathi | Opus 4.7 | Specialist (reference) | Uses Opus because health stakes |
| Third-party Saathis | Developer's choice | Specialist | Cost is developer's |

### Shared state

- `platform.agents` — canonical agent registry (Postgres).
- `platform.subscriptions` — subscription + consented scopes.
- `smb.memory.{user}` — user's consented memory graph.
- `smb.bus.{session}` — inter-agent ephemeral channel (Redis).
- `evals.{agent_id}.history` — time-series eval scores (TimescaleDB).

### Evaluator loop

Every specialist agent runs a continuous-eval loop — Quality Agent fans a fixture set (10-50 intents × expected behaviours) through every live Saathi every 24 hours. Score deltas surface to the developer console; significant regressions (> 0.5 point drop) auto-page the developer and pause new subscriptions. This is the mechanism that keeps the App Store quality curve rising, not flat.

---

## MCP tool usage plan

Saathi itself uses no MCP tools at the platform layer. The specialist agents do, per their manifest declarations.

### Reference agents' MCP usage at launch

| Agent | Food MCP | Instamart MCP | Dineout MCP |
|---|---|---|---|
| Fasting Saathi | `search_restaurants` filtered by fasting rules; `place_food_order` | `search_products` for vrat ingredients | — |
| Wedding Saathi | bulk order synthesis for mehendi/sangeet/haldi | DIY snack ingredients | pre-event meet-up dinners |
| Diabetes Saathi | menu GI filtering via `get_restaurant_menu` | glucose-safe product filtering | — |

### Example multi-agent flow: Meera's Tuesday dinner

```
1. WhatsApp inbound: "kuch plan karo aaj dinner ke liye"
2. Marketplace platform identifies Meera's active Saathis
3. SMB fans intent to Diabetes, Pregnancy, Wedding Saathis with memory slice
4. Each Saathi calls Food MCP (scoped) and produces 3 candidate carts
5. SMB conflict resolver computes feasible intersection
6. Primary-agent election → Diabetes Saathi drives
7. Diabetes Saathi calls Food MCP: place_food_order(...) after user confirms
8. Quality Agent logs the interaction for post-hoc eval
9. User experience: one message, one confirmation, three expert specialists
```

---

## The hard parts

### 1. Inter-agent context without a tower of babel

**Problem:** If every Saathi has its own schema for "the user is diabetic," the broker is a translation nightmare.

**Approach:** Canonical user-memory schema owned by the platform (Smriti-style, see deep-dive 48). Every Saathi declares its read scopes against this canonical schema in its manifest. SMB enforces; no bespoke schemas cross the boundary.

### 2. Conflict resolution when agents disagree

**Problem:** Diabetes Saathi wants low-GI; IPL Saathi wants beer + wings for the match-party; Wedding Saathi wants -200kcal.

**Approach:** Hard constraints (health, safety) always trump soft preferences (vibe, taste). Agents declare constraint-type in their manifest. Primary-agent election policy: tightest hard-constraint wins. User gets a one-line explainer ("Diabetes Saathi overrode IPL Saathi — here's why") — transparency is non-negotiable.

### 3. Quality curation without gatekeeping

**Problem:** Too loose = spammy / dangerous agents. Too tight = only Swiggy-blessed teams can publish.

**Approach:** Eval-gated, not human-gated. Every agent auto-evaluates against a rubric — if score ≥ 3.5/5 it auto-lists. Human review only on appeals. Scores are public (like NPM downloads) — developers compete on eval performance, not on Swiggy political access.

### 4. Platform-economic alignment

**Problem:** 20% take is a big number. Developers will balk.

**Approach:** 20% is below Apple's 30% and Shopify's aggregated ~20% — it's defensible. Swiggy provides MCP access, identity, payment rails, user distribution, and a quality-curation floor that protects the developer's brand. Rev-share scales down to 15% after ₹1cr lifetime revenue per agent; this is the carrot for successful developers.

### 5. Swiggy-blessing path

**Problem:** Saathi is a platform play. It requires Swiggy's commitment to be a platform-of-platforms.

**Approach:** Frame the application as "here's a working prototype with three reference agents and the broker — please co-design the v1 with us." The prototype is the proof; the ask is partnership. Swiggy's alternative is to build this internally, which will take 18 months. Offering a working shell accelerates their own roadmap.

---

## 4-week Claude Code build timeline (for the demo)

The full Saathi product needs 6 sprints. The 4-week demo ships the primitive + 2 reference agents + live marketplace.

### Week 1 — Manifest + Developer Console
- Platform Planner writes full sprint contracts
- Manifest / Publish Generator: JSON Schema + Zod for agent manifests; saathi.app/console MVP
- Platform Safety Reviewer: banned-list validation rules hard-coded

### Week 2 — SMB + Two Reference Agents
- SMB Generator: Redis pub/sub + memory-slice primitive + conflict resolver v1
- Two Reference-Agent Generators in parallel: Fasting Saathi + Diabetes Saathi

### Week 3 — Subscribe + Discover + Billing
- Subscribe + Scope Generator: user-side UX for one-tap sub + scope-grant
- Discover Generator: catalog page + personalised recs
- Billing Generator: Razorpay Autopay wired

### Week 4 — Eval Loop + Demo
- Eval Harness Generator: Quality Agent + 30-fixture eval suite across 2 reference agents
- Demo capture: pregnant-diabetic-bride scenario — three Saathis coordinating in one dinner plan
- Evaluator: full-rubric grade on platform + reference agents

---

## Naming & branding

- **Saathi** (साथी) — "companion" / "partner" in Hindi/Urdu. Implies specialisation-in-service — exactly the agent relationship.
- Naming pattern for specialist agents: `[Domain] Saathi` — trivial to coin, instant category recognition.
- Tagline candidate: *"Har zaroorat ka ek Saathi."* ("A companion for every need.")

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Launch catalog size | 3 reference Saathis (Fasting, Wedding, Diabetes) |
| Beta developer count (Week 8) | 25-40 indie developers from Swiggy Builders Club cohort |
| Subscribers per Saathi by Week 12 | 200-1,000 depending on Saathi |
| Platform take | 20% (15% after ₹1cr cumulative) |
| Monetisation timeline | Revenue-live in Month 4 post-launch; to break even with 5,000 total subs |
| User retention per Saathi | D30 ≥ 55% (specialist-value thesis) |

---

## What Swiggy gets from featuring this

- A platform narrative — the story that Swiggy is 2026's Apple-moment for Indian commerce.
- A developer ecosystem wedge that compounds without Swiggy engineering cost.
- A demo video of "three expert agents coordinating in a single intent" that goes viral in dev Twitter.
- The strategic positioning of owning the agent-commerce layer before Zepto / BlinkIt / Amazon catches up.
- A ready answer to "what is Swiggy's LLM strategy" at every 2026 earnings call.

---

## If Swiggy pushes back

**"This is a platform play. That's a strategic decision, not a Builders Club submission."**
→ Correct. The submission is a prototype demonstrating feasibility and ambition. The ask is a co-design conversation. If Swiggy is not ready to be a platform-of-platforms, the primitive can still be valuable as a single-team internal capability.

**"Inter-agent coordination is too hard for a 4-week demo."**
→ The demo ships one non-trivial case: three reference agents reconciling in a single intent. Full broker maturity is Sprint 6; the demo's job is to prove the primitive works, not ship 50-way coordination.

**"Banned-list violation risk — what if someone publishes a Zomato Saathi?"**
→ Publish Agent's first-pass validation hard-blocks banned terms + competitive intel patterns. Every listing is eval-gated. Post-publish, continuous eval flags drift. Quality Agent can delist within hours of violation detection.

**"Why should we take a 20% rake? That's Apple-tax energy."**
→ It's below Apple (30%), below Google Play (30%), competitive with Shopify (~20% aggregate). Scales down to 15% at scale. The developer gets MCP access + identity + payments + distribution + curation — which individually cost more than 20%.

**"Saathi competes with our own product roadmap."**
→ No — Saathi complements. Swiggy's roadmap covers the head of the demand curve (food, groceries, dining). Saathi covers the long tail (pregnancy, diabetes, festivals, cricket watch-parties, training cycles). The head can't and shouldn't be built by third parties; the tail can't be built by Swiggy.
