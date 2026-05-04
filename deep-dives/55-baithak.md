# 55 — Baithak: Full Deep Dive

Ethnographic research on Indian food, done continuously, by an agent team that never sleeps. Baithak is the first India Food Intelligence layer — a per-source ingestion pipeline feeding one national knowledge base, and a B2B product Swiggy can sell to itself and to the FMCG+restaurant industry.

---

## The one-sentence pitch

**Baithak** is a continuous national-scale ethnographic research agent team that ingests Indian news, regional social media, food blogs, and live WhatsApp interviews across 8 languages, extracts cuisine / dish / cultural-moment entities into an India Food Intelligence knowledge base, and publishes weekly trend dashboards for Swiggy (and eventually Swiggy's FMCG partners) — so that the company catches regional food shifts in the week they happen, not the quarter they show up in order data.

---

## The 90-second pitch

When did "millet" become a thing in Bangalore mid-2023? When did kaapi go from South-Indian-only to a pan-India keyword? When did people in Kolkata start searching for filter coffee? When did the kunafa moment actually begin? Swiggy's own order data shows these shifts months after they've happened — a demand spike triggers a supply response, and by then the trend is already commodity. The place a trend is visible first is the newspaper, the regional-language Instagram influencer, the Dainik Bhaskar food column, the Reddit r/bangalore thread about "that new andhra mess that opened in Koramangala".

Baithak reads that surface continuously. One team of ingestion agents runs per source family — news in Hindi, news in Marathi, news in Tamil, Twitter in Bengali, Reddit India subs, Instagram food influencers by region, food blogs by cuisine. Entity-extraction agents normalize raw text into canonical dish/cuisine/region nodes. A trend-synthesis agent detects week-over-week deltas, surfaces emerging signals, and flags anomalies. A dashboard-publishing agent generates weekly PDFs and live dashboards for Swiggy's category and geography teams. An interview-scheduling agent commissions real WhatsApp conversations with real users when a trend needs ground-truth validation.

This is multi-agent because no single agent can hold the cognitive load. Per-source ingestion agents are specialists — the agent reading Dainik Bhaskar needs a different prompt, different entity vocab, different noise filter than the agent reading r/bangalore. Per-language extraction agents are specialists — the Tamil agent knows "sambar sadam" and "curd rice" and "meals plate" are the same lunch-cultural object. The trend agent is a different reasoning shape entirely — it does delta detection, not extraction. A monolith would be slow and stupid; a team is fast and correct.

Baithak is a B2B Swiggy-internal product. It does not replace order data. It front-runs it — it tells the category team what's coming so they can source restaurants and Instamart SKUs before the demand shows up in the order log.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Baithak scores |
|---|---|
| MCP composition | ✔ Food + Instamart as consumers; Baithak as producer |
| Agent architecture | ✔ Per-source pipeline, per-language extractors, trend synth, dashboard |
| Hard sub-problem | ✔ Multi-language entity extraction + week-over-week trend detection at national scale |
| Specific user | ✔ Swiggy category managers, city managers, FMCG partnerships team |
| Distribution hypothesis | ✔ Internal Swiggy demand; no CAC, one customer with 50 teams |
| Compounding usage | ✔ Trend KB compounds; every week's data sharpens the next week's signal |
| India-depth | ✔ 8 languages, regional food press, panchang-linked seasonal signals |
| Banned-list clean | ✔ Only consumes public text; does not touch competitor order data |

Scored 20/25. This is the lowest India-depth score among the team-native five (because the input sources are public, not private), but the output — an Indian-food-trend knowledge base that only someone with Hindi+Tamil+Bengali+Marathi fluency could build — is maximum India-depth in product.

---

## Target user (persona)

**"Meena, category manager (South + Southwest), Swiggy HQ, Bangalore."** Owns the 150-restaurant Andhra/Telangana/Karnataka partnerships for Food + 4,000 SKUs of South-Indian grocery on Instamart. Her weekly decision loop is: which three cuisines are about to spike in Bangalore, which two are fading, which are nascent in Hyderabad or Kochi that she should sign restaurants for before Q2. Today her inputs are a mix of order-data reports (backward-looking, 4-week lag), restaurant-partner chatter (noisy, self-interested), and her own social media scroll (not auditable, not systematic).

What she wants — and has openly complained about in Swiggy strategy offsites — is a weekly digest that reads like a serious ethnographer wrote it. "Bangalore: ragi mudde searches up 37% WoW in Dainik Bhaskar South + Kannada Twitter; driven by three wellness influencers and a viral Karnataka-UPSC-topper post about her amma's recipe; three new restaurants in Basavanagudi listed ragi on their menu in the last 10 days." That is the digest. That is Baithak's output.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Source Layer                              │
│  National press · Regional press (8 langs) · Twitter/X       │
│  Reddit India · Instagram · Food blogs · YouTube transcripts │
│  Commissioned WhatsApp interviews                            │
└──────────────┬──────────────────────────────────────────────┘
               │
               ▼
   ┌──────────────────────────────────────────────────────┐
   │      Ingestion Agent Pool (per-source, per-lang)     │
   │  Scheduler: Temporal. ~40 ingestion agents.          │
   │  Haiku 4.5 for routine fetch+filter; Sonnet for hard │
   │  noise cases.                                         │
   └──────────────┬───────────────────────────────────────┘
                  │
                  ▼
   ┌──────────────────────────────────────────────────────┐
   │     Normalization & Entity-Extraction Agents         │
   │  Per-language extractors → canonical dish/cuisine/   │
   │  region/time nodes. Shared India Food Ontology.      │
   └──────────────┬───────────────────────────────────────┘
                  │
                  ▼
   ┌──────────────────────────────────────────────────────┐
   │            India Food Intelligence KB                 │
   │    Postgres + pgvector · versioned · tile-indexed     │
   │    by region × cuisine × dish × source × timestamp    │
   └──────────────┬───────────────────────────────────────┘
                  │
       ┌──────────┼──────────────────────────┐
       ▼          ▼                          ▼
 ┌────────────┐ ┌────────────────┐ ┌──────────────────┐
 │ Trend      │ │ Interview      │ │ Dashboard        │
 │ Synthesis  │ │ Scheduling     │ │ Publishing       │
 │ Agent      │ │ Agent          │ │ Agent            │
 └────────────┘ └────────────────┘ └──────────────────┘
       │               │                     │
       ▼               ▼                     ▼
   Weekly digest   WhatsApp outreach    Swiggy internal
   PDF + live web  to real users for    portal + email
   dashboard       qualitative depth    digests
```

### Orchestration pattern

**Per-source pipeline, event-driven, with a shared knowledge fabric.** Each source has its own ingestion agent (Dainik Bhaskar, The Hindu, Times of India, Anandabazar Patrika, Loksatta, Eenadu, Malayala Manorama, Dinamalar, plus Twitter/X monitors per language, plus Reddit, plus Instagram, plus the long tail of food blogs). Ingestion agents are stateful — they know when they last polled, they know their source's quirks, they have per-source deduplication.

Entity-extraction agents sit downstream and are also per-language. They normalize "சாம்பார் சாதம்" and "சம்பார் rice" and "sambar rice" and "sāmbār saʈam" into one canonical dish node. Shared across all extractors is the **India Food Ontology** — a versioned knowledge graph of dishes, cuisines, regions, ingredients, preparation styles, festival associations, and seasonal windows.

Trend, interview, and dashboard agents sit above the KB. They are not in the per-source pipeline; they read the KB and act.

This is explicitly not a single LLM that reads everything. The economics don't work. A team of 40 ingestion agents running on Haiku at source-polling cadence is ~1/40th the cost of one Opus agent trying to do it all.

---

## Claude Code Agent Team Architecture

The hero section for Baithak.

### Source-family 1 — National English press ingestion (4 agents)

**Sources.** Times of India food section, Hindustan Times Brunch, The Hindu Metro-Plus, Indian Express Sunday.

**Agents.** One per publication. Stateful with last-polled cursor. Runs hourly.

**Tools.** Firecrawl (or equivalent) scrape of RSS + article endpoints, a filter tool that rejects non-food content, a push-to-KB tool.

**Model.** Haiku 4.5 for routine runs. Sonnet 4.6 escalation on ambiguity (is this piece about "ghee" as a food or as an Ayurveda product? the category matters).

### Source-family 2 — Regional-language news ingestion (16 agents)

**Sources.** Hindi (Dainik Bhaskar, Dainik Jagran, Amar Ujala). Bengali (Anandabazar, Bartaman). Marathi (Loksatta, Maharashtra Times). Tamil (Dinamalar, Dina Thanthi). Telugu (Eenadu, Sakshi). Kannada (Prajavani, Udayavani). Malayalam (Malayala Manorama, Mathrubhumi). Gujarati (Gujarat Samachar, Divya Bhaskar Gujarati).

**Agents.** 2 per language = 16. Stateful. Hourly polling. Language-specific prompt with local food vocabulary primed in the context.

**Tools.** Source-specific scrapers, language-tagged push-to-KB, a Sarvam AI translation passthrough when extractors later need cross-language bridging.

**Model.** Haiku 4.5 primary. Sonnet 4.6 for cultural-nuance disambiguation ("upma" vs "uppuma" vs "kharabath" are not always the same dish).

### Source-family 3 — Social ingestion (10 agents)

**Sources.**
- Twitter/X: 5 agents, one per language cluster (English+Hindi, Tamil, Telugu+Kannada+Malayalam, Bengali, Marathi+Gujarati).
- Reddit: 2 agents (r/india, r/bangalore / r/mumbai / r/delhi / r/hyderabad / r/chennai / r/kolkata).
- Instagram: 3 agents (food-influencer graph by region: North, South, East+West).

**Tools.** Twitter/X API scopes, Reddit API, Instagram public-post scraping where terms allow, rate-limit-respecting fetch + push-to-KB.

**Model.** Haiku 4.5 for volume triage ("is this food-related?"). Sonnet 4.6 for signal extraction ("what's the vibe here? nostalgic? discovery? complaint?").

### Source-family 4 — Blog + long-form ingestion (4 agents)

**Sources.** The long tail of Indian food blogs (Archana's Kitchen, Madhur Jaffrey archives, VegRecipesOfIndia, Cookpad India, Sanjeev Kapoor Khazana, regional food bloggers). YouTube transcripts of food-channel videos.

**Agents.** 4 (one per region).

**Tools.** RSS, sitemap crawling (scope-respecting), YouTube transcript API, push-to-KB.

**Model.** Sonnet 4.6 primary — these are long-form and benefit from deeper extraction.

### Source-family 5 — Interview agents (2 agents)

**Role.** Commission and conduct WhatsApp interviews with real users when the trend-synth agent asks "is this real, or is it one viral tweet?"

**Agents.**
- `interview-scheduler` — reads trend-synth's "validation requests", matches to a recruited user pool (opt-in with consent, compensation ₹200 per 15-min chat), sends WhatsApp messages, books a slot.
- `interview-conductor` — runs the 15-minute structured chat in the user's preferred language (Sarvam AI voice + text), asks 8 pre-approved probe questions, writes structured findings to the KB.

**Tools.** WhatsApp Cloud API, Sarvam AI ASR/TTS, UPI for compensation, a consent-tracking tool, push-to-KB.

**Model.** Sonnet 4.6 for conduct (needs empathy and probing skill). Opus 4.5 reserved for interview-plan generation once per trend (what are the 8 right probes for "is ragi mudde really a Bangalore revival").

### Entity-extraction agent pool (8 agents, one per language)

**Role.** Normalize raw ingested text into canonical dish/cuisine/region/time nodes in the KB. Maintain the India Food Ontology.

**Tools.** Read-write on the KB's ontology tables, embedding-generation, cross-source deduplication.

**Model.** Sonnet 4.6. This is the reasoning core of the pipeline; we do not cheap out.

### Trend-synthesis agent (1 agent, batch-run weekly)

**Role.** Computes WoW/MoM deltas on dish mentions, sentiment, source diversity, geographic spread. Flags anomalies (sudden spikes, sudden deaths, anomalous-sentiment shifts). Produces the weekly "emerging / cooling / watch" list.

**Tools.** KB query tools, a statistics tool (Python-evaluator), a prompt to the interview-scheduler ("please validate this signal with 6 users in Bangalore").

**Model.** Opus 4.5. Weekly; once. Budget is generous here because the output is the week's entire product.

### Dashboard-publishing agent (1 agent, weekly)

**Role.** Generates the weekly PDF digest + updates the live internal dashboard. Composes per-region narratives in an ethnographer's voice.

**Tools.** PDF generator, dashboard API, email delivery, Slack delivery to Swiggy internal channels.

**Model.** Sonnet 4.6 primary. The composer pass that turns trend-synth output into prose.

### Shared knowledge schema

```
sources(id, name, family, language, region, url, last_polled_at, credibility_weight)
articles(id, source_id, url, title, body, published_at, language,
         fetched_at, content_hash)  -- raw ingestion
extractions(id, article_id, dish_node_id, cuisine_node_id, region_node_id,
            sentiment, strength, extracted_by_agent, confidence, ts)
ontology_dishes(id, canonical_name, aliases[], cuisine_id, region_id,
                seasonal_window, veg_flag, festival_linked[])
ontology_cuisines(id, name, region_parent, style_notes)
ontology_regions(id, name, kind[state|city|zone], parent_id)
mentions_daily(dish_id, region_id, date, count, sources_diversity,
               sentiment_mean, influencer_impressions)
interviews(id, user_id, trend_id, scheduled_at, conducted_at, lang,
           transcript_ref, findings_jsonb, consent_ref, payment_ref)
trend_snapshots(week_ending_at, dish_id, region_id, delta_wow,
                delta_4w, velocity, evidence_ids[], verdict)
validation_requests(id, trend_id, probe_questions[], n_interviews_target,
                    status, created_at, closed_at)
```

### Orchestration pattern specifics

- **Temporal (or Inngest)** as the durable workflow engine. Ingestion is a cron-driven workflow per source. Entity extraction is a stream-driven workflow triggered by new-article events. Trend synthesis is a weekly workflow. Interview is a saga workflow (schedule → wait-for-reply → conduct → write).
- **pg_notify-driven event bus** between stages. New articles emit events that extractor workflows consume. New extractions emit events that a nightly `mentions_daily` rollup consumes.
- **Per-source rate limiting.** Each ingestion agent has a token-bucket that respects the source's ToS; polite crawling is enforced at the infra level.
- **Dead-letter queue.** Any extraction that fails 3 times goes to DLQ with the article preserved; weekly human review.

### Cost routing summary

| Agent family | Haiku % | Sonnet % | Opus % |
|---|---|---|---|
| National English ingestion (4) | 85 | 15 | 0 |
| Regional-lang ingestion (16) | 80 | 20 | 0 |
| Social ingestion (10) | 95 | 5 | 0 |
| Blog ingestion (4) | 10 | 90 | 0 |
| Interview (2) | 0 | 95 | 5 |
| Entity extraction (8) | 0 | 100 | 0 |
| Trend synthesis (1) | 0 | 0 | 100 |
| Dashboard publish (1) | 0 | 100 | 0 |

Budgeted weekly cost for the whole system: **~₹8,000–12,000/week** all-in. That is ~₹35k/month — a rounding error on Swiggy's category-management budget and cheaper than two human research analysts.

### Failure / handoff protocol

- **Source outage.** Ingestion agent emits `SOURCE_UNREACHABLE`; scheduler backs off with jitter. If down >24h, alerts ops; downstream does not block (trend-synth can proceed with reduced source diversity but annotates the digest).
- **Language-model disagreement.** If two extractors tag the same article with different dishes with high confidence, the entry goes to a human-review queue. Weekly review by Swiggy's food taxonomy team (can start at 1 hire or contractor).
- **Interview-validation fail.** If trend-synth flags a signal and interviews contradict it, the week's digest labels the signal "viral-only, not behavioral" and the dashboard tracks it separately.
- **PII handling.** Interview transcripts are stripped of PII before landing in the KB; consent and payment references link to a separate secured store. Right-to-delete supported.

### Eval loop

- **Ground-truth benchmark.** Every quarter, the Swiggy category team picks 20 known trends (some obvious, some subtle). Baithak is scored on whether it surfaced each trend in the correct week.
- **Precision/recall.** For each weekly digest, a random 10% of claims are manually verified; precision target ≥ 0.92.
- **Ethnographer-in-the-loop.** A contracted food-ethnographer reviews 1 digest/month against their own field notes; feedback feeds into ontology + trend-synth prompt refinement.

---

## MCP tool usage plan

Baithak is a producer of intelligence that gets used back-by Swiggy. It consumes Swiggy MCPs defensively (only to correlate external signal with internal order-log trends for the validation step), and it emits dashboards Swiggy category + Instamart teams consume.

### Swiggy Food / Instamart MCP (consumer side)
- `search_restaurants`, `search_products` used by the trend-synth agent to correlate "is this signal showing up on-catalog yet?" — not for ordering.
- Read-only. Baithak never places orders.

### External tools
- Firecrawl for scraping per ToS.
- Sarvam AI for Hindi/Tamil/Bengali/Marathi/Gujarati/Kannada/Malayalam/Telugu translation + ASR/TTS.
- Twitter/X API, Reddit API, YouTube Data API.
- WhatsApp Cloud API for interviews.
- Postgres + pgvector for the KB.
- Temporal (or Inngest) for orchestration.

---

## The hard parts

### 1. Multi-language entity unification

**Problem.** "Pav bhaji" and "पाव भाजी" and "paw bhaaji" and "pao baji" are one dish. "Chai" in Dainik Bhaskar and "Chaai" in Maharashtra Times and "Tea" in TOI are one beverage node, but "masala chai" is a sub-node that should light up separately when Instagram-Mumbai mentions it.

**Approach.** Canonical-ID-first ontology. Every dish has one canonical node with an aliases array and language-tagged embeddings. Extractors emit into the canonical ID; confidence below threshold goes to human review. The ontology is seeded from FSSAI's standard food classification + Sanjeev Kapoor's dish index + 3 months of manual curation.

### 2. Signal vs noise at social scale

**Problem.** Indian Twitter generates ~millions of food-adjacent posts/day. Most are noise (biryani-meme wars, celebrity food-tweets).

**Approach.** Three-stage filter. Stage 1: keyword+embedding shortlist (Haiku). Stage 2: trend-relevance check with 3-month context (Sonnet). Stage 3: influencer-weighted source-diversity gate (must appear in ≥ 3 independent sources before being counted in WoW deltas).

### 3. Regional food knowledge gaps

**Problem.** The team building this does not, individually, speak all 8 languages. Ontology will drift without native review.

**Approach.** Per-language "ontology steward" — contracted food-journalist in each language, ~4 hours/week, reviews ontology adds/edits from the past week. Budget ₹30k/month across 8 stewards.

### 4. Avoiding competitive-benchmark drift

**Problem.** It would be easy for a trend-synth agent to accidentally scrape competitor platforms or compare Swiggy-order-share vs competitors. That is banned per `00-program-decoded.md`.

**Approach.** Ingestion source list is explicitly whitelisted; competitor platform domains are on a deny-list at the fetcher layer. Dashboards never compare cross-platform share. Trend-synth's prompt explicitly forbids Zomato/Blinkit/Zepto mentions in output.

---

## 4-week solo-dev demo plan

### Week 1 — Source skeleton + ontology seed
- [ ] Temporal (self-hosted) or Inngest cloud + Postgres + pgvector
- [ ] 4 English-national ingestion agents running hourly
- [ ] Seed India Food Ontology with 500 dishes across 12 cuisines
- [ ] Per-article raw ingest working end-to-end

### Week 2 — Regional + social + extractors
- [ ] 4 Hindi ingestion agents + Sarvam AI translation plumbed
- [ ] 2 Twitter/X + 1 Reddit ingestion agent
- [ ] Entity-extraction agents for English + Hindi
- [ ] `mentions_daily` rollup job

### Week 3 — Trend + dashboard
- [ ] Trend-synthesis agent (Opus) with WoW delta detection
- [ ] Dashboard-publishing agent producing PDF + web digest
- [ ] Demo digest with 3 real trends from the past month
- [ ] Human-review UI for ontology gaps

### Week 4 — Interview loop + Swiggy pitch deck
- [ ] Interview-scheduling + -conducting agents with WhatsApp
- [ ] 10 pilot interviews with consenting users
- [ ] One full weekly digest packaged as Swiggy-internal pitch deck
- [ ] Architecture one-pager for review

---

## Naming & branding

- **Baithak** (बैठक) — "a gathering where ideas are discussed." A khatta/chai baithak is where people talk about what's changing in their neighborhood. The agent team is a permanent baithak reading India's food conversation for you.
- Tagline candidate: *"India khaa rahi hai — aap padh rahe hain."* ("India is eating — you are reading.")
- Internal-facing branding only. No consumer logo needed.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Time-to-signal vs order data | Surfaces trends 3-6 weeks before order-log detection |
| Precision on weekly trend claims | ≥ 0.92, targeting 0.95 by month 3 |
| Languages covered at launch | 8 (EN, HI, BN, MR, TA, TE, KN, ML, GU — 9 with Gujarati) |
| Weekly digest readership (internal) | 40 category managers, 8 city leads, 6 FMCG-partnerships |
| Cost of intelligence vs human analyst | ~₹35k/month all-in vs ~₹15L/year for one analyst |

---

## What Swiggy gets from featuring this

- A proprietary national food intelligence layer that directly feeds category + city + FMCG teams.
- A hiring signal: "we built our own food ethnography system before Reliance or Tata did."
- A public-facing trend report (curated, 1/month) that Swiggy can publish as thought leadership.
- First-mover moat: the ontology + source list + interview panel is a two-year head start on any competitor.

---

## If Swiggy pushes back

**"Can't we just look at our own order data?"**
→ Order data lags trend data by 3-6 weeks. Baithak sees the trend while restaurants are still being founded. It's the leading indicator to your own trailing indicator.

**"This is a research tool, not a product."**
→ The dashboard is the product. It is sold internally to 50+ decision makers; externally to FMCG partnerships (Hindustan Unilever, ITC, Nestle India) as a paid intelligence subscription in v2.

**"40 ingestion agents sounds fragile."**
→ That is why we use Temporal/Inngest — durable workflows with retries, DLQs, observability. Each source is isolated; one source outage does not cascade.

**"Privacy on interviews?"**
→ Explicit opt-in, compensated, consent-logged, PII-stripped before KB write, right-to-delete supported. We use WhatsApp's business channel with clearly-stated purpose. Below 2 interviews/user/quarter cap.

**"Could this cross into competitive intelligence?"**
→ Deny-list at the fetcher enforces no-competitor-scraping. Prompts forbid cross-platform comparisons. Digests explicitly avoid Zomato/Blinkit/Zepto mentions. This is why the ban is coded into infrastructure, not just instructions.
