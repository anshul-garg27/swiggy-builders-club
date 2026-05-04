# 35 — Mood Meal: Deep Dive

Tier B — 15/25. Emotion-adapted food recommendations. Sounds gimmicky; the cultural pattern is real. Defensible if framed correctly.

---

## The one-sentence pitch

**Mood Meal** is a WhatsApp agent that asks "aaj kaisa feel ho raha hai?" and maps mood to the Indian comfort-food-grammar (sad → dal-chawal, anxious → khichdi, celebrating → chaat/biryani, heartbroken → Maggi at 2am) before placing the order.

---

## The 90-second pitch

There is a real, culturally specific mapping between emotional state and Indian food. Sad is not "ice cream"; sad is dal-chawal, the food your mother made when you came home from school crying. Anxious is khichdi, not because of nutrition but because it's the food your grandmother made when you had fever. Celebrating is chaat, biryani, kulfi. Heartbroken at 2am is Maggi. These are not Bay Area patterns — they are Indian household language spoken in food.

Mood Meal is one question per evening: *"Aaj kaisa din tha?"* The user replies in text or voice, in Hinglish, as unfiltered as they want. The agent reads emotional tone (not content — it doesn't need to know *why* you're sad), maps to the cultural food-grammar, surfaces 3 candidates on Swiggy, and places the chosen one. Over weeks it learns a user's personal mood-food dialect: your "anxious" is khichdi, but Rohit's "anxious" is hot chocolate with misal pav. The food-grammar is cultural; the expression is personal.

The risk is coming across as shallow emotional AI. The defence is that the cultural mapping is real ethnography, not astrology.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weaknesses:**

1. **"Mood-aware" sounds like buzzword gimmickry.** First impression of the pitch is eye-roll. Review team will have seen five mood-adaptive startups this year.
2. **Mood inference is hard to make non-creepy.** The line between "empathetic nudge" and "surveillance disguised as care" is thin. Over-personalised messaging feels intrusive.
3. **Frequency risk.** Mood-check every day is too much. Once-every-few-days is too rare to build habit. Tuning cadence is non-trivial.
4. **Low MCP depth.** Food MCP only. No constraint solving, no multi-server chaining.
5. **Easy to fake as a skin over existing reco.** Sceptic's read: this is just the existing "reorder" feature with a mood lookup table. The defence requires a real cultural knowledge graph, not a 20-line dict.

**What would promote it:**

- **Add a calendar layer.** Monday-blues, month-end stress, exam-week anxiety are predictable. Mood Meal becomes *anticipatory* — "Monday's rough, want me to stage dal-chawal for 8pm?" That's a real retention mechanic.
- **Ground it in festival emotions.** Diwali cheer, Karwa Chauth anticipation, Holi freedom. Now the cultural depth is defensible, not performative.
- **Pair with the household (Rasoi).** Family mood awareness — when the exam-writing teenager has a bad day, a family-scale dal-chawal night happens. That's emotional commerce at household scale.

With the calendar + Rasoi merge, this becomes a Tier A module within Rasoi.

---

## Target user (persona)

**"Anika, 27, Bangalore"** — solo apartment, works at a startup, 4-6 Swiggy orders/week. Texts about feelings on WhatsApp to one close friend. Posts cryptic mood notes on Instagram. Already uses Swiggy on bad days specifically for comfort food; searches "dal chawal" at least twice a month around 9pm. Would find value in a friend-like agent that reads her mood from one line of text and pre-stages the order.

Secondary user: the 35-45 married urban user who lost the habit of self-care comfort food and rediscovers it through the agent's cultural prompts.

---

## Architecture sketch

```
┌──────────────────────────────────────────────┐
│  WhatsApp evening check-in (8pm)             │
│  "Aaj kaisa din tha?"                        │
└─────────────────┬────────────────────────────┘
                  │
                  ▼
       ┌────────────────────────────────┐
       │  Mood Classifier                │
       │  Claude Sonnet 4.6 + custom     │
       │  Indian emotional lexicon       │
       │  Output: {emotion, intensity,   │
       │   privacy-level}                │
       └─────────────────┬──────────────┘
                         │
                         ▼
       ┌────────────────────────────────┐
       │  Cultural Food-Grammar Graph    │
       │  sad → [dal-chawal, khichdi,    │
       │   maa-ka-haath paratha]         │
       │  celebrating → [biryani, chaat, │
       │   kulfi]                        │
       │  anxious → [khichdi, daliya]    │
       │  heartbroken-late-night → [     │
       │   maggi, bhurji-pav]            │
       │  (region + life-stage modifiers)│
       └─────────────────┬──────────────┘
                         │
                         ▼
       ┌────────────────────────────────┐
       │  Personal Dialect Layer         │
       │  user's own mood→food history   │
       │  (Postgres + pgvector)          │
       └─────────────────┬──────────────┘
                         │
                         ▼
                 ┌──────────────┐
                 │  Food MCP    │
                 │  search +    │
                 │  order       │
                 └──────────────┘
```

---

## MCP tool usage

**Food MCP only:**
- `search_restaurants` — filter by mood-appropriate cuisine
- `search_menu` — find specific dishes (dal chawal, khichdi, maggi)
- `get_restaurant_menu` + `place_food_order` — execute

Single-server, shallow depth. The value is in the cultural graph and the mood classifier, not MCP engineering.

---

## The hard parts

### 1. The cultural food-grammar knowledge graph

This is the moat. A 20-entry lookup table is a toy. A real graph has 200+ emotions × regional variants (Bengali sad-food ≠ Punjabi sad-food) × life-stage modifiers (20s sad vs 50s sad) × time-of-day modifiers (afternoon sad vs 2am sad). Build by ethnographic seed (interview 50 Indians across regions about food-emotion mappings), then expand via Claude generation with human review. Defensible only if grounded in actual interviews — otherwise the reviewer will smell it as LLM-hallucinated.

### 2. Mood classification without over-reading

A user writes "thoda meh hai" — meh-level sadness, not clinical depression. Misclassifying "meh" as "depressed" and recommending comfort food for heavy emotional weight feels wrong. Need calibrated intensity buckets (5-level scale: great, meh, down, bad, crisis) with explicit guardrails: crisis-level mood → agent *does not* order food, offers a mental-health resource link + softens to "order kuch karoon tumhare liye?" Never pretend to be a therapist.

### 3. Privacy — emotional data is the most sensitive data

Storing "Anika was sad on March 14, ordered khichdi" is a GDPR/DPDP powder keg. Solution: mood tags stored as ephemeral (30-day rolling window), no raw text retained beyond what's needed for classification. Personal dialect learning uses only aggregated stats (cuisine preferences per mood bucket), not text. Explicit user-facing toggle: "forget my moods" → wipes data.

---

## 4-week solo-dev demo plan

**Week 1** — WhatsApp check-in bot. Mood classifier prototype with 5-level intensity. Crisis-level guardrails coded first.

**Week 2** — Cultural food-grammar v1 (50 mood-food mappings from interviews with 10 Indian friends across regions). Food MCP integration.

**Week 3** — Personal dialect layer (pgvector on user's order+mood history). Regional + life-stage modifiers. Time-of-day modifiers for the 2am-Maggi pattern.

**Week 4** — Privacy controls (ephemeral mood tags, forget-button). Demo video: three real users (Bengali/Punjabi/Tamil), three different "bad day" flows, three different comfort foods arrive. Voice-over on why each mapping is culturally true.

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Daily check-in engagement | ≥35% (higher than generic notification baseline) |
| Mood → order conversion | ≥20% on low-mood days |
| Personal dialect divergence | ≥30% of users develop non-default mood-food mapping within 4 weeks |
| Crisis-mode triggers + resource clicks | Track but never use as success metric |
| D30 retention | ≥45% |

---

## If you submit this instead of a Tier S idea

**"Mood AI sounds gimmicky."**
→ Yes, at first glance. The defence has to lead with the cultural mapping, not the technology. Show the knowledge graph; walk through why dal-chawal is specifically sad-food, not just comfort food; explain the Bengali/Punjabi variance. The ethnography is the product, not the LLM.

**"How do you avoid the creepy-AI-reading-my-feelings vibe?"**
→ (1) Opt-in, once-daily, user-initiated response — never background inference. (2) Ephemeral data (30-day rolling). (3) Explicit forget-button. (4) Crisis-mode guardrail that defers to human/professional resources. (5) Tone calibration — agent asks, doesn't tell. "Lagta hai thoda meh hai?" not "I detect you're depressed."

**"Where's the hard engineering?"**
→ The cultural knowledge graph and the classification calibration. Both require real fieldwork, not LLM prompting. Not flashy, but defensible. MCP engineering is thin.

**"Isn't this just a skin over 'reorder comfort food'?"**
→ For a power user, maybe 40% of the time. The other 60% is the personal dialect layer discovering non-obvious mappings the user wouldn't have searched — e.g. the Tam-Brahm user discovering their "meh" food is curd rice even though they'd have typed "biryani" into the search bar.

**Recommendation:** submit only if you can build and defend the cultural graph. Without ethnographic grounding, this reads as "mood lookup table with Indian labels" — which is exactly the gimmick the review team will reject. If you're interested in the underlying pattern, consider folding it into Rasoi (Tier S #1) as the household-mood feature instead.
