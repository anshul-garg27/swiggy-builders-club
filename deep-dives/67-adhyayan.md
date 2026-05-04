# 67 — Adhyayan: Full Deep Dive

A research agent team that watches the world on Swiggy's behalf — trends, nutrition science, climate data, public health guidance, regulatory filings — and writes a weekly PM brief. **Not** competitive intelligence. Public-domain market research and internal regulatory watch, full stop.

---

## The one-sentence pitch

**Adhyayan** (अध्ययन — "study, inquiry") is an internal research agent team for Swiggy's product organization: 12+ per-source watcher agents scanning public signals — Google Trends for Indian food categories, peer-reviewed Ayurveda/nutrition papers, IMD climate bulletins, WHO/FSSAI guidance, publicly-announced product launches across the food-delivery industry — which feed a synthesis agent that produces a ranked weekly brief for PMs, with a time-sensitive escalation path when FSSAI or regulatory updates land.

---

## The 90-second pitch

Swiggy's product team reads Google Trends when they remember. Reads FSSAI notifications when legal forwards them. Hears about a nutrition paper on millets six months after publication when a wellness influencer tweets. Tracks climate-driven food security shifts anecdotally. Catches a competitor's publicly-announced category launch through LinkedIn a week late. There is no systematic weekly research scan inside most Indian product teams.

Adhyayan builds one. A team of source-specific watcher agents runs on schedule, each specialized: Google Trends watcher, PubMed watcher (India-relevant food/nutrition), Ministry of Earth Sciences climate watcher, WHO guideline watcher, FSSAI notification watcher, publicly-available product-launch watcher, wellness-media watcher, Indian food-scientist Twitter watcher. A synthesis agent triangulates the signals. A trend-ranker agent decides what matters this week. A brief-writer produces a 2-page PM-facing report every Monday. An escalation agent pages the right person immediately when an FSSAI amendment drops or a climate emergency affects supply.

**Critical framing, repeated because reviewers will worry:** this is not competitive intelligence. Public product-launch watching is limited to what competitors themselves publicly announce (press releases, official blog posts, verified LinkedIn announcements from company accounts). Adhyayan never scrapes competitor systems, never benchmarks Swiggy against competitors in the brief, never builds a competitor-feature-parity tracker. Its job is market context, not competitive positioning. The escalation path for the brief-writer includes an explicit "is any of this competitor-derived?" gate that downgrades such content to a public-reference footnote at most.

---

## Why this wins the review

| Signal Swiggy rewards | How Adhyayan scores |
|---|---|
| Agent architecture | 12+ per-source agents + synthesis + ranking + writing + escalation; genuinely multi-agent |
| MCP composition | Not customer-facing; uses public-data APIs, not Swiggy MCP directly. This is internal tooling that augments Swiggy's roadmap process. |
| Hard sub-problem | Signal de-duplication, trend ranking across heterogeneous sources, regulatory-change summarization |
| Specific user | Swiggy Product Managers, directors, and the Food Policy team |
| Distribution hypothesis | Built into Swiggy's internal workflow; no external distribution needed |
| Compounding usage | Weekly brief for years; becomes the default research view over time |
| India-depth | Sources are India-domestic: IMD, FSSAI, ICMR, Ministry of Earth Sciences, AIIMS research |
| Banned-list clean | Explicitly public-domain only; no competitive intel; internal-only output |

Note: the fit against the Swiggy Builders Club program is different from customer-facing ideas. Adhyayan is a **B2B-internal** product. It demonstrates MCP/agent craft and delivers immediate internal value. For the review, the hire signal is strong — it shows the applicant thinks in systems Swiggy actually needs.

---

## Target user (persona)

**"Kriti, 31, Senior PM at Swiggy"** — owns the Instamart grocery-category roadmap. Reads about millet-for-diabetes research and wonders if it's real or a fad. Knows FSSAI is drafting new labeling rules but hasn't got time to track the gazette. Heard something about Maharashtra drought affecting tur dal prices. Her five-person PM sub-team is too small to do this systematically. Today she reads The Hindu, BusinessLine, Mint, and LinkedIn for two hours/week and misses half of what matters.

Secondary persona: **"Rahul, 38, Director of Food Policy at Swiggy"** — owns regulatory relationships and category-risk. Needs the escalation path when FSSAI files amendments. Needs weekly summaries for internal executive communication.

---

## The agent team (the hero section)

The team is structured as a newsroom-for-research: 12+ specialist watcher agents feeding a synthesis desk, which feeds a writer, with an escalation siren for urgent items. Below is the v1 source list; expansion is cheap (each new source is a new watcher agent implementing the same interface).

### Source-Watcher Agents (12 in v1, each is a standalone agent)

Each watcher implements a common interface: `scan(since_ts) → [signal]`, where each signal has `{source, title, url, summary, indian_relevance_score, raw_text_hash}`. Watchers run on their own schedule (some hourly, some daily).

1. **Google Trends Watcher** — Indian market. Category: food, cuisine, diet, health. Tracks rising queries (e.g., "millet atta price," "vegan biryani"). Public API. Daily.

2. **PubMed/Indian Nutrition Research Watcher** — new papers on Indian food, Ayurveda, regional diets. Filters by "India" AND (food OR nutrition OR Ayurveda OR metabolic). Uses NCBI E-utilities. Daily.

3. **AYUSH Research Watcher** — Ministry of AYUSH publications on Ayurveda, Yoga, Unani, Siddha, Homeopathy relevant to food/nutrition. Weekly.

4. **IMD Climate Watcher** — India Meteorological Department monsoon forecasts, extreme weather bulletins, drought declarations. Weekly — plus instant escalation on severe-weather warnings. Uses IMD public bulletins.

5. **Ministry of Earth Sciences Watcher** — climate research relevant to food supply: sea surface temperature, coastal fisheries impact, agricultural-zone shifts. Monthly.

6. **FSSAI Notifications Watcher** — the Food Safety and Standards Authority of India publishes gazette notifications, draft regulations, enforcement actions. Daily scan + instant escalation on new draft regulations. **This is the time-sensitive regulatory source.** Uses FSSAI gazette feed.

7. **Ministry of Consumer Affairs Watcher** — notifications on pricing, labeling, essential-commodities. Weekly.

8. **WHO Watcher** — global and SEARO (South-East Asia Regional Office) nutrition guidelines, food-safety advisories. Weekly.

9. **ICMR Watcher** — Indian Council of Medical Research dietary guidelines, new research on Indian nutritional deficiencies. Weekly.

10. **AIIMS + Indian Research Institutions Watcher** — publicly-available food and nutrition research from AIIMS, NIN (National Institute of Nutrition), CSIR labs. Biweekly.

11. **Public Industry-Launch Watcher** — scans PUBLIC press releases, official company blogs, verified LinkedIn company announcements across the Indian food-delivery and quick-commerce industry. **Limited strictly to what companies themselves publish publicly.** Flags launches, city expansions, new product categories. **Not benchmarking; context only.** Weekly. See "Not Competitive Intel" section below for guardrails.

12. **Indian Wellness-Media Watcher** — tracks long-form pieces from Indian Express, The Hindu, BusinessLine, Mint, Economic Times' food/wellness sections; plus established wellness voices (Rujuta Diwekar, Luke Coutinho) via their publicly-posted content. Weekly.

**Future expansion (v2):**
- State-level drought/agriculture watchers (Maharashtra, Punjab, Karnataka)
- APEDA (Agricultural and Processed Food Products Export Development Authority) export data
- Ministry of Food Processing Industries
- RBI food-inflation CPI watcher

Each watcher is a thin Claude Sonnet 4.6 agent with a single source-specific prompt and a fetch tool (HTTP, RSS, or official API). Cost: sub-₹20/day per watcher.

### Synthesis Agent

Receives all signals from all watchers. Runs once nightly.

**Responsibilities:**
- De-duplicate: if three watchers report the same FSSAI notification, collapse
- Cluster related signals: a millet paper + a Google Trends rise + a wellness-media article on millets = one trend, not three
- Cross-reference for coherence: claim X in one source confirmed by source Y
- Flag contradictions: WHO says one thing, ICMR says another; flag to the writer as worth discussing
- Produce a structured "week-in-signals" artifact

**Claude model:** Opus 4.7 for the synthesis reasoning. Opus is worth the cost here — this is the one place deep pattern recognition matters most.

### Trend-Ranker Agent

Takes the synthesized clusters and ranks by importance to Swiggy's PM team.

**Ranking criteria (weighted):**
- **Time-sensitivity** (regulatory, climate emergency, food-safety recall) — highest weight
- **Direct Swiggy-category impact** (does this affect our current catalog? e.g., millet trend affects Instamart grocery)
- **Indian-market specificity** (a US trend matters less than an India trend)
- **Signal strength** (multiple sources > one source)
- **Novelty** (trend we haven't seen before > continuation of known trend)

**Output:** ranked list of trends with a score and a reasoning trace. The trace is visible to PMs in the brief — they can audit why a topic made it to the top.

### Brief-Writer Agent

Produces the weekly PM brief. One 2-page document every Monday morning at 7am IST.

**Structure (template, strictly enforced):**

```
# Weekly Food-Ecosystem Brief — Week of [date]

## Top of mind this week (3 items, ranked)
  1. [Trend name] — [1 paragraph]
     Sources: [clickable, all public]
     Why it matters to Swiggy: [1 paragraph, Swiggy-product focus]
     Suggested action for PMs: [1 concrete action]
  2. [...]
  3. [...]

## Regulatory watch
  [Any new FSSAI notifications, draft rules, enforcement actions in last 7d]

## Climate & supply
  [IMD and Ministry of Earth Sciences signals affecting supply this month]

## Nutrition science we saw
  [New India-relevant research, plain-language summary]

## Public industry announcements (context only, no competitive analysis)
  [What companies publicly announced this week — launches, city expansions]
  Note: This section is public press-release aggregation only. Swiggy
  product decisions should be based on Swiggy-internal strategy, not
  on reactive mirroring of these announcements.

## Signals we dropped (transparency)
  [3-5 things synthesis flagged but ranker dropped, with reason]
```

**Claude model:** Sonnet 4.6 with a specific brand/tone guide for Swiggy's internal voice (formal-ish, action-oriented, no hype).

### Escalation Agent

Runs alongside the synthesis loop. Watches for any signal tagged `time_sensitive=true` or `regulatory=true` and triggers immediate escalation paths.

**Escalation triggers:**
- FSSAI draft regulation published (email + Slack to Rahul and Swiggy's legal team)
- FSSAI enforcement action against any partner restaurant or brand (email + Slack to ops leadership)
- Severe-weather IMD warning affecting major metros (Slack to city ops)
- Food-safety recall by any Indian regulator (email + Slack to category leads)
- WHO or ICMR urgent health advisory touching food (email to policy director)

**Channels:** primary Slack webhook to the right channel; secondary email; tertiary (for truly urgent) SMS to the on-call director.

**Cost discipline:** escalation is a rules-based router, not a generative agent. Cheap, deterministic, fast. Critical for trust: PMs will only trust Adhyayan if it wakes them up exactly when it should and not more.

### Orchestration diagram

```
  ┌──────────────────────────────────────────────────────────────┐
  │                 Source-Watcher Agents (12+)                   │
  │                                                               │
  │  Google Trends │ PubMed │ AYUSH │ IMD │ MoES │ FSSAI           │
  │  Consumer Affairs │ WHO │ ICMR │ AIIMS │ Public Launches │     │
  │  Wellness Media  │  (v2: state ag watchers, APEDA, etc.)       │
  │                                                               │
  │  Each: standard signal schema                                 │
  └────────────────────────────┬─────────────────────────────────┘
                               │
                               ▼
                   ┌──────────────────────────────┐
                   │      Synthesis Agent         │
                   │      (Opus, nightly)         │
                   │   de-dup, cluster, triangulate│
                   └──────────────┬───────────────┘
                                  │
                     ┌────────────┴─────────────┐
                     ▼                          ▼
        ┌─────────────────────────┐  ┌─────────────────────────┐
        │   Trend-Ranker Agent    │  │   Escalation Agent      │
        │   (Sonnet)              │  │   (rules-based)         │
        │   rank by impact        │  │   time-sensitive only   │
        └────────────┬────────────┘  └────────────┬────────────┘
                     │                            │
                     ▼                            ▼
         ┌─────────────────────────┐   ┌─────────────────────────┐
         │    Brief-Writer Agent   │   │  Slack webhook /         │
         │    (Sonnet)             │   │  Email to directors     │
         │    Monday 7am brief     │   │  SMS if severe          │
         └────────────┬────────────┘   └─────────────────────────┘
                      │
                      ▼
         ┌─────────────────────────┐
         │  Swiggy PM distribution │
         │  (internal email +      │
         │   Notion + Slack digest)│
         └─────────────────────────┘
```

---

## NOT Competitive Intel — the guardrails (important)

Because reviewers will read "competitor moves" in the prompt and worry, this section is deliberate and explicit.

### What Adhyayan does NOT do
- **Not scraping competitor apps, sites, or systems.**
- **Not reverse-engineering competitor pricing or algorithms.**
- **Not tracking competitor restaurants, SKUs, or user-experience details.**
- **Not maintaining a competitor-feature-parity matrix.**
- **Not benchmarking Swiggy metrics against competitor metrics.**
- **Not recommending "Swiggy should do X because competitor Y did."**

### What Adhyayan DOES do (public domain only)
- **Reads public press releases.** If Blinkit posts a press release saying "we launched 10-minute grocery in Jaipur," that's public. It goes into the "public industry announcements" footer of the brief.
- **Reads official blog posts.** Published on company-owned domains.
- **Reads verified company LinkedIn announcements.** From verified brand accounts only, not employee speculation.
- **Reads regulatory filings.** SEBI, MCA, ROC filings are public.
- **Treats all of the above as market context, not competitive positioning.** The brief frames this as "the food-delivery ecosystem is seeing X" not "Swiggy should match X."

### Guardrails built into the system

1. **Source whitelist.** Watcher #11 (Public Industry-Launch) has an explicit list of allowed URLs and domains. Press-release wires (PR Newswire India, Business Wire India), official company blogs, company LinkedIn. Nothing else. No user-generated content about competitors. No industry-tracker sites.

2. **Content classifier.** Every item from Watcher #11 passes through a classifier before reaching the synthesis agent. Anything that (a) wasn't published by the company itself, (b) is speculative about the company, or (c) reveals non-public information is dropped. Zero tolerance.

3. **Brief-writer linter.** The brief-writer agent has a filter that rejects any sentence matching patterns like "Swiggy should match X," "compared to [competitor] Swiggy is," "[competitor]'s advantage is." Those sentences get rejected at the writing step.

4. **Quarterly audit.** A human reviewer (legal + policy) audits a random sample of 4 weekly briefs per quarter. Any drift toward competitive framing triggers a systemic fix.

5. **User-facing disclaimer in every brief.** Printed in the template. Makes the constraint visible to every PM who reads it.

The "competitor moves" framing in the original idea note is deliberately reframed here as "public industry announcements (context only, no competitive analysis)."

---

## MCP + tool usage

Adhyayan is an internal research product; it doesn't consume Swiggy MCP directly.

Its tools are:
- Public data APIs (NCBI E-utilities, Google Trends API, IMD feeds, WHO press feeds, FSSAI gazette feed, RSS)
- HTTP fetchers (for pages without structured APIs)
- Internal Swiggy Slack webhook (for escalations)
- Swiggy internal Notion / confluence-equivalent (for brief distribution)
- Email relay (for executive escalations)

A v2 could cross-reference Swiggy's internal catalog ("this FSSAI rule affects 127 of our current SKUs") using a secure internal-only MCP surface — but that's post-acceptance and goes through Swiggy's internal platform team.

---

## The hard parts

### 1. Source ingestion at reliability

**Problem:** IMD's public feed breaks sometimes. FSSAI's gazette is PDF-only. PubMed's E-utilities rate-limit. Real-world public data is fragile.

**Approach:**
- Per-watcher retry with exponential backoff
- Fallback scrapers where APIs don't exist (FSSAI PDF → pdfplumber → structured extraction)
- Dead-source alerting: if a watcher returns zero signals for 3 runs in a row, alert the maintainer (me, during v1; the platform team long-term)
- Graceful degradation: synthesis works on whatever subset is live

### 2. Noise filtering

**Problem:** A naive PubMed query returns 200 papers/week; 3 are actually relevant. Google Trends has thousands of rising queries; 90% are noise.

**Approach:**
- Per-watcher relevance prompt: each watcher has a tight prompt for "is this Indian-market relevant to food delivery / grocery / health?"
- Two-pass filter: watcher's relevance score threshold, then synthesis agent does a second cross-source relevance check.
- Target: fewer than 40 items reach synthesis per day; fewer than 8 reach the ranker; fewer than 3 make the top-of-brief.

### 3. Regulatory correctness

**Problem:** Summarizing an FSSAI draft regulation in a sentence and getting it wrong is a legal risk. Rahul will lose trust immediately.

**Approach:**
- FSSAI watcher summaries are labeled `unofficial summary — verify in gazette` with a direct PDF link.
- Brief-writer escalates all regulatory summaries to Rahul's team for human verification before distribution.
- A 24-hour delay on regulatory items by default (so legal can eyeball). Emergency regulatory items (enforcement actions against partners) bypass this and go straight to Rahul's on-call line.

### 4. Synthesis quality

**Problem:** Surfacing the right top-3 from 40 signals per day for a non-technical PM audience is hard. Too conservative and Adhyayan is useless; too aggressive and it's noise.

**Approach:**
- Ranker explicitly optimizes for "fewer, meatier items" over "lots of thin items."
- Target brief length: 2 pages. Hard cap: 3.
- Reader feedback loop: every brief has a "was this useful?" form. Results feed into synthesis/ranker weights.
- Monthly retrospective: which items did Swiggy actually act on? Calibrate over time.

### 5. Escalation false-positives

**Problem:** Paging directors for non-urgent items burns trust fast.

**Approach:**
- Escalation rules are deterministic, rule-based, not generative. No LLM decides to escalate.
- Conservative thresholds (only FSSAI draft regulations, enforcement actions, severe-weather warnings, food-safety recalls).
- Weekly escalation-hit audit: how many were legitimate? Target >90% legitimate.

---

## Money-moving safety

Adhyayan does not move money. It does not call Swiggy's commerce systems. It does not place orders. Its only write surfaces are:
- Slack messages to Swiggy's internal channels
- Emails to Swiggy's internal directors
- Publishes to Swiggy's internal knowledge base

All internal. All Swiggy-employee-only.

---

## 4-week solo-dev demo plan

### Week 1 — Foundation + 3 watchers
- Monorepo + serverless scheduler
- Postgres for signal log
- Claude SDK wired
- First three watchers live and tested: Google Trends, PubMed, FSSAI
- Signal schema + observability dashboard

### Week 2 — Remaining watchers + synthesis
- Build out the other 9 watchers to v1 quality
- Synthesis agent (Opus) nightly run
- De-duplication and clustering verified on real signals
- Contradictions flagged correctly

### Week 3 — Ranker + brief-writer
- Ranker with weighted scoring
- Brief-writer with strict template
- First weekly brief produced end-to-end
- Three test PMs (friends in Swiggy-adjacent product roles) read and give feedback

### Week 4 — Escalation + demo
- Escalation agent with Slack webhook + email + SMS paths
- Synthetic "FSSAI draft regulation" test triggers correct escalation
- Demo video: the Monday-morning brief arriving in a Slack channel; a synthetic FSSAI escalation firing immediately to a director's Slack
- Architecture one-pager with the competitive-intel guardrails made prominent

### Stretch (post-acceptance)
- State-level agriculture watchers
- Integration with Swiggy's internal product-analytics for "does this trend match our data?"
- Executive summary variant (half-page for CxO)
- Quarterly deep-dive reports per category

---

## Naming & branding

- **Adhyayan** (अध्ययन) — "study, academic inquiry, rigorous reading." Sanskrit-rooted; carries weight; signals "this is serious research." Sets expectations against slop briefs.
- Tagline candidate: *"Hafte ka bahaar — ek panne pe."* ("The week outside — on one page.")
- Internal-only branding; no consumer-facing polish needed.
- Template design: cream background, serif title (Fraunces), mono for source links. Feels like a research memo, not a product pitch.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Weekly briefs per quarter | 13 |
| PM readership target | ≥ 40 PMs + 10 directors reading every Monday |
| Average time spent on brief | 4-7 minutes |
| "Useful" feedback rate | ≥ 65% after 3 months of calibration |
| Regulatory escalations triggered | ~3-6/month |
| Escalation legitimacy rate | ≥ 90% |
| Briefs acted on (PM takes concrete action within 30d) | ≥ 1 in 3 |
| Operating cost | ~₹80,000/month all-in (compute + source API fees) |

---

## What Swiggy gets from featuring this

- An internal force-multiplier for the PM org at a rounding-error cost.
- A regulatory early-warning system that reduces legal surprise.
- A demonstration that agent teams can do real knowledge work, not just demos.
- A template that extends to other internal research domains (supplier, logistics, payment, HR-tech trends).
- Hire signal for the applicant: thinking about what Swiggy's org actually needs, not just what a user wants.

---

## If Swiggy pushes back

**"Is this even for our program? The program is about consumer products on MCP."**
→ Agreed; this is different from the customer-facing majority. But the program explicitly rewards "engineering taste" and agent architecture. Adhyayan demonstrates both at a scale that benefits Swiggy directly. If the review team wants to push toward a customer product, Adhyayan's watcher architecture is reusable for a consumer "food intelligence" surface (weekly Indian food trend digest for consumers). Either way the agent craft is transferable.

**"This sounds close to competitive intelligence."**
→ It's not, and the guardrails are explicit and structural, not hopeful. Source whitelist, classifier filter, brief-writer linter, quarterly human audit, visible disclaimer in every brief. The "public industry announcements" section aggregates only what companies themselves publicly publish, frames as market context, and is explicitly prevented from driving reactive product decisions. If the review team wants to drop that entire section, Adhyayan functions without it. The regulatory watch + trends + research synthesis alone is the 80% of value.

**"FSSAI gazette scraping — is that legal?"**
→ FSSAI gazette is public information published by the government of India. Reading it and summarizing it is standard journalism / research practice. We don't mirror the gazette, we reference it with direct links. Legal review before v1 ships.

**"Won't PMs just ignore it?"**
→ That's the risk. Mitigation: readership feedback form every week, 2-page hard limit so it's read-able, ranker calibrated against "what did PMs actually act on," and a direct Slack digest in the channels PMs already live in. If after 3 months readership is under 30%, we kill or reshape. Built-in off-ramp.

**"Why Opus for synthesis — isn't that expensive?"**
→ Synthesis runs once nightly, not per-query. Opus cost at one nightly run is ~₹500/day, or ₹15,000/month. Worth it because synthesis is the quality fulcrum; bad synthesis makes the whole brief worthless. Ranker and brief-writer stay on Sonnet. Escalation stays rules-based. Total stack stays under ₹80k/month.

**"Could this be extended to consumer use?"**
→ Yes — a consumer "this week in Indian food" digest using the same watcher infra is a natural v2 extension. That's basically a light Gitanjali (`64-gitanjali.md`). Adhyayan and Gitanjali share infrastructure beautifully; Adhyayan is the internal version, Gitanjali the public newsroom.
