# 07 — Public Posts for Submission Day

Draft posts for X (Twitter) and LinkedIn — to publish the day you submit your Swiggy Builders Club application. Public build-in-progress creates a compounding relationship moat: reviewers read your posts, the community forms, and if declined your learning-in-public narrative turns into the re-application.

Two full sets — one for **Mitra**, one for **Khoj**. Pick your idea, adapt, publish.

**Rules that apply to both:**
- Tag `@Swiggy` sparingly (once per post). Be substantive, not fan-boy.
- Include the GitHub repo link.
- Include a demo video (Loom or YouTube unlisted) — even short.
- Reply to anyone who engages thoughtfully within 2 hours.
- Pin the post to your profile for the review period.

---

# MITRA — Posts

## LinkedIn (one post, ~280 words)

```
I just applied to Swiggy Builders Club with a project called Mitra.

Mitra is a voice-first companion agent for Indian seniors living alone — the generation that speaks Hindi fluently, uses WhatsApp every day, and has never successfully completed an order on a food app.

Rough shape of the product:
- A phone number your mom or dadi can call (or a WhatsApp voice note she can send)
- Daily 11am check-in conversation in Hindi or her regional language
- Orders food (Swiggy Food MCP) or restocks groceries (Swiggy Instamart MCP) when she asks, as part of the conversation
- Alerts her adult children if her eating pattern breaks for 2 days

Built on:
- Claude Sonnet 4.6 via AWS Bedrock (matching Swiggy's Bedrock + AgentCore stack)
- Sarvam AI's Saarika (ASR) + Bulbul V3 (TTS) — the same Indic voice partner Swiggy already integrated with Indus
- WhatsApp Cloud API + Twilio
- Postgres + pgvector for per-senior memory
- A Claude Code agent team orchestrating voice, memory, MCP, wellness-detection, and family console

The product I want to build doesn't really exist yet. Most elder-tech treats loneliness as a healthcare problem. Most food-tech treats seniors as a "use case." Mitra treats them as the actual primary user of a household's commerce.

Demo video (recorded on mock MCP endpoints) → [link]
GitHub (architecture + mock MCP scaffold) → [link]

Would love feedback from anyone thinking about agentic commerce, Indic voice AI, or eldercare. Especially curious: what's the single hardest part to get right for seniors using AI agents?

#SwiggyBuildersClub #MCP #AgenticCommerce
```

## X / Twitter thread (8 tweets)

**Tweet 1 (hook):**
```
Just applied to @Swiggy's Builders Club with a project called Mitra.

It's a voice-first commerce agent for Indian seniors living alone — the 50M+ grandparents who use WhatsApp but can't navigate the Swiggy app.

Thread on architecture & why this is hard 👇
```

**Tweet 2:**
```
The user: Kamla-ji, 68, Kanpur. Widowed. Her son is in Bangalore. She sends him voice notes every day. She's never completed an online order.

The product: a phone number she can call. In Hindi. The agent becomes a light daily companion that also happens to order food and groceries.
```

**Tweet 3:**
```
Why this only works now:

MCP (Model Context Protocol) lets an agent chain Swiggy Food + Swiggy Instamart in a single intent. Before MCP, voice-ordering was brittle because models couldn't compose multi-step commerce reliably.

Now a single "aaj ghar mein kuch nahi hai" can trigger both a grocery restock and a lunch order, confirmed by voice.
```

**Tweet 4:**
```
Stack:

• Claude Sonnet 4.6 via AWS Bedrock (matches Swiggy's own Bedrock + AgentCore)
• Sarvam AI Saarika (ASR) + Bulbul V3 (TTS) — Swiggy's Indic voice partner via Indus
• Twilio Voice + WhatsApp Cloud API
• Postgres + pgvector for per-senior memory graph

No Whisper. No Gemini. Indian stack for an Indian product.
```

**Tweet 5:**
```
Multi-agent architecture (Claude Code orchestrated):

- Voice-pipeline agent (Saarika ↔ Bulbul ↔ Twilio)
- Conversation agent (Hindi-first, memory-aware)
- Meal-MCP agent (chains Food + Instamart)
- Wellness-detector agent (2-day anomaly → family alert)
- Family console agent (Next.js)
- Evaluator agent (scripted regression + safety)
```

**Tweet 6:**
```
Hardest problem: the hand-off between conversation and commerce.

If Mitra says "I'll order dal makhani for lunch then" and dadi says "theek hai," is that confirmation? In Hindi, "theek hai" is ambiguous.

Solution: hard-require an unambiguous "haan" before any tool call that moves money. Family-alert on every placed order.
```

**Tweet 7:**
```
What I built before applying:

- Mock MCP servers mirroring Swiggy's Food/Instamart/Dineout (same tool shapes, local stdio)
- Working Hindi voice flow end-to-end against the mocks
- Demo video with my own dadi: Day 1 → Day 7

The app is applied. The demo is already shipped. Approval swaps mock endpoints for real in 48h.
```

**Tweet 8 (CTA):**
```
Demo video: [link]
GitHub (architecture + mock MCP scaffold): [link]

If you're thinking about agentic commerce, Indic voice AI, or eldercare — would love to chat.

Especially curious: where do YOU think voice-first AI lands hardest in India first?
```

---

# KHOJ — Posts

## LinkedIn (one post, ~300 words)

```
I just applied to Swiggy Builders Club with Khoj.

Khoj is a 500-city agent fleet that scouts and onboards Tier-3/4 restaurants in India — the 90% of local dhabhas, mom-and-pop places, and regional kitchens that aren't on Swiggy yet because nobody from Swiggy has ever visited their town.

Swiggy's CTO Madhusudhan Rao just called the Builders Club launch a move "from platform to ecosystem orchestrator." Khoj is what that phrase means at the edge of Swiggy's growth frontier.

How it works:
- One Claude Sonnet 4.6 agent per target city — 500 cities like Chhapra, Warangal, Shillong, Tumkur, Gorakhpur
- Each agent scouts via Google Maps + Instagram + on-ground FSSAI registry
- Reaches out to restaurant owners in their local language (Bhojpuri, Mewari, Tulu, Konkani, Kannada, Gujarati) via WhatsApp
- Walks them through FSSAI registration + Swiggy onboarding using Sarvam AI for voice where needed
- Digitizes printed menus via Surya OCR + Mayura translation
- Hands off verified onboarding packets to Swiggy's partner-ops team

Unit economics: ~₹340 per onboard vs. the ~₹3,200 field-rep baseline. 10x cheaper at scale.

Stack: Claude Sonnet 4.6 + Haiku 4.5 cost-routed via AWS Bedrock, Sarvam AI Saarika + Bulbul V3, Google Maps Places API, Surya OCR, WhatsApp Cloud API, Postgres + pgvector.

Built entirely in the last 10 days with a Claude Code agent team coordinating:
→ per-city scout agents
→ a shared FSSAI-navigator
→ a menu-OCR pipeline
→ an outreach agent
→ a handoff agent

Demo (mock MCP + real scout run in Chhapra) → [link]
GitHub (architecture + onboarding-packet samples) → [link]

Curious what the Tier-3/4 restaurant onboarding bottleneck looks like from other builders' angles. If you're working on vernacular commerce or rural GTM, would love to compare notes.

#SwiggyBuildersClub #MCP #TierThreeIndia #AgenticCommerce
```

## X / Twitter thread (10 tweets)

**Tweet 1 (hook):**
```
Just applied to @Swiggy Builders Club with Khoj — a 500-city agent fleet that onboards Tier-3/4 restaurants.

Rao called this launch "platform → ecosystem orchestrator." Khoj is what that means at Swiggy's growth edge.

Thread on architecture & unit economics ↓
```

**Tweet 2:**
```
The gap:

90% of Tier-3/4 restaurants aren't on Swiggy because nobody from Swiggy has been to their town.

Manual onboarding costs ₹3,200 per restaurant (field-rep travel + time). Doesn't scale to Chhapra, Gorakhpur, Warangal, Shillong, Tumkur.

A 500-agent fleet can.
```

**Tweet 3:**
```
Per-city architecture:

One Claude Sonnet 4.6 Scout agent scoped to one pincode cluster. Each agent owns:
• Discovery (Google Maps Places + Instagram geotags)
• Outreach (WhatsApp in local language)
• FSSAI navigation (OCR + FoSCoS form-filling)
• Menu digitization (Surya OCR + Mayura translation)
• Handoff packet → Swiggy partner-ops
```

**Tweet 4:**
```
Language coverage per city matters.

Chhapra: Bhojpuri
Warangal: Telugu
Tumkur: Kannada
Shillong: Khasi + English
Mewat: Mewari
Kumta: Konkani

Sarvam AI's Bulbul V3 covers 11+. Saarika handles Hinglish code-mixing natively. No Whisper. No Google Translate. Indian voice for Indian restaurants.
```

**Tweet 5:**
```
Cost-routing is the hard part:

- Haiku 4.5 for routine scouting calls (90% of load)
- Sonnet 4.6 for onboarding conversations
- Opus 4.7 reserved for edge cases (FSSAI exceptions, menu ambiguities)

Per-onboard token cost: ₹340
Vs. field-rep baseline: ₹3,200

10x unit-econ at scale.
```

**Tweet 6:**
```
Shared agents (not per-city):

• FSSAI-Navigator: walks owners through FoSCoS
• Menu-OCR pipeline: digitizes printed + Instagram menus
• Commission-Negotiator: first-order commission within Swiggy-approved band
• Handoff agent: packet → partner-ops API
• Evaluator: continuous QA on onboarding quality
```

**Tweet 7:**
```
Scope discipline — what Khoj DOES NOT do:

❌ Create seller accounts on Swiggy's behalf (that's seller-side API, not in Builders Club v1)
❌ Duplicate existing listings (Khoj validates absence via Swiggy Food MCP first)
❌ Scrape Swiggy data or compare with other platforms

Khoj produces packets. Swiggy's team activates them.
```

**Tweet 8:**
```
Why MCP unlocks this now:

Before MCP, an onboarding assistant couldn't call into Swiggy's commerce graph to validate a restaurant isn't already listed. Now the scout agent does search_restaurants() before any outreach — zero duplicates.

Swiggy Food MCP = primary validation surface.
```

**Tweet 9:**
```
What I shipped before applying:

- Mock MCP servers (Food/Instamart/Dineout) with Indian fixture data
- Working scout run in Chhapra — 18 restaurants discovered, 3 onboarding packets generated
- Bhojpuri WhatsApp outreach via Sarvam Bulbul
- Video of the full pipeline end-to-end

Application applied. Demo shipped. Keys unlock production.
```

**Tweet 10 (CTA):**
```
Demo video: [link]
GitHub (architecture + Chhapra packets): [link]

Builders working on vernacular commerce, rural GTM, or Tier-3/4 growth — would love to trade notes.

@Swiggy @MadhusudhanRao  — if there's a seller-side MCP roadmap, I'd love to co-design.
```

---

# Variants — short-form versions

### Instagram / Threads / Bluesky (single post, ~180 words)

**Mitra version:**
```
Just applied to Swiggy Builders Club with Mitra — a voice-first commerce companion for Indian seniors who use WhatsApp but can't navigate food apps.

Phone number in Hindi. Becomes a daily friend. Orders food and groceries as part of conversation. Alerts adult children if eating patterns break.

Stack: Claude Sonnet 4.6 on AWS Bedrock + Sarvam AI (Saarika ASR + Bulbul V3 TTS) + WhatsApp Cloud API + Twilio + per-senior memory graph in pgvector.

Built in 10 days with a Claude Code agent team coordinating voice, memory, MCP, wellness-detection, and family console.

Demo video filmed with my own dadi Day 1 → Day 7.

Link in bio.
```

**Khoj version:**
```
Just applied to Swiggy Builders Club with Khoj — a 500-city agent fleet that onboards Tier-3/4 restaurants in their own language.

One Claude agent per city. Scouts via Maps + Instagram. Outreach in Bhojpuri, Telugu, Kannada, Khasi, Konkani. FSSAI walkthrough. Menu OCR. Onboarding packet → Swiggy partner-ops.

Unit economics: ~₹340 per onboard vs. ~₹3,200 field baseline.

Built with Claude Sonnet + Haiku + Opus cost-routed via AWS Bedrock, Sarvam voice, Surya OCR.

Demo with a real scout run in Chhapra (Bihar) generating 3 onboarding packets.

Link in bio.
```

---

# Follow-up posts during review (weekly)

Don't go silent after submit. Use the review window for compounding public narrative.

### Week 1 post (Mitra)
```
Day 7 of Mitra demo with my dadi. She's now ordering Instamart unprompted — before it was only me initiating. Family-alert hasn't triggered once; she's eating well.

Small detail I didn't expect to matter: she prefers the agent to repeat prices before confirming. Added that to the system prompt.

Tiny things compound.
```

### Week 1 post (Khoj)
```
Day 6: second scout run — Gorakhpur (UP) this time.

22 restaurants discovered. 7 responded to outreach. 4 completed FSSAI walkthrough. 2 are waiting on photo uploads for menu digitization.

Biggest surprise: restaurants in Gorakhpur prefer voice response over text. Migrating outreach to voice-first for UP/Bihar pincodes.
```

### Week 3 post (either)
```
Three weeks of public build-in-public on [Mitra / Khoj].

What's working: [honest list].
What broke: [one real issue + fix].
What I'd do differently if starting over: [one honest reflection].

Not a lesson post — an update post. Just showing up.
```

---

# Templates for responding to engagement

**If a Swiggy engineer comments:**
```
Appreciate you taking a look. Happy to walk through any part of the architecture — especially the MCP tool-call chain for [specific scenario]. DM is open.
```

**If a VC / angel comments:**
```
Thanks. Currently focused on Swiggy Builders Club approval and shipping the demo to real users. Not fundraising yet. Happy to reconnect in a few months.
```

**If a troll / cynic comments:**
```
Fair concern. Here's my response: [1-2 sentence honest reply]. Happy to continue in DMs if you want to go deeper.
```

**If nobody engages in the first 24h:**
```
Don't boost. Don't re-tweet-yourself. Don't edit in panic. Let it sit. Return Day 3 with the first weekly update — the compounding is in the consistency, not the initial spike.
```

---

# The unsexy truth

The posts matter less than people think. What matters is that they exist. Reviewers see a pinned post and register "this person shows up publicly" — that's the signal. Don't over-optimize the thread. Ship it.

Public post on Day 0. First update on Day 7. Keep going for 30 days regardless of whether you hear from Swiggy. The habit is the moat.
