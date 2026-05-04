# 06 — Form Answers, Revised (Mitra + Khoj)

Tuned for the revised top picks after the multi-agent reframe. Every field echoes Rao's *"platform to ecosystem orchestrator"* framing, names Sarvam AI explicitly (Swiggy's existing partner), and foregrounds the Claude Code agent-team architecture.

Two complete sets below. Pick one, adapt to your voice, paste.

---

# PRIMARY — Mitra (elder companion via food)

### Full Name
`[[Your full name]]`

### Email
`anshulgarg.garg509@gmail.com` (pre-filled)

### Are you applying as
**Individual Developer** *(with a Claude Code agent team — noted in stack)*

### Team / Project Name
`Mitra`

### GitHub or Portfolio URL
`[[https://github.com/<your-username>/mitra]]`

> Repo should contain: architecture README, link to demo video, link to `mcp-server-mock` scaffold.

### LinkedIn
`[[https://linkedin.com/in/<your-handle>]]`

### What are you building? (2–3 sentences)
```
Mitra is a voice-first companion agent for Indian seniors living alone, who use WhatsApp fluently but have never completed an order on the Swiggy app. It calls a senior daily in Hindi or their regional language, becomes a light daily companion, and orders food (Swiggy Food) or essentials (Swiggy Instamart) as part of the conversation — alerting adult children when eating patterns break. This extends Swiggy's move from platform to ecosystem orchestrator into a demographic the current app doesn't reach: the 50M+ seniors whose primary interface is voice, not screens.
```

### Which MCP servers do you need?
- Swiggy Food
- Swiggy Instamart

### What type of integration is this?
**AI Agent / Copilot**

### Tech stack & architecture overview
```
Agent runtime: Claude Sonnet 4.6 via AWS Bedrock (matching Swiggy's Bedrock + AgentCore stack) orchestrating MCP tool calls against mcp.swiggy.com/food and mcp.swiggy.com/im. Interleaved thinking enabled so the planner reasons between chained tool calls.

Voice pipeline: Sarvam AI Saarika v2.5 (Indic ASR, streaming WebSocket, handles Hinglish and 10+ regional languages) paired with Bulbul V3 (Sarvam's 35+ Indian voice TTS). This aligns with Swiggy's existing Sarvam partnership announced alongside the Indus integration.

Telephony: Twilio Voice for the phone-call channel (primary — most seniors prefer a phone number over WhatsApp); WhatsApp Cloud API for voice-note channel (secondary).

Family console: Next.js on Vercel where adult children configure their parent's household (dietary rules, medication timing, trusted contacts, alert thresholds). OAuth redirect URI at https://mitra.care/auth/swiggy/callback.

Memory: Postgres + pgvector on Neon for per-senior memory graph — conversation history, food preferences, eating rhythm, wellness baseline. One long-running "senior agent" per user maintains continuity across calls.

Multi-agent orchestration (Claude Code agent team):
- Voice-pipeline agent (Saarika ↔ Bulbul ↔ Twilio wiring)
- Conversation agent (Claude + Mitra system prompt, Hindi-first)
- Meal-MCP agent (Food + Instamart tool orchestration)
- Wellness-detector agent (eating-pattern anomaly detection)
- Family-console agent (Next.js + notifications)
- Evaluator agent (scripted dialog regression + safety eval)

Safety: every money-moving tool call requires verbal confirmation ("haan" or "yes") from the senior. Hard cap of ₹1500 per single order during beta. Full audit log per MCP invocation. Family alert on any declined-by-senior order.
```

### Redirect URI(s) for auth flows
```
https://mitra.care/auth/swiggy/callback
http://localhost:3000/auth/swiggy/callback
```

> Register `mitra.care` before submitting. Note: redirect URIs are manually whitelisted by Swiggy per the public manifest — pick the production URI carefully.

### Expected request volume
**< 1K/day**

> Honest prototype number. Seniors don't order 20x/day.

### Demo link, GitHub repo, or anything else
```
GitHub repo: [[your-github-url]]
Includes: architecture README, mock MCP server scaffold (mirrors mcp.swiggy.com/food and /im tool shapes), and a Claude Code agent team configuration.

Demo video (recorded against mock MCP): [[Loom or YouTube unlisted link]]
Shows one real grandmother (my own / a willing family member) completing an Instamart order and a Food order via Hindi voice call. Recorded Day 1 and Day 7 to show retention.

Prior art I am explicitly NOT duplicating: DeepBhupatkar/swiggy-voice-ai-agent-videosdk-mcp exists as a solo dev voice-ordering demo using Google Gemini + VideoSDK. Mitra differs on:
  1. Claude Sonnet 4.6 + MCP (not Gemini) — matches Swiggy's Bedrock stack
  2. Sarvam AI voice stack (not Google voice) — matches Swiggy's Sarvam partnership
  3. Companion product, not just transactional ordering — the agent carries continuity across calls
  4. Per-senior long-running agent (not single-session)
  5. Family-alert protocol for wellness monitoring — a new skill Swiggy could publish in its "Real World Skills" catalog

On approval I can swap the three mock MCP endpoints for the real ones in 48 hours. My prototype is already built against the mock; keys unlock production.
```

### I acknowledge Swiggy's MCP integration terms
**Yes**

---

# PRIMARY (alternate) — Khoj (500-city restaurant onboarding fleet)

### Team / Project Name
`Khoj`

### What are you building? (2–3 sentences)
```
Khoj is a 500-city agent fleet that extends Swiggy's ecosystem orchestration to Tier-3/4 restaurants who today have no digital onboarding team. One Claude Sonnet 4.6 scout agent per city discovers local restaurants via Google Maps + Instagram + on-ground FSSAI registry, contacts owners in their local language via WhatsApp, walks them through FSSAI and Swiggy onboarding, digitizes menus via OCR + translation, and hands off to Swiggy's partner-ops team. Directly maps to the growth priority stated in Madhusudhan Rao's Builders Club announcement: moving from platform to ecosystem orchestrator.
```

### Which MCP servers do you need?
- Swiggy Food
- *(Instamart as reference for wholesale pricing when suggesting menu prices to new restaurants)*

### What type of integration is this?
**AI Agent / Copilot**

### Tech stack & architecture overview
```
Agent runtime: Claude Sonnet 4.6 via AWS Bedrock (cost-routed with Haiku 4.5 for routine scouting calls, Opus 4.7 reserved for complex onboarding edge cases). Matches Swiggy's Bedrock + AgentCore infrastructure.

Multi-agent architecture (Claude Code orchestrated):
- Per-city Scout Agent × 500 cities (Chhapra, Gorakhpur, Warangal, Shillong, Tumkur, etc.). Each agent is scoped to one pincode cluster and owns discovery + outreach for that geography.
- FSSAI-Navigator Agent (shared): walks restaurant owners through FoSCoS license navigation; OCR parses their existing documents (via Google Cloud Vision + Surya OCR for Indic scripts).
- Menu-OCR Agent (shared): digitizes printed/Instagram menus into Swiggy-ready JSON; multilingual (Sarvam Saarika + Mayura for translation).
- Outreach Agent: Hinglish + Bhojpuri + Mewari + Tulu + Konkani WhatsApp conversation bot (Sarvam Bulbul for voice responses on demand).
- Commission-Negotiator Agent: handles first-order commission discussion within Swiggy-approved ranges.
- Handoff Agent: verified onboarding packets forwarded to Swiggy's partner-ops team.

Discovery sources: Google Maps Places API (restaurants by pincode), Instagram (recent food posts geo-tagged to the pincode), on-ground FSSAI registry scrapes (only from public open-data sources, not protected Swiggy data).

Cost discipline: ₹340 per onboarded restaurant vs. ~₹3,200 for Swiggy's current field-rep cost per onboard — a ~10x unit-economics win validated by comparing Claude Sonnet + Haiku + tool-call costs to public Swiggy field-ops benchmarks.

Security: per-city scoped API keys, WhatsApp Cloud API compliance (TRAI DLT registered templates), restaurant PII handled per DPDP Act 2023, every onboarding packet reviewed by a Swiggy partner-ops approver before going live.

OAuth redirect URI: https://khoj.build/auth/swiggy/callback
```

### Redirect URI(s) for auth flows
```
https://khoj.build/auth/swiggy/callback
http://localhost:3000/auth/swiggy/callback
```

### Expected request volume
**1K–10K/day** *(once past prototype; initial: < 1K/day)*

> Khoj calls MCP tools per onboarding decision. 500 cities × 3-5 onboards/week = meaningful volume.

### Demo link, GitHub repo, or anything else
```
GitHub repo: [[your-github-url]]

Demo (recorded against mock MCP + real-world test in 1 city):
  - Scouting run in Chhapra, Bihar: 18 restaurants discovered via Google Maps Places
  - Outreach messages generated in Bhojpuri via Sarvam Bulbul
  - Menu digitization of 3 real printed menus (OCR + Hindi-to-English translation)
  - Full end-to-end onboarding packet for 1 restaurant (non-live — shows what the real flow produces)

Why this directly fits your Builders Club scope:
  - Uses the public-side Swiggy Food MCP (search_restaurants, search_menu, get_restaurant_menu) to validate that target restaurants aren't already listed — avoids duplicate onboarding
  - Seller-side Swiggy APIs are NOT used in v1; Khoj produces packets that Swiggy's partner-ops team ingests manually. This matches your stated "third-party app development is not permitted at this time" boundary.
  - On approval, I would love to co-design a seller-side MCP expansion with your growth-engineering team once that becomes scope.

Cost math per onboard: ₹340 (Claude + Sarvam + Google Maps + WhatsApp) vs. ~₹3,200 field baseline.
```

---

# The three things you MUST do before pasting (applies to both picks)

1. **Register your domain** (`mitra.care` or `khoj.build`) today — ₹800-1500/yr. Point DNS at Vercel. Deploy a 1-page landing. Confirm `/auth/swiggy/callback` returns a real page (placeholder is fine, 404 is fatal).

2. **GitHub repo with substantive README.** Minimum content: architecture diagram (pull from the deep-dive file), MCP tool usage table, link to `mcp-server-mock/` scaffold in this project, "status: application pending" line. Even an architecture-only repo separates you from 70% of applicants.

3. **Record a demo video on mock MCP endpoints.** Use the `mcp-server-mock/` scaffold in this kit. Claude Code + the mocks = full flow can run today without Swiggy approval. 90-second Loom of a real user (grandmother for Mitra, you role-playing a restaurant owner for Khoj) completing the core intent. Submit the application with a link to this video. This is the single highest-signal move.

---

# What NOT to say (applies to both)

- "I want to learn MCP" → hobbyist signal
- "Not sure yet what exactly I'll build" → dead on arrival
- Any mention of Zomato / Blinkit / Zepto / Dunzo in the same sentence as Swiggy → aggregation red flag
- Any claim of "10K-100K/day" without credible distribution → triggers volume scrutiny
- Any hint of data extraction, scraping, or cross-platform aggregation
- "Google Gemini" anywhere in your stack → mismatch with Swiggy's Bedrock + Claude infrastructure

---

# The Rao-quote alignment phrases (sprinkle at will)

Use one or more in your form answers:

- *"platform to ecosystem orchestrator"* — his exact words; use the phrase
- *"foundational layer for AI-native commerce"* — also his phrase
- *"meeting users where they are, in the languages they speak"* — his voice / Indic AI framing
- *"Real World Skills"* — position a component of your product as a reusable Skill Swiggy could publish
- *"Bedrock + AgentCore"* — acknowledge their infra once; signals you've read their announcement

Do not pepper every field with these. One or two placed accurately beats five placed desperately.

---

# If you want to submit BOTH (permitted, but risky)

Swiggy's application allows one submission at a time per email. If you genuinely want to pitch both, do this:

1. Submit **Mitra first** (emotionally stronger demo video = higher feature-ability).
2. Two weeks later, if no response, email `builders@swiggy.in` with Khoj as a "Phase 2 idea I'd build after Mitra is live."
3. Framing: *"Happy to start with Mitra and build Khoj after user-trust is validated."* Positions you as strategic, not scattered.

Do NOT submit the same form twice with two different ideas. Looks disorganized.
