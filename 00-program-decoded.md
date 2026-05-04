# 00 — Swiggy Builders Club, Decoded

What Swiggy's public materials actually tell you once you strip the marketing.

---

## What they say vs what they mean

### "We hire from this program"

Your application is a portfolio-grade filter. The review team reads it like a hiring committee. That changes what you write:

- Your **project name** signals taste
- Your **"what are you building"** reads like a product one-pager, not a feature list
- Your **"tech stack"** reads like a system-design interview answer
- Your **demo link** (or lack of) separates "serious builder" from "hobbyist who'll lose interest in a week"

### "Generous rate limits"

You can ship real product — but low-volume apps with engineering taste will be judged on **taste**, not traffic. Don't inflate volume estimates to look serious; it looks the opposite.

### "Live API access, not mock endpoints"

You will cause real money to move. The review team is checking whether you understand the stakes. Anything that looks like it could place unintended orders will trigger extra scrutiny.

### "Standout projects get featured"

There's a curation funnel already designed. The implicit bar for "featured" is:

> Can our marketing team make a 30-second reel out of this in one shot?

Your idea must pass that. The grandmother-ordering-in-Hindi video passes. A dashboard showing order analytics does not.

---

## What they explicitly ban

Direct from their guidelines. Do not submit anything touching these:

1. **Aggregation layers** comparing Swiggy with Zomato / Blinkit / Zepto / Dunzo
2. **Competitive intelligence or benchmarking** tools of any kind
3. **Brand hiding** — products where users don't know Swiggy powers them
4. **Data scraping** beyond API scope
5. **Rate-limit bypass** or workaround tooling
6. **Reselling access** to unapproved third parties
7. **Order flow manipulation** — boosting ranks, fake traffic, artificial demand
8. **Dark patterns** or deceptive UX
9. **Reverse engineering** MCP internals

Every rejection in the wild will trace back to one of these. Design around them from the start.

---

## What they undervalue (their own example list)

These six ideas are on **their own website** as "what you could build":

- Voice Agent for end-to-end food ordering
- Auto-Restock for Instamart
- Group Ordering Slack/Teams bot
- Dietary Planner with macros/allergies
- Reservation Agent for Dineout
- Multi-Modal Agent (screenshot-to-order)

If your submission looks like one of these, you are **mid-tier by default**. These are the baseline. To stand out you must go at least one level deeper:

- Indian-specific spin (voice agent → **Hinglish voice agent for parents who don't use apps**)
- Harder technical constraint (group ordering → **group ordering with UPI auto-split per-item**)
- Sharper user (dietary planner → **Ayurveda prakriti-based meal planner**)

---

## What they reward (inferred from the signals)

### Technical signals

- **MCP composition** — chaining 2+ servers in a single user intent beats using one server well
- **Agent architecture** — memory, planning, multi-turn reasoning with tool use; not a chat wrapper
- **Hard sub-problem** — voice pipeline, computer vision, constraint solver, multi-user coordination
- **Deterministic UX for money-moving actions** — clear confirmation step; you acknowledge COD orders can't be cancelled

### Product signals

- **A specific user** you can name (not "food lovers", not "anyone who orders food")
- **A distribution path that isn't paid ads** — WhatsApp, voice phone number, existing community, B2B embed
- **A use case that compounds** — users return weekly, not once

### Trust signals

- **Real redirect URIs** (not only localhost)
- **Security posture stated in the tech-stack field** (auth flow, secret storage, PII handling)
- You understand the **banned list** without being told
- You **don't oversell** volume (`< 1K/day` for a prototype is honest and fine)

### Hire signals

- Indian-market insight that's hard to buy from Bay Area consultants
- Writing that sounds like a shipped engineer, not a bootcamp grad
- Architecture you could diagram on a whiteboard in 5 minutes

---

## The scoring rubric (used throughout `01-ideas.md`)

Every idea is scored on five axes, 1–5 each. Total: `/25`.

| Axis | 1 (weak) | 3 (OK) | 5 (strong) |
|---|---|---|---|
| **India-depth** | Bay Area dev could build it | Indian-adjacent context | Requires knowing Ekadashi, Karwa Chauth, sargi, sattvic, prakriti |
| **MCP-depth** | One endpoint wrapped | One server used well | Multiple servers chained in a single intent |
| **Distribution** | Needs paid acquisition | Can grow in one community | Viral or embedded (WhatsApp gift, office bot, voice share) |
| **Eng signal** | CRUD wrapper | Good agent architecture | Hard sub-problem (voice, vision, constraint, memory graph) |
| **4-week feasibility** | Needs a team | Tight but doable | Solo dev ships convincing demo video |

**Threshold:** score ≥ 20/25 is apply-worthy (Tier S). 18–19/25 is Tier A. Below 18 is Tier B.

---

## The one-paragraph test

Before submitting, re-read your "What are you building" field and ask:

> Does the first sentence make a Swiggy engineer say "oh, interesting"?

If it starts with "I want to build an AI food ordering agent," you have already lost.

If it starts with "This targets [specific person] who cannot use the Swiggy app today because [specific reason], by chaining [specific MCP servers] through [specific channel]" — you are in.

---

## The five questions your application must answer (implicitly or explicitly)

1. **Who specifically?** — name the user in one sentence
2. **What is the pain they feel today?** — describe the moment of friction
3. **Why does MCP make this tractable now?** — what was impossible before
4. **How do you plan to reach them?** — distribution hypothesis
5. **What's the hard part of the build?** — earn engineering respect

Every idea in Tier S of `01-ideas.md` has all five answered. Every idea in Tier B is missing at least one.
