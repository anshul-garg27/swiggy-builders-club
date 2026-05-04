# 70 — Prakalp: Full Deep Dive

48-hour launchpad for D2C Indian food brands. A founder with a recipe and ₹10,000 walks in on Friday evening. By Sunday night, a full brand is live on Swiggy Instamart — SKU, packaging, marketing creatives, customer support, influencer seeding — all executed by a team of six agents running in parallel on her behalf.

---

## The one-sentence pitch

**Prakalp** (प्रकल्प, "launch") is an AI-native team-in-a-box that spins up a dedicated multi-agent squad for every new D2C food brand — listing builder, packaging designer, marketing content, customer support, influencer outreach, and Instamart placement negotiator — compressing the 6-month "recipe to on-shelf" timeline into a single weekend.

---

## The 90-second pitch

India is producing new D2C food brands at a rate the incumbents cannot match. Slurrp Farm, Too Yumm, Yoga Bar, Wingreens, Paper Boat, Epigamia, Bae Village, Phool, Plix — the list goes on, and behind each is a founder who spent 6 months and ₹8–40L getting from "this tastes good" to "a customer can buy this on Instamart."

Most of that 6 months is not product work. It is coordination: designing a label, writing a compliant nutrition panel, shooting packaging for e-commerce, writing 40 SKU descriptions, responding to the first 200 WhatsApp DMs, finding 15 micro-influencers who'll actually reply, negotiating the first placement window with Instamart's buying team, getting a barcode, writing customer-support FAQs, setting up a returns policy.

A founder-plus-agent-team does this in 48 hours. Not because any single step is magic, but because an agent doesn't sleep, doesn't context-switch, and doesn't wait on a human designer who is also working on three other accounts.

Prakalp gives each new brand six dedicated specialists. They run in parallel on Day 1, converge to a launch-ready package on Day 2, and hand over a live Instamart SKU on Day 3. The founder still makes every creative decision — the agents just execute fast enough that "decision Monday, live Monday" is real.

---

## Why this wins the review

| Signal Swiggy rewards | How Prakalp scores |
|---|---|
| MCP composition | Instamart MCP + Bedrock image gen + marketing platforms |
| Multi-agent architecture | Six parallel specialist agents per brand, orchestrator on top |
| Hard sub-problem | Packaging design via diffusion + FSSAI compliance + micro-influencer ranking |
| Specific user | Solo or 2-person D2C food founder launching SKU #1 |
| Distribution hypothesis | D2C founder communities (Headstart, PeakXV's Sprint, MakerMaker) |
| Compounding usage | Each brand adds 3–10 SKUs over year 1; agent team persists |
| India-depth | FSSAI compliance, regional micro-influencers, Instamart placement realities |
| Banned-list clean | No aggregation, no brand hiding, no competitor comparison |

---

## Target user (persona)

**"Ananya, 31, Bangalore"** — former FMCG brand manager who quit her job to launch "Kulhad & Co.," a range of single-origin millet laddoos using heirloom foxtail millet from Telangana. She has the recipe locked (her grandmother's, plus four rounds of food-tech consultant input). She has ₹12L runway. She does not have: a packaging designer, a photographer, an FSSAI consultant, an influencer marketing manager, a customer-service team, or an Instamart relationship.

Today, her path is: hire a designer (4 weeks, ₹60K), get FSSAI via a consultant (6 weeks, ₹18K), photograph packaging (1 week, ₹40K), apply to Instamart (8 weeks of gatekeeping), set up Shopify as stopgap, launch Instagram ads, hope. Total: 5 months, ₹3L burn, before first revenue.

Prakalp compresses this. She signs up Friday at 6pm. She uploads her recipe card, her brand values ("millet, heritage, clean ingredients, ₹95 price point"), and one reference brand whose visual style she likes. By Sunday she is live.

---

## Architecture — the agent team

```
┌─────────────────────────────────────────────────────────────────┐
│                      Founder Dashboard                           │
│        (single-pane chat + approve/reject on each deliverable)   │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                                 ▼
               ┌──────────────────────────────┐
               │    Brand Orchestrator Agent   │
               │  Claude Sonnet 4.6            │
               │  Holds brand brief & state    │
               │  Fans out to 6 specialists    │
               │  Merges results for founder   │
               └──┬──┬──┬──┬──┬──┬────────────┘
                  │  │  │  │  │  │
       ┌──────────┘  │  │  │  │  └─────────────────┐
       │  ┌──────────┘  │  │  └────────────┐       │
       │  │  ┌──────────┘  └─────────┐     │       │
       ▼  ▼  ▼                       ▼     ▼       ▼
  ┌──────┐┌──────┐┌──────┐      ┌──────┐┌──────┐┌──────┐
  │Listing││Packag││Market│      │Cust. ││Infl. ││Instam│
  │Builder││-ing  ││Content│     │Support││Outrch││Place │
  │Agent ││Design││Agent ││      │Agent ││Agent ││Agent │
  │      ││Agent ││      ││      │      ││      ││      │
  └──┬───┘└──┬───┘└──┬───┘└      └──┬───┘└──┬───┘└──┬───┘
     │       │       │              │       │       │
     └───────┴───────┴──────┬───────┴───────┴───────┘
                            │
                            ▼
              ┌──────────────────────────────┐
              │       Brand Knowledge Base     │
              │  Postgres: brand brief,       │
              │    recipe, nutrition lab,     │
              │    SKUs, lore                 │
              │  S3: assets, drafts, renders  │
              │  pgvector: voice & tone refs  │
              └──────────────┬───────────────┘
                             │
                             ▼
              ┌──────────────────────────────┐
              │      External Integrations    │
              │  Instamart MCP                │
              │  Bedrock (Titan / Stable      │
              │    Diffusion XL for packs)    │
              │  Meta Graph API (IG creator   │
              │    list + reach data)         │
              │  FoSCoS (FSSAI state licence) │
              │  WhatsApp Cloud API (support) │
              │  Shopify (landing-page stub)  │
              └──────────────────────────────┘
```

### The six specialist agents — what each produces

**1. Listing Builder Agent.** Output: a complete Instamart-ready SKU.
- SKU name (compliant with Instamart's 70-char title rule)
- Short and long descriptions (vernacular + English)
- 5 bullet-point benefits (tested against Instamart's "claim substantiation" policy — no "organic" without APEDA cert, no "immunity-boosting" without evidence)
- Ingredients panel with allergen callouts
- Nutrition panel from the brand's lab report, formatted to FSSAI-2020 spec
- HSN code determination (2106.90.99 vs 1904.10.00 etc.)
- Shelf-life + storage instructions
- Variants table (100g / 250g / 500g)
- MRP + realisation math working backwards from Instamart's take-rate

**2. Packaging Designer Agent.** Output: print-ready packaging artwork.
- Uses AWS Bedrock (Stable Diffusion XL / Titan Image Generator) to draft 4 concepts against the brand brief
- Each concept generated with the recipe's hero ingredient as the visual anchor
- Founder picks a direction; agent iterates on typography, palette, and layout
- Produces dielines for 3 SKU formats (pouch, box, jar sleeve)
- FSSAI licence number placement + nutrition panel layout — compliance-checked
- Exports PDF/X-1a for printer, plus PNG mock-ups for e-commerce
- Optionally hands off to a human designer at day-5 for polish — but day-3 launch uses the agent-generated pack

**3. Marketing Content Agent.** Output: launch-week content calendar.
- 14 Instagram posts (launch announcement, founder story, ingredient provenance, behind-the-scenes, customer testimonials, usage ideas)
- 7 reels scripts with shot-list and voice-over
- 3 long-form posts (LinkedIn founder story, Medium launch piece, one Twitter thread)
- Email sequence (welcome, first-order promo, review request, referral)
- Copy tuned to the brand brief's voice vector — stored as pgvector embedding from reference brands

**4. Customer Support Agent.** Output: live support capacity on Day 1.
- FAQ built from recipe + packaging + shipping + returns policy
- WhatsApp Business account configured with fallback template messages in English + Hindi
- Response templates for the 30 most common D2C food questions (shelf life, storage after opening, customisation, diet compatibility, damaged delivery)
- Escalation rule: any mention of "sick," "allergy reaction," "hospital" goes immediately to founder phone + pauses automated responses
- Returns and refund handling with Instamart RTO coordination

**5. Influencer Outreach Agent.** Output: a filled seeding funnel.
- Queries Meta Graph API for Instagram creators tagged with relevant hashtags (#milletrecipes, #healthysnacks, #tellanganafood, etc.)
- Ranks by: follower authenticity score, recent posting frequency, audience-overlap with brand target, regional language match
- Filters out creators who posted for competitors in last 90 days
- Drafts 30 personalised DMs referencing the creator's latest post (RAG against their recent content)
- Handles replies, schedules sample shipments, tracks which seeding resulted in content
- Attributes Instamart order lift to each creator (UTMs + first-time-customer flag)

**6. Instamart Placement Negotiator Agent.** Output: a live SKU on shelves.
- Creates the catalog entry via Instamart MCP
- Selects pin codes for soft launch (typically founder's home metro + one test city)
- Proposes placement windows based on seasonality (millet → Shravan/monsoon health wave)
- Manages the first-PO negotiation (margin, payment terms, stock commitment)
- Schedules dark-store inbound with the brand's warehouse
- Monitors first-week velocity and adjusts pin-code expansion

All six agents run in parallel from Friday 6pm. By Saturday 9am the founder has 4 packaging concepts, a draft SKU, a 30-creator shortlist, a support script draft, and a Monday launch window offer. By Sunday night everything is approved and live.

---

## MCP tool usage plan

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `create_supplier_account` | Brand onboarding, Placement agent |
| `create_catalog_listing` | Once founder approves SKU draft |
| `upload_product_imagery` | Packaging agent renders → Instamart shelf photos |
| `set_placement_windows` | Negotiator proposes launch pin codes |
| `get_order_stream` | Support agent routes incoming orders |
| `get_velocity_metrics` | Negotiator decides pin-code expansion |

### Non-MCP integrations

| System | Use |
|---|---|
| AWS Bedrock | Image generation for packaging + lifestyle photography (Stable Diffusion XL, Titan) |
| Meta Graph API (IG) | Creator discovery + reach validation |
| WhatsApp Cloud API | Support agent's customer channel |
| Shopify (headless) | Stub landing page for organic traffic capture |
| FoSCoS | State FSSAI licence if brand is at that stage |
| Canva API (fallback) | Template polish on packaging agent output |

### Example chained flow — 48-hour launch

```
Friday 6:00 PM — Ananya uploads brief + recipe + reference brand.
Friday 6:02 PM — Orchestrator receives, spawns 6 agents in parallel.

Friday 6:05 PM:
  - Listing Builder: drafts SKU name "Kulhad Foxtail Millet
    Laddoo — Jaggery" + descriptions
  - Packaging Designer: 4 Bedrock renders running in parallel
  - Marketing Content: content calendar scaffolding
  - Customer Support: FAQ outline from recipe + packaging
  - Influencer Outreach: Meta Graph API pulling 400 candidates
  - Instamart Placement Negotiator: pulling similar-category
    placement benchmarks

Friday 9:00 PM:
  - 4 packaging concepts ready; Ananya picks concept 2
  - Listing draft ready for review
  - 120 influencer candidates shortlisted to 30

Saturday 10:00 AM:
  - Ananya approves listing, requests tweaks to concept 2
  - Packaging agent iterates, produces print-ready PDF
  - Marketing agent finalises 14 IG posts
  - Support agent has WhatsApp Business live in sandbox

Saturday 6:00 PM:
  - Instamart MCP: create_catalog_listing called
  - 30 DMs sent to micro-influencers
  - First 5 replies already in; samples scheduled

Sunday 11:00 AM:
  - SKU appears on Instamart in Bangalore + Hyderabad
  - First organic order comes in within 2 hours
  - Support agent handles first WhatsApp query

Sunday 8:00 PM:
  - 14 orders, 3 influencer confirms, 1 news pickup
  - Founder goes to bed. Agents keep running.
```

---

## The hard parts

### 1. Packaging design that doesn't look AI-slop

**Problem:** Diffusion models produce a generic "organic-looking food brand" that every AI packaging tool produces. Indian D2C founders can smell this instantly.

**Approach:**
- Brand brief is encoded as a structured vector (palette, typography weight, graphic vs photographic, heritage vs modern, playful vs premium)
- Agent samples reference packaging from a hand-curated corpus of 200 successful Indian D2C brands
- Generation is constrained by: regional motif library (Madhubani, Warli, Kalamkari, Pattachitra, Azulejo-influenced Goan) that the founder can toggle in
- Typography pairing is chosen from a 40-pair curated list, not generated
- Critical: agent produces dielines and print-ready PDFs, not just pretty JPEGs. The handoff to a printer is the real bar.

### 2. FSSAI compliance without a consultant

**Problem:** Packaging regulations change every 18 months. Nutrition panel math is non-trivial. Claim substantiation ("helps boost immunity") is a regulatory minefield.

**Approach:**
- Maintained compliance KB updated quarterly from FSSAI gazette notifications
- Nutrition-panel calculator from ingredient-level USDA / NIN India nutrient data
- Claim checker: every marketing claim run through a classifier trained on FSSAI advertising regulations (no "detox," "anti-aging," "cure," etc. without evidence)
- When a claim is borderline, agent escalates to founder with the regulation text attached

### 3. Micro-influencer ranking at scale

**Problem:** Meta Graph API gives you follower counts and recent posts. It does not give you "will this person actually reply to a brand DM."

**Approach:**
- Score each candidate on: reply-rate proxy (do they respond to comments), branded-content frequency (too much = ad fatigue, too little = unlikely to take brand deals), audience-geography match, language match, engagement-rate authenticity (velocity of likes in first hour)
- Cross-reference against the brand's target city list
- Personalise each DM by RAG against creator's last 3 posts — no "Hi [creator name]" templates
- Track response-rate by archetype; feed back into ranking model weekly

### 4. Multi-agent coordination without thrashing

**Problem:** When six agents run in parallel and one (e.g., Listing Builder) changes the SKU description, the others (Marketing, Support) have stale context.

**Approach:**
- Brand Knowledge Base is the single source of truth; all agents read/write with optimistic locking
- Orchestrator's planner explicitly sequences cross-agent dependencies (packaging depends on SKU name; marketing depends on packaging imagery)
- When a downstream artefact becomes stale, the Orchestrator marks it dirty and respawns the producing agent with the delta
- Founder sees a unified timeline view — not six separate chat threads

---

## 4-week solo-dev demo plan

### Week 1 — Orchestrator + Listing + Packaging agents
- [ ] Brand brief intake form → canonical JSON
- [ ] Orchestrator agent with fan-out to 2 specialists
- [ ] Listing Builder producing FSSAI-compliant SKU drafts
- [ ] Packaging Designer with Bedrock SDXL, 4 concepts per brief
- [ ] Postgres Brand Knowledge Base

### Week 2 — Marketing + Support agents
- [ ] Marketing Content agent generating 14-post calendar
- [ ] Customer Support agent with WhatsApp Business sandbox
- [ ] FAQ auto-generation from brand brief
- [ ] Founder dashboard showing unified timeline

### Week 3 — Influencer + Instamart Negotiator agents
- [ ] Influencer Outreach agent with Meta Graph ingestion + ranking
- [ ] Instamart MCP: create_catalog_listing flow
- [ ] First end-to-end launch in a sandbox brand
- [ ] Claim compliance checker live

### Week 4 — Real launch + demo video
- [ ] Partner with one real D2C founder for a live launch
- [ ] Record the Friday-to-Sunday timeline as demo video
- [ ] Architecture one-pager showing the six agents
- [ ] Metrics: founder hours saved, cost saved vs agency path

### Stretch (post-acceptance)
- Packaging agent outputs videos for reels (Bedrock Nova)
- Dynamic pricing agent that adjusts MRP by pin-code based on Instamart competitive data (within rules)
- Cross-brand ingredient sourcing (chain to Jan Mandi)
- Brand retirement playbook (for SKUs that don't sell)

---

## Naming & branding

- **Prakalp** (प्रकल्प) — Sanskrit-derived, means "undertaking, launch, project." Carries weight without being tech-branded.
- Tagline candidate: *"Aapki recipe. Humari team. Sunday tak live."*
- Visual: studio-portfolio aesthetic, earthy palette, lots of founder-portrait photography.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target brands launched / year | 200 in year 1, 1,000 by year 3 |
| Avg time to Instamart shelf | 48–72 hours |
| Avg founder cost vs traditional path | ₹25K vs ₹3L (92% reduction) |
| Retention hypothesis | Founders stay because agent team runs their brand operations forever |
| Monetisation | Platform fee + optional human-in-the-loop upgrades (designer polish, photographer shoot) |
| Instamart supply benefit | 200 new SKUs/yr that would otherwise not exist or launch elsewhere first |

---

## What Swiggy gets from featuring this

- Instamart supply scaling via a founder pipeline no competitor has
- A demo that makes every D2C founder WhatsApp group forward the video
- A recruitment signal ("we build the tools that build India's D2C brands")
- Long-tail SKUs — the regional single-origin millet laddoo type brands that Amazon and Blinkit don't do well

---

## If Swiggy pushes back

**"This is a YC-style startup, not an MCP demo."**
→ The Instamart MCP is the critical last-mile integration. Every other agent is upstream of that one call. Without Instamart MCP, Prakalp is just another D2C agency. With it, the launch is end-to-end, automated, 48 hours. That ratio — one MCP call, six agents converging on it — is the architectural story.

**"Packaging design via diffusion will fail for serious brands."**
→ For SKU #1 at launch, Bedrock-generated packaging is objectively better than what a first-time founder would hire from a freelancer on Fiverr. By SKU #4 the brand has revenue and should hire a human designer — and Prakalp hands off a clean file for that person to polish. Agent-generated is the starting pack, not the final pack.

**"How do you prevent a flood of low-quality brands?"**
→ Brand brief intake has a quality gate. Founders must submit a third-party food-tech lab report before onboarding. FSSAI licence status is verified against FoSCoS. Instamart placement decisions stay under founder + human review for brands in their first 90 days.

**"What's the moat?"**
→ The Bedrock + FSSAI + Meta Graph + Instamart orchestration layer is complex to rebuild. More importantly, the compliance KB (FSSAI packaging regs, claim substantiation, HSN codes) is maintained as a core asset. Competing agents without that KB produce non-compliant outputs that get rejected. Each launch cycle refines the KB.

---

## ESG & partnership surface

Not the primary lens here, but worth noting:

- **Startup India registration** for every launched brand, handled automatically
- **Women-founder ribbon programme** — Prakalp fee waived for first 100 women founders in partnership with Instamart's Women-Made shelf
- **Rural ingredient sourcing** — optional integration to Sahayogi (idea 69) so Prakalp-launched brands can source from SHG suppliers directly, compounding both programmes
