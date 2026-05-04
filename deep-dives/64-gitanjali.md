# 64 — Gitanjali: Full Deep Dive

A Hindi-first AI food-journalism network with human editors in the loop. India has no Eater.com in Hindi, Marathi, Tamil, Bengali, or Telugu. Gitanjali builds the newsroom Swiggy's catalog deserves.

---

## The one-sentence pitch

**Gitanjali** is a multi-agent editorial network that publishes daily restaurant reviews, trend reports, city food guides, and recipe pairings in Hindi and seven regional languages — grounded in Swiggy order-pattern signals, fact-checked by a human editor panel through a bespoke review interface, and distributed to WhatsApp broadcast lists, YouTube Shorts, and Instagram Reels.

---

## The 90-second pitch

Eater.com, Serious Eats, Bon Appétit — English-language food media has five well-known brands. Hindi food media has cookbooks, YouTube chefs, and TV shows from a decade ago. No daily Hindi newsroom writes "the ten best bhature joints in Lucknow this month" grounded in actual consumption data. No Marathi site explains why misal-pav ordering tripled during monsoon. No Telugu publication reviews the new Andhra meals place in Jubilee Hills two weeks after opening.

Gitanjali is a team of AI editorial agents — one per language, backed by research, writing, publishing, and human-review agents — that produces that newsroom. Swiggy data informs what's worth writing about. Human editors in eight languages verify every piece before it ships. Publishing agents format for WhatsApp broadcast, YouTube Shorts (9:16 vertical), and Instagram Reels. The result is a content moat that drives Swiggy discovery in languages the current Swiggy app barely serves.

Critically: this is not pure AI slop. The human-editor-review agent is a first-class member of the team. Nothing publishes without an editor's approval. That constraint is the product.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Gitanjali scores |
|---|---|
| Agent architecture | Six agent roles, eight language instances, explicit human-in-loop |
| MCP composition | Food + Dineout for reviews + recommendations; Instamart for recipe pairings |
| Hard sub-problem | Multi-language generation + editorial QA loop + platform-native formatting |
| Specific user | Hindi/regional readers who never read English food media |
| Distribution hypothesis | WhatsApp broadcast (80M+ reachable) + YouTube Shorts + Reels |
| Compounding usage | Daily publication schedule; readership compounds like any newsroom |
| India-depth | Eight Indian languages, regional cuisine nuance, festival tie-ins |
| Banned-list clean | Swiggy-grounded content, no aggregation, brand forward ("powered by Swiggy") |

The review team reads this and thinks: "we've been buying influencer campaigns for years; this is the content engine."

---

## Target reader (persona)

**"Suresh, 34, Bhopal"** — runs a small two-wheeler dealership, reads Dainik Bhaskar in the morning, watches Hindi YouTube at night. His wife uses Swiggy once a week on her phone. Suresh has never opened the Swiggy app because the recommendations feel like they were written for Bandra. He subscribes to three food YouTubers but they review restaurants in Delhi and Bombay. A Hindi WhatsApp broadcast that tells him "Bhopal ke top 5 naye restaurants is hafte" — with one-tap Swiggy deep-links — is a channel he will actually open daily.

Secondary persona: **"Kavitha, 28, Chennai"** — reads Tamil Vikatan online, consumes food content on Instagram Reels, wants Tamil-first reviews of the new filter-coffee places opening in T. Nagar. Today she relies on a WhatsApp group of twenty friends. Gitanjali's Tamil Reels feed replaces that.

---

## The agent team (the hero section)

Eight language instances. Each instance is a team of six specialized agents plus a human editor seat. The team below describes one instance; multiply by eight.

### 1. Editorial Agent (per-language)

The "editor-in-chief" for one language. Decides the day's editorial slate. Balances evergreen guides against timely reviews and festival tie-ins. Claude Sonnet 4.6 with interleaved thinking for pitch evaluation.

**Inputs:** Swiggy city-level trend signals (category lift, new-restaurant count, cuisine search spikes), the editorial calendar (festivals, seasons, cricket fixtures), a running backlog of pitches from the Research Agent.

**Outputs:** a daily slate — typically three to five pieces per language. Each slate item has a working title, target format (review, trend report, guide, recipe pairing), target platform (WhatsApp broadcast vs Reel vs Short), and a handoff brief for the Writing Agent.

**Why separate:** keeping editorial judgment in its own agent prevents the writer from "drifting" mid-piece. The editorial agent is also the only place that owns style-sheet adherence per language (Devanagari typography rules, Tamil transliteration choices, Bengali punctuation).

### 2. Research Agent (shared across languages)

The "fact desk." Pulls grounded signals from three source types:

- **Swiggy order-pattern data (with permission, aggregated, never PII):** category trend by city, new-restaurant onboarding feed, rating distribution, cuisine mix by pincode. Aggregated only. Never names a user.
- **Public signals:** Google Trends, Twitter/X hashtags by city, Zomato public menus for cross-reference on new places, news reports on restaurant openings.
- **Ground truth:** geo-confirmation (pincode + Google Maps), FSSAI lookup for the license number, owner interviews scheduled via a separate outreach flow when budget allows.

**Output format:** a structured research packet per pitch — one-line claim, three supporting signals, two disqualifying risks (e.g., "owner under FSSAI notice — do not publish"), verbatim quotes if interviews were done.

**Why separate:** the research agent's claims are auditable. If an editor flags a bad claim, the packet shows where it came from. This is the foundation of the trust story.

### 3. Writing Agent (per-language)

Does the actual prose. One Writing Agent instance per language, each with a language-specific style guide, a curated tone corpus (for Hindi: Prabhat Khabar, Dainik Bhaskar food pages, BBC Hindi culture section), and an anti-slop filter that rejects generic phrases ("a hidden gem," "a must-try," "culinary journey").

**Input:** Editorial brief + Research packet.
**Output:** draft with inline citations to the Research packet. Each factual claim must carry a citation ID.

**Hard rule:** no claim without a citation. If the Writing Agent wants to say "this place is the best bhature in Lucknow," it must either find that claim in the Research packet or rewrite as a subjective note ("in our editor's visit last week, we preferred this bhature over five alternatives").

### 4. Human-Editor Review Interface Agent

This is the agent Swiggy reviewers need to hear about.

A human editor opens a web dashboard every morning. For each draft:

- Side-by-side view: the prose in their language + the Research packet that sourced every claim
- Hover any factual claim to see its source (Swiggy signal, Google Trends chart, public article, interview quote)
- Four action buttons: **Approve**, **Request Revision**, **Reject**, **Fact-check needed**
- Inline comment threads per paragraph
- A running style-guide checklist in the sidebar

The agent's job is to orchestrate this: surface drafts in priority order, enforce that every claim is clickable to source, apply the editor's revision requests back to the Writing Agent with a structured diff, and hold the "ready to publish" gate.

**Editor team:** one human editor per language, part-time (4 hours/day). Eight editors total across eight languages. This is the single largest operating cost and the single biggest credibility asset.

**Enforcement:** the Publishing Agent will refuse to publish any piece without `editor_approved: true` and `editor_signature: <editor_id>` in the metadata. No override from the other agents.

### 5. Publishing Agents (per-platform, per-language)

Platform-specific formatters. WhatsApp broadcast, YouTube Shorts, Instagram Reels, and (phase 2) a simple CMS site at `gitanjali.in`.

Each platform has its own agent because platform affordances diverge sharply:

- **WhatsApp Broadcast Agent:** formats to 1024-character limit with emoji punctuation, attaches a single image (Bedrock/Flux generated per piece), embeds one Swiggy deep-link with UTM. Respects WhatsApp Business Platform broadcast rate limits.
- **YouTube Shorts Agent:** generates 40-50 second vertical video — voiceover via Sarvam Bulbul in the target language, b-roll from a licensed stock food library + Flux-generated dish images, on-screen captions in the target script. Output: mp4 ready to upload.
- **Instagram Reels Agent:** similar to Shorts but optimized for the 15s hook + 45s payoff format, with 3-5 hashtags curated from trending sets per city. Stores the piece in drafts; the editor schedules publication.
- **CMS Agent (phase 2):** Markdown → static site generation, SEO metadata, AMP variants.

**Why separate:** a single "publishing agent" tends to do every format badly. Splitting per platform lets each agent own its format deeply.

### 6. Comments & Community Agent (per-language)

Responds to comments, DMs, and broadcast replies. Claude Haiku 4.5 for cost (high volume, lightweight). Hands off anything non-routine to the human editor.

Plays a softer role than traditional moderation: if a reader says "the restaurant was closed when we went," the agent logs it against the piece, notifies the editor, and the editor decides whether to publish a correction. Corrections have their own publishing path.

### Orchestration

One **Editorial Coordinator** (Claude Opus 4.7, runs once per morning per language) sits above the team. Its job: wake up, pull yesterday's metrics (WhatsApp open rates, Reel view completion, comment sentiment), adjust today's slate priorities, fan out to the team. It's a cheap Opus call (~$2/day per language = $16/day total) that keeps the expensive generation roles (Sonnet) focused.

```
                          ┌─────────────────────────────────┐
                          │     Editorial Coordinator        │
                          │     (Opus, 1×/day/language)      │
                          └────────────────┬────────────────┘
                                           │
          ┌────────────────────────────────┼────────────────────────────────┐
          ▼                                ▼                                ▼
  ┌──────────────┐                ┌──────────────┐                ┌──────────────┐
  │  Editorial   │                │   Research   │                │    Writing   │
  │    Agent     │◀───pitches────▶│     Agent    │───packets─────▶│     Agent    │
  │ (Sonnet)     │                │  (Sonnet)    │                │  (Sonnet)    │
  │ per-language │                │   shared     │                │ per-language │
  └──────┬───────┘                └──────────────┘                └──────┬───────┘
         │                                                               │
         │                                                               ▼
         │                                              ┌────────────────────────────┐
         │                                              │   Editor Review Interface  │
         │                                              │        (Human-in-loop)     │
         │                                              │     Approve/Revise/Reject  │
         │                                              └────────────┬───────────────┘
         │                                                           │
         │                                                   editor_approved=true
         │                                                           ▼
         │                           ┌─────────────────────────────────────────────┐
         │                           │             Publishing Agents                │
         │                           │  WhatsApp  │  YT Shorts  │  Reels  │  CMS   │
         │                           └─────────────────────┬───────────────────────┘
         │                                                 │
         ▼                                                 ▼
  ┌──────────────┐                                ┌──────────────────┐
  │  Comments    │◀──────reader replies───────────│    Readers       │
  │  Agent       │                                │  (WhatsApp, YT,  │
  │  (Haiku)     │                                │   IG, Web)       │
  └──────────────┘                                └──────────────────┘
```

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | Usage by Gitanjali |
|---|---|
| `search_restaurants` | Find new-opened restaurants by pincode in each target city (for review assignment) |
| `get_restaurant_menu` | Pull actual menu for the review; verify dish existence before claims |
| `search_menu` | "Is misal-pav trending this monsoon in Pune?" across the city catalog |

### Swiggy Instamart MCP

| Tool | Usage by Gitanjali |
|---|---|
| `search_products` | Recipe pairing pieces — "ingredients for the perfect monsoon pakora" |
| `update_cart` | Reader-facing deep-link that pre-fills an Instamart cart with the recipe's ingredients |

### Swiggy Dineout MCP

| Tool | Usage by Gitanjali |
|---|---|
| `search_restaurants_dineout` | City food guides that include "also bookable for a sit-down meal" callouts |
| `get_available_slots` | Embed live-slot widgets in WhatsApp broadcasts for dineout reviews |

### Example chained flow — "Lucknow kebab guide"

```
1. Editorial Coordinator wakes. Lucknow Hindi slate includes "kebab special."
2. Research Agent:
   - Swiggy Food MCP: search_restaurants(city=Lucknow, query=kebab)
   - Cross-reference with FSSAI license lookup
   - Pull aggregated order-pattern signal: which kebab places have
     month-over-month growth?
3. Editorial Agent approves the top 7 for coverage.
4. Writing Agent drafts guide in Hindi with inline citations.
5. Research Agent enriches each entry:
   - Food MCP get_restaurant_menu for price range
   - Dineout MCP search_restaurants_dineout for sit-down bookings
6. Editor Review Interface: human editor opens draft, spot-checks two
   claims, adjusts one paragraph, clicks Approve.
7. Publishing Agents fan out:
   - WhatsApp: 7-card carousel with Swiggy deep-links per place
   - YouTube Shorts: 45s video "Lucknow ke 7 sabse best kebab"
   - Reels: similar, with hashtags
8. Comments Agent monitors, flags two "this place was closed" reports
   to the editor, who publishes a correction note.
```

The editor-approval gate is enforced at step 6. No piece skips it.

---

## The hard parts

### 1. Anti-slop generation in eight languages

**Problem:** Generic AI prose in Hindi is a well-known failure mode. "स्वादिष्ट," "अद्भुत अनुभव," "ज़रूर आज़माएं" — the Hindi equivalents of "delicious," "wonderful experience," "a must-try" — are the exact phrases good Hindi food writing avoids. Off-the-shelf Claude in Hindi tends toward these.

**Approach:**
- Per-language tone corpus: 200-500 hand-curated articles from respected Hindi/Marathi/Tamil/Bengali/Telugu/Gujarati/Kannada/Malayalam food writers.
- Anti-slop linter: a separate pass that scores every draft on a "cliché density" metric. If density exceeds a threshold, the Writing Agent is asked to revise before it reaches the editor.
- Few-shot examples in every Writing Agent prompt showing the target register (warm, grounded, specific, not florid).

### 2. Grounding every claim

**Problem:** Food writing that says "the owner's grandmother moved from Peshawar in 1947" is great when true, catastrophic when hallucinated. AI models love this kind of detail.

**Approach:**
- **No claim without a citation.** The Writing Agent's output is structurally a sequence of `(sentence, citation_id)` pairs. Citations are either (a) a Swiggy signal, (b) a Google Trends chart, (c) a verifiable public article URL, or (d) an interview quote with a timestamp.
- Editor interface shows every citation inline. One click reveals the source.
- Subjective claims are fine but must be flagged as such: "in our editor's visit last week..." — and then the editor must have actually visited. The signature block records it.

### 3. Editorial QA at scale

**Problem:** Eight editors, 24+ pieces per day, each requiring grounded review. That's 3 pieces per editor per 4-hour shift. Feasible if the interface is good; broken if it's not.

**Approach:**
- Editor interface designed like a newsroom queue, not a chat. Keyboard shortcuts for Approve/Revise/Reject. Priority-sorted by publishing deadline.
- Pre-flight linter runs before the editor sees the draft: grammar, citation completeness, style-guide adherence, cliché density. Editor only sees drafts that pass the linter.
- Revision requests are structured ("paragraph 3 claim 2 unverified; either remove or cite") so the Writing Agent can re-execute without ambiguity.
- Hard SLA: editor should spend no more than 8 minutes per piece. If they need longer, the piece is rejected and the Research Agent reopens the pitch.

### 4. Platform-native video at agent speed

**Problem:** A YouTube Short that feels AI-generated kills the brand. But generating real-looking food videos from scratch is still imperfect.

**Approach:**
- Voiceover: Sarvam Bulbul for warm Hindi/Indic voices. Generated per-piece.
- B-roll: licensed stock food library + a small queue of commissioned real-footage shots from a freelance videographer in each covered city (cost: ~₹5000/city/week for a 30-clip package). Real footage > generated every time.
- Dish still images where a generated look is fine: Flux 1.1 Pro via Bedrock for consistent style. Never for specific restaurants — always for "the idea of kebab," with a disclaimer.
- Captions in Devanagari / Tamil / Bengali etc., hard-burned onto the video. Caption agent is a tiny separate role inside the YT Shorts Agent.

### 5. Swiggy reviewer concern: "AI writing about real businesses is a defamation risk"

**Problem:** If Gitanjali publishes "this restaurant was mediocre" about a real place and the claim is unfounded, Swiggy's legal team will ask why this is running on their MCP.

**Approach:**
- **Published policy:** only positive or neutral editorial coverage. Critical reviews are kept to objective facts ("prices have risen 15% since our last visit") without pejorative language.
- Any claim that could be read as defamatory is rejected at the editor gate.
- Terms of service make clear that Gitanjali is independent editorial content grounded in Swiggy signals, not Swiggy's corporate voice.
- 24-hour takedown policy for any restaurant that contests a claim.

---

## Money-moving safety

Gitanjali does not place orders on behalf of users. Its publishing surface includes Swiggy deep-links that readers tap to go to the Swiggy app. That's the full extent of its commerce touch. Confirmation, payment, and fulfillment happen in the Swiggy app as normal.

The only "money-moving action" on Gitanjali's side is payment to the eight human editors. That's run through a standard payroll vendor, not through the agent stack.

---

## 4-week solo-dev demo plan

Solo-dev v1 launches with **two languages (Hindi + Marathi) and one city per language (Lucknow + Pune)**. Full eight-language rollout is post-acceptance.

### Week 1 — Foundation
- Vercel Next.js project + `gitanjali.in` domain
- Postgres + pgvector for draft/approval pipeline
- Claude SDK wired with tool use; Sarvam AI account for Hindi TTS
- Swiggy MCP (Food + Dineout) placeholder until keys arrive
- WhatsApp Cloud API broadcast list (Hindi test readers: 50 people from personal network)

### Week 2 — Research + Writing agents
- Research Agent: pulls public-signal feeds, builds Research packets
- Writing Agent (Hindi): tone corpus of 200 Dainik Bhaskar + BBC Hindi food articles
- Anti-slop linter with cliché dictionary
- Editor interface v0 (approve/reject only)

### Week 3 — Editor interface + WhatsApp publishing
- Full editor interface: side-by-side draft + citations, inline comments, structured revision requests
- Publishing Agent for WhatsApp: 1024-char format with Flux-generated dish image per piece
- First two Hindi pieces published (manual editor approval)
- Marathi language instance cloned from Hindi setup

### Week 4 — Video publishing + demo
- YouTube Shorts Agent: Sarvam TTS + stock b-roll + Flux dish stills
- Shipping one Hindi Short + one Marathi Short
- Demo video: the editorial coordinator waking at 6am, pitching 3 pieces in each language, editor approving 4 of 6, publishing to WhatsApp + Shorts
- Architecture one-pager + editor-hiring playbook for Swiggy review

### Stretch (post-acceptance)
- Add Tamil, Bengali, Telugu, Gujarati, Kannada, Malayalam
- Instagram Reels Agent
- Comments Agent with Haiku
- CMS at gitanjali.in with SEO-grade pages per city
- Editorial partnership discussions with one Indian media house per language

---

## Naming & branding

- **Gitanjali** (गीतांजलि) — Tagore's Nobel-winning work. Literally "offering of songs." Signals reverence for language, pan-Indian cultural weight, and literary seriousness. Not a tech name.
- Tagline candidate: *"आपकी भाषा में, आपके शहर का स्वाद।"* ("In your language, the taste of your city.")
- Brand colour: saffron-adjacent warm ochre #C8842B. Typography: Fraunces display + Noto Sans Devanagari / Noto Sans Tamil / etc. per language.
- Editorial voice: warm, grounded, never breathless. Think BBC Hindi + Anthony Bourdain, not BuzzFeed India.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Pieces published per day (post-launch) | 24 (3 × 8 languages) |
| Editor team size | 8 part-time (4 hrs/day each) |
| Cost per piece (all-in) | ~₹180 (AI compute ~₹25, editor time ~₹150, image/video assets ~₹5 amortized) |
| WhatsApp broadcast reach target, month 3 | 50,000 unique weekly openers |
| Swiggy deep-link CTR target | 6-8% of readers who open a piece click through |
| Retraction/correction rate | Target under 0.5% of published pieces |
| Defamation / legal complaints | Target zero; SLA for takedown 24h if one arrives |

---

## What Swiggy gets from featuring this

- A Hindi food-media property Swiggy owns the data relationship with, without having to hire a newsroom.
- Tier-2/3 reader acquisition funnel that doesn't look like ads.
- Proof that agent architectures can be held to an editorial bar, not just a generation bar.
- A blueprint the Swiggy marketing team can extend into its other languages, cities, and product lines.

---

## If Swiggy pushes back

**"AI food journalism at scale will poison the internet."**
→ That's exactly why the editor-review agent is the first-class member of the team, not an afterthought. Eight human editors, approve-gate enforced, structured citations for every claim, 24h retraction SLA. The constraint is the product. Gitanjali is the anti-slop answer to slop fears.

**"Why not just partner with Dainik Bhaskar?"**
→ We could, and we might. But Bhaskar's food coverage is a sidebar, not a daily-refresh newsroom. The agent team lets us publish 24 pieces a day in eight languages at a cost no traditional partnership would match. A Bhaskar partnership becomes a distribution channel on top, not a replacement for the engine.

**"What happens when an editor misses a hallucinated claim?"**
→ Three defenses. (1) Every claim is citation-backed before the editor sees it; if no citation exists, the draft is pre-rejected. (2) The editor has one-click source access. (3) The reader comments agent flags contested claims back to the editor. Correction pipeline is a built-in product feature, not an embarrassment.

**"Isn't this just content marketing?"**
→ Content marketing is paid placement dressed as writing. Gitanjali is independent editorial with a transparent relationship: "grounded in Swiggy order-pattern signals, published by Gitanjali, Swiggy Builders Club project." The difference matters to the reader and to the platform's credibility. Swiggy's example list includes voice agents; it doesn't include a Hindi newsroom. That's the gap.

**"Copyright and licensing risk for stock footage?"**
→ Stock library is licensed. Freelance footage has standard work-for-hire contracts. Flux-generated imagery is used only for illustrative dish stills, never for specific restaurants. Legal review runs before any piece with a photo of a real place publishes.
