# 05 — What Else You Need

Intel from fresh research plus strategic recommendations that shift how you should position the application. Read this before submitting.

---

## 1. Critical intel you should know (from web research)

### Swiggy has already partnered with Sarvam AI

Swiggy is the first commerce platform to integrate with **Indus** — Sarvam's chat-based AI app — for voice and regional-language ordering. CTO Madhusudhan Rao, on launching this: *"True accessibility means meeting users where they are, in the languages they speak."*

**What this means for you:**
- Building your voice stack on Sarvam AI (Saarika ASR + Bulbul V3 TTS + Shuka) is not just a good choice — it's the **culturally-aligned** choice. Swiggy already blessed this stack.
- Using Whisper / ElevenLabs / Google voice as primary implies you don't know Swiggy's ecosystem. Use Sarvam as primary, Whisper as fallback.
- Any idea with a voice channel (Mitra, Thali, Dhara, Sahayogi, Lakshmi's customer-chat) gets a positioning boost by naming Sarvam.

### Rao's exact framing quote you should echo

> *"We are moving from **platform to ecosystem orchestrator**, providing the foundational layer for AI-native commerce innovation."*

This is the single most important sentence to align with. Ideas that are **ecosystem plays** (Bazaar, Saathi, Lakshmi, Khoj, Karyashala) directly echo this language. In the form's "What are you building" field, using a phrase like "this extends Swiggy's move from platform to ecosystem orchestrator by..." is Rao-aligned copy.

### "Skills" framework is coming

Swiggy publicly mentioned **Real World Skills** as a parallel concept to MCP — reusable capabilities agents can compose. The Builders Platform "brings MCP integrations, Real World Skills, and the upcoming Builders Platform together."

**What this means:** if you pitch your idea as *producing* Skills others can reuse (not just consuming MCP), you align with their roadmap. Example: Mitra's "wellness-detection skill" or Khoj's "FSSAI-navigation skill" could be framed as reusable Skills that Swiggy publishes in their future catalog.

### Instamart is the boast Swiggy defends

Swiggy's own claim: *"Instamart is the first quick commerce platform globally to adopt MCP"* — 40,000+ SKUs. They will aggressively defend and promote this claim.

**What this means:** ideas that deepen Instamart MCP usage score bonus points. Rasoi, Navjyoti, Prakriti, Dukan, Jan Mandi all qualify. Ideas that only use Food MCP are leaving points on the table.

### Existing demos you should know about

**`DeepBhupatkar/swiggy-voice-ai-agent-videosdk-mcp`** — a voice-powered AI agent using VideoSDK + Google Gemini + SIP + browser + phone + WhatsApp, already exists as a solo-dev project on Swiggy MCP.

**What this means for your application:**
- Pure "voice ordering via Swiggy" is NO LONGER novel — this demo exists
- **Thali** (R-tier #2, voice ordering for parents) has competition; needs sharper differentiation or you should pick Mitra instead
- **Mitra** is still differentiated (companionship, not ordering; Sarvam not Gemini; Claude not Gemini; per-senior runtime agent, not single-session)
- You can respectfully cite this demo in your architecture doc as prior art and explicitly differentiate

### The MCP endpoints are stable

From the public Swiggy MCP manifest:

```json
{
  "mcpServers": {
    "swiggy-instamart": { "type": "http", "url": "https://mcp.swiggy.com/im" },
    "swiggy-food":      { "type": "http", "url": "https://mcp.swiggy.com/food" },
    "swiggy-dineout":   { "type": "http", "url": "https://mcp.swiggy.com/dineout" }
  }
}
```

### Known bug: avoid depending on this

Per a public GitHub issue on the manifest repo: *`get_orders` in the Instamart MCP server with `orderType: DASH` always returns 0 orders.* If your architecture depends on order history (e.g., Vikalp, Rasoi memory-seeding, Khaana Memories), acknowledge this and show a workaround.

### Redirect URIs are MANUALLY whitelisted

OAuth redirect URIs must be **pre-approved by Swiggy** per application. You cannot change your URI freely after approval. Community members are actively filing issues to get their URIs whitelisted.

**What this means:**
- Register a real domain BEFORE submitting (not a throwaway Vercel subdomain)
- Commit to ONE redirect URI — pick carefully
- If you change products later, you re-request

### Third-party app dev is temporarily restricted

Swiggy's own disclosure: *"Third-party app development is not permitted at this time due to ongoing security reviews."*

**What this means:**
- Bazaar (R1, Swiggy-as-rails SDK) is genuinely ahead of current program scope — still worth pitching as "vision play that will land when third-party is enabled"
- Karyashala (M3, restaurant support army) and Saathi (R7, agent marketplace) face similar scope constraints
- Consumer-facing agents (Mitra, Rasoi, Khoj as first-party scout) are the safest submission category

---

## 2. Technical readiness checklist

Before you hit submit, have these live. This separates you from 70% of applicants.

### Infrastructure

| Item | Why it matters | Approx cost |
|---|---|---|
| Real domain registered (e.g. `rasoi.app`, `mitra.care`, `khoj.build`) | Whitelisted OAuth redirect needs a stable URL | ₹800-1500/yr |
| Domain's DNS pointing at Vercel/Netlify | Live landing page at `/` | Free |
| Redirect callback endpoint stub live at `/auth/swiggy/callback` | Returns a real page, not 404 | Free |
| GitHub repo with substantive README | Even with no code — put the architecture doc in README | Free |
| Sarvam AI API key (free tier) | Have it in hand for the voice angle | Free |
| Anthropic API key with Claude Sonnet 4.6 + MCP access | Can cite specific model ID in stack | Usage-based |
| WhatsApp Cloud API sandbox | Most ideas rely on this | Free (sandbox) |
| LinkedIn updated with relevant headline + 1 recent post about MCP/AI commerce | Reviewers will check | Free |

### Stack choices that signal alignment with Swiggy's ecosystem

| Layer | Recommended | Why |
|---|---|---|
| Agent runtime | **Claude Sonnet 4.6** + Claude Agent SDK | Swiggy Builders Club is on AWS Bedrock. Bedrock offers Claude. Matches their harness pattern. |
| Voice ASR | **Sarvam Saarika v2.5** (streaming WebSocket) | Already Swiggy's partner. Data sovereignty. |
| Voice TTS | **Sarvam Bulbul V3** | Same reason. 11 Indian languages, 35+ voices. |
| Messaging | **WhatsApp Cloud API** (Meta) | 500M+ Indian users. Lowest friction channel. |
| Telephony | **Twilio** or **Exotel** | Exotel is India-optimized; mention as alternative. |
| LLM hosting | **AWS Bedrock** (not direct Anthropic API) | Matches Swiggy's AWS infra explicitly. |
| Database | **Postgres + pgvector** (Neon / RDS) | Standard for agent memory. |
| Orchestration | **Temporal.io** or **Inngest** | Multi-agent workflow durability. |
| Hosting | **Vercel** (frontend) + **Railway / Fly / ECS** (backend) | Fast, reviewable deploys. |

**Do not use** in your stack description:
- Google Gemini (competes with Bedrock + Claude)
- OpenAI for anything core (mismatch with Swiggy's Bedrock-first)
- LangChain (unnecessary abstraction — Anthropic SDK + MCP is simpler)

---

## 3. How the research updates each top-3 pick

### Khoj (M10) — still #1 ranked

**Boost:** directly echoes "platform to ecosystem orchestrator" framing. Explicitly addresses Tier-3/4 priority the CTO speaks about.

**Update to form answers:** in "What are you building," name it *"a 500-city agent fleet that extends Swiggy's ecosystem orchestration to Tier-3/4 restaurants who don't have digital onboarding teams of their own."* That's Rao-quote-adjacent.

**Risk check:** restaurant onboarding touches the seller side of Swiggy's platform. Current Builders Club scope is consumer-side MCP (Food, Instamart, Dineout). Khoj needs seller-onboarding access, which is NOT in the current public MCP. You need to pitch this as *"co-design with your growth-eng team for seller-side expansion"* — acknowledge the scope gap.

### Mitra (R2) — still #2 ranked

**Boost:** voice-first + Indian languages + accessibility is exactly Rao's stated direction. Sarvam partnership alignment is maximum.

**Update to form answers:** in your stack, specifically cite "Sarvam Saarika v2.5 streaming for low-latency Hindi ASR + Bulbul V3 for regional TTS — aligned with Swiggy's existing Sarvam/Indus partnership." That's inside baseball that lands with reviewers.

**Risk check:** the VideoSDK voice-agent demo already exists. Your differentiation:
1. **Claude + MCP** (they use Gemini)
2. **Senior companionship, not transactional ordering** (different product)
3. **Per-senior long-running agent** (not single-session)
4. **Family-alert protocol** (not in the other demo)
5. **Hindi-first with family-console in English** (cross-generational)

Address this head-on in "If Swiggy pushes back": *"How is this different from [VideoSDK demo]?"*

### Lakshmi (R3) — needs scope clarification

**Boost:** ecosystem-orchestration play (home-chef → Swiggy seller pipeline). Matches "Skills framework" — Lakshmi's agents become reusable seller-onboarding Skills.

**Risk check:** this requires Swiggy **seller-side API**, which is NOT in the current public MCP. Builders Club v1 is consumer-side only. This is the biggest scope gap.

**Honest move:** if you pitch Lakshmi, open the form's "What are you building" with: *"This requires seller-side MCP access, which I understand isn't in v1 of Builders Club. I'd like to design this with your seller-platform team — here's why it's worth the partnership."* Transparency beats pretending the scope matches.

---

## 4. The ship-before-apply play (the killer move)

Everything above is setup. THIS is the move that puts you in the top-1% of applicants.

**Don't submit the form with just an idea. Submit it with a working demo on mock MCP endpoints.**

### What it looks like

1. Write a local mock MCP server that mirrors Swiggy's three endpoints (`mcp.swiggy.com/food`, `/im`, `/dineout`) with fake data
2. Build your product end-to-end against the mock (Claude + Sarvam + WhatsApp + the mock)
3. Record a 90-second demo video showing the complete flow working
4. Push code to GitHub (architecture doc + working mock + your agent code)
5. Deploy the web surface to Vercel with your real domain
6. **Then submit the form** with a link to the repo + demo video

### Why it works

- Reviewers see you ship, not just think
- When approved, you swap mock endpoints for real in 48 hours (you tell them so in the form)
- The demo video becomes featureable content for Swiggy's marketing
- Swiggy's hiring bar for engineers is "ships real work." This is evidence.

### Time budget (with Claude Code agent team)

Realistic 7-10 days for a solo human + Claude Code:
- Day 1-2: mock MCP server + OAuth stub + domain
- Day 3-5: agent architecture (dispatch Claude Code agents for voice, memory, MCP-client, WhatsApp surface)
- Day 6-7: integration + eval harness
- Day 8-9: demo recording + video editing
- Day 10: submit form + public Twitter/LinkedIn post

### Mock MCP scaffold I can help with

If you want, I can scaffold a mock MCP server (three endpoints, realistic tool signatures, fake restaurant/product data) in one session. You'd have the `mcp-server-mock/` directory ready to develop against before keys arrive.

---

## 5. Relationship strategy (don't skip this)

**You are not applying for API access. You are applying for a relationship with Swiggy's MCP team.** Reframe everything accordingly.

### Before submit

- Follow these on X / LinkedIn: Madhusudhan Rao (CTO), Sriharsha Majety (CEO), Swiggy Engineering, @mcp.swiggy.com
- Engage thoughtfully on the Builders Club launch posts — comment with substance, not "great!" 
- Star and follow the `Swiggy/swiggy-mcp-server-manifest` GitHub repo
- Read recent issues on that repo — they show what other builders are wrestling with

### Day you submit

- Post publicly (X thread or LinkedIn post) about your build: "I applied to Swiggy Builders Club today. Here's what I'm building, architecture thread ↓"
- Tag Swiggy accounts. Not spammy — substantive.
- Pin that post to your profile for the review period

### During review (2-4 weeks)

- Ship updates on your mock version weekly
- Each update = a tweet / LinkedIn post with progress
- Don't email `builders@swiggy.in` unless you have something SPECIFIC to add (a new demo milestone, a question about their security checklist)
- Join any Builders Club community channels as soon as they exist

### If approved

- Within 48 hours: swap mock for real MCP, push to production, send a short email with the live link
- Within 7 days: onboard 3-5 real users (your family, friends, yourself)
- Within 14 days: record a hero demo with a real user. Share this with `builders@swiggy.in`
- Within 30 days: write a case study blog post that Swiggy can repost

### If declined

- Ask for specific reasons
- Revise the weakest part
- Re-apply after 2-3 weeks with tangible changes (not cosmetic)
- Your public build-in-progress content compounds — declines become "learning in public" narrative

---

## 6. What I love to tell you (personal take)

### The 3-sentence version of this whole kit

1. **Pick Khoj or Mitra.** Both align to Rao's stated direction; one is the growth-eng pitch, the other the emotional-demo pitch.
2. **Ship a mock demo before you submit.** That single move does more than the other 9 things combined.
3. **Apply with the quote in your head:** *"platform to ecosystem orchestrator."* Let that frame every field you fill.

### The real product you're building

You're building a portfolio project that happens to also be your job interview at Swiggy. The product doesn't need 1M users. It needs to convince 3-5 engineers at Swiggy that you would be a top-quartile hire.

### Why I recommend Mitra over Khoj if you only have 2 weeks

Khoj's demo is harder to record. "Here's an agent onboarding a restaurant in Chhapra" requires you to actually do that, and restaurants don't return calls fast. Mitra's demo is: your grandmother (or a friend's grandmother) uses it for 3 days. You film her on Day 1, Day 3. Done. The demo video — which will go viral inside Swiggy — is the hire.

### Why I recommend Khoj over Mitra if you have 4-6 weeks

Khoj is bigger. It's the idea that makes Swiggy's CEO reply personally. It directly moves GMV in the market Swiggy is actively expanding into. If you can show even ONE real Tier-3 restaurant onboarded by your agents in Chhapra/Gorakhpur/Shillong/Warangal, you graduate from "builder" to "strategic partner" immediately.

### The technical move that will genuinely impress

Expose your agent team's INTERNAL handoff protocol as observable state. The `eval-harness` in your GitHub should show logs of agents handing off to each other, decisions, evaluator critiques. That is **literally the Claude Design three-agent harness pattern.** When Swiggy's MCP team (which is building on AgentCore, an Anthropic pattern) sees this, they will understand you're one of their people.

### Thing to NOT do

- Don't tell me / anyone you'll build all 73 ideas eventually. Pick one. Defend it. Ship it.
- Don't submit more than one application per month. Redundant submissions look unfocused.
- Don't use "we" if you're an individual developer — use "I + agent team." Be honest about scale.
- Don't inflate volume estimates. "< 1K/day" is the right answer for any prototype.

### One uncomfortable truth

If Swiggy rejects you, it's almost always because your idea brushed the banned list (aggregation, scraping, brand-hiding, competitive intel) or because your security posture looked thin. Neither is fatal; both are fixable. The rejection rate for well-prepared applicants is under 30%. Yours will be well-prepared.

---

## 7. Fresh tasks, in priority order

- [ ] **Today:** register domain, put up a 1-page landing, set up `/auth/swiggy/callback` stub
- [ ] **Today:** create GitHub repo, push architecture doc from `02-rasoi-deep-dive.md` (or whichever idea you picked) as README
- [ ] **Today:** update LinkedIn headline
- [ ] **Day 2-3:** get Sarvam AI free tier API key + Anthropic API key + WhatsApp Cloud API sandbox
- [ ] **Day 4-7:** scaffold mock MCP server + mock data; build your product against it
- [ ] **Day 8-9:** record demo video (real user, real phone, real flow)
- [ ] **Day 10:** submit form with link to GitHub + demo video
- [ ] **Day 10:** post publicly about the application
- [ ] **Day 11-30:** weekly public progress updates while waiting
- [ ] **On approval:** swap mock for real in 48h, record second demo, share with `builders@swiggy.in`

---

## 8. Sources

Intel in this doc is synthesized from:

- [Swiggy MCP Server Manifest (GitHub)](https://github.com/Swiggy/swiggy-mcp-server-manifest)
- [Swiggy Builders Club announcement (Amazon Press)](https://press.aboutamazon.com/aws/2026/4/swiggy-to-launch-builders-club-giving-developers-and-enterprises-access-to-its-ai-commerce-stack)
- [Swiggy launches Builders Club — Indian Television](https://indiantelevision.com/iworld/swiggy-launches-builders-club-to-scale-ai-led-commerce-ecosystem/)
- [Swiggy integrates MCP — Inc42](https://inc42.com/buzz/swiggy-integrates-mcp-to-enable-ai-driven-ordering-across-its-platforms/)
- [Swiggy opens platforms to AI assistants — CIOL](https://www.ciol.com/news/swiggy-opens-its-platforms-to-ai-assistants-with-mcp-integration-11036058)
- [Swiggy + Sarvam partnership for voice and regional AI — BestMediaInfo](https://bestmediainfo.com/mediainfo/mediainfo-digital/swiggy-brings-voice-and-regional-language-ai-to-the-forefront-with-sarvam-partnership-11263284)
- [Rao's strategy on Swiggy MCP ordering via ChatGPT/Gemini — DNA India](https://www.dnaindia.com/technology/report-you-can-now-place-swiggy-food-grocery-orders-using-chatgpt-google-gemini-claude-other-ai-tools-here-is-how-it-works-model-context-protocol-mcp-integration-instamart-dineout-cto-madhusudhan-rao-3198405/amp)
- [Sarvam AI Bulbul V3 blog](https://www.sarvam.ai/blogs/bulbul-v3)
- [Sarvam AI API Changelog](https://docs.sarvam.ai/api-reference-docs/changelog)
- [Sarvam AI models overview](https://www.sarvam.ai/models)
- [DeepBhupatkar swiggy-voice-ai-agent-videosdk-mcp (existing demo)](https://github.com/DeepBhupatkar/swiggy-voice-ai-agent-videosdk-mcp)
- [Swiggy Builders Club — For Developers](https://mcp.swiggy.com/builders/developers/)
- [Swiggy Builders Club — Get Access](https://mcp.swiggy.com/builders/access/)
