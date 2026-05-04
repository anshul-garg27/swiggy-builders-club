# 57 — Dukan: Full Deep Dive

Instamart has 50k+ SKUs across 500+ dark stores in India. Each dark store's catalog today is a homogeneous curation — "Instamart Bangalore" looks almost the same as "Instamart Kolkata" at the feature-and-bundle level. But the pincode-level demand is wildly different. Bengali fish-marination kits would fly in New Town; they sit on shelves in Indiranagar. Dukan gives every dark store its own continuously-running merchandising agent, coordinated by a global optimizer.

---

## The one-sentence pitch

**Dukan** is a continuous Instamart dark-store merchandising agent team — one agent per dark store plus a global pincode-preference learner, dynamic-bundle agent, A/B-test orchestrator, catalog-update agent, and revenue-attribution agent — that learns pincode-level taste (Bengali fish preferences in New Town, filter-coffee in Malleshwaram), proposes featuring/bundling/pricing moves specific to each dark store, and targets a 20% basket-size lift through micro-local merchandising that no human merchandising team could maintain at 500-store scale.

---

## The 90-second pitch

India's quick-commerce economics are thin enough that 5-10% basket-size lift is the difference between profit and a perpetual subsidy. Today, Instamart's category managers sit in Bangalore and pick featured bundles, hero products, and promotional lanes that get applied across the country — with minor manual tweaks for obvious city-level differences. But the real variance is not between Bangalore and Kolkata; it is between Koramangala dark store and Banashankari dark store, five kilometers apart. Koramangala orders more imported cheese, sourdough, and single-origin coffee. Banashankari orders more toor dal, rice in bulk, and filter-coffee decoction. The same "Instamart Bangalore" catalog treats them as identical.

Dukan puts a tireless merchandising agent at every dark store. Each agent watches its store's last 30 days of orders, pincode-level searches and no-click rates, what was out-of-stock at what time, and what bundles were clicked-but-not-converted. It proposes changes — which products to feature on the home rail, which to surface in search, what time-of-day bundles to push (chai + biscuits + masala at 4pm, maggi + eggs at 10pm), what promotional prices to test. A global pincode-preference learner sits above 500 dark stores and extracts transferable patterns — "all pincodes with > 40% Bengali-speaker density lift fish-marination-kit featuring by 35%, let's pre-seed that for any new Bengali-majority dark store we open".

This is multi-agent because the problem is hierarchical. 500 dark stores × their own reasoning, one global learner that generalizes, one dynamic-bundle agent per store that composes time-of-day offers, one A/B-test orchestrator that ensures we're testing not just changing, and one revenue-attribution agent that proves which moves drove lift. A solo category manager cannot do this for 500 stores. A single big LLM cannot hold 500 store-level memory budgets. The team shape matches the problem shape.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Dukan scores |
|---|---|
| MCP composition | ✔ Instamart heavy usage (merchandising tools) + pincode analytics |
| Agent architecture | ✔ Per-store + global learner + dynamic bundler + A/B orchestrator + attribution |
| Hard sub-problem | ✔ Pincode-preference learning with transfer + A/B orchestration under exploration budget |
| Specific user | ✔ Instamart category + growth teams at Swiggy HQ |
| Distribution hypothesis | ✔ Internal; zero external CAC; every new dark store inherits a seeded agent |
| Compounding usage | ✔ Learners compound across stores; every new pincode sharpens the prior |
| India-depth | ✔ Regional taste diversity maps (fish, filter-kaapi, Punjabi dairy, Kerala coconut) |
| Banned-list clean | ✔ Purely internal Instamart optimization; no competitive, no brand hiding |

Scored 20/25. India-depth comes from the regional-taste modeling at pincode granularity. The hard-eng axis is the 500-agent hierarchical optimizer + multi-armed-bandit A/B coordination.

---

## Target user (persona)

**"Ankit, Instamart category lead for Bangalore East, Swiggy HQ."** Owns 18 dark stores covering Indiranagar, Koramangala, HSR, Whitefield. Has one merchandising analyst and himself. His week is 20% data-analysis, 30% calls with FMCG partners (HUL, ITC, Nestle), 30% category reviews, 20% fighting operational fires. He personally chooses the home-rail featured bundles for his 18 stores once a week — the featured rail has 4 slots × 18 stores = 72 decisions/week, which he makes in about 90 minutes using intuition + last-week's top-sellers.

He knows Indiranagar-Koramangala have a cheese + wine + olives cluster. He knows Whitefield has a tech-professional ready-to-eat skew. He does not know that within Whitefield, pincode 560066 and 560067 have meaningfully different South-Indian breakfast preferences (Telugu immigrants in one, Tamilian in the other). That sub-pincode granularity is invisible to him. Dukan surfaces it.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│              Instamart Operational Surfaces                   │
│  Home-rail · Category pages · Search · Checkout · Bundles     │
│  All merchandising knobs Dukan is allowed to turn             │
└──────────────┬───────────────────────────────────────────────┘
               │
               ▼
  ┌──────────────────────────────────────────────────────────┐
  │      Per-Dark-Store Merchandiser Agent (~500 agents)     │
  │  One per dark store. Continuous evaluation loop.          │
  │  Reads its store's events, proposes moves to A/B-orch.    │
  └──────────────┬────────────────────────────────────────────┘
                 │
      ┌──────────┴──────────┐
      ▼                     ▼
  ┌──────────────────┐   ┌──────────────────────────────────┐
  │ Pincode-         │   │  Dynamic-Bundle Agent (per-store)│
  │ Preference       │   │  Time-of-day + pincode-specific  │
  │ Learner (global) │   │  bundle composer                 │
  └──────────────────┘   └──────────────────────────────────┘
                 │
                 ▼
  ┌──────────────────────────────────────────────────────────┐
  │         A/B-Test Orchestrator (global)                    │
  │   Multi-armed bandit · holdouts · significance gating     │
  └──────────────┬────────────────────────────────────────────┘
                 │
                 ▼
  ┌──────────────────────────────────────────────────────────┐
  │        Instamart Catalog-Update Agent (global)            │
  │   Serializes writes; respects FMCG contracts + FSSAI      │
  └──────────────┬────────────────────────────────────────────┘
                 │
                 ▼
  ┌──────────────────────────────────────────────────────────┐
  │       Revenue-Attribution Agent (weekly)                  │
  │   Did the move lift basket? Lift ordering? Lift AOV?      │
  └──────────────────────────────────────────────────────────┘
```

### Orchestration pattern

**Per-dark-store + global hierarchical optimizer, event + tick-driven.** 500 per-store merchandisers run on a 6-hour cadence (4 reasoning ticks/day). Each tick: read store-level signals, synthesize proposals, push to the A/B-test orchestrator. The orchestrator decides what to test (exploration budget, holdouts, arm size). The catalog-update agent serializes all winning variants into actual Instamart catalog changes.

Two global agents sit outside the per-store loop:
- **Pincode-preference learner** extracts transferable patterns from all stores nightly, publishes "pincode priors" the individual merchandisers read at the start of each tick.
- **Revenue-attribution agent** runs weekly, scores every ongoing and recent experiment, writes back the lift estimate.

---

## Claude Code Agent Team Architecture

The hero section for Dukan.

### Agent 1 — Per-Dark-Store Merchandiser (dm-{store_id})

**Role.** The per-store reasoning engine. One per dark store, ~500 total at launch. Runs 4 times/day. Inputs: last 7-30 days of order data, pincode taste prior (from global learner), current catalog state, outcomes of recent experiments. Outputs: 2-8 proposed merchandising moves per tick, ranked by expected lift.

**MCP tool scope.**
- Read: Instamart MCP `get_orders_by_store`, `get_search_telemetry`, `get_stock_state`, `get_current_featured`, `get_current_bundles`.
- Write: only via A/B orchestrator. Proposals are structured JSON, not direct catalog writes.

**Model routing.**
- Haiku 4.5 for routine sales-summary and pattern-matching reasoning (~90% of ticks).
- Sonnet 4.6 for hypothesis-generation ticks (once a day per store). When recent performance is flat, escalate to richer reasoning.
- Opus 4.5 rare — one-time cold-start when a new dark store is onboarded.

**Memory.** `store_state` table: rolling 90-day sales summary, active-experiment refs, rejected-proposal history (to avoid re-proposing), pincode prior snapshot.

**Failure mode.** If a proposal conflicts with FMCG contract (HUL-exclusive shelf lane) or FSSAI rule (cold-chain requirement), the catalog-update agent rejects; dm receives feedback in next tick and learns the constraint.

### Agent 2 — Pincode-Preference Learner (ppl)

**Role.** Nightly batch. Extracts transferable patterns across all 500 stores. Builds a model: "pincodes with demographic signature X have preference vector Y." When a new store opens in a pincode that matches a known signature, the merchandiser agent gets a preloaded prior rather than cold-starting.

**Tools.** Read-only on all stores' order histories + census-signal lookups (Census 2011 language/occupation/age tables) + open-data pincode indices.

**Model.** Sonnet 4.6 for reasoning. Embeddings pipeline for pincode-vector space. Nightly.

**Memory.** `pincode_priors` table (pincode → feature vector → confidence), `pincode_clusters` (grouped pincodes with shared taste profile). Output pushed to all dm agents.

**Failure mode.** If pincode signature is anomalous (very small sample, ambiguous), ppl emits a "low-confidence" prior that dm treats as weak; dm relies on its own store-level data more.

### Agent 3 — Dynamic-Bundle Agent (db-{store_id})

**Role.** The time-of-day bundle specialist. Knows that 4pm is chai+biscuit+masala time in North India, 7am is idli-batter+sambar-mix in Chennai, 10pm is Maggi+eggs+chocolate in hostels. Composes and schedules bundles per store per hour. Co-located logically with each dm.

**Tools.** `get_hourly_order_patterns`, `draft_bundle(name, items[], discount, visible_window, pincode_target)`, `retire_bundle`.

**Model routing.**
- Haiku 4.5 for routine hourly bundle suggestions.
- Sonnet 4.6 for novel bundle-generation (seasonal, festival-linked).
- Opus 4.5 not used.

**Memory.** Per-store `bundle_performance` log.

**Failure mode.** If a bundle consistently under-performs (< 1.2x vs no-bundle baseline after 7 days), db auto-retires.

### Agent 4 — A/B-Test Orchestrator (ab-orch)

**Role.** The statistical conscience. Every proposed move from dm/db goes through ab-orch. Decides:
- Is this a new test or a variant of a running one?
- Exploration budget remaining (per-store max concurrent experiments = 6, to avoid interaction effects)?
- Arm size needed for significance given historic AOV variance?
- Holdout required (for global rollouts, 5% holdout enforced)?

Runs as a Thompson-sampling / UCB-style multi-armed bandit coordinator with frequentist-significance gating at conclusion.

**Tools.** Read on experiment registry, write on `schedule_experiment`, `promote_winner`, `rollback`.

**Model.** Sonnet 4.6 primary. Runs continuously. Statistical compute is in a Python-evaluator tool, not the LLM.

**Failure mode.** If two tests would interact (same-SKU conflict), orchestrator serializes; one must finish before the other starts.

### Agent 5 — Instamart Catalog-Update Agent (cu)

**Role.** The single-writer. Every actual mutation to the Instamart catalog (feature-rail order, bundle activation, search-boost, price promo) goes through cu. cu serializes, checks FMCG contracts and FSSAI rules, applies, logs.

**Tools.** Full Instamart MCP merchandising-write scope: `set_featured_rail`, `activate_bundle`, `set_search_boost`, `schedule_price_promo`.

**Model.** Haiku 4.5 primary. cu is mechanical, not speculative. Sonnet 4.6 escalation only on contract-rule ambiguity.

**Failure mode.** Hard rejects illegal moves (contract or FSSAI violation) back to the originating agent with structured reason.

### Agent 6 — Revenue-Attribution Agent (ra)

**Role.** Weekly. Looks back at every experiment over the past 28 days. Produces: "bundle-A in Koramangala drove +₹42/order basket lift vs holdout; significance p < 0.02." Attribution is not causal identification in the econometric sense; it's treatment-vs-control comparison with pre-specified outcomes.

**Tools.** Read on experiment + order data, Python-evaluator for stats, write on `lift_report`.

**Model.** Opus 4.5 weekly batch run — this is the analytical narrative that Swiggy's category team reads. Worth the spend.

**Failure mode.** If lift estimates are inconsistent across weeks (high variance), ra flags the store as "unstable baseline" and recommends pausing experiments until investigated.

### Shared state schema

```
dark_stores(id, name, pincode, city, region, opened_at,
            sq_ft, catalog_size)
store_state(store_id, rolling_90d_stats_jsonb, active_exp_refs[],
            updated_at)
pincode_priors(pincode, features jsonb, embedding vector(128),
               confidence, source_stores[], updated_at)
proposals(id, store_id, agent, move_type, payload_jsonb, expected_lift,
          generated_at, status)
experiments(id, store_id, proposal_id, variant_a, variant_b, start_at,
            end_at, arms_state_jsonb, significance_gate, status)
bundles(id, store_id, name, items[], discount, visible_window,
        lift_observed, active)
catalog_mutations(id, store_id, type, payload_jsonb, applied_at,
                  applied_by_agent, rollback_ref?)
attribution_reports(week_ending_at, store_id, exp_id, lift_inr,
                    lift_pct, ci95, verdict)
contracts_constraints(id, contract_type, rule, scope_store_ids[],
                      effective_from, effective_to)
```

### Orchestration pattern specifics

- **Temporal** for per-store dm loops (6-hour ticks) and weekly ra runs.
- **Kafka or pg_notify** event stream between dm → ab-orch → cu.
- **Single-writer cu** with serial write queue per store, prevents race conditions on the feature rail.
- **Experiment state machine** managed by ab-orch: `proposed → scheduled → running → concluded → promoted_or_rolledback`.
- **Global rate limits:** no store can have > 2 simultaneous price-promo experiments; per-category concurrency limits.

### Cost routing summary

| Agent | Haiku % | Sonnet % | Opus % |
|---|---|---|---|
| dm (per-store) | 88 | 11 | 1 |
| ppl (global, nightly) | 10 | 85 | 5 |
| db (per-store) | 80 | 20 | 0 |
| ab-orch (global) | 0 | 100 | 0 |
| cu (global) | 90 | 10 | 0 |
| ra (global, weekly) | 0 | 20 | 80 |

At 500 stores × 4 ticks/day, ~₹0.3/tick, ₹600/store/year = ₹3L/year across all per-store work. Global agents ~₹4L/year. Total ~₹7-8L/year. If Dukan lifts Instamart basket by even 3% across India, it pays itself back hundreds of times over.

### Failure / handoff protocol

- **Conflicting experiments.** ab-orch detects; serializes; notifies dm via proposal-status feedback.
- **Attribution-ambiguous results.** ra flags; ab-orch holds the proposal arm open longer; dm suspends similar proposals in that category for the store.
- **FMCG contract violation.** cu rejects; dm receives structured reason; ppl global model doesn't propagate the move as a general pattern.
- **Rollback.** Any move that shows negative lift with p < 0.05 in the first 48h is auto-rolled-back by ab-orch, regardless of originating agent.
- **Out-of-stock loops.** If a featured/bundled item goes out of stock > 40% of visible time, cu auto-swaps to next-best.

### Eval loop

- **Daily:** dashboard of every running experiment's interim readings.
- **Weekly:** ra attribution report read by Ankit's equivalent in every region.
- **Monthly:** causal-estimate sanity check — compare Dukan-enabled stores vs a held-out ~5% "Dukan-off" control set.
- **Quarterly:** pincode-prior transfer quality — when a new store opens in a known-signature pincode, how quickly does it ramp to baseline vs cold-start stores?

---

## MCP tool usage plan

### Swiggy Instamart MCP (operator side)
- `get_orders_by_store`, `get_search_telemetry`, `get_stock_state` (read telemetry).
- `set_featured_rail`, `activate_bundle`, `set_search_boost`, `schedule_price_promo` (gated through cu).
- `get_contract_constraints` (reads the FMCG deal + FSSAI rules registry).

### Internal tools
- Census 2011 data lookups (public) for demographic signatures.
- Statistical Python-evaluator tool for bandit math and attribution.
- Pincode-level open-data enrichments (income proxies, language distribution).
- Postgres + pgvector for shared state.
- Temporal for workflow orchestration.

---

## The hard parts

### 1. 500-agent consistency

**Problem.** 500 stores × 4 ticks/day = 2000 proposal cycles/day. Making them consistently safe and on-policy is non-trivial.

**Approach.** dm is thin reasoning + strict output schema. All mutations go through cu's serial-write gate, which is mechanical and auditable. The LLM is not allowed to mutate catalog directly; it can only propose.

### 2. Pincode-preference transfer without overfitting

**Problem.** Bengali-majority pincodes in Kolkata are not the same as Bengali-majority pincodes in Bangalore (expat vs local consumption patterns differ).

**Approach.** ppl embeddings combine demographic signatures with actual-order-history; the model explicitly labels priors with confidence and source-cluster. dm treats low-confidence priors as suggestions, not defaults.

### 3. A/B orchestration under interaction effects

**Problem.** Running 5 experiments simultaneously in one store means they interact; results become noisy.

**Approach.** Ortho-block design — concurrent experiments must be in orthogonal categories. ab-orch enforces max 6 concurrent, max 1 per category, forced-pause on interaction detection.

### 4. Avoiding brand-partner friction

**Problem.** FMCG partners (HUL, ITC, Nestle) have contracted feature rails. Auto-merchandising that reshuffles without respecting contracts will damage FMCG relationships.

**Approach.** Contracts are a hard constraint ingested into cu. Any proposal touching contracted SKU placement is validated against `contracts_constraints` before execution. A contracts-manager dashboard shows FMCG partners where their SKUs are placed in near-real-time.

---

## 4-week solo-dev demo plan

### Week 1 — Pilot store skeleton
- [ ] Temporal + Postgres + pgvector
- [ ] 5 pilot dark stores wired (simulated events from real anonymized logs if production data not yet available)
- [ ] dm agent per store, running 6-hour ticks
- [ ] Read-only proposal generation

### Week 2 — A/B + catalog update
- [ ] ab-orch with bandit policy
- [ ] cu with mock catalog-write API
- [ ] db with time-of-day bundle drafting
- [ ] 3 synthetic experiments running

### Week 3 — Global learners
- [ ] ppl nightly batch with 5-store history + pincode features
- [ ] ra weekly attribution with bootstrap CIs
- [ ] Dashboards for Ankit-persona

### Week 4 — Full pilot + demo
- [ ] 20 synthetic stores scaled
- [ ] Demo: "watch Dukan lift Koramangala basket by 4.3% over 2 weeks" (simulation or live on sandbox)
- [ ] Scale plan + governance memo for Swiggy

---

## Naming & branding

- **Dukan** (दुकान) — "shop." The agent is the shopkeeper who knows what his neighborhood wants today.
- Tagline candidate: *"Har dukan ka apna dimaag."* ("Every shop has its own mind.")
- Internal-facing product name; not consumer.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Basket-size lift target (stores on) | +3-5% in first quarter; +8-12% stretch by Q2 |
| Featured-rail CTR lift | +15-25% on feature slots chosen by dm vs human baseline |
| Experiments running / store | 3-6 concurrent; max 6 ab-orch-enforced |
| Pincode-prior transfer effect | New-store cold-start ramp reduces from ~14 days to ~5 days |
| Cost of system | ≤ ₹8L/year all-in at 500 stores; paid back by first 0.3% lift |
| Human-oversight burden | 1 analyst reviews ra weekly report per region |

---

## What Swiggy gets from featuring this

- A meaningful, measurable lift to Instamart margin in a category where 1-2% points matter.
- A proof that per-unit agent orchestration at scale works on Swiggy's stack.
- Extensibility: the same pattern applies to Food's per-restaurant surface (Karyashala's distant cousin).
- A story for investor decks: "Every Instamart store thinks for itself."

---

## If Swiggy pushes back

**"Human category managers will lose agency."**
→ Humans retain sign-off on promoted winners; Dukan proposes, tests, measures. Category managers rise to strategic work instead of picking 72 feature-rail slots by hand.

**"FMCG partners will get nervous about auto-merchandising."**
→ Contracts are a hard constraint in cu. Partners get a live dashboard of their SKU placements. Negotiations with HUL/ITC on "which feature-rail slots are contractually held vs Dukan-free" happen upstream of the system.

**"A/B at 500-store scale is hard."**
→ That's why ab-orch is its own agent with bandit math + interaction guards. Solo decks would under-test; Dukan over-tests safely.

**"Is this replacing the category team?"**
→ Augmenting. Human team sets strategy (category mix, FMCG deals, brand positioning). Dukan runs tactics (daily merchandising of 500 stores).

**"What's the risk of cascade errors?"**
→ Per-store scope limits blast radius. ab-orch rollbacks within 48h on negative results. cu is the single writer with contract + FSSAI checks. Worst case: one store runs a bad experiment for ≤ 2 days with ≤ ₹5k impact.
