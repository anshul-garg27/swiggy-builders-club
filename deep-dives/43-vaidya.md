# 43 — Vaidya: Full Deep Dive

Revolutionary-tier pick. Food-as-clinical-prescription. Not a diet app — a CDSS (clinical decision support system) for India's 277M diabetics + pre-diabetics + PCOS + hypertension + thyroid patients, partnered with RDs and MBBS tele-doctors, compliance-enforced through Swiggy's catalog filter.

---

## The one-sentence pitch

**Vaidya** is a clinical-grade food-prescription agent that reads a user's lab reports (HbA1c, lipid panel, TSH), works with a registered dietitian and an MBBS telemedicine doctor to issue an enforceable diet prescription, and then uses Swiggy Food and Instamart MCP filters to make non-compliant orders structurally impossible.

---

## The 90-second pitch

India has 77 million diabetics, another 200 million pre-diabetics, 20% of adult women with PCOS, 250 million hypertensives, and 42 million people with thyroid disorders. Every one of these conditions is primarily food-managed. Every one of them receives a piece of paper from a doctor saying "eat low-GI" or "cut salt" or "avoid goitrogens", and every one of them orders the same biryani on Swiggy that night because between the prescription and the order there is zero enforcement.

Vaidya closes that loop. A user uploads their most recent lab report (HbA1c, fasting glucose, lipid panel, TSH, or equivalent). OCR extracts values. A registered dietitian on the Vaidya partner network reviews within 24 hours and issues a structured diet prescription (macros, micronutrient targets, prohibited ingredients, glycaemic load caps per meal). An MBBS doctor via Practo / Tata 1mg co-signs where medical liability requires. The prescription is not a PDF — it's a rule object.

From that moment on, every Swiggy order the user places is filtered against the active prescription. Search results hide non-compliant restaurants. Menu items that breach the prescription are greyed out with a one-line explanation ("this dish has 62g carbs; your meal cap is 45g"). Instamart catalog shows compliant staples only; non-compliant items are available only with an explicit override that the doctor sees in the weekly adherence report. Every 4-6 weeks the user does a telemedicine check-in; the doctor adjusts the prescription based on new labs or subjective reports.

This is revolutionary because it is the first time food-commerce is turned into clinical enforcement. Diet apps today are advice. Vaidya is prescription + enforcement + feedback loop. For India, where healthcare access is sparse and medication compliance is weak, the structural enforcement of diet via the platform is the most effective public-health intervention imaginable — and it happens to run through Swiggy.

The regulatory surface is real. DPDP Act 2023 governs health data. The RD (Registered Dietitian) Act governs diet prescription. The Clinical Establishments Act governs telemedicine. Vaidya has a dedicated regulation-agent as part of the team because these cannot be retrofitted.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Vaidya scores |
|---|---|
| MCP composition | ✔ Food + Instamart filtered by clinical rules |
| Agent architecture | ✔ OCR agent + rules engine + catalog filter + telemedicine handoff + adherence + regulation |
| Hard sub-problem | ✔ Lab OCR, clinical rules, DPDP compliance, liability-grade prescription enforcement |
| Specific user | ✔ Indian adult with lab-diagnosed chronic condition, age 35-70 |
| Distribution hypothesis | ✔ Partnership with Practo / Tata 1mg / Apollo / endocrine clinics |
| Compounding usage | ✔ Chronic conditions = lifelong; every meal is a touchpoint |
| India-depth | ✔ Indian diet patterns, regional ingredients, ICMR guidelines |
| Banned-list clean | ✔ Not aggregation, not scraping, not brand-hiding |

Health data is regulated; the regulation-agent is a team member, not an afterthought. That signals the applicant thinks about compliance as engineering, not friction.

---

## Target user (persona)

**"Ramesh Khandelwal, 54, Jaipur"** — diagnosed Type-II diabetic seven years ago. HbA1c 8.4% at last test (target <7%). On metformin 500mg BD and glimepiride 2mg OD. Cardiologist also flagged LDL 148 (target <100). His endocrinologist in Jaipur handed him a printout of "diabetic-friendly foods" at the last visit; Ramesh glanced at it once. He orders from Swiggy 4-5 times a week — mostly parathas, pulao, chhole bhature, the occasional kachori. He knows these aren't ideal. He also knows his glucose will hit 280 two hours later. He's been told, he's tried, he's lapsed, he's tried again. The prescription-food gap is where his HbA1c lives.

Ramesh is exactly who Vaidya is for. He signs up on his daughter's prompt. Uploads his last lab report. Twenty-four hours later a registered dietitian (Dr. Aditi Sharma, RD, Jaipur) reviews, issues a prescription: <130g carbs/day, <45g/meal, GL cap 20 per meal, <5g saturated fat per meal, max 1 starchy carb/meal, min 25g fibre/day, no deep-fried, alcohol limit 0. An endocrinologist co-signs via Practo (15-minute consult, ₹500).

From that moment, Ramesh's Swiggy experience changes. He opens the app to order dinner. Aloo paratha (98g carbs for 2 pieces) shows greyed out with "exceeds carb budget". Chicken tikka masala (38g carbs, 22g protein, 12g sat fat) shows normal — compliant. He orders it. Every 6 weeks Dr. Aditi reviews his adherence data + new HbA1c, tunes the prescription. At month 6 his HbA1c is 7.2%. At month 12 it's 6.6%. That is a clinically significant outcome driven through a commerce product.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      User Channels                            │
│  WhatsApp (primary) │ iOS/Android Swiggy companion tab        │
└───────────────┬──────────────────────────────────────────────┘
                │
                ▼
   ┌──────────────────────────────────────────────┐
   │    Lab Report Intake (OCR + Validation)       │
   │  Nutrient DWS OCR → structured lab values     │
   │  HbA1c · FBS · Lipid · TSH · CBC · LFT · RFT  │
   └────────────────┬─────────────────────────────┘
                    │
                    ▼
   ┌──────────────────────────────────────────────┐
   │  RD Review Queue (human in loop, <24hr SLA)   │
   │  RD reviews OCR values, issues prescription   │
   │  MBBS co-sign via Practo/Tata1mg for liability│
   └────────────────┬─────────────────────────────┘
                    │
                    ▼
   ┌──────────────────────────────────────────────┐
   │       Clinical Prescription (rule object)     │
   │  Macros │ micronutrients │ prohibited         │
   │  ingredients │ per-meal caps │ adherence KPIs │
   └────────────────┬─────────────────────────────┘
                    │
                    ▼
   ┌──────────────────────────────────────────────┐
   │     Catalog Filter Agent (runtime)            │
   │  Sits between user intent and MCP search      │
   │  Hides/greys non-compliant items at source    │
   │  One-line medical explanation on every block  │
   └───────────────────┬──────────────────────────┘
                       │
         ┌─────────────┼─────────────┐
         ▼             ▼             ▼
   ┌──────────┐ ┌────────────┐ ┌──────────────┐
   │ Swiggy   │ │ Swiggy     │ │ Adherence    │
   │ Food MCP │ │ Instamart  │ │ Tracker      │
   │          │ │ MCP        │ │ (every order │
   │          │ │            │ │  vs script)  │
   └──────────┘ └────────────┘ └──────────────┘
                       │
                       ▼
         ┌──────────────────────────────────────┐
         │   Periodic Telemedicine Handoff       │
         │  Every 4-6 weeks: RD call + MBBS       │
         │  Prescription updated based on labs    │
         │  + adherence + subjective report       │
         └──────────────────────────────────────┘
                       │
                       ▼
         ┌──────────────────────────────────────┐
         │   Regulation Agent                    │
         │  DPDP compliance, consent, audit log  │
         │  Escalation on guideline changes       │
         └──────────────────────────────────────┘
```

### Key components

**Lab Report Intake.** OCR via Nutrient DWS — handles lab formats from SRL, Thyrocare, Redcliffe, Apollo Dx, Metropolis, local labs. Extracts structured lab values with reference ranges. Flags uncertainty for human review.

**RD Review Queue.** Human-in-the-loop. Every prescription is reviewed by a Registered Dietitian (RD Act certified) within 24 hours. The RD is licensed in the user's state. Vaidya maintains a vetted RD network of 40-60 professionals. MBBS co-sign via Practo or Tata 1mg telemedicine integrates where medical liability requires (e.g., insulin-dependent diabetes, CKD).

**Clinical Prescription (rule object).** Not a PDF. A structured, versioned object with fields: carb budget (total + per-meal), fat budget, protein floor, sodium cap, fibre floor, prohibited ingredients list, allowed ingredients whitelist (optional), meal timing rules, hydration target, alcohol rules, supplements. Each field carries provenance (RD who authored, date, rationale).

**Catalog Filter Agent.** The Swiggy-surface-facing component. Intercepts every user search and catalog-browse intent. Applies active-prescription constraints to hide or grey non-compliant items. Every hidden item shows a one-line clinical explanation on tap ("82g carbs; exceeds your 45g meal cap"). Override requires explicit user intent + is logged.

**Adherence Tracker.** Every order placed is scored against the active prescription. Monthly adherence score: % compliant orders, avg carb deviation, total sodium. Feeds the RD's check-in review.

**Periodic Telemedicine Handoff.** Every 4-6 weeks the user has a 15-minute telemedicine call with their RD (and MBBS where relevant). Vaidya pre-loads the call with adherence data + latest labs (if user has uploaded) + subjective report. RD updates the prescription live in the call.

**Regulation Agent.** Monitors DPDP Act 2023 compliance (health data is sensitive personal information), RD Act scope boundaries, Clinical Establishments Act for telemedicine. Maintains consent records, audit logs, data retention policies. Auto-flags when a user request exceeds RD scope (e.g., drug adjustment) and routes to MBBS.

---

## MCP tool usage plan

Vaidya's MCP use is filter-centric: every call passes through the prescription rule engine before execution. It's the opposite pattern from most ideas — not composition, but constraint enforcement.

### Swiggy Food MCP

| Tool | When called | Clinical constraint applied |
|---|---|---|
| `search_restaurants` | User searches | Filter by cuisine-compatibility with prescription (e.g., South Indian tiffin for low-GI) |
| `get_restaurant_menu` | User opens restaurant | Per-dish filter: compliant/warn/block with nutrition estimation |
| `update_food_cart` | User adds item | Cart-total validation against per-meal budget |
| `place_food_order` | User confirms | Hard check: cart exceeds budget → block with explanation + one-tap adjust |
| `track_food_order` | Post-order | Nominal |

### Swiggy Instamart MCP

| Tool | When called | Clinical constraint applied |
|---|---|---|
| `search_products` | Grocery search | Filter catalog to compliant staples; non-compliant items require override |
| `update_cart` | Add item | Running nutrition estimate vs weekly prescription targets |
| `checkout` | Confirm cart | Adherence check; log to Adherence Tracker |
| `get_orders` | History lookup | Power the monthly adherence report |

### Example chained flow — Ramesh orders Friday dinner

```
1. Ramesh WhatsApps Vaidya: "dinner order karna hai"
2. Vaidya checks active prescription: Ramesh T2DM, 45g carb cap this meal,
   <5g sat fat, no deep-fried, fibre target today not yet met.
3. Vaidya queries today's adherence: breakfast was compliant (oats upma),
   lunch was 38g carbs. This meal budget intact.
4. Vaidya: "Kya khane ka mann hai?"
5. Ramesh: "Chhole bhature"
6. Vaidya internally runs: chhole bhature typical portion = 85g carbs, 
   28g fat, deep-fried. Violates 3 constraints.
7. Catalog filter triggers refusal with explanation:
   "Ramesh-ji, chhole bhature aaj skip karte hain — 85g carbs, fried. 
    Aapke liye similar taste: 
    (a) chhole + 2 tandoori roti — 44g carbs, compliant
    (b) rajma + brown rice — 42g carbs, high fibre
    (c) grilled paneer tikka + mixed veg — 18g carbs, protein-rich"
8. Ramesh: "Ok option b"
9. Food MCP: search_restaurants(near=jaipur, cuisine="north-indian", 
     filter="rajma,brown-rice,compliant")
10. Returns 4 candidates. Vaidya picks top-rated compliant.
11. Food MCP: place_food_order({restaurant:X, items:[rajma, brown-rice], 
      note="low-oil prep please"})
12. On delivery: adherence tracker logs order. Compliant.
13. Weekly digest to Ramesh: "4/5 meals compliant this week. Carb avg 42g/meal.
     HbA1c check due in 3 weeks — schedule test?"
14. Every 6 weeks: RD review, prescription update.
```

Vaidya converts the user's intent ("chhole bhature") into a clinically-safe substitute without nagging, without moralizing, and without being patronising. The nudge is *in the product surface*, not in a notification.

---

## The hard parts

### 1. Clinical liability

**Problem:** Diet prescription is a regulated activity. The RD Act 2022 (India) scopes diet prescription to licensed RDs. Incorrect prescription could cause hypoglycaemia in a diabetic, liver stress in CKD patient, arrhythmia in electrolyte imbalance. Vaidya is real medicine if it's useful at all.

**Approach:**
- Every prescription authored by a human RD, licensed in the user's state. Zero AI-authored prescriptions. Vaidya's AI supports the RD — it doesn't replace them.
- MBBS co-sign for cases with complex medication interactions (Type-1 diabetes with insulin, CKD stage 3+, post-bariatric, pregnancy-induced diabetes).
- Liability insurance for the RD network. Vaidya funds this as part of partnership.
- User-facing disclaimer + explicit consent at onboarding: "Vaidya supports your dietitian; it does not replace medical judgment. Emergencies — dial 108."
- Clinical audit log: every prescription, every RD review, every override, every outcome is immutably logged for medico-legal review.

### 2. Lab report OCR correctness

**Problem:** Indian lab reports come in 40+ formats. A mis-read HbA1c (reading 5.4 instead of 8.4) leads to under-treatment. A mis-read creatinine leads to dangerous protein recommendations in CKD.

**Approach:**
- Nutrient DWS OCR as primary; extract structured lab values with confidence scores.
- Any value below 0.9 confidence is flagged for RD to manually verify before prescription.
- Every lab value is presented back to the user for confirmation ("your HbA1c was 8.4%, correct?") before the RD reviews.
- Structured lab-value schema with reference-range awareness. Values outside physiological range (e.g., HbA1c <3 or >20) are auto-rejected.

### 3. DPDP Act compliance for health data

**Problem:** India's Digital Personal Data Protection Act 2023 treats health data as sensitive personal data. Mishandling = ₹250 crore fine. Health data cannot be used for ad targeting, cannot be shared outside the prescription flow without consent.

**Approach:**
- Minimal data retention: raw lab reports deleted after RD review; only structured prescription object retained.
- Encrypted at rest (AES-256), encrypted in transit (TLS 1.3), access-logged per query.
- Consent management: granular consent (prescription storage, sharing with doctor, adherence tracking, anonymised research) — each opt-in separately.
- User data rights: export prescription + adherence data as PDF on request, delete all data within 30 days of request (DPDP requirement).
- Zero sharing with Swiggy's advertising or recommendation systems. Clinical data is isolated.

### 4. Adherence without nagging

**Problem:** Medical-compliance apps fail because they nag. Users disable notifications within two weeks. Vaidya must enforce without becoming resented.

**Approach:**
- Friction-based nudging, not notification-based. Non-compliant items are greyed out in the catalog; users who want them must take explicit action. This is structural, not emotional.
- When overridden, the response is factual ("this dish adds ~40g carbs to your daily total") not moralising.
- Positive reinforcement, minimal: weekly digest with trend; no daily scolding.
- User control: turn off enforcement any time. One-tap "take a day off". Vaidya respects autonomy — adherence is the user's choice, supported by structure.

### 5. RD network scaling

**Problem:** India has ~8,000 RDs. Vaidya needs 60-100 in its network to start, eventually 500+. Vetting and onboarding RDs takes time.

**Approach:**
- Partnership with the Indian Dietetic Association (IDA) for RD sourcing + credential verification.
- RD onboarding: 2-week paid pilot; 10 test-user prescription reviews; quality scoring; graduation.
- Per-prescription compensation to RDs (₹300-500 per new prescription, ₹200 per follow-up). Revenue-share on Vaidya subscription.
- Specialty tracks: diabetic-RDs, CKD-RDs, PCOS-RDs, paediatric-RDs. Users matched by condition.

---

## Claude Code Agent Team Architecture

Vaidya is the most regulation-intense idea in the deck. The team includes a dedicated regulation agent because compliance is an engineering property, not a legal afterthought.

### Build-time agents (4 weeks, parallel)

Seven Claude Code subagents working off `spec/vaidya-clinical-contract.md` — the master spec for prescription schema, constraint rules, compliance events, and RD handoff protocol.

| Agent | Role | Output by Week 4 |
|---|---|---|
| **lab-ocr-agent** | Builds lab-report OCR pipeline via Nutrient DWS. Handles 40+ Indian lab formats. Structured lab-value extractor with confidence scoring. | 95%+ accuracy on 200-report validation set; sub-0.9 confidence flags for human review |
| **clinical-rules-engine-agent** | Designs the prescription rule object schema. Builds the runtime constraint engine that evaluates cart items against active prescription. Covers diabetes, PCOS, hypertension, thyroid, CKD. | Rule engine executes 1,000+ dish-vs-prescription checks/sec; complete audit trail |
| **rd-queue-builder** | Builds the RD review interface, review workflow, RD compensation layer, MBBS co-sign hand-off via Practo/Tata 1mg. | Demo RD (paid pilot) reviews real test prescription end-to-end |
| **catalog-filter-agent-builder** | Builds the filter layer that sits between user intent and MCP search/browse. Hides/greys/overrides non-compliant items. | End-to-end: Ramesh searches biryani → gets compliant-highlighted options |
| **adherence-tracker-agent** | Tracks every order vs prescription. Computes adherence KPIs. Generates weekly user digest + monthly RD review packet. | Demo: 4 weeks of synthetic orders produce accurate adherence reports |
| **regulation-agent** | Builds DPDP consent layer, audit logging, data retention automation, scope-boundary checks (RD vs MBBS). Produces compliance artefact ready for DPIA. | Full DPDP compliance checklist; consent flows; 30-day deletion automation |
| **evaluator-agent** | Runs nightly: synthetic user with synthetic labs → synthetic prescription → synthetic order flow. Scores clinical-safety + UX + compliance. Any clinical-safety breach is a blocker. | Weekly quality report; zero clinical-safety regressions by week 4 |

The regulation-agent is unique to Vaidya. It treats compliance as tests, not as external review. Every build produces a compliance report; any regression (a new data-flow that doesn't log consent) fails the build.

### Runtime agents (production)

Vaidya's runtime is per-user (each user has an active prescription state) + shared services (rule engine, catalog filter). The RD is a human-in-the-loop, not an agent, by design.

| Agent | Scope | Responsibilities |
|---|---|---|
| **user-prescription-agent** | One per user | Holds active prescription, prescription history, labs history, adherence state. Exposes prescription object to rule engine. |
| **catalog-filter-agent** | Shared, called per user query | Runs between user intent and MCP call. Applies active prescription to every result. Logs block events. |
| **adherence-agent** | One per user, daily cron | Computes daily adherence score; weekly rollup; monthly RD review packet. |
| **lab-intake-agent** | Spawned per lab upload | OCR, extract, structure, present to user for confirmation, queue for RD. |
| **telemedicine-handoff-agent** | Spawned every 4-6 weeks per user | Pre-loads RD/MBBS consult with adherence + labs + notes. Post-consult, updates prescription object. |
| **escalation-agent** | Shared | Monitors adherence + lab trends. If HbA1c worsening despite adherence, flags RD; if alarming values (hypoglycaemia signs, kidney markers), flags MBBS urgently. |
| **regulation-agent (runtime)** | Shared | Audit log every clinical action, enforce data retention, handle DPDP data-request/delete/export. |
| **evaluator-agent (runtime)** | Shared | Samples 2% of orders, replays through constraint engine, flags any clinical-safety miss. |

**Human-in-the-loop is the feature.** Vaidya does not issue prescriptions. RDs do. Every prescription, every update, every escalation involves a human clinician. This is the regulatory + trust foundation.

### Shared state + handoff protocol

- **State store:** Postgres with strict schema separation: `users` (identity, non-PHI), `clinical_records` (encrypted PHI, access-logged), `prescriptions`, `orders`, `adherence`, `consent_log`, `audit_log`.
- **Encryption:** Clinical records encrypted with per-user keys (envelope encryption via KMS). Even a DB dump leaks nothing actionable.
- **Handoff:** Lab-intake-agent → RD-queue → user-prescription-agent is mediated by signed structured events. Every state transition is signed by the actor (RD's credential, user's consent signature).
- **Audit trail:** Every prescription, every override, every RD action is immutably logged with timestamps, IDs, signatures. Ready for medico-legal review.

### Evaluator/quality loop

Vaidya's evaluator-agent runs the most critical loop of any idea in the deck — clinical safety. Three layers:

1. **Safety regression:** Nightly, synthetic users with synthetic labs (diabetic, CKD, pregnant, elderly, multi-morbid) run through the full flow. Any prescription that violates ICMR guidelines, any order that breaches safety thresholds, any miss of a dangerous interaction is a blocker.
2. **UX regression:** Sampled real flows (anonymised) are re-run in staging; adherence-tracker output is diffed for correctness; catalog-filter output is diffed for compliance decisions.
3. **Compliance regression:** Regulation-agent replays DPDP test suite on every build. Any consent-miss, any PHI leak to non-authorised agent, any retention violation is a blocker.

This three-layer evaluator is what makes clinical-grade software possible at solo-dev scale. It's the Claude-Design generator-evaluator pattern extended into regulated medicine.

---

## Naming & branding

- **Vaidya** (वैद्य) — the Ayurvedic/Sanskrit word for physician, healer. Revered, non-modern, evokes competence without corporate sterility. Works across India's health vocabulary.
- Tagline candidate: *"Har niwala, prescription ke mutabik."* ("Every bite, as per prescription.")
- Alternate: *"Apke doctor ki, aapki thali tak."* ("From your doctor, to your plate.")
- Critical branding note: warm, not sterile. Aspirational, not institutional. Clinical credibility without hospital-waiting-room visual.

---

## Metrics Swiggy will ask about

| Metric | Target (Year 1) |
|---|---|
| Enrolled patients | 10,000 paying by month 12 |
| Prescriptions active | 10,000+ (1:1 with patients) |
| RD network size | 80-120 RDs |
| MBBS co-signs via partners | 40% of new prescriptions |
| D90 retention | ≥75% (chronic conditions = lifelong) |
| Avg adherence score | ≥72% compliant orders |
| Clinically meaningful outcome (HbA1c drop ≥0.8 in 6 months for diabetics) | ≥55% of cohort |
| DPDP compliance incidents | 0 |
| Adverse clinical events | 0 (hard target; any incident is blocker) |

---

## What Swiggy gets from featuring this

- **Regulated-category credibility.** Swiggy enters health-food-commerce with RD-grade partnership, not a macro-tracker toy. This is the kind of product that earns partnerships with NHA, insurance companies, corporate wellness programs.
- **Chronic-patient LTV.** A diabetic patient on Vaidya orders from Swiggy 4-5x/week for years. LTV is 10-20x a typical Swiggy user.
- **Health-outcomes narrative.** A pilot that moves HbA1c by 0.8 points across 5,000 diabetics is a publishable public-health result. Press, policy, partnership — all cascade from clinical outcomes.
- **Insurance partnership path.** Health insurers (Star, Niva Bupa, HDFC Ergo) have active wellness-incentive programs. Vaidya-verified adherence can drive premium discounts; insurers fund user subscriptions.
- **Corporate wellness.** Indian enterprises spend ~₹15K/employee/year on wellness. Vaidya is a pluggable enterprise product.
- **Defensive moat.** Once 10K patients are on Vaidya with years of clinical data + RD relationships, no competitor can replicate without re-doing the RD network + the compliance work + the clinical evidence.

---

## If Swiggy pushes back

**"Too much medical liability. We're a food company."**
→ The liability sits with the RDs and their insurance, not Swiggy. Vaidya is a clinical decision support system with humans-in-loop at every prescription; Swiggy's role is catalog filtering, which is a UX feature, not a medical act. Partnership with Practo / Tata 1mg for MBBS co-sign covers the medical layer. The legal structure puts clinical liability on credentialed professionals; Swiggy is the distribution channel, and the same is true of any diet-app integration Swiggy partners with today.

**"DPDP and health data regulation are a minefield."**
→ Which is exactly why the regulation-agent is a team member from week 1. Every build produces a DPDP compliance report. Consent flows are explicit, granular, revocable. Data residency is India. Retention is minimal. Any health-data flow is encrypted and access-logged. This is how you design for DPDP — as an engineering property, not a legal review.

**"Won't users just override the filter?"**
→ Some will. Occasional override is expected and allowed — it's autonomy-respecting. What matters is: (a) the default behaviour nudges compliance, (b) overrides are logged and visible to the RD for the next review, (c) adherence is the measured outcome, not perfection. 72% adherence beats 0% adherence, which is what the status quo delivers.

**"How do you sign up RDs at scale?"**
→ Partnership with the Indian Dietetic Association. 60-RD pilot by month 3 is achievable via direct outreach; IDA + LinkedIn + Practo-RD-network sourcing. Per-prescription compensation makes Vaidya the highest-paying per-hour RD opportunity in most cities. RDs come for the economics, stay for the clinical outcomes.

**"Clinical outcomes take years to prove. The 4-week demo won't show them."**
→ Correct — week-4 demo shows the *mechanism*: upload lab → RD prescription → compliant search → adherence digest. Clinical outcomes (HbA1c improvement) follow at month 6. The demo's weight is "this is the first time a commerce platform has been surgically tied to clinical prescription." Swiggy gets to announce a pilot; outcomes land post-pilot.

**"Scope is enormous. One person can't ship OCR + rule engine + RD workflow + regulation in 4 weeks."**
→ The Claude Code agent team is how. Seven parallel build agents covering OCR, rules engine, RD queue, catalog filter, adherence, regulation, and evaluator. The regulation-agent runs compliance as tests from day 1. This is the Anthropic Applied AI pattern: parallelism on the build, quality loop on the review. A solo dev could not ship Vaidya in 4 weeks. A solo dev with an agent team ships the demo in 4 weeks and the production rollout in 6 months.
