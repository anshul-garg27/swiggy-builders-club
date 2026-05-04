# 04 — Next Steps

What to do before submitting, while waiting, and after approval.

---

## Before you hit submit (today, 2 hours of work)

1. **Domain.** Register `rasoi.app` or pick your chosen project's domain. ₹800–1500/yr. Point DNS at Vercel. Deploy a 1-page landing page (literally the 90-second pitch from `02-rasoi-deep-dive.md`). Confirm `https://<domain>/auth/swiggy/callback` returns a placeholder page (not a 404 — a placeholder is fine).

2. **GitHub repo.** Create the repo. Push a single README containing:
   - The 90-second pitch
   - The architecture diagram (copy from `02-rasoi-deep-dive.md`)
   - The MCP tool usage table
   - A "Status: application pending" section
   - An MIT license file

3. **LinkedIn.** Update your headline. Add a one-line "About" sentence mentioning AI agents / MCP / Indian commerce. This takes 5 minutes and changes how reviewers perceive you.

4. **Architecture doc link.** Either a GitHub-flavoured markdown file in your repo, or a public Notion page. Link it in the "Demo link" field of the form. The bar is: could a Swiggy engineer read this and understand what you'll build in under 10 minutes?

5. **Double-check the banned list.** Re-read `00-program-decoded.md` section "What they explicitly ban". Make sure nothing in your submission brushes against it. Common accidents: phrasing like "find the best deal across platforms" (aggregation), "analytics dashboard for restaurants" (data extraction).

6. **One-paragraph test.** Re-read your "What are you building" answer. Does the first sentence make a Swiggy engineer say "oh, interesting"? If not, rewrite.

Then submit.

---

## While you wait (typical turnaround: 2-4 weeks per Swiggy's FAQ)

Use this window. The applicants who get hired are the ones who didn't wait passively.

### Week 1: build the spine
- Scaffold the Next.js project on Vercel
- Wire up Claude SDK with MCP support (use mock MCP endpoints until keys arrive)
- Build the household/user schema
- Set up WhatsApp Cloud API sandbox (developer mode is free)

### Week 2: build the agent loop
- Implement the planner → sub-goals → tool-call flow with mocked MCP responses
- Add the household memory layer (Postgres + pgvector)
- Get a text-only end-to-end flow working ("order dal makhani" → mock order confirmation)

### Week 3: voice surface
- Integrate Sarvam AI ASR/TTS
- Twilio Voice setup with a development Indian number
- Hindi turn-taking dialog prototype

### Week 4: polish + demo
- Record a demo video of the full flow (even with mock MCPs)
- Write a 2-page case study / product brief

**Why this matters:** when Swiggy approves you, you reply with "already built 70%, ready to integrate real MCP in 48h" instead of "great, when can we start?" That reply alone can accelerate you into a featured-project track.

---

## Immediately after approval

Day 1:
- Swap mock MCP endpoints for real ones
- Run full end-to-end with 1 test household (yours)
- Capture first real order in a screen recording

Day 2-7:
- Onboard 3 real households (family, friends, parents' friends)
- Instrument every tool call (structured logs, latencies, failure rates)
- Fix the first 5 real-user bugs

Day 8-14:
- Record the hero demo video — target: a non-tech user completing a full flow in Hindi
- Share with Swiggy at `builders@swiggy.in`
- Ask for feedback; respond to every note within 24h

Day 15-30:
- Scale to 20-30 households via WhatsApp referral
- Measure D7 / D30 retention
- Write a 1-page case study for Swiggy to feature

---

## If approved and featured

The program explicitly says "standout projects get featured, and we hire from this program." What that likely looks like:

- Feature across Swiggy's LinkedIn / Twitter / YouTube
- Introduction to the relevant product/eng team
- Possible recruiting conversation

Prepare for the conversation:
- Have a 60-second pitch ready
- Have metrics ready (active households, orders/week, retention)
- Have a "what's next" roadmap (multi-household, festival planner, NRI copilot for adult children)
- Have questions for them — what do they wish a builder would solve next?

---

## If declined

Their FAQ says most declines are around security/infra/use-case-fit. Common reasons:

| Decline reason | How to respond |
|---|---|
| "Use case fit" | Ask specifically what they'd want instead. Re-apply with a different pick from `01-ideas.md`. |
| "Security concerns" | Send a supplementary security doc. Re-iterate data handling, audit logs, hard confirmation steps. |
| "Too similar to our example list" | This is the most common. Re-apply with a sharper India-specific angle on the same core idea. |
| "Need more demo evidence" | Build the 4-week demo anyway. Resubmit with the video. |

Do not spam re-apply. Wait at least 2 weeks, materially change your submission, then re-apply.

---

## Ongoing, regardless of outcome

- **Follow Swiggy Builders Club publicly.** Tag them when you post demos. They watch.
- **Engage with other builders' posts.** The program is invite-led community; showing up in comments creates recognition.
- **Email `builders@swiggy.in` sparingly.** Only with a tangible update or specific question.

---

## If you want me to keep going

Ask for any of:

- **Spec-writing mode for Rasoi** — I'll drive the full brainstorming → spec → implementation plan flow, ending with a committed design doc and a plan file ready for execution.
- **Deep-dive on a different idea from the list** — I'll produce a `02-<idea>-deep-dive.md` for any of the 38 ideas.
- **Landing page / README copy** — I'll write the public-facing copy for your domain and GitHub repo.
- **Mock MCP server scaffold** — I'll generate a local mock so you can build before real API keys arrive.
- **Voice pipeline prototype** — I'll scaffold the Sarvam ASR + Twilio Voice + Claude SDK flow.

Pick one and we'll go.
