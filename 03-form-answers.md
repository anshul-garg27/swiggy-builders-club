# 03 — Form Answers (Copy-Paste Ready)

Field-by-field answers for the Google Form, for three picks: **Rasoi** (primary), **Nirbhaya Dineout** (alternate 1), **Remit Khaana** (alternate 2). Pick one set and paste.

A few fields (Full Name, LinkedIn, personal GitHub) must come from you. Placeholders are marked `[[...]]`.

---

# PRIMARY — Rasoi

### Full Name
`[[Your full name]]`

### Email
`anshulgarg.garg509@gmail.com` (already pre-filled)

### Are you applying as
**Individual Developer**

### Team / Project Name
`Rasoi`

### GitHub or Portfolio URL
`[[https://github.com/<your-username>/rasoi]]`

> If the repo doesn't exist yet, create it today with only a README containing the architecture section from `02-rasoi-deep-dive.md`. An empty repo beats no link; a repo with an architecture README beats most applicants.

### LinkedIn
`[[https://linkedin.com/in/<your-handle>]]`

### What are you building? (2–3 sentences)
```
Rasoi is a household commerce agent that plans and executes weekly grocery and meal ordering for Indian joint families through WhatsApp and voice calls. It chains Swiggy Instamart (for restock) and Swiggy Food (for delivery) via MCP to complete full "plan my week" intents, while respecting each household's dietary rules, fasting calendar (Ekadashi, Navratri, Shravan), and member composition. Primary target: the 55+ matriarch or patriarch in Tier-2/3 India who runs the family kitchen but has never completed an order on the Swiggy app.
```

### Which MCP servers do you need?
- Swiggy Food
- Swiggy Instamart

### What type of integration is this?
**AI Agent / Copilot**

### Tech stack & architecture overview
```
Agent runtime: TypeScript (Node 20) with the Anthropic Claude SDK (Sonnet 4.6) orchestrating MCP tool calls against mcp.swiggy.com/food and mcp.swiggy.com/im. Interleaved thinking enabled so the planner reasons between chained tool calls.

Household memory: Postgres + pgvector on Neon. Relational tables for family graph, dietary rules, and fasting calendar; vector embeddings for preference learning from order history.

Channels: WhatsApp Cloud API for primary text/voice-note interface; Twilio Voice + Sarvam AI Shuka (Hinglish ASR) + Sarvam Bulbul (Hindi TTS) for the phone-call fallback that the 55+ target user actually prefers.

Reasoning layer: Claude decomposes compound intents (e.g. "plan this week") into sub-goals, then chains Instamart and Food MCP tools in a single reasoning trace. A soft-constraint solver scores candidate plans on budget × nutrition × variety × fasting-rule compliance.

Hosting: Next.js on Vercel for the web + OAuth redirect endpoint; background workers on Railway for voice-session orchestration and weekly planner jobs.

Security: OAuth redirect hardened, Swiggy access tokens stored in AWS Secrets Manager, per-household data isolation, hard confirmation step on every money-moving tool call, single-order cap during beta, full audit log of MCP invocations.
```

### Redirect URI(s) for auth flows
```
https://rasoi.app/auth/swiggy/callback
http://localhost:3000/auth/swiggy/callback
```

> If you don't yet own `rasoi.app`, either register it today (₹800-1500/yr) or use a Vercel subdomain like `https://rasoi-<your-handle>.vercel.app/auth/swiggy/callback`. **Don't submit localhost-only — it signals hobbyist.**

### Expected request volume
**< 1K/day**

> Under-promise. If you scale, expansion requests are quick per their FAQ.

### Demo link, GitHub repo, or anything else
```
GitHub: [[your-github-url]]
Architecture doc: [[link to your public doc - Notion, GitHub Pages, or PDF]]
Loom walkthrough (coming this week): [[leave blank or add after recording]]

Prior relevant work: [[1-2 lines on relevant projects - voice, agents, Claude SDK, or Indian-market products]]

If useful: I'm happy to pre-commit to a specific demo milestone — e.g. a recorded video of a real Hindi-speaking household member completing an Instamart + Food order via WhatsApp voice note — within 4 weeks of API access.
```

### I acknowledge Swiggy's MCP integration terms
**Yes**

---

# ALTERNATE 1 — Nirbhaya Dineout

### Team / Project Name
`Nirbhaya`

### What are you building? (2–3 sentences)
```
Nirbhaya is a women's-safety layer on Swiggy Dineout bookings. Before booking, it scores venues on a safety model (lighting, police-station proximity, cab pickup zone, late-night crowd profile) and filters options for solo or small-group diners in metros. At booking time it auto-shares the reservation, ETA, and live location with a trusted contact, and follows up post-dinner with a cab-home handoff. Target user: women and parents-of-daughters booking dinner in Indian metros.
```

### Which MCP servers do you need?
- Swiggy Dineout
- *(optional: Swiggy Food — for safety-scored food-delivery fallback)*

### What type of integration is this?
**AI Agent / Copilot**

### Tech stack & architecture overview
```
Agent runtime: TypeScript + Claude Sonnet 4.6 via Anthropic SDK with MCP. Primary server: mcp.swiggy.com/dineout for search_restaurants_dineout, get_restaurant_details, get_available_slots, and book_table.

Safety scoring: a ranking model that combines open data (Delhi/Mumbai crime-by-pincode where available, streetlight density proxies, public-transit proximity) with venue features (type, floor, group-friendly). Scores are calibrated conservatively and always show the top-3 contributing factors for transparency.

Trusted-contact system: booking triggers a shareable one-time link over WhatsApp (Meta Cloud API) to the user's designated contact, with live location window, venue details, and auto-check-in expected time. Post-dinner, one tap requests a cab via integrations with Uber/Ola deep-links.

Hosting: Next.js on Vercel, Postgres on Neon, Redis on Upstash for session state. OAuth redirect on Vercel; Swiggy tokens in AWS Secrets Manager.

Safety posture: no location retention beyond the active dinner window, opt-in only, hard stop on any location sharing without explicit user consent per session.
```

### Redirect URI(s) for auth flows
```
https://nirbhaya.app/auth/swiggy/callback
http://localhost:3000/auth/swiggy/callback
```

### Expected request volume
**< 1K/day**

### Demo link, GitHub repo, or anything else
```
GitHub: [[your-github-url]]
Architecture doc: [[link]]
Intended demo: a recorded walkthrough of a solo-diner booking at 9pm with a trusted-contact flow, including the cab-handoff moment.
Prior relevant work: [[list]]
```

---

# ALTERNATE 2 — Remit Khaana

### Team / Project Name
`Remit Khaana` (or `Maa ka Khaana`)

### What are you building? (2–3 sentences)
```
Remit Khaana lets NRIs send Swiggy food orders to their parents in India as easily as they send money home. From WhatsApp, an NRI types "send dinner to Mom tonight, her usuals, before 8pm Lucknow time" and the agent finds the right restaurant near the parent's pincode, places the order via Swiggy Food MCP, calls the parent in Hindi to confirm, and sends the NRI a delivered-photo update. Targets the 30M+ NRIs with aging parents in India whose current workflow is "call a sibling or give up."
```

### Which MCP servers do you need?
- Swiggy Food
- *(optional: Swiggy Instamart — for grocery care-packages)*

### What type of integration is this?
**AI Agent / Copilot**

### Tech stack & architecture overview
```
Agent runtime: TypeScript + Claude Sonnet 4.6 orchestrating MCP tool calls on mcp.swiggy.com/food. Multi-party session state (NRI sender, parent recipient, delivery partner) tracked in Postgres with per-party notification channels.

Payments: Stripe for international card acceptance (NRI pays in USD/GBP/AED) with server-side conversion and bookkeeping; no direct INR collection from NRIs required. Swiggy order itself settled via the existing Swiggy payment rail attached to the NRI's registered account.

Parent-side confirmation: Twilio Voice call to the parent in their preferred Indian language (Hindi/Punjabi/Tamil/Telugu/Bengali via Sarvam AI multi-lingual TTS) with dish names read out. Confirmation captured as a voice response; ambiguous responses escalate back to the NRI via WhatsApp before order placement.

Timezone + pincode reasoning: each parent profile stores home pincode, preferred cuisines, dietary restrictions, and delivery-window preferences. Scheduling respects local-India time regardless of NRI's timezone.

Hosting: Next.js on Vercel, Postgres on Neon, Stripe webhooks, WhatsApp Cloud API, Twilio Voice.

Security: parent-profile data encrypted at rest, NRI cannot see full parent order history without parent consent, refund policy published upfront.
```

### Redirect URI(s) for auth flows
```
https://remitkhaana.com/auth/swiggy/callback
http://localhost:3000/auth/swiggy/callback
```

### Expected request volume
**< 1K/day**

### Demo link, GitHub repo, or anything else
```
GitHub: [[your-github-url]]
Architecture doc: [[link]]
Intended demo: a recorded end-to-end order from an NRI (US timezone) to a parent in Lucknow — including the Hindi confirmation call — within 4 weeks of API access.
Prior relevant work: [[list]]
```

---

# The three things you MUST do before submitting

1. **Register a domain or commit to a Vercel subdomain.** `rasoi.app`, `nirbhaya.app`, or `remitkhaana.com` cost ₹800–1500/yr. If not, use `https://<project>-<handle>.vercel.app/auth/swiggy/callback` and deploy a one-page landing before submitting. Real redirect URI > localhost.

2. **Create a GitHub repo with a substantive README.** Even with no code, put the architecture diagram and MCP usage plan from `02-rasoi-deep-dive.md` in the README. This single action separates you from 70% of applicants.

3. **Write your LinkedIn "About" to mention AI agents / MCP / voice / Indian market** if not already there. They will look you up.

---

# Things NOT to say in the form

- "I want to learn MCP" → signals hobbyist
- "I don't know exactly what I'll build yet" → dead on arrival
- "Just a side project" → undersells
- Anything that mentions Zomato / Blinkit / Zepto in the same sentence as Swiggy
- "Expected volume: 10K-100K/day" without credible distribution — overselling triggers scrutiny
- Any hint of aggregation, comparison, scraping, or competitive benchmarking

---

# One last thing: the LinkedIn angle

They will check your LinkedIn. Two quick wins:

- Update headline to something like: *"Building AI agents for Indian commerce · MCP, voice, household automation"*
- Post once this week about the Swiggy Builders Club launch (public post with your thoughts). Reviewers notice — shows you're paying attention to the ecosystem.

Don't fake activity. Do make sure your profile doesn't look abandoned.
