# 32 — Chef Chacha: Deep Dive

Tier B — 15/25. Real-time voice cooking coach with mid-cook Instamart restock. Strong voice UX; narrow user count.

---

## The one-sentence pitch

**Chef Chacha** is a hands-free voice cooking coach that walks you through Indian recipes step-by-step and, the moment you say "oh no, haldi khatam ho gayi," places a 10-minute Instamart order for the missing ingredient without you washing your hands.

---

## The 90-second pitch

Home cooking in India is a two-hand, no-screen activity. You have onion-wet fingers, atta-dusted palms, and oil at 180°C. You cannot tap a screen. Cooking videos on YouTube require you to constantly unlock the phone with your nose. Written recipes require you to re-read the step you were on every three minutes.

Chef Chacha is a voice-only kitchen companion that runs on a phone propped against the spice jar. You tell it "dal makhani for four" and it walks you through, step by step, at your pace. It waits when you chop. It re-explains when you say "fir se bol." It knows when to say "ab pressure cooker mein 4 whistles" and hold until you tell it the whistles are done.

The product hook is the mid-cook ingredient failure. Running out of jeera at the tadka step is the single most frustrating moment in a home kitchen. Chacha hears "jeera nahi hai" and quietly places an Instamart 10-minute order for 100g Everest jeera, tells you "delivery 8 minutes, chalo meanwhile garlic kaat lo," and routes around the failure without breaking your cooking flow. The voice UX is the differentiator; mid-cook restock is the wedge that justifies it using Swiggy MCP at all.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weaknesses:**

1. **Home-cooking frequency is not daily for most Swiggy users.** The strong Swiggy user is often cooking 3× a week or less. Chacha is useful 1-2× per week per user at best. Retention math is weak.
2. **The "mid-cook restock" moment is rare.** Most cooks plan ingredients beforehand. The product's commercial hook fires maybe 1 in 8 cooking sessions. Not every session converts to an Instamart order.
3. **Already crowded.** Cooking apps, YouTube, recipe books, grandma-phone-calls all serve the step-by-step use case. Chacha has to beat them on voice + Instamart, not just one.
4. **Voice-only UX is hard to demo in a 30-sec reel.** Swiggy's curation pipeline rewards visual moments. A podcast-style "I talked to it while cooking" demo doesn't pass the one-shot reel test.

**What would promote it:**

- **Shift from recipes to dabba-replacement.** "I'm cooking tonight" becomes a daily trigger. Add post-cook review and next-day prep suggestions.
- **Pair with Rasoi's household memory.** Chacha inherits the household's dietary rules and ingredient pantry, becoming Rasoi's hands-on sub-agent. Now it's a piece of a bigger system, not a standalone app.
- **Build for professional home-chefs / tiffin-service operators.** They cook daily for 20+ people, the restock moment is frequent, retention is near-guaranteed. B2B wedge.

With the tiffin-operator framing, this becomes Tier A.

---

## Target user (persona)

**"Priya, 34, Pune"** — works from home, cooks dinner 4× a week for her family of three. Uses a mix of her mom's recipes and YouTube. Runs an Instamart order once a week for groceries. Hates washing hands to check phone during cooking. Would pay ₹199/month for a kitchen assistant that "just works on voice." Indian cook who is not a YouTube-following foodie but is comfortable with voice tech (uses Alexa-free Indian equivalents, sends voice notes on WhatsApp).

---

## Architecture sketch

```
┌─────────────────────────────────────────────────┐
│  Phone (android/iOS web app, mic-always-on)     │
│  Wake phrase: "Chacha?"                         │
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
       ┌───────────────────────────────┐
       │  Streaming ASR                │
       │  Sarvam Shuka (Hinglish)      │
       │  ~300ms first-token latency   │
       └──────────────────┬────────────┘
                          │
                          ▼
       ┌───────────────────────────────┐
       │  Dialogue Manager             │
       │  - state: step N of recipe    │
       │  - intent classifier          │
       │    (next, back, substitute,   │
       │     out-of-ingredient, pause) │
       └──────────────────┬────────────┘
                          │
           ┌──────────────┼──────────────┐
           ▼              ▼              ▼
      ┌─────────┐  ┌────────────┐  ┌───────────┐
      │ Recipe  │  │ Ingredient │  │ Instamart │
      │ KB      │  │ Substitute │  │ Quick-    │
      │ (200+   │  │ Graph      │  │ restock   │
      │ Indian  │  │            │  │ MCP       │
      │ recipes)│  │            │  │           │
      └─────────┘  └────────────┘  └───────────┘
                          │
                          ▼
               ┌────────────────────┐
               │ Streaming TTS      │
               │ Sarvam Bulbul      │
               │ (warm chacha voice)│
               └────────────────────┘
```

---

## MCP tool usage

**Instamart MCP primary (this is the Swiggy justification):**

- `search_products` — ingredient → SKU mapping, called on "out-of-X" events
- `update_cart` — add missing ingredient
- `checkout` — confirm with voice "haan" before money moves
- `track_order` — ETA narration during cooking ("2 minutes aur, chalo tadka thoda ruko")
- `get_orders` — history for "which haldi brand you usually buy" inference

**Food MCP (fallback only):**
- `search_restaurants` + `place_food_order` — for the "I give up, order khana" escape hatch mid-cook

---

## The hard parts

### 1. Streaming voice latency budget

A cooking coach with 3-second response lag feels like talking to a broken radio. Budget: ≤800ms from user-pause-detection to TTS-first-syllable. That means streaming ASR (Sarvam Shuka's streaming endpoint), streaming Claude inference (partial tokens start flowing at ~200ms), and streaming TTS. Cold starts are fatal; keep a warm connection pool per active session. Hardest engineering challenge on this list.

### 2. Intent classification under kitchen noise

Pressure-cooker whistles, mixer grinders, ghee splutter. ASR will mishear at 40%+ WER on unconstrained speech. Solution: constrained grammar per step. When Chacha is mid-step, it expects a finite vocabulary — "next," "repeat," "haldi nahi hai," "kitna," "ho gaya." Weighted FST over the Claude intent output biases toward the plausible next utterances. Recover 90%+ usable intent even when ASR is noisy.

### 3. Ingredient substitution graph

"Dal makhani needs kasuri methi" — user says "nahi hai." Chacha should instantly offer (a) a 10-minute Instamart order, (b) a substitution ("dried mint + a pinch of ajwain works"), or (c) skip with quality warning. The substitution graph needs 500+ Indian ingredients and context-specific substitutes (kasuri methi in dal makhani ≠ kasuri methi in paratha). Hand-curated seed; extend via Claude generation + human review. Hard to get right; easy to look stupid ("substitute ginger with water").

---

## 4-week solo-dev demo plan

**Week 1** — Web app skeleton (Next.js + WebRTC mic). Streaming ASR integrated. Sarvam Bulbul TTS streaming. Hello-world turn-taking.

**Week 2** — Recipe KB (10 flagship recipes: dal makhani, chole, biryani, rajma, aloo paratha, paneer butter masala, chicken curry, pulao, khichdi, upma). Dialogue manager state machine. "Next step / repeat" flow works.

**Week 3** — Instamart MCP integrated. "Haldi nahi hai" → restock flow end-to-end with voice confirmation. Substitute graph for top 50 ingredients. Intent classifier with constrained grammar.

**Week 4** — Polish. Record demo: Priya cooking dal makhani, hits the jeera-out moment, Chacha restocks, food + restock arrive, voice-over explanation. Single-take video.

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Sessions/week/active user | ≥3 |
| Restock-trigger rate per session | 10-15% |
| Instamart AOV via Chacha | ₹150-300 (small restocks) |
| Voice turn-latency p95 | <1.5s |
| Session completion rate | ≥70% (user doesn't abandon mid-recipe) |

---

## If you submit this instead of a Tier S idea

**"Is the mid-cook restock really a frequent enough trigger?"**
→ Honestly no. About 1 in 8 sessions. But AOV is small and habitual — like chewing gum at checkout. The voice coach is the retention driver; restock is the commerce wedge. Chacha has to be worth using even on sessions that don't restock.

**"How does this beat YouTube?"**
→ Hands-free and interactive. YouTube pauses when you don't touch it, doesn't know what step you're on, and doesn't restock your jeera. The bar isn't "replace YouTube" — it's "be the voice assistant YouTube doesn't have." Alexa-for-cooking, basically, except Alexa can't place an Instamart order.

**"Won't this get eaten by a native Alexa/Google skill?"**
→ Possibly. The moat is (a) Hinglish-native voice, (b) Instamart integration, (c) Indian recipe KB. All three need work no foreign platform will invest in for ₹5/day margin per user.

**"Voice-only is hard to demo."**
→ Genuine concern. The demo video needs visible cooking + visible Instamart delivery arriving, with Chacha's voice overlaid. It's not a 30-second reel; it's 90 seconds of cinema-vérité. Less shareable than a grandma voice demo.

**Recommendation:** submit only if voice-pipeline engineering is your strength. If you can't hit 1.5s p95 latency, the product fails hard in demo. Thali (Tier S #2) is a simpler voice product with clearer TAM — reach for it first.
