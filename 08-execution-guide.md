# 08 — Execution Guide

Practical how-to for every checklist item, plus what your specific stack (Anthropic + Azure OpenAI) unlocks that most applicants won't have. Read top-to-bottom; copy commands.

---

## Part 1 — How to get each checklist item

### 1. Real domain registered

Pick one registrar. All are fine — just don't pick a throwaway.

| Registrar | Approx cost/yr | Pros |
|---|---|---|
| **Cloudflare Registrar** | ~$10 for `.com`, `.dev`; at-cost pricing | No markup, free DNS, free SSL |
| **Namecheap** | $1-15 for `.app`, `.care`, `.build` | International cards, easy UI |
| **Porkbun** | similar to Namecheap, often cheaper | Clean UI, no upsell pressure |
| **BigRock** | ~₹600-1200 | Indian registrar, UPI accepted |

**For Mitra:** `mitra.care`, `mitra.app`, `mitra.help`, `hellomitra.in`
**For Khoj:** `khoj.build`, `khoj.dev`, `khoj.in`, `scoutkhoj.com`

Buy the one you'll pitch. Do it today — DNS propagation takes 1–60 minutes.

### 2. Live `/auth/swiggy/callback` stub

**Fastest path (15 minutes):**

```bash
npx create-next-app@latest mitra-landing --app --ts --tailwind --eslint --no-src-dir
cd mitra-landing
mkdir -p app/auth/swiggy/callback
```

Create `app/auth/swiggy/callback/page.tsx`:

```tsx
export default function SwiggyCallback() {
  return (
    <main style={{ fontFamily: 'system-ui', padding: '4rem', textAlign: 'center' }}>
      <h1>Mitra</h1>
      <p>OAuth callback endpoint — Swiggy Builders Club integration.</p>
      <p style={{ opacity: 0.6, fontSize: '0.9rem' }}>Application pending review.</p>
    </main>
  )
}
```

Deploy:

```bash
npm install -g vercel
vercel
# Follow prompts, link domain in Vercel dashboard
```

Add DNS record at your registrar pointing to Vercel (Vercel tells you exactly what to add). Wait 1-5 minutes. Confirm `https://mitra.care/auth/swiggy/callback` returns your page.

### 3. GitHub repo with architecture README

```bash
gh repo create mitra --public --clone
cd mitra
# Pull the architecture content from deep-dives/40-mitra.md
# Or for Khoj: from deep-dives/63-khoj.md
cp /Users/a0g11b6/Downloads/swiggy-builders-club/deep-dives/40-mitra.md README.md
git add README.md
git commit -m "initial: architecture spec for Mitra"
git push
```

Optional but recommended:

```bash
# Also copy the mock MCP server into the repo (or add as submodule)
cp -r /Users/a0g11b6/Downloads/swiggy-builders-club/mcp-server-mock ./
git add mcp-server-mock
git commit -m "add: mock MCP server scaffold for local dev"
git push
```

This is the killer move — reviewers clicking your repo see a working mock MCP server on the same machine as the architecture doc.

### 4. Sarvam AI free-tier API key

1. Visit **https://dashboard.sarvam.ai/**
2. Sign up (Google auth works)
3. Navigate to API Keys → create one
4. Save as `SARVAM_API_KEY=sk_sarvam_...` in `.env`
5. Free tier currently covers: Saarika (ASR) + Bulbul V3 (TTS) + Mayura (translation) + Samvaad (chat)

Pricing beyond free tier (for your form's volume estimate): ~₹30/hour STT, ~₹15/10K chars TTS. Cheap for a prototype at < 1K/day.

### 5. Anthropic API key

You have this. Good. Two quick upgrades to set up:

- If your key is via console.anthropic.com directly: great, that's the simplest path. Use Claude Sonnet 4.6 and Claude Haiku 4.5.
- **Also consider** enabling Bedrock access via your Azure/AWS side (see Part 2 below) — the application benefits from the line *"Claude via Bedrock matches Swiggy's own stack."*

### 6. WhatsApp Cloud API sandbox

1. Visit **https://developers.facebook.com/**
2. Create Meta for Developers account (uses your existing Facebook login)
3. Create App → Type: Business → Add product: **WhatsApp**
4. You get a **test phone number** (free, sandbox) and 5 allowed recipient numbers
5. Save these to `.env`:
   - `META_WABA_ID=...`
   - `META_PHONE_NUMBER_ID=...`
   - `META_ACCESS_TOKEN=...`
   - `META_APP_SECRET=...`
6. Add your own phone + 1-2 family members as test recipients (they receive an opt-in message, must click)

Sandbox is good enough for demo. Production approval needs a verified Meta Business account — plan for that post-approval.

### 7. LinkedIn headline updated

Go to linkedin.com/in/you → Edit intro.

Headlines that land for this application (pick one, adapt):

- *"Building Mitra — voice-first commerce for Indian seniors | Claude, MCP, Sarvam AI"*
- *"Building Khoj — 500-city agent fleet for Tier-3/4 restaurant onboarding | Swiggy MCP + Claude Code"*
- *"Agentic commerce for India | Applied to Swiggy Builders Club"*

Do NOT put "Full Stack Developer | React | Node" — that reads as generic portfolio.

### 8. LinkedIn post engaging with Builders Club launch

Find one of these posts and comment substantively:

- Swiggy company page: https://www.linkedin.com/company/swiggy/
- Madhusudhan Rao's profile: https://www.linkedin.com/in/madhusudhanrao/ (see his April 2026 announcement post)

**Good comment template** (not copy-paste — adapt):
```
The platform-to-ecosystem-orchestrator framing is the part I keep coming back to.
The interesting design question is how much reasoning stays in the caller's agent
versus how rich the MCP tool surface needs to be on the Swiggy side. Curious whether
the roadmap leans toward thinner tools (compose in agent) or fatter tools (skill-like
capabilities). Either way — applied.
```

**Bad comment**: *"Great initiative!"* / *"Congratulations!"* / *"Excited!"*

One substantive comment beats 10 generic ones. Reviewers see comment history when they check your profile.

---

## Part 2 — Your existing stack: Anthropic + Azure OpenAI

This combination is stronger than most applicants. Here's how to leverage it.

### Position it as "cloud-agnostic agent architecture"

In your tech-stack field, explicitly say:

```
Primary reasoning model: Claude Sonnet 4.6 (via Anthropic API, with Bedrock-ready architecture
to match Swiggy's own infrastructure). Cost-routed with Claude Haiku 4.5 for routine tool calls.

Secondary provider: Azure OpenAI (GPT-4o for vision-specific tasks, DALL-E 3 / Flux for
image generation, fallback text-generation path for production resilience). This cloud-
agnostic architecture demonstrates production-grade redundancy without vendor lock-in.
```

Swiggy's MCP team will read this as "this person has shipped agent systems before."

### The three concrete unlocks from having Azure image/vision alongside Anthropic

**Unlock 1: Vision for ingestion.** Many of your ideas previously needed vision but you didn't have it. Now you do via GPT-4o vision.

- **Khoj menu-OCR**: restaurant owner photographs their printed menu → GPT-4o extracts structured items + prices → Claude reasons about categorization → Swiggy listing
- **Vaidya lab-report parsing**: user photographs HbA1c report → GPT-4o extracts values → Claude reasons about diet implications
- **BillSplit++ bill OCR**: post-dinner bill photo → GPT-4o extracts line items → Claude assigns to diners
- **Pantry Vision / Rasoi pantry scan**: fridge photo → GPT-4o identifies low-stock items → Claude triggers Instamart restock

**Unlock 2: Image generation for the demo and the product itself.**

- **Demo b-roll**: generate illustrations for your demo video (Mitra's grandmother, Khoj's scout visualization)
- **Landing page hero art**: generate a distinctive hero image for `mitra.care` instead of stock photos
- **Khoj onboarding packets**: generate *"here's what your restaurant's Swiggy page will look like"* previews to motivate Tier-3 restaurant owners
- **Mitra's family postcard**: when grandma orders dal chawal, the agent sends her son (in Bangalore) a stylized illustration of her meal with a line of context. Tiny feature, enormous emotional weight in the demo.

**Unlock 3: Production redundancy story.**

When Swiggy asks *"What happens if Anthropic has an outage?"* — your answer is already *"primary fails over to Azure OpenAI GPT-4o for core reasoning. Vision tasks stay on Azure throughout."* That's a production-engineering answer, not a prototype answer.

---

## Part 3 — Other free tiers to grab in the same session

Collect all of these in one 30-minute session. You'll need them all eventually.

| Service | Why | URL | Free tier |
|---|---|---|---|
| **Neon** (Postgres + pgvector) | Per-senior memory / Khoj scout state | neon.tech | 10GB + 0.25 vCPU forever |
| **Upstash** (Redis) | Session state, rate limits | upstash.com | 10k commands/day |
| **Vercel** | Landing + OAuth callback | vercel.com | Hobby tier |
| **Railway** or **Fly.io** | Long-running agent backend | railway.app / fly.io | $5 credit/mo |
| **Twilio** | Mitra's phone number | twilio.com | $15 trial credit |
| **Exotel** (India alternative) | Phone numbers with Indian compliance | exotel.com | Trial credits |
| **Google Maps Platform** | Khoj's scout Places API | console.cloud.google.com | $200/mo credit |
| **IMD Weather API** | Anukool / Monsoon Shield | mausam.imd.gov.in (request) | Free for non-commercial |
| **agmarknet** | Jan Mandi commodity prices | agmarknet.gov.in | Free, open data |
| **Stripe India** (test) | Payments for Remit Khaana or Lakshmi | stripe.com | Test mode unlimited |
| **PostHog** | Agent tool-call observability | posthog.com | 1M events/mo |
| **Loom** or **Screen Studio** | Demo video recording | loom.com | Free |

Open 12 tabs. Sign up. Save all keys to `.env.example` (template). Real keys in `.env` (gitignored). Takes 30 minutes.

---

## Part 4 — The truly new move: "Drishti" layer (vision + image gen as a first-class component)

Most applicants will have text-only agents. You can have visual ones. This is a genuine differentiator.

### What becomes possible

Every idea in your top picks gains a visual dimension:

**Mitra + Drishti**
- Daily meal postcard: generated illustration of grandma's order sent to her son
- Weekly "dadi's week" visual digest: 7 illustrations + one-line captions
- Call transcript summary as a comic strip sent to family
- Implementation: Claude plans message content → Azure DALL-E 3 generates illustration → WhatsApp Cloud API delivers

**Khoj + Drishti**
- Scout agent generates a Swiggy-preview mockup of what each new restaurant's listing will look like, sends it as part of the outreach WhatsApp
- Restaurant owners in Tier-3/4 cities often can't visualize what "being on Swiggy" means — the visual closes the sale
- Auto-generated listing photos from low-quality phone photos of menu items (enhance, not replace)

**Vaidya + Drishti**
- Prescription lab reports parsed via GPT-4o vision
- Weekly "plate visual" for patients: generated illustration of what their compliant meals looked like this week — positive reinforcement for diet adherence

**Rasoi + Drishti**
- Matriarch sends one photo of her pantry → agent identifies low-stock → restocks Instamart
- Joint family festival planner generates illustrated shopping lists by family member

### The one new standalone idea Drishti enables: **Darshan-for-Home-Cooks (Lakshmi + Drishti)**

Lakshmi was the Shopify-for-home-cooks idea. Drishti upgrades it:

A homemaker cooks her speciality dish. She photographs it once on her phone. The agent:
1. GPT-4o vision identifies the dish and standard portion
2. Claude generates a polished menu description (in the aunty's voice)
3. Azure DALL-E 3 / Flux generates a Swiggy-quality food photograph (not deceptive — stylized version of her real dish)
4. Pricing agent cross-references Instamart wholesale + regional benchmark
5. Listing published on Swiggy in 10 minutes
6. First order arrives within 2 hours

The magic: a single photograph from a homemaker's phone → a Swiggy-ready listing. No professional photographer, no copywriter, no menu consultant. **That's a ten-minute restaurant launch.**

This is the kind of product Swiggy has a hard time building internally because it requires both AI craft and genuine affection for the home-cook demographic. Perfect outsider builder play.

---

## Part 5 — The 48-hour execution plan

### Hour 0–2 — Infrastructure

- Register domain (Namecheap / Cloudflare)
- Create GitHub repo, push architecture README
- Signups in parallel tabs: Sarvam AI, Meta for Developers, Neon, Vercel, Twilio, Google Cloud
- Update LinkedIn headline
- Post one substantive comment on a recent Swiggy Builders Club LinkedIn post

### Hour 2–6 — Landing + OAuth stub

- `npx create-next-app mitra-landing`
- Build one-page landing with the 90-second pitch from `02-rasoi-deep-dive.md` (adapted for Mitra)
- Add `/auth/swiggy/callback` stub page
- `vercel` deploy
- Point domain DNS at Vercel
- Confirm `https://mitra.care/auth/swiggy/callback` responds

### Hour 6–12 — Mock MCP running + first agent call

- `cd mcp-server-mock && npm install && npm run build`
- Wire into `~/.claude/mcp.json` with absolute paths
- Test in Claude Code: "search south indian restaurants in chennai" → verify mock responds
- Test chained: "order masala dosa from saravana bhavan and restock toor dal on instamart" → verify both servers respond

### Hour 12–24 — Build the demo flow

For Mitra:
- Twilio Voice webhook (Node/Express on Railway)
- Connects Saarika (ASR) + Bulbul V3 (TTS) streaming
- Claude Sonnet 4.6 with MCP servers mounted
- System prompt: Hindi-first, confirm-before-order, family-alert
- Deploy, get a test phone number

For Khoj:
- WhatsApp Cloud API webhook (Node/Express on Railway)
- Google Maps Places API for scout in one city (your home city)
- Claude Sonnet 4.6 orchestrates outreach in Hindi/English
- Generates one sample onboarding packet end-to-end

### Hour 24–36 — Record demo

- 90-second video
- Use Loom (1-click screen + voice)
- Show: domain live → mock MCP running → agent call → order placed → tracking
- For Mitra: record one real Hindi conversation (your own parent/grandparent, get their consent)
- For Khoj: record scouting a real pincode (your hometown), WhatsApp to a friend pretending to be a restaurant owner
- Upload to YouTube unlisted

### Hour 36–44 — Polish + submit

- Review form answers from `06-form-answers-revised.md` — personalize
- Triple-check redirect URI matches your domain
- Screenshot your architecture README
- Paste everything in, submit

### Hour 44–48 — Public post

- LinkedIn post from `07-public-posts.md`
- X thread from `07-public-posts.md`
- Tag `@Swiggy` once, link to repo and demo video
- Pin the post
- Reply to the first 5 comments substantively

### Day 7 (or the next natural moment)

- Follow-up post: "Day 7 of building Mitra / Khoj — here's what changed"
- Consistency compounds during the review window

---

## Part 6 — Command reference (copy-paste)

```bash
# Get everything running locally
cd /Users/a0g11b6/Downloads/swiggy-builders-club/mcp-server-mock
npm install
npm run build

# Start each mock server (three terminals)
npm run dev:food
npm run dev:instamart
npm run dev:dineout

# Wire into Claude Code (edit ~/.claude/mcp.json)
# Use absolute paths from the examples/claude-agent-config.json

# Create landing
cd ~/Downloads
npx create-next-app@latest mitra-landing --app --ts --tailwind
cd mitra-landing
# Create app/auth/swiggy/callback/page.tsx
vercel

# Push to GitHub
gh repo create mitra --public --clone
cd mitra
cp /Users/a0g11b6/Downloads/swiggy-builders-club/deep-dives/40-mitra.md README.md
git add . && git commit -m "initial" && git push
```

---

## Part 7 — Things I'd only mention in person

These are the bits that don't live in the form but matter.

- **Pick Mitra if you can stand recording your own grandmother.** The emotional weight of that demo is impossible to manufacture later. If that's not available to you, pick Khoj.
- **Don't try to build both.** You will build neither. Pick one. Ship it. Apply with that one.
- **The demo video beats the architecture doc.** If you have to skimp on something, skimp on the architecture README (a short one linking to `02-rasoi-deep-dive.md` is fine). Do not skimp on the demo.
- **If the form lets you, submit with the Loom link in Demo Link field first**, GitHub second. Reviewers click the top link most.
- **If approved, reply within 4 hours.** Response latency is a signal.
- **If declined, ask one specific question.** *"Was the gap in product fit or in security posture?"* — that's a hireable question. Generic "why?" is not.

---

## Part 8 — The last thing

All of the above matters less than this: **you are a builder applying to be in a room with other builders**. The form is a filter. The demo is the signal. The relationship is the prize.

Ship first. Apply second. Ship more while they review. If they decline, you have still built something. That is the only outcome that always works.
