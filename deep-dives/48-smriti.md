# 48 — Smriti: Full Deep Dive

The Digital Personal Data Protection Act 2023 changed the rules and nobody in Indian commerce has re-designed around them yet. The law says a user's data is the user's — to view, grant, revoke, delete, port. Every food-tech platform today operates as if nothing changed: they still hold the user's memory, and they still treat the user's preference history as a platform asset. Smriti is what happens when you take the DPDP Act seriously and build a primitive from it.

Critical framing note: Smriti is **user-created memory that the user grants to Swiggy**, not cross-platform data extraction. It is the opposite of aggregation. The user authors their own commerce memory; Swiggy is a consenting reader, not a data owner.

---

## The one-sentence pitch

**Smriti** is a user-owned portable commerce memory — dietary rules, allergies, favorite cuisines, household composition, fasting calendar, taste history — that lives in a user-controlled graph, which the user authors and to which Swiggy gains selective read access only at the user's explicit grant, turning Swiggy from a memory-thief into a memory-issuer and aligning Indian commerce with the DPDP Act 2023.

---

## The 90-second pitch

Every Swiggy user has, over 4-8 years of ordering, accumulated a private memory graph: "I'm vegetarian but my husband isn't," "my daughter is allergic to peanuts," "I observe Ekadashi twice a month," "my go-to rainy-day comfort food is khichdi," "my in-laws visit every second Saturday." This memory exists — fragmented across the user's order history, their private WhatsApp notes, and the thousands of micro-decisions they've made over years. Today it is implicitly stored in Swiggy's order history database, but the user does not experience it as memory. It is not exportable. It is not editable. It is not portable. It is invisible to the user until it shapes a recommendation they can neither trace nor control.

The DPDP Act 2023 says this must change. Users have the right to view, port, and delete their personal data. Smriti takes the law as an opportunity, not a compliance tax. It flips the polarity: the user builds a **Smriti vault** — an explicit, user-curated memory graph — and grants Swiggy read-access on fields the user chooses. The user can see their vault, edit it ("remove the 2021 biryani phase"), port it out, delete it entirely. Swiggy reads from the vault but does not own it. Other platforms, when the user chooses, can also read the vault — but only with the user's grant, on the user's terms.

The difference is not just legal. It is emotional. The user goes from "Swiggy knows things about me I didn't tell it" to "Swiggy knows things about me I told it, and I can change them anytime." That is the DPDP promise. Smriti is the product that keeps it.

Revolutionary because the data-sovereignty primitive for Indian commerce does not exist today, and the platform that ships it first becomes the platform users trust. Swiggy as the memory-issuer — not the memory-thief — is a brand-defining move.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Smriti scores |
|---|---|
| MCP composition | ✔ Food + Instamart + Dineout, each reading the same user-owned graph |
| Agent architecture | ✔ Multi-agent: vault + consent manager + Swiggy-access granter + compliance |
| Hard sub-problem | ✔ User-owned graph + consent protocol + DPDP audit trail + UX that makes this legible |
| Specific user | ✔ Privacy-aware urban users, DPDP-awakened regulators, every user over time |
| Distribution hypothesis | ✔ Marketed as "your Swiggy, your data, your control" — defensive moat |
| Compounding usage | ✔ Memory compounds faster when user edits it; DPDP-compliant retention |
| India-depth | ✔ DPDP Act 2023 is India-specific; India's data law is the most modern in Asia |
| Banned-list clean | ✔ Explicitly NOT cross-platform aggregation — user's own memory only |

Scored 21/25. Weakest axis: distribution (requires education on what Smriti *is*). Strongest axis: strategic positioning — Swiggy shipping Smriti positions it as the DPDP-native commerce platform at precisely the moment DPDP enforcement begins.

---

## Target user (persona)

**Primary — "Rohan, 34, Gurgaon, product manager at a B2B SaaS."** He uses Swiggy 4x a week. He is the kind of user who reads privacy policies. In the last year he has: deleted his WhatsApp history twice, migrated from Gmail to ProtonMail, installed a password manager, and started paying for 1Password Families. He is a DPDP-awakened user. When DPDP enforcement lands in 2026, he will be among the first 10 million Indians who actively audit what platforms hold about them.

Rohan doesn't want Swiggy to delete his memory — he wants to *see* it, *own* it, and *port* it if he ever switches. Smriti gives him that. His Smriti vault lists: "vegetarian Mon-Fri; allergic to mushrooms; household = 2 adults; hates coriander; favorite cuisines South Indian + Bengali; fasting calendar: none." He can edit it. He grants Swiggy read-access to `diet`, `allergens`, `household_composition`, `cuisine_preferences`, `calendar` — not to `order_history_raw` unless he opts in.

**Secondary — the DPDP regulator.** When Smriti ships, Swiggy has the only DPDP-native commerce architecture in India. Regulators notice. Regulators reward.

**Tertiary — privacy-sceptical users.** Smriti's exit ramp is as clear as its entry. Delete-vault is one tap. Every field has a clear-purpose line. This builds trust even for users who don't use the advanced features.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                  User Surfaces                                    │
│  Smriti.app (vault console)    Swiggy app (inline consent UX)    │
│  WhatsApp ("show my Smriti")   Monthly transparency email         │
└──────────────────────────────┬───────────────────────────────────┘
                               │
                               ▼
       ┌──────────────────────────────────────────────────────┐
       │     User-Memory Vault Agent                           │
       │  User-owned graph (pgvector + Postgres)               │
       │  Schema: canonical Smriti ontology (v1)               │
       │  CRUD by user; read-only by consumers under grant     │
       └───────────────────────┬──────────────────────────────┘
                               │
                               ▼
       ┌──────────────────────────────────────────────────────┐
       │     Consent-Management Agent                          │
       │  Grants, scopes, TTLs, revocation                     │
       │  Per-field + per-reader + per-purpose                 │
       │  Full audit trail (append-only)                       │
       └───────────────────────┬──────────────────────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          ▼                    ▼                    ▼
┌─────────────────┐  ┌──────────────────┐  ┌─────────────────┐
│ Swiggy-Access   │  │ Other-Platform   │  │ DPDP Compliance │
│ Granting Agent  │  │ Integration      │  │ Agent           │
│ (Food/IM/Dine   │  │ (reference only) │  │                 │
│  receive grant) │  │                  │  │                 │
└─────────────────┘  └──────────────────┘  └─────────────────┘
```

### Key components

**User-Memory Vault Agent.** The heart of the system. Each user's memory is a graph (pgvector for embeddings + Postgres for structured facts) keyed to the user's account. The user authors the vault through:

- Onboarding conversation ("tell me about your household and food rules" — 3-5 turns)
- Import from Swiggy order-history (user's own data pulled back with consent — a derived Smriti suggestion the user accepts/edits/rejects)
- Ongoing edits (a WhatsApp message "I went pescatarian last month" updates the vault)

The vault is a set of structured nodes and relationships:

```
{household} — {has_member} → {member: Rohan} — {diet: vegetarian_weekday} → {exceptions: weekend}
{household} — {has_member} → {member: Priya} — {allergic_to: mushroom}
{household} — {observes_calendar} → {calendar: Ekadashi} → {active: false}
{user} — {prefers_cuisine} → {South_Indian: score=0.9, Bengali: 0.75, ...}
```

The user sees a visual graph + text-editable form.

**Consent-Management Agent.** The DPDP-defining layer. Every reader (Swiggy Food, Swiggy Instamart, Swiggy Dineout, or — in the reference integration — a hypothetical third-party reader) must hold a signed grant to read a specific field for a specific purpose. Grants have TTL (default 90 days). Revocation is one tap and propagates instantly. Every read is logged. The user's monthly transparency email lists every read in the last 30 days.

Grant structure:

```
{
  user: user_7291,
  reader: "swiggy.food.mcp",
  fields: ["diet", "allergens", "cuisine_preferences"],
  purpose: "personalised restaurant recommendation",
  granted_at: "2026-03-14T...",
  expires_at: "2026-06-14T...",
  revocable: true,
  auditable: true
}
```

**Swiggy-Access Granting Agent.** When a Swiggy MCP call happens, this agent resolves the grant, pulls the allowed fields, and passes them as context into the MCP call. Swiggy's MCP servers themselves don't need to know Smriti exists — the agent presents memory as part of the user context. This is the clean integration path: zero MCP-server changes, full user-control.

**Other-Platform Integration (reference only).** Smriti's design is platform-agnostic — a user could grant Apollo Pharmacy Smriti access for the same dietary rules, or grant a doctor-booking app access to household composition. This is part of Smriti's long-term architectural value. **Critical framing: Swiggy does not receive other platforms' data through Smriti. Smriti is the user's memory. Swiggy reads it under grant. Other platforms read it under separate grants the user controls.** Swiggy is a consumer of Smriti, not a cross-platform data-extractor. The reference integration is shown in documentation but never active in the Builders Club demo — it is the long-term platform narrative, not a day-one feature.

**DPDP Compliance Agent.** Runs continuously to ensure:

- Every field has a declared purpose (DPDP §6 requirement).
- Every grant has a revocation surface (DPDP §13 right-to-withdraw).
- Every read is auditable (DPDP §17 accountability).
- Data retention clocks are enforced (DPDP §8 storage limitation — the agent auto-expires fields past declared retention).
- User's delete-all request is executed across the vault + downstream Swiggy caches within 72 hours (DPDP §12).

### Shared state

- `smriti.users.{user_id}.graph` — the user's canonical memory graph.
- `smriti.users.{user_id}.grants` — active grants, scopes, TTLs.
- `smriti.audit_log` — append-only read/write audit log (DPDP requirement).
- `smriti.schema.v1` — the canonical ontology versioned and public.

---

## Claude Code Agent Team Architecture

Smriti is a data-sovereignty primitive. The architecture is clean; the difficulty is in the UX of consent and the discipline of DPDP compliance. Claude Code agent teams are how it gets built carefully.

### Build-time agents (4-week sprint)

| Build agent | Role | Sprint ownership |
|---|---|---|
| **Planner** | Writes sprint contracts + Smriti ontology v1 + DPDP compliance mapping. Opus 4.7. | Week 0 |
| **Vault Generator** | Ships pgvector + Postgres schema; CRUD API; Smriti.app console (user-facing). | Week 1 |
| **Ontology Generator** | Produces the Smriti v1 schema — canonical fields, purposes, sensitivity labels. Treated as API specification, reviewed by legal. | Week 1 |
| **Consent-Management Generator** | Ships grant/revoke primitives + audit log + TTL enforcement. | Week 2 |
| **Swiggy-Access Generator** | Weaves the granting agent into Swiggy Food/Instamart/Dineout MCP flows (all three servers; shows full chain). | Week 2-3 |
| **Onboarding Conversation Generator** | Ships the 3-5-turn WhatsApp onboarding that builds the user's first vault. Sonnet 4.6 — natural, warm, non-surveillance-feeling. | Week 3 |
| **Transparency Generator** | Monthly email + in-console dashboard of every read, every grant, every edit. | Week 3 |
| **DPDP Compliance Generator** | Builds the continuous compliance loop — retention auto-expiry, delete-all propagation, audit-log integrity. | Week 3-4 |
| **Evaluator** | Grades every sprint. Special dimension: "does the user feel in control?" tested via real-user tasks. Opus 4.7. | Every sprint |
| **Legal / DPDP Reviewer** | Special role — reviews every commit touching consent, grant scope, or audit behaviour. Explicit checklist against DPDP Act §§5-17. | Every sprint |
| **Security / Crypto Reviewer** | Reviews vault encryption at rest + in transit; signed-grant integrity; no PII in logs. | Every sprint |

### Runtime agents (in-production)

Smriti is consent-heavy, write-light. Most work is reads under grant.

| Runtime agent | Model | Notes |
|---|---|---|
| Vault Agent | Haiku 4.5 | CRUD is deterministic; LLM used only for conversational edits |
| Consent-Management | Haiku 4.5 | Deterministic grant/revoke |
| Swiggy-Access Granting | Haiku 4.5 | Fast path — grant-lookup + field-resolution, no reasoning |
| Onboarding Conversation | Sonnet 4.6 | Natural warmth in 3-5 turns; most-visible surface |
| Transparency / Monthly Digest | Sonnet 4.6 | Summarises audit log in plain language for the user |
| DPDP Compliance | Opus 4.7 | Periodic audit — uses its reasoning depth to catch subtle compliance drift |

### Shared state

- `smriti.vault.{user}` — user's graph (Postgres + pgvector).
- `smriti.grants.{user}` — consent grants.
- `smriti.audit.{user}` — append-only read/write log (retained 7 years per DPDP).
- `smriti.schema.canonical` — public ontology.

### Evaluator loop

Three dimensions:

1. **User control feel** — tested with real users performing tasks ("remove your peanut allergy," "show everything Swiggy read last week"). Target: task completion ≥ 95%, "I feel in control" ≥ 4.3/5.
2. **DPDP compliance correctness** — automated tests against every DPDP section. 100% pass gate for every deploy.
3. **Functional utility** — does the vault actually improve Swiggy recommendations? A/B test: users with Smriti granted vs ungranted. Target: +12% D30 retention, +15% satisfaction on recommendations.

---

## MCP tool usage plan

Smriti's MCP role is as context-enricher, not a direct tool-caller. The Swiggy MCP servers remain authoritative for commerce; Smriti decorates the call with user-permitted context.

### Swiggy Food MCP

| Tool | Smriti enrichment |
|---|---|
| `search_restaurants` | Adds `diet`, `cuisine_preferences` to query context if granted |
| `get_restaurant_menu` | Filters client-side for allergens if granted |
| `place_food_order` | Grant check — confirms user's delivery-address field is still live |

### Swiggy Instamart MCP

| Tool | Smriti enrichment |
|---|---|
| `search_products` | Adds household_composition to quantity defaults |
| `update_cart` | Filters out known-allergen SKUs if granted |

### Swiggy Dineout MCP

| Tool | Smriti enrichment |
|---|---|
| `search_restaurants_dineout` | Filters for cuisine_preferences |
| `book_table` | Uses household_composition for default party size |

### Example end-to-end flow: user-granted Swiggy read

```
1. Rohan opens WhatsApp: "dinner plan karo"
2. Swiggy-Access Granting Agent queries Consent Manager
3. Active grants: {diet, allergens, cuisine_preferences} → YES
4. Agent calls Food MCP search_restaurants with decorated context
5. MCP returns candidates filtered by Smriti constraints
6. Swiggy confirms order; grant-check on delivery_address (still valid)
7. Order placed
8. Audit log records: "swiggy.food.mcp read diet,allergens,cuisine_preferences for
   purpose personalised_recommendation at 2026-04-18T19:42Z"
9. End of month: Rohan's transparency email lists all 47 Swiggy reads from April
```

---

## The hard parts

### 1. Framing — not aggregation

**Problem:** "User-owned memory that multiple platforms can read" sounds like aggregation. It is not — it is the user's own memory, authored by the user, granted selectively. But the framing must be airtight because Swiggy's banned list is aggregation.

**Approach:**

- Smriti is always **user-authored**. The vault exists only because the user built it. Swiggy does not write to it.
- Other-platform integration is **reference-only** in the demo. Builders Club submission shows Swiggy reading the user's own memory. Cross-platform is future narrative, never day-one.
- Every communication frames Smriti as "your memory you grant to Swiggy," never as "one memory across platforms."
- Swiggy is the **memory-issuer, not memory-thief** — this reframes the Swiggy-Smriti relationship as user-protective.

### 2. User-visible consent UX without cognitive burden

**Problem:** Granular consent is DPDP-correct but UX-bad. Users don't want 14 toggles.

**Approach:** Smart defaults + tiered consent. Tier 1 (default): grant Swiggy the five "core" fields (diet, allergens, cuisine, household, calendar). Tier 2 (explicit opt-in): order-history-raw, location-history. Tier 3 (per-request): anything unusual, with clear purpose.

### 3. DPDP delete-propagation

**Problem:** When a user hits "delete all," Smriti must delete the vault — but Swiggy's order-history database is separate and Swiggy has legitimate reasons to retain some order data (tax, dispute resolution). The delete-all must be scoped.

**Approach:** Smriti's delete-all deletes (a) the vault entirely, (b) all grants, (c) all Smriti-derived inferences in Swiggy's caches. It does not delete Swiggy's raw order history because that's a legal-retention category outside Smriti's scope — but the user's view of Smriti-derived personalisation goes to zero. The user sees a clear explanation: "your Smriti is gone; Swiggy still retains transactional records per tax law, which you can request separately under DPDP §12 data-deletion."

### 4. Vault ontology that survives

**Problem:** A rigid schema breaks; a loose schema is meaningless. The v1 ontology has to be expressive enough for 80% of users without bloating.

**Approach:** Ontology designed iteratively with real users. v1 covers: diet, allergens, household composition, cuisine preferences, fasting calendar, taste embeddings, delivery addresses. Versioned — v2 adds fields based on adoption data. Legal-reviewed before ship.

### 5. Onboarding that doesn't feel surveillance-y

**Problem:** "Tell us about your family" from a food app could feel creepy.

**Approach:** Warm, conversational WhatsApp onboarding (Sarvam voice optional). Every question has a "why we ask" one-liner ("to filter out your allergens — we never share this"). First vault is 5 fields in 3 minutes. Extended vault is user-pulled, not agent-pushed.

---

## 4-week Claude Code build timeline

### Week 1 — Vault + Ontology
- Planner writes sprint contracts + DPDP mapping
- Vault Generator ships Postgres + pgvector + CRUD + Smriti.app console
- Ontology Generator produces v1 schema — legal-reviewed before sprint 2
- Security Reviewer sets encryption-at-rest policy

### Week 2 — Consent Management + Swiggy Integration
- Consent-Management Generator: grants, revocations, TTLs, audit log
- Swiggy-Access Generator: weaves into all three Swiggy MCPs
- Legal / DPDP Reviewer runs compliance-checklist audit

### Week 3 — Onboarding + Transparency
- Onboarding Conversation Generator: 3-5 turn WhatsApp build-my-vault
- Transparency Generator: monthly digest + real-time audit view
- DPDP Compliance Generator: continuous compliance loop + delete-propagation

### Week 4 — Demo + Eval
- Live user testing with 20 real users — measure "I feel in control" score
- Demo capture: Rohan builds vault → grants Swiggy → sees his vault shape his dinner plan → revokes one field → sees Swiggy behave differently
- Evaluator runs full-dimension scorecard

### Stretch (post-acceptance)
- Voice-driven vault edits (Sarvam ASR)
- Import-from-Swiggy-order-history as a one-tap Smriti-seed
- Reference integration documentation for other DPDP-compliant readers (without day-one activation)
- DPDP-native data portability export — JSON-LD bundle the user can take anywhere

---

## Naming & branding

- **Smriti** (स्मृति) — "memory" in Sanskrit, Hindi, most Indian languages. Has a sacred-text connotation (Smṛti is remembered scripture) — subtly powerful. Warm, cultural, intentionally non-tech.
- Tagline: *"Aapki yaadein, aapke paas."* ("Your memories, with you.")
- Visual: vault-like, calm, user-in-control iconography. The opposite of a "data-driven" aesthetic.

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target vault-active users by Month 3 | 25,000 — DPDP-awakened early-adopter cohort |
| Field-level grant coverage | 72% of users grant all 5 core fields; 28% grant a subset |
| Monthly transparency-email open rate | Target 55% (privacy-curious users engage) |
| Recommendation-utility lift (granted vs ungranted) | +12% D30 retention, +15% CSAT on recommendations |
| DPDP-enforcement-cycle readiness | 100% compliant by DPDP enforcement date |
| Monetisation intent | Zero direct monetisation. Strategic positioning. |

---

## What Swiggy gets from featuring this

- A DPDP-native positioning no Indian commerce platform has.
- A trust narrative — "Swiggy gives you your memory back" — that becomes a brand anchor.
- Regulatory goodwill during DPDP enforcement — Swiggy as the co-operative partner, not the target.
- A technical primitive other Saathis (see deep-dive 45) can read from — Smriti becomes the memory layer for the entire Swiggy agent ecosystem.
- A demo reel: user builds vault in 3 minutes, sees it shape their dinner plan, one-taps revoke and sees the system comply instantly.

---

## If Swiggy pushes back

**"This sounds like aggregation across platforms."**
→ It is not. Smriti is user-authored memory that Swiggy reads under grant. Other platforms reading Smriti — if ever — do so under separate grants the user controls. Swiggy never receives another platform's data through Smriti. Swiggy is the memory-issuer, not the memory-thief. We are happy to remove other-platform reference entirely from the v1 pitch and focus on Swiggy-only.

**"DPDP is compliance, not product. Why invest in product?"**
→ Because the first platform that ships DPDP as product — not compliance — becomes the trusted-commerce platform of 2026-2030. Competitors will catch up on compliance; the brand-trust moat compounds.

**"Won't giving users the delete button hurt retention?"**
→ It does the opposite. Users who feel in control of their data are more loyal, not less. Privacy-by-design is a retention lever, not a churn lever. We can A/B this in the demo.

**"Why is this a Builders Club project, not a core Swiggy product initiative?"**
→ It should be both. Builders Club is where the primitive is prototyped and proven in 4 weeks. Core-Swiggy takes it to production. The prototype's job is to accelerate the conversation — to make "do we do this" a yes decision Swiggy can hit Q3 2026.

**"What's the hard engineering — ontology is just a schema."**
→ The engineering is (a) the consent graph + audit log that survives adversarial inspection, (b) delete-propagation across a commerce platform with legitimate retention needs, (c) the onboarding UX that produces a useful vault in 3 minutes without feeling surveillance-y, (d) the inter-agent grant protocol that scales to 100+ specialist agents (see Saathi, deep-dive 45). None of this is "just a schema."
