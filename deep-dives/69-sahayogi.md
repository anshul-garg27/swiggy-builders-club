# 69 — Sahayogi: Full Deep Dive

Multi-agent livelihood platform that puts one persistent agent team behind every women's Self-Help Group in India, turning 8M NRLM-registered SHGs into Instamart suppliers without making those women learn a dashboard.

---

## The one-sentence pitch

**Sahayogi** (सहयोगी, "companion") gives every rural women's Self-Help Group a dedicated team of five agents that handle FSSAI registration, Swiggy Instamart onboarding, quality audits, revenue distribution across members, and GST compliance — all via Hindi/regional voice on a shared feature phone, so a 12-woman SHG in Jhabua can sell mango pickle on Instamart by Diwali.

---

## The 90-second pitch

India has 8.5 million women's Self-Help Groups under the National Rural Livelihoods Mission. Around 85 million women participate. Roughly 40% of those SHGs produce something food-adjacent — pickles, masalas, papad, ready-to-cook millet mixes, jaggery cookies, gondh laddoos, kokum sherbet concentrate. Almost none of them reach a national D2C channel, because between "the pickle tastes good" and "a jar on Instamart" sits a paperwork wall: FSSAI Basic vs State vs Central licence, packaging nutrition panel, GST registration once turnover crosses ₹40L, HSN codes, shelf-life testing, batch coding.

No single woman in a village SHG can clear that wall alone. A professional services firm charges ₹40–80K per brand to do it. Multiply by 3.4M eligible SHGs and the opportunity is orphaned.

Sahayogi assigns a team of five agents to each SHG. One agent handles the FSSAI paperwork by reading scanned Aadhaar + Udyam certificates and filing via the FoSCoS portal. One handles Instamart catalog listing with vernacular product descriptions. One monitors quality and runs periodic audits. One — the culturally most important — handles the revenue split across SHG members (50-50 to capital-holders vs labour-holders, or 70-30 in groups where a few women own the grinder, or flat-per-kg in piecework groups). One negotiates placement windows with Instamart buying teams on the SHG's behalf.

The women never see a dashboard. They interact via a shared keypad phone, voice notes in Bhili / Gondi / Santali / Marathi / Telugu / whatever their block speaks, and occasional WhatsApp photos of labels and invoices. NRLM and NABARD get the ESG metrics they're already mandated to report. Swiggy gets a defensible supply base of rural women-made food brands that no competitor can rebuild without 10 years of community organising.

---

## Why this wins the review

| Signal Swiggy rewards | How Sahayogi scores |
|---|---|
| MCP composition | Instamart MCP + government portal orchestration + payments |
| Multi-agent architecture | Five agents per SHG, running in parallel across ~100 SHGs in pilot |
| Hard sub-problem | Low-literacy voice UX in 12+ Indian languages + culturally precise revenue split logic |
| Specific user | The 10–20-woman rural SHG pickle-maker, not "small business owners" |
| Distribution hypothesis | NRLM block coordinators already have these groups organised — partnership distribution |
| Compounding usage | Every Instamart order flows back into the SHG's ledger weekly, forever |
| India-depth | NRLM / NABARD / FoSCoS / Udyam / GSTN — the full Indian MSME compliance stack |
| ESG narrative | Rural women's economic empowerment directly linked to Swiggy's supply base |
| Banned-list clean | No aggregation, no brand hiding, no scraping |

---

## Target user (persona)

**"Meena didi, 43, Jhabua block Madhya Pradesh"** — elected leader (adhyaksha) of the Jai Bhavani Self-Help Group, 14 women aged 28–55 from three neighbouring villages. The group was formed in 2019 under Madhya Pradesh State Rural Livelihoods Mission. They make raw-mango pickle and garlic pickle during the April–June season and gondh laddoos in winter. Revenue today: ₹2.8L/year, sold at the block-level haat and a few Indore weddings. Meena reads Hindi slowly and writes her signature; her niece Kavita (19, just completed Class 12) is the de-facto WhatsApp operator for the group.

Meena's blocker is not ambition. It's the FoSCoS portal demanding a scanned passport photo under 200KB with specific aspect ratio, a Form B that references "food category code 03.03.02", and a requirement for a rent agreement for their pickling shed that nobody in the village has on paper.

Sahayogi is the team that sits behind Meena and handles all of that — in voice notes, one step at a time, with Kavita as the camera person for document photos.

---

## Architecture — the agent team

```
┌────────────────────────────────────────────────────────────────────┐
│                        User Interface Layer                         │
│                                                                     │
│  Shared feature phone (IVR)     WhatsApp (voice notes + photos)     │
│  Regional language: Hindi,      Block coordinator's smartphone      │
│  Bhili, Gondi, Marathi, etc.    (kiosk mode, one SHG at a time)    │
└────────────┬───────────────────────────────────┬──────────────────┘
             │                                   │
             ▼                                   ▼
       ┌─────────────────────────────────────────────────┐
       │        Channel Adapter (vernacular-first)        │
       │  AI4Bharat IndicTrans2 + Sarvam Shuka ASR        │
       │  TTS per dialect, gender-matched voice           │
       │  Voice-note → canonical intent                    │
       └──────────────────┬──────────────────────────────┘
                          │
                          ▼
       ┌─────────────────────────────────────────────────┐
       │           SHG Orchestrator Agent                 │
       │  Claude Sonnet 4.6, interleaved thinking         │
       │  Holds SHG state: members, roles, assets, stage  │
       │  Delegates tasks to specialist agents in parallel│
       └──┬──────┬──────┬──────┬──────┬───────────────────┘
          │      │      │      │      │
  ┌───────▼──┐ ┌─▼────┐ ┌▼────┐ ┌▼───┐ ┌▼────────────┐
  │ Operator │ │FSSAI │ │Rev  │ │Qual│ │ Instamart   │
  │ Agent    │ │Comp. │ │Split│ │Audit│ │ Placement  │
  │ (per-SHG │ │Agent │ │Agent│ │Agt  │ │ Negotiator │
  │  anchor) │ │      │ │     │ │     │ │            │
  └─────┬────┘ └──┬───┘ └──┬──┘ └──┬──┘ └──────┬─────┘
        │         │        │      │            │
        └─────────┴────────┼──────┴────────────┘
                           │
                           ▼
          ┌─────────────────────────────────────┐
          │        Shared Knowledge Base         │
          │  Postgres: SHG ledger, member map    │
          │  pgvector: recipe + taste notes      │
          │  Event log: every govt filing,       │
          │  every payout, every audit           │
          └──────────────┬───────────────────────┘
                         │
                         ▼
          ┌─────────────────────────────────────┐
          │          External Integrations       │
          │  FoSCoS (FSSAI portal, RPA + OCR)    │
          │  Udyam registration API              │
          │  GSTN (GSTR-1 filing)                │
          │  Instamart MCP (catalog, orders)     │
          │  UPI (AePS + direct transfer)        │
          │  NRLM SRLM data exchange             │
          │  NABARD PACS linkage                 │
          └─────────────────────────────────────┘
```

### The five specialist agents

**1. Operator Agent (per-SHG anchor).** One long-lived agent per SHG. Holds the relationship. Greets the group in their dialect, remembers Meena didi's name and her daughter's wedding plans, tracks which season the SHG is in (mango pickle vs winter laddoo), and orchestrates the other four agents when a task spans them. This is the only agent the women "meet." Every other agent's output is summarised by the Operator in vernacular voice.

**2. FSSAI Compliance Agent.** Stateless-per-task, stateful-per-SHG. Given a photo of the SHG's products and a Udyam certificate, it:
- Classifies products into FSSAI food category codes (03.03.02 = pickled vegetables; 15.02 = confectionery; 14.01 = spices)
- Determines licence tier (Basic ≤ ₹12L turnover, State ₹12L–₹20Cr, Central > ₹20Cr)
- Pre-fills Form A or Form B on FoSCoS
- Handles the photo/signature upload via RPA with human-in-the-loop for the OTP
- Monitors renewal windows (3 months before expiry, pings Operator)
- Handles the packaging nutrition panel with lab test references

**3. Revenue-Split Agent.** The culturally hardest piece. Indian SHGs have a variety of internal payout conventions that are not legally codified but are socially binding:
- **Capital-labour split (50-50):** when one or two members own the grinder/boiler and the rest do labour
- **Shram-daan proportional (70-30):** where the collective fund gets 70% and individual labour 30%, common in MP and Odisha SHGs
- **Piecework (per-kg):** each woman is paid by output volume, common in papad-making groups
- **Equal-share:** each member gets 1/N, common in smaller tight-knit groups
- **Seasonal-rotation:** different women lead different seasons, she gets a premium

The agent encodes the group's chosen convention at onboarding (confirmed by voice with two independent officers to prevent capture by a dominant member), and on every Instamart settlement, it generates a split table, calls the UPI/AePS integration to disburse to each member's Jan Dhan account, and reads back the split in voice for transparent confirmation at the next weekly meeting.

**4. Quality Audit Agent.** Runs periodic in-the-loop checks. Flags:
- Batch number irregularities (same batch code appearing twice = counterfeit risk)
- Instamart customer reviews with texture/shelf-life complaints
- Shelf-life lab retest windows (every 6 months for fermented products)
- Pre-dispatch photo evidence (the Operator asks for a photo before each batch ships)
Issues are escalated via the Operator ("didi, Indore ke ek customer ne bola pickle mein thoda zyaada namak tha — agla batch check karna hai?").

**5. Instamart Placement Negotiator Agent.** Manages the commercial relationship with Instamart buying. Tracks:
- Placement windows per city (Mumbai festive, Delhi Diwali, Bangalore regional-cuisine pushes)
- Price negotiation using comparable SHG-made products
- Dark-store allocation across pin codes
- Promotional slot pitches (International Women's Day, Navratri, Raksha Bandhan)
- Stock-out prevention by syncing SHG production calendar with Instamart demand forecasts

All five agents run in parallel where possible. When Meena sends a voice note "humara pickle ab ready hai, Indore bhejna hai," the Orchestrator fans out: Quality Audit runs its pre-dispatch checklist, FSSAI checks the batch coding, Instamart Negotiator confirms the inbound slot, Operator updates Meena in Bhili.

---

## MCP tool usage plan

### Swiggy Instamart MCP

| Tool | When called |
|---|---|
| `create_catalog_listing` | First-time product launch — the Negotiator agent writes the SKU |
| `update_catalog_listing` | Seasonal price / description refresh |
| `get_supplier_orders` | Pull incoming orders to forecast production weekly |
| `get_supplier_reviews` | Quality Audit agent pulls customer sentiment |
| `get_settlement_ledger` | Revenue-Split agent pulls weekly to generate member-level payouts |
| `update_stock_availability` | Push OOS flags when a pickle season ends |

### Government + banking tool chain

| System | Use |
|---|---|
| FoSCoS (FSSAI) | FSSAI registration and renewal via RPA + OCR of Form A/B |
| Udyam | MSME registration for GST threshold exemption |
| GSTN | GSTR-1 monthly filing once turnover crosses threshold |
| AePS / UPI | Direct disbursal to Jan Dhan accounts with Aadhaar authentication |
| NRLM SRLM data exchange | Pull SHG member roster with verified Aadhaar hashes |
| NABARD PACS | Trigger a cooperative credit line against confirmed Instamart PO |

### Example chained flow — "FSSAI done + first Instamart listing live"

```
Meena sends voice note: "humein ab Swiggy pe bechna hai, kaise karein?"

1. Operator → detects onboarding intent, greets in Bhili
2. Operator → Orchestrator: begin onboarding playbook
3. FSSAI Compliance Agent (parallel):
   - Asks for 3 photos: product, label, mixing area
   - OCRs Udyam certificate already on file
   - Classifies: "achaar" → FSSAI code 03.03.02
   - Tier: Basic (turnover ₹2.8L < ₹12L)
   - Pre-fills Form A on FoSCoS, asks Operator to collect OTP
4. Revenue-Split Agent (parallel):
   - Reads SHG bylaws on file
   - Surfaces: "your group has 70-30 shram-proportional rule"
   - Confirms by voice with Meena AND one other officer
5. Instamart Placement Negotiator (parallel):
   - Writes SKU: "Jai Bhavani SHG Kachha Aam Achaar 500g"
   - Suggests seasonal launch window: May 15–June 30
   - Proposes ₹165 retail, ₹98 SHG realization
6. Operator → summarises in Bhili voice note:
   "Meena didi, FSSAI ka form bhar diya, aap OTP bhejo.
    Listing taiyaar hai, Swiggy ko ₹98 milenge har 500g pe,
    jisme se 70% grinder ka, 30% sabke shram ka — ek haan bolo
    toh chaalu kar doon"
7. On "haan" → FSSAI submit + create_catalog_listing call
8. 2 days later → listing live notification back via voice
```

This is multi-agent parallelism doing real cultural work that no single-threaded chatbot can do.

---

## The hard parts

### 1. Voice UX for low-literacy users in 12+ languages

**Problem:** Target users speak Bhili, Gondi, Santali, Ho, Mundari, Kui, Kondh, Chhattisgarhi, Marwari, Haryanvi, Telugu, Tamil, Malayalam, Bengali, Odia — not just "Hindi." Off-the-shelf ASR handles maybe four of these.

**Approach:**
- Primary: AI4Bharat IndicTrans2 + IndicASR for 22 scheduled languages
- Fallback: Sarvam Shuka for Hindi-Marathi-Bengali belt
- For truly low-resource dialects (Bhili, Kui): use a cascaded pipeline — local dialect → Hindi via AI4Bharat Bhashini project models → agent
- Critical: gender-matched TTS. Women in these SHGs trust a female voice; a male voice immediately drops completion rates (observed in NRLM digital literacy studies).

### 2. Culturally precise revenue split

**Problem:** A naïve "pro-rata by weight produced" splits the money wrong for 80% of SHGs and will trigger social conflict the first time someone asks "why does Parvati di get more than me?"

**Approach:**
- Bylaws encoding session at onboarding — Operator reads the group's constitution aloud in dialect, both the elected leader AND one randomly-chosen member must confirm
- Any change to split rule requires a quorum voice-confirmation from 3 members on three separate days (prevents capture)
- Every weekly settlement is read back in dialect with member-name-by-member-name breakdown: "Meena didi: ₹340, Parvati didi: ₹280, Sunita didi: ₹190…"
- Audit log is immutable; block coordinator can replay any week on demand

### 3. FSSAI + FoSCoS paperwork orchestration

**Problem:** FoSCoS is a creaky government portal with no API. Uploads fail on image dimension mismatches. Tokens expire mid-session.

**Approach:**
- Playwright-based RPA with resilient retry and screenshot-diff for progress checkpointing
- All document preprocessing (resize to < 200KB, convert to correct aspect ratio) handled client-side in the agent
- OTP is the only human-in-the-loop step; Operator holds the session open while Meena's phone receives OTP and reads it aloud
- Every filing is hashed and stored — if FoSCoS loses the submission (happens ~8% of the time), agent re-files without bothering the SHG

### 4. Money-moving action safety — social stakes

**Problem:** An erroneous disbursal in a 14-woman group is not a refund ticket. It is a village-level social crisis.

**Approach:**
- Two-signature disbursal: elected leader + treasurer both voice-confirm before any split is executed
- Settlement ledger is shown in dialect voice before submission
- Cooling-off: any amount > ₹5,000 waits 24h unless both officers override
- Bank account verification against NRLM SRLM master data before first disbursal

---

## 4-week solo-dev demo plan

### Week 1 — SHG model + voice channel
- [ ] Postgres schema: SHG → members → roles → split rules → Aadhaar hashes
- [ ] Seed 3 realistic SHG profiles from NRLM public data (anonymised)
- [ ] WhatsApp Cloud API webhook + voice-note download
- [ ] AI4Bharat IndicTrans2 connected for Hindi/Marathi/Bhili triad

### Week 2 — Operator + Revenue-Split agents
- [ ] Operator agent with per-SHG memory, Bhili voice greeting
- [ ] Revenue-Split agent with 4 split conventions encoded
- [ ] Mock UPI disbursal flow with simulated settlement ledger
- [ ] Two-signature voice confirmation working

### Week 3 — FSSAI + Instamart Negotiator agents
- [ ] FoSCoS RPA for Form A Basic licence filing
- [ ] Instamart MCP catalog listing creation
- [ ] End-to-end "new pickle SKU goes live" demo (sandbox)
- [ ] Quality Audit agent minimum viable (pre-dispatch photo check)

### Week 4 — Demo video + NABARD/NRLM narrative
- [ ] Video: real SHG woman sends voice note in Bhili, listing goes live in 7 minutes
- [ ] Architecture one-pager for NABARD / NRLM partnerships
- [ ] ESG metrics dashboard (women reached, income unlocked, FSSAI filings completed)

### Stretch (post-acceptance)
- PACS credit-line integration via NABARD
- Multi-SHG consortium listings (Federation-level brands)
- Mandi-price-aware dynamic pricing (chain to Jan Mandi deep-dive #71)
- Instamart "Women-Made" ribbon programme launch

---

## Naming & branding

- **Sahayogi** (सहयोगी) — "companion, co-worker, one who walks alongside." Gendered-feminine in Hindi/Marathi connotation. Not "AI assistant." Not "automation." A sister-figure who helps.
- Tagline candidate: *"Didi, hum aapke saath hain."* ("Didi, we stand with you.")
- Visual: earthy terracotta and mustard, hand-lettered wordmark, no tech chrome.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target SHGs onboarded | 100 in pilot (3 districts × ~33 SHGs) |
| Avg women reached per SHG | 12–14 |
| Avg first-year income unlocked | ₹18K–₹36K per member incremental |
| FSSAI filings automated | 100 Basic licences in pilot |
| Retention hypothesis | D365 ≥ 85% (SHGs are structurally sticky) |
| ESG primary metric | Women-hours of income-generating work created |
| NRLM / NABARD co-funding target | ₹40L pilot budget, 60% from NRLM CSR kitty |

---

## What Swiggy gets from featuring this

- A defensible supply base of women-made regional foods no competitor can replicate without 10 years of community organising
- A direct story for ESG reporting under BRSR and SEBI's sustainability disclosures
- A recruitment story: "Meet the 14 women of Jai Bhavani SHG, now Swiggy's newest supplier partners"
- Government partnership surface (NRLM, NABARD, MoRD) that opens procurement doors
- Tier-3/4 market presence without building physical rural dark-stores

---

## If Swiggy pushes back

**"This is a social-impact project, not a commercial MCP demo."**
→ It is both. Instamart buys SHG-made papad and pickle today at thin margins because onboarding costs are too high relative to volume. Automating onboarding turns a cost centre into a profit centre. NRLM co-funds the agent runtime because their mandate is exactly this.

**"The voice UX across 12 languages is too hard for 4 weeks."**
→ Week 4 demo is Hindi + Bhili + Marathi only. Three languages is enough to prove the architecture; rollout scales one dialect per month post-acceptance with AI4Bharat's existing models.

**"What stops a dominant SHG member from gaming the revenue split?"**
→ The two-signature rule, 3-day cooling period on split-rule changes, and random-member voice confirmation. The agent is aware that a woman under social pressure may say "haan" to avoid conflict — we verify on a different day.

**"How does this compound for Swiggy beyond the pilot?"**
→ Every onboarded SHG produces 3–8 Instamart orders/week forever. 100 SHGs = ~1,500 weekly supplier orders = a line of regional, women-made products at Instamart price-points no national brand can match. It compounds through Federation consortiums — 20 SHGs pooling into one Women-Made brand — which Sahayogi handles automatically.

---

## ESG & partnership surface

This idea is unusual in that the review can be pitched alongside a co-funding narrative:

| Partner | Funding pot | Use |
|---|---|---|
| NRLM (Ministry of Rural Development) | DAY-NRLM budget, CSR kitty | Agent runtime subsidy |
| NABARD | Financial Inclusion Fund | PACS credit-line integration |
| SIDBI | Stand-Up India / MSME schemes | Working capital against confirmed Instamart PO |
| Corporate CSR (mandated 2%) | CSR partners seeking Schedule VII category (ii) | Branded SHG cohorts (e.g., "HUL + Sahayogi: 200 pickle-making SHGs") |

Swiggy does not fund this alone. Sahayogi is a wedge that turns social-sector budgets into Instamart supply.
