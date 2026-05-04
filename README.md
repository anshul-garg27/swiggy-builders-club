# Swiggy Builders Club — Application Kit

Everything needed to submit a strong, hireable-from-this application to Swiggy's MCP program.

**Current scale of this kit:** 73 product ideas + 73 full deep-dive docs + 5 top-level guides + form answers. Total ~1.7 MB.

---

## Files in this folder

| File | What's in it | When to read |
|---|---|---|
| `00-program-decoded.md` | What Swiggy rewards / bans / undervalues + scoring rubric | Read first |
| `01-ideas.md` | The first 38 ideas ranked S / A / B + banned list | Read second |
| `02-rasoi-deep-dive.md` | Crown jewel deep-dive — template for all other deep-dives | If picking Rasoi |
| `03-form-answers.md` | Copy-paste form fills for Rasoi + Nirbhaya + Remit Khaana | When filling the form |
| `04-next-steps.md` | Pre-submit checklist + post-submit plan | Before hitting submit |
| `05-what-else-you-need.md` | Intel from web research + ship-before-apply strategy + personal recommendations | Read before finalizing your pick |
| `06-form-answers-revised.md` | Copy-paste form fills for revised top picks (Mitra + Khoj), Rao-quote language, Sarvam alignment | When filling the form for the revised picks |
| `07-public-posts.md` | X + LinkedIn post drafts for submission day (Mitra + Khoj variants + weekly update templates) | The day you hit submit |
| `08-execution-guide.md` | Checklist step-by-step with URLs, multi-model architecture (Anthropic + Azure), 48-hour execution plan | Before you start the 48-hour sprint |
| `mcp-server-mock/` | Working local MCP servers mirroring Swiggy's Food/Instamart/Dineout — 18 tools with Indian fixture data | Build and demo against this before real keys arrive |
| `deep-dives/` | 72 additional deep-dives — one per idea (Tier A/B + 15 Revolutionary + 20 Multi-Agent-Team-Native) | When picking or defending a specific idea |
| `deep-dives/README.md` | Navigation index with revised top-10 ranking | Single best place to start |

---

## Two layers of thinking happened while building this kit

**First pass (38 ideas, Tiers S/A/B):** the conventional product-idea catalog. Strong consumer ideas like Rasoi (household agent), Nirbhaya Dineout (women's safety), Remit Khaana (NRI food remit). Each ranked on a 5-axis rubric.

**Second pass (35 more ideas):** reframed the whole problem. Two pivots:
1. **Revolutionary tier** — ideas that invert who serves whom, create new primitives, or collapse two industries (food + eldercare, food + medicine, food + religion). 15 ideas from Bazaar (Swiggy-as-rails inside other apps) to Akshay (real-time food surplus redistribution).
2. **Multi-agent team-native tier** — ideas that ONLY work when many agents run in parallel. 20 ideas that require per-user, per-restaurant, per-city, or per-event agent fleets. Impossible solo. Natural with Claude Code + Agent SDK. These deep-dives include a "Claude Code Agent Team Architecture" section that replaces the solo week-plan with a spec of build-time AND runtime agents.

---

## Revised top recommendation

**Submit one of these three, each with explicit agent-team architecture in the application:**

### Option 1: Khoj — 500-city restaurant onboarding agent fleet
*Direct fit for Swiggy's stated Tier-3/4 expansion priority*
- File: `deep-dives/63-khoj.md`
- Why it wins: directly addresses Swiggy's #1 strategic goal. Agent team per city. Shows you think like their growth-engineering team.

### Option 2: Mitra — elder living-alone companion via food
*Strongest emotional resonance; demo video sells itself*
- File: `deep-dives/40-mitra.md`
- Why it wins: intersection of food + eldercare + voice + family-alert. Category collision Swiggy hasn't entered. Grandmother-using-Swiggy video goes viral in their internal Slack.

### Option 3: Lakshmi — Shopify for Indian home cooks
*Creates a new Swiggy supply side*
- File: `deep-dives/41-lakshmi.md`
- Why it wins: homemakers become Swiggy sellers. Agent-per-chef makes it scalable. Huge economic empowerment narrative.

**Fallback (the classic):** Rasoi (household agent with Food + Instamart chained). Cleanest consumer idea, no regulatory partnerships needed. See `02-rasoi-deep-dive.md`.

---

## Quick decision tree

| Situation | Where to go |
|---|---|
| Ready to apply now | `deep-dives/README.md` → pick from revised top-10 → read that deep-dive → `03-form-answers.md` |
| Want to understand what Swiggy rewards | `00-program-decoded.md` |
| Browsing ideas broadly | `01-ideas.md` for first 38, `deep-dives/README.md` for all 73 |
| Want ESG/social-impact angle | Sahayogi (M16), Akshay (R15), Ummeed (M8), Rashan Bhandar (M5), Bhandar (M19), Kiran (M20) |
| Want platform/infrastructure play | Bazaar (R1), Saathi (R7), Smriti (R10), Karyashala (M3), Khoj (M10) |
| Want something with clear emotional demo | Mitra (R2), Antim (R11), Remit Khaana (#4), Hospital Food (#7) |
| Need a fresh form answers for revised picks | Ask me — I'll write a `05-form-answers-revised.md` |

---

## What's intentionally NOT in this folder

- **No code** — premature before API keys arrive; the Agent Team Architecture sections specify what the build agents will produce.
- **No UI mockups** — form is text-only; a Figma is wasted effort at this stage.
- **No implementation plans** — that's the next step after picking an idea. Ask and I'll drive the spec-writing flow.

---

## If you want me to continue

Three moves available:

1. **Lock in a final pick and go to spec mode** — I'll produce a proper committed design doc + implementation plan in `docs/specs/<pick>-design.md` ready for execution.
2. **Fresh form-answers file** — tell me which top pick (Khoj / Mitra / Lakshmi) and I'll write `05-form-answers-revised.md` with copy-paste text for your chosen idea.
3. **Scaffold a mock MCP server + domain/GitHub repo** — everything you need to be "already building" when you submit.

Pick one.
