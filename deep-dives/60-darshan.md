# 60 — Darshan: Full Deep Dive

A multilingual, multimodal content pipeline that produces translated descriptions, enhanced photos, and short-form video for every menu item in every Swiggy restaurant — continuously, at fleet scale, with brand compliance baked in.

---

## The one-sentence pitch

**Darshan** is an agent-team content factory that ships one suite per Swiggy restaurant — eight-language descriptions, Bedrock/Flux-enhanced photography, and 12-second reels for every dish — continuously refreshing so that search in Telugu feels as rich as search in English and the menu in a Nagpur biryani shop stops looking like an unloved PDF.

---

## The 90-second pitch

Swiggy has roughly two million listed restaurants. A small fraction — perhaps the top 40K — have professional photography, clean descriptions, and any video. The rest have text like "Chkn Bryni Full" and one blurry phone photo of something that might be biryani, might be pulao, in landscape when it should be portrait, with the restaurant counter in the background. Search on Swiggy in Tamil returns English dish names. Search in Bengali returns English dish names. A grandmother in rural Andhra cannot browse her lunch in Telugu — not because Swiggy doesn't support Telugu in the UI, but because no restaurant has ever written a Telugu description of idli-sambar.

This is a content problem only solvable by an agent team. You cannot pay photographers to visit two million restaurants. You cannot hire a translator for every dish in eight languages. You cannot script a reel writer who knows the cultural frame of misal-pav vs chole-bhature vs kesari-bath. What you can do is run one agent team per restaurant, where each sub-agent owns one facet of the content suite, refreshes it on a schedule, and operates behind a brand-compliance layer that prevents drift.

Darshan is that team. Eight translation agents (Hindi, Tamil, Telugu, Bengali, Kannada, Marathi, Gujarati, Punjabi). One description-writer agent trained on vivid, culturally aware, SEO-aware food copy. One photo-enhancement agent routing Bedrock image models (Flux for realistic food, nano-banana for stylised hero shots). One reel-script agent, one video-generator agent. A quality-assurance agent reviews every output. A brand-compliance agent enforces consistency — no overclaims ("world's best"), no health claims ("diabetes-friendly"), no religious mis-framing (Jain dish must say Jain, not "pure veg").

One restaurant × six sub-agents × eight languages × refreshing every 30 days = the content scaffolding that makes the Swiggy UX feel like a national-scale product instead of a metro-Hindi-English product.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Darshan scores |
|---|---|
| MCP composition | ✔ Swiggy Food menu ingest + Bedrock content-gen + Partner MCP publish |
| Agent architecture | ✔ Six-agent suite per restaurant, parallel across 2M restaurants |
| Hard sub-problem | ✔ Cultural translation, food-photo enhancement, reel choreography, brand-compliance QA |
| Specific user | ✔ Tier-2/3/4 restaurant owners who've never produced a Telugu menu in their life |
| Distribution hypothesis | ✔ Inside Swiggy — content lifts conversion, Swiggy self-distributes |
| Compounding usage | ✔ Content regenerates monthly; history grows the style bank |
| India-depth | ✔ Eight language QA, regional culinary framing, food photography that respects Indian plating |
| Banned-list clean | ✔ No competitive intel, no scraping, no brand-hiding — content lifts Swiggy itself |

---

## Target user (persona)

**"Suresh Gowda, 38, Mysuru."** Owns a 14-seat vegetarian restaurant. His Swiggy listing is called "Hotel Sri Krishna Bhavan." His 62-item menu has descriptions like "Mysore Masala Dosa" and nothing else. His photos are two — both taken in 2021, both slightly out of focus. His average order value on Swiggy is ₹180 and hasn't moved in 18 months. He doesn't know that 41% of searches for dosa in his city come from users with Kannada as their device language, and that those users convert 34% lower than Hindi-device users on his listing. He also doesn't know that his bestselling dish — Bisi Bele Bath — has no description, just a name, so it ranks worse than neighbouring restaurants that wrote three lines about it.

Suresh doesn't have time to write in Kannada. He hasn't shot a photo of his food in three years. He has never made a reel. He doesn't even know what a reel is in a Swiggy context.

Darshan opts his restaurant in on Wednesday. By Sunday, every dish has Kannada + Tamil + English + Hindi + Telugu descriptions, his five hero dishes have fresh Bedrock-enhanced photography (from his two old photos + food category priors + plating conventions), his top three dishes have 12-second reels embedded. The following week his conversion in Kannada-device searches is up 22%. He does not know why, except that his Swiggy dashboard is quietly telling him "content quality score improved."

The second persona is the Swiggy discoverability team — everyone browsing any Swiggy surface benefits from the lift in catalog quality.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                   Swiggy Partner Dashboard                            │
│   Opt-in flow · Brand kit upload · Weekly content-ready notifications │
└─────────────────────────────┬───────────────────────────────────────┘
                              │
                              ▼
            ┌────────────────────────────────────────────┐
            │         Content Orchestrator Agent          │
            │  Manages one suite per restaurant           │
            │  Runs 30-day refresh cycles + event-driven  │
            │  (new dish added, menu changed, season)     │
            └────────────────────┬───────────────────────┘
                                 │
 ┌───────────────────────────────┼───────────────────────────────┐
 │                               │                               │
 ▼                               ▼                               ▼
┌──────────────────┐   ┌─────────────────────┐   ┌───────────────────────┐
│ Translation      │   │ Description-Writer  │   │ Photo-Enhancement     │
│ Agent Team × 8   │   │ Agent               │   │ Agent                 │
│ (one per         │   │ (vivid, cultural,   │   │ (Bedrock Flux +       │
│  language)       │   │  SEO-aware copy)    │   │  nano-banana routing) │
└──────────────────┘   └─────────────────────┘   └───────────────────────┘
                                 │
         ┌───────────────────────┼──────────────────────┐
         ▼                       ▼                      ▼
┌──────────────────┐   ┌─────────────────────┐   ┌───────────────────────┐
│ Reel-Script      │   │ Reel-Video-Generator│   │ Brand-Compliance      │
│ Agent            │   │ Agent               │   │ Agent                 │
│ (12s narratives) │   │ (Veo/Runway/Luma)   │   │ (tone + claims + IP)  │
└──────────────────┘   └─────────────────────┘   └───────────────────────┘
                                 │
                                 ▼
         ┌───────────────────────────────────────────┐
         │        Quality-Assurance Agent             │
         │ Multi-language re-translate test,          │
         │ CLIP similarity check, factual grounding   │
         └───────────────────────┬───────────────────┘
                                 │
                                 ▼
         ┌───────────────────────────────────────────┐
         │            Publisher Agent                 │
         │    Stages content for Partner approval     │
         │    Swiggy Partner MCP write + versioning   │
         └───────────────────────┬───────────────────┘
                                 │
            ┌────────────────────┼─────────────────────┐
            ▼                    ▼                     ▼
     ┌──────────────┐    ┌────────────────┐   ┌────────────────┐
     │ Content      │    │ Swiggy Partner │   │ Bedrock /      │
     │ Memory Store │    │ MCP            │   │ fal.ai media   │
     │ (S3 + pg)    │    │                │   │ gateways       │
     └──────────────┘    └────────────────┘   └────────────────┘
```

---

## Claude Code Agent Team Architecture

Darshan's differentiator is parallel content production at fleet scale. Each restaurant gets a dedicated agent suite, each sub-agent is single-purpose, and the orchestrator fans out jobs as a DAG.

### 1. Content Orchestrator Agent *(one per restaurant)*

Long-lived. Manages the refresh schedule (default 30 days, accelerated for new restaurants and seasonal menus — mango season, Ramadan iftar specials, Durga Puja bhog). Owns the DAG that produces the full content suite.

Responsibilities:

- Track which dishes need refresh (new, stale, low-quality score, operator request).
- Emit sub-agent jobs with correct priority.
- Monitor spend per restaurant (hard cap default ₹40/month/restaurant; operator can pay for premium tier).
- Aggregate the final suite for QA and publish.

### 2. Translation Agent Team *(eight language-specific agents)*

One agent per language: Hindi, Tamil, Telugu, Bengali, Kannada, Marathi, Gujarati, Punjabi. Each agent is tuned for its language's food-writing register — Tamil food description has a different rhythm than Bengali, which has a different rhythm than Gujarati.

Tools: **Sarvam AI's multilingual model (Sarvam-2B, Sarvam-Translate)** as primary, with Google Translate + IndicTrans2 as backup for low-confidence phrases. Each agent:

- Translates dish name + description + ingredients.
- Preserves culturally-weighted terms (don't translate "biryani" — keep as-is in every language).
- Handles transliteration for restaurant names that are in Romanised English ("Sri Krishna Bhavan" stays; but its description is fully localised).
- Outputs confidence score per field; below threshold triggers a re-translation pass with context.

Parallelism: for a 60-item menu, eight translation agents run concurrently — 480 parallel generations, typically finishing in under four minutes.

### 3. Description-Writer Agent

The copy craftsperson. Given dish name + BOM + photo + regional context, writes:

- A 140-character hero description (appears under dish name on listing).
- A 320-character full description (appears on dish-details sheet).
- Three SEO tags (for Swiggy internal search ranking, not external SEO).

Style anchored by a curated corpus of 8,000 food descriptions from Michelin-guide-style writing + Indian food blogs (Chef Ranveer Brar, Archana's Kitchen, Saffron Trail) + Swiggy's own top-converting dish copy.

Example input → output:
```
Dish: Bisi Bele Bath
Context: Mysuru, traditional Kannada restaurant, vegetarian, ghee-heavy
Output: "Spiced rice and lentils simmered with tamarind, sambar masala, and
         a generous pour of ghee — a Mysuru lunch staple, slow-cooked daily."
```

Never overclaims. Never uses "best," "famous," "legendary" unsupported. The Brand-Compliance Agent enforces this.

### 4. Photo-Enhancement Agent

The most technically interesting sub-agent. Routes between Bedrock image models:

- **Flux 1.1 Pro (Bedrock)** for realistic enhancement — taking the restaurant's existing low-quality photo and upscaling/deblurring while preserving authenticity. Used when a real photo exists.
- **nano-banana** for stylised hero shots — overhead plating on wooden tables, top-down biryani shots, steam-on-dosa moments. Used when no photo exists or the photo is unusable.
- **fal.ai flux-dev** for rapid iteration during QA retries.

Guardrails:

- Never invent ingredients the dish doesn't have (a Bisi Bele Bath photo must not have garnishing it doesn't use).
- Regional plating is a constraint: South Indian on banana leaf, Punjabi on brass thali, Bengali on kansa.
- Colour-grading profile matches Swiggy's visual language (warm, slightly saturated, no over-HDR).
- Output is always marked `ai_generated: true` in metadata — no pretending real photos exist.

For realistic enhancement the agent provides the model with:
- Reference photo (if available)
- Dish BOM (from Chai Pani's inferencer, if available — cross-team synergy)
- Regional plating conventions
- Brand kit colours (if operator provided)

### 5. Reel-Script Agent

Writes 12-second reel scripts — three scenes, each 4s. Example:

```
[Scene 1 — 4s] Close-up of ghee pouring onto hot idli.
             VO (Kannada): "Nethin hani, bisi idli."
[Scene 2 — 4s] Hand breaking idli, dipping in sambar.
             VO: "Amma-na kai ruchi."
[Scene 3 — 4s] Plate tilts toward camera, steam rising.
             VO: "Sri Krishna Bhavan, Mysuru."
```

Style registry: the agent keeps a bank of proven reel structures (reveal, macro-texture, storyteller, comparison) and picks one per dish based on attributes. Voice-over copy is generated first in the restaurant's primary regional language, then transcreated (not word-translated) for other languages.

### 6. Reel-Video-Generator Agent

Takes the script and produces the actual 12s video. Routes across:

- **Veo 3 / Runway Gen-4** for high-fidelity food motion (steam, pour, bite).
- **Luma Dream Machine** for cost-efficient B-roll.
- **fal.ai video pipelines** for pre-composed templates when speed matters.

Then composes:
- Sync the regional-language VO (generated via **Sarvam Bulbul TTS** for each of the 8 target languages).
- Add text overlays in native scripts (Devanagari, Tamil, Telugu, Bengali, Kannada, Gurmukhi).
- Output 9:16 portrait for feed, 1:1 square for banner placements.

Output budget: 3 videos per restaurant per month at Tier 1, 8 at premium.

### 7. Brand-Compliance Agent

The gatekeeper. Every output from translation, description, photo, and reel passes through:

- **Claims filter** — no health claims, no superlatives without evidence, no brand-name usage unless authorised.
- **Religious-sensitivity filter** — Jain dishes marked Jain (not "pure veg"), halal dishes marked halal, Hindu fasting dishes correctly framed.
- **Tone filter** — matches Swiggy's brand voice (warm, inviting, specific, never gimmicky).
- **IP filter** — no copyrighted phrasings ("finger-lickin'", "I'm lovin' it"), no imitating specific chef's signature styles without attribution.
- **Regional sensitivity** — respects food taboos by region (no beef in most of India, no pork in Muslim-majority neighbourhoods).

Outputs a pass/fail with reasons. On fail, routes back to the originating agent with correction notes. Hard stop after two retries — escalates to human review.

### 8. Quality-Assurance Agent

Technical validation:

- **Round-trip translation test** — translate English → Tamil → English, check semantic similarity > 0.88. Catches translation drift.
- **CLIP similarity check** — the generated photo must match the dish name in embedding space > 0.72. Catches hallucinated ingredients (chicken in a vegetarian dish).
- **Factual grounding** — every descriptor that could be verified (e.g. "slow-cooked overnight") must be backed by either operator input or knowledge-base. Unverifiable descriptors are softened.
- **Readability** — regional-language descriptions must pass a simple flesch-equivalent test per language.

### 9. Publisher Agent

Applies approved content via Swiggy Partner MCP. Like Chai Pani's publisher, human-in-the-loop approval is required for first publication; operator can opt into auto-publish after 10 successful manual approvals (trust accrues).

---

## How the agent team coordinates

Per-restaurant content job is a DAG:

```
(Menu ingest) ────────────────────────────────┐
                                              │
                         ┌────────────────────┼────────────────────┐
                         │                    │                    │
                         ▼                    ▼                    ▼
                  Description-Writer   Photo-Enhancement    Reel-Script
                         │                    │                    │
                         └────────┬───────────┘                    │
                                  │                                │
                                  ▼                                ▼
                          Translation × 8               Reel-Video-Generator
                                  │                                │
                                  └────────────────┬───────────────┘
                                                   │
                                                   ▼
                                          Brand-Compliance
                                                   │
                                                   ▼
                                             QA Agent
                                                   │
                                                   ▼
                                            Publisher
```

DAG runs per dish, parallelised across dishes per restaurant, parallelised across restaurants. A mid-size menu (60 dishes) in eight languages finishes end-to-end in ~18 minutes wall-clock. At fleet scale (50K restaurants concurrently refreshing) the bottleneck is Bedrock throughput, not the agent tree.

---

## MCP tool usage plan

### Swiggy Food / Partner MCP

| Tool | Agent | Purpose |
|---|---|---|
| `get_restaurant_menu` | Orchestrator | Initial ingest |
| `get_menu_item_details` | Description-Writer, Photo-Enhancer | Per-dish context |
| `update_menu_item_content` | Publisher | Write back translations + descriptions |
| `upload_menu_item_media` | Publisher | Upload photos and reels |
| `get_menu_item_performance` | Orchestrator | Prioritise low-converting dishes for refresh |

### Bedrock / fal.ai media MCP

| Tool | Agent |
|---|---|
| `bedrock.invoke_flux_1_1_pro` | Photo-Enhancement |
| `bedrock.invoke_nano_banana` | Photo-Enhancement (stylised) |
| `falai.video_generate` | Reel-Video-Generator |
| `sarvam.bulbul_tts` | Reel-Video-Generator |

### Sarvam / translation MCP

| Tool | Agent |
|---|---|
| `sarvam.translate_text` | Translation × 8 |
| `indictrans2.backfill` | Translation (fallback) |

### Example chained flow for a single dish ("Paneer Butter Masala")

```
1. Orchestrator: detects content staleness (42 days since last refresh)
2. Description-Writer: generates 140/320-char English descriptions
3. Photo-Enhancer: checks reference photo quality. Low → Flux 1.1 Pro hero shot.
4. Reel-Script: composes 12s narrative in primary lang (Hindi).
5. Reel-Video-Generator: calls fal.ai video_generate, Bulbul TTS for VO.
6. Parallel fan-out: 8 Translation Agents localise descriptions + VO transcripts.
7. Brand-Compliance: scan all 8 outputs. Hindi flagged — "butter" written as
   "makkhan" without qualifier, culturally fine but compliance prefers "butter"
   for dish-name integrity. Retried.
8. QA: CLIP check 0.81 ✓ (passes). Round-trip translation check 0.91 ✓.
9. Publisher: stages suite, sends operator WhatsApp: "5 items refreshed, tap to approve."
10. Operator approves in one tap. Partner MCP writes, new content live in ~90s.
```

---

## The hard parts

### 1. Cultural translation (not just linguistic)

**Problem:** "Dal Tadka" translated naively to Tamil is "பருப்பு தட்கா" but a Tamil speaker would parse "rasam-style mung" differently. "Sattvic" in Bengali needs framing that matches Bengali vegetarian conventions, not Marwari ones.

**Approach:**
- Per-language food lexicon curated by native speakers (8 × ~800-term glossaries).
- Transcreation prompt templates: the Translation Agent writes in that language's native food-description register, not as a literal translation.
- Retain untranslatable terms: biryani, dosa, idli, paratha, jalebi, halwa stay as-is.

### 2. Food photography that doesn't feel plastic

**Problem:** Generic "food photography" from image models produces over-styled, Western-plated, unrealistic Indian food. Biryani without bone. Dal with Western parsley garnish. Chapati round like a pancake.

**Approach:**
- Bedrock Flux 1.1 Pro with Indian-food-trained LoRA adapters (fine-tuned on 50K Swiggy-approved Indian food shots).
- Regional plating conventions enforced via prompt: banana leaf for South Indian, brass thali for North Indian, Melamine plate for urban casual.
- No garnishes the dish doesn't have: QA rejects parsley on dal.
- Always prefers enhancement of the operator's real photo over pure generation. Authenticity > polish.

### 3. Brand voice at fleet scale

**Problem:** 2M descriptions trained on the same seed corpus start to feel identical. "Rich, aromatic, slow-cooked" appears on 300K dishes.

**Approach:**
- Style variation ladder — the Description-Writer rotates across five sub-styles (hero, sensory, heritage, simple, chef's note).
- Regional tone adjustments — Punjabi food descriptions lean bold and confident; South Indian leans precise and earthy; Bengali leans lyrical.
- A vocabulary-exhaustion detector — at the restaurant level, prevents the same adjective appearing on >4 dishes.

### 4. Cost control at 2M restaurants

**Problem:** 2M × 60 dishes × 8 translations × monthly refresh × Bedrock image gen = infeasible without tiering.

**Approach:**
- **Free tier:** monthly refresh, 1 enhanced hero photo per restaurant, 3 dishes get reels, 4 languages (Hindi + top 3 regional).
- **Growth tier (free, performance-triggered):** restaurants above a conversion threshold unlock 8 languages + 8 reels.
- **Premium tier (paid, optional):** weekly refresh + 30 reels + custom brand kit.
- Haiku 4.5 for translation and basic description; Sonnet 4.6 for hero-shot prompts and reel scripts; Opus only for brand-voice definition.

### 5. Publisher safety

**Problem:** Auto-publishing content on 2M listings is a catastrophic surface if anything drifts.

**Approach:**
- Always human-approve first time. After 10 successful approvals, operator can opt into auto-publish.
- Every piece of content versioned; 30-day rollback.
- Emergency kill-switch — Swiggy can halt Darshan publishing across fleet in <60s.
- Content provenance — every AI-generated asset is cryptographically tagged `ai_generated: true` and traceable to prompt + model + agent trace.

---

## 4-week solo-dev demo plan

### Week 1 — Menu ingest + single-language description pipeline
- [ ] Swiggy Partner MCP connected, read menu of 1 demo restaurant
- [ ] Description-Writer agent v1 (English only, 10 seed dishes)
- [ ] Brand-Compliance agent skeleton (3 filters)
- [ ] Postgres content store + S3 asset bucket

### Week 2 — Translation fan-out + photo enhancement
- [ ] Sarvam MCP integration, 4 languages (Hindi, Tamil, Telugu, Kannada)
- [ ] Bedrock Flux 1.1 Pro integration, hero shots for 5 dishes
- [ ] Photo-Enhancer guardrails (CLIP similarity QA)
- [ ] DAG orchestrator runs end-to-end for 1 restaurant

### Week 3 — Reel pipeline + QA
- [ ] Reel-Script + fal.ai video gen for 3 dishes
- [ ] Bulbul TTS for Hindi + Tamil voiceovers
- [ ] QA agent round-trip translation + CLIP checks
- [ ] WhatsApp approval loop with operator

### Week 4 — Fleet demo + video
- [ ] 10 restaurants refreshed concurrently (one agent suite each)
- [ ] Demo video: Mysuru dosa shop, before/after content comparison
- [ ] Measured lift: CLIP quality score pre/post, regional-language coverage pre/post
- [ ] Architecture one-pager

### Stretch (v2)
- Seasonal refresh triggers (mango season, iftar, onam sadhya)
- Operator brand-kit upload (logo, signature colours)
- Cross-team handshake with Chai Pani for BOM-anchored photography

---

## Naming & branding

- **Darshan** (दर्शन) — Sanskrit/Hindi for "viewing" or "auspicious sight." Used traditionally for temple viewing of the deity. For food: the moment the dish is presented. Captures the product — every dish gets its darshan.
- Tagline candidate: *"Har dish ka darshan."* ("Every dish its unveiling.")
- The product is invisible to end users; they just see a better Swiggy. Only restaurant operators see the Darshan surface.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Restaurants onboarded, Week 12 | 500 pilot in Mysuru + Mangaluru |
| Avg content refresh cycle | 30 days free tier, 7 days premium |
| Per-restaurant monthly cost | ₹38 free tier, ~₹240 premium |
| Regional-language search conversion lift | Target +18–25% in pilot districts |
| Content-quality score improvement | Target 0.54 → 0.81 (Swiggy internal rubric) |
| Human-approval rate | Target 92% first-pass acceptance |

---

## What Swiggy gets from featuring this

- A catalog quality program the scale of the entire marketplace, deliverable via agents.
- A story: *"A dosa shop in Mysuru now has its menu in five languages, with professional photography, without the owner knowing what a LoRA is."*
- A measurable Swiggy UX lift in non-Hindi-English states — a leading indicator for Tier-2/3 expansion.
- The only content-infrastructure agent team in the cohort.

---

## If Swiggy pushes back

**"Won't AI-generated food photography feel fake?"**
→ Flux enhancement of real photos is the default path. Pure generation is the fallback for dishes with no photo. Every asset is marked `ai_generated: true` with operator-visible provenance. No deception.

**"Translations at this scale will drift."**
→ Round-trip similarity QA, per-language native-speaker-curated glossaries, and a human-approve-first policy catch drift before publish. Post-publish regression is monitored with a conversion-by-language dashboard.

**"What about operator control?"**
→ Operators see every asset before it goes live (first 10 refreshes). They can override any output, and overrides train their restaurant's style profile. Darshan never overrides human intent.

**"Is this competitive with outside creator tools?"**
→ No. It's a catalog-infrastructure layer inside Swiggy. Creators, if Swiggy wants them, plug into Darshan as suppliers of reference photos or brand kits. It doesn't compete with them; it compounds their work.

**"How do you prevent the reel pipeline from producing eight identical reels?"**
→ Style ladder (5 structures rotated across dishes), vocabulary-exhaustion detector, regional tone shifts, and a per-restaurant diversity scorecard. Reels from the same restaurant are guaranteed structurally distinct within a 90-day window.
