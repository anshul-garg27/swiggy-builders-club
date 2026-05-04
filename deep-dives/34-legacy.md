# 34 — Legacy: Deep Dive

Tier B — 15/25. Family food heritage capture. Emotionally powerful, commercially thin. Submit only if you're genuinely moved by the problem.

---

## The one-sentence pitch

**Legacy** is a family food-memory recorder that interviews grandparents in their own voice, captures the dishes and restaurants that defined a family, and re-orders them on anniversaries and death-anniversaries as a kind of edible remembrance.

---

## The 90-second pitch

When a grandparent dies, their food goes with them. The specific way nani made aloo gobi, the Sunday-morning restaurant grandpa took every grandchild to since 1982, the biryani spot he went to after every work-promotion. Most Indian families have a handful of these. Nobody writes them down. Twenty years later, the memory is a ghost.

Legacy is a WhatsApp voice-interview bot. A family member sets it up once; nani or dada gets a weekly call in Hindi asking one open question: *"Apni shaadi ke baad ki favorite dish kya thi?"* or *"Babuji ka Sunday ka restaurant kaun sa tha?"* Answers are transcribed, cross-referenced with Swiggy's restaurant catalogue where possible, and stored as a family food-heritage book.

The commerce layer is light but present. On birthdays of deceased grandparents, the agent offers to place the favourite restaurant order and deliver it to the family. On the death-anniversary (shraadh), it suggests the sattvic meal they used to make. On the daughter's wedding day, it surfaces the halwai grandma would have chosen. It's memory as commerce — tiny volume, deep meaning.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weaknesses:**

1. **Commercial signal is thin.** Maybe 3-5 orders per family per year. AOVs are normal. This is not a revenue product.
2. **Retention is paradoxical.** A product that gets used most when someone dies is a product people don't want to use. Habitual engagement is low.
3. **Sensitivity around death is high.** "We noticed it's nani's death-anniversary next week" is easily tone-deaf. One bad push kills trust permanently.
4. **Not MCP-heavy.** Food MCP is used occasionally. Most of the work is conversational AI + transcription + memory storage — could be built without MCP at all. Weak on the "why Swiggy" axis.
5. **Demo video is hard.** A grandparent describing their late spouse's favourite dish is powerful, but also exploitative-looking if handled poorly.

**What would promote it:**

- **Shift from death-anniversary to wedding/birth capture.** Capture a grandparent's cooking *while they're alive*, active weekly engagement. Now it's a living-heritage product with daily voice interactions, not a grief product.
- **Pair with Darbar (idea 36).** If the family heritage is royal or regional cuisine, the agent becomes a *discovery* companion — surfacing restaurants in the family's ancestral cuisine the grandchildren never tasted.
- **Merge with Wedding Week (Tier S #9).** Legacy becomes the "pre-wedding family food ritual capture" step — which ancestors' dishes should we cook? That fits naturally into the 7-day wedding orchestrator.

With the Wedding Week merge, this becomes part of a Tier S composite.

---

## Target user (persona)

**"Meera, 34, Mumbai"** — her 74-year-old grandmother lives in Kolkata with a caregiver. Meera visits twice a year. She's aware her nani won't be around forever; her own mother passed away three years ago, and she doesn't have a single recording of her mom's voice telling a food story. This haunts her. She would pay ₹999 one-time to set up a weekly nani-interview bot.

Secondary user: adult children of recently deceased parents, for whom Legacy functions as a "grief ritual" tool — anniversary orders that replay the shared ritual.

---

## Architecture sketch

```
┌──────────────────────────────────────────────┐
│  Setup: grandchild fills a form              │
│  (grandparent's phone, language, family tree)│
└────────────────┬─────────────────────────────┘
                 │
                 ▼
       ┌─────────────────────────────────┐
       │  Weekly Voice Call / WhatsApp   │
       │  (Twilio outbound)              │
       │  one open question per week     │
       └───────────────┬─────────────────┘
                       │
                       ▼
       ┌─────────────────────────────────┐
       │  Sarvam Shuka ASR (Hindi/Bengali│
       │   /Tamil/...)                    │
       └───────────────┬─────────────────┘
                       │
                       ▼
       ┌─────────────────────────────────┐
       │  Claude Sonnet 4.6              │
       │  - summarises answer            │
       │  - extracts dish/restaurant     │
       │  - cross-refs Food MCP catalogue│
       │  - stores in family tree        │
       └───────────────┬─────────────────┘
                       │
                       ▼
       ┌─────────────────────────────────┐
       │  Family Heritage Store          │
       │  (Postgres + audio in S3)       │
       │  queryable: by person, occasion,│
       │  dish, restaurant               │
       └───────────────┬─────────────────┘
                       │
                       ▼
       ┌─────────────────────────────────┐
       │  Anniversary Engine             │
       │  - Panchang for lunar dates     │
       │  - Gregorian birthdays          │
       │  - shraadh tithi calc           │
       │  - triggers order suggestions   │
       └───────────────┬─────────────────┘
                       │
                       ▼
                 ┌───────────┐
                 │ Food MCP  │
                 │  (on-demand│
                 │   orders) │
                 └───────────┘
```

---

## MCP tool usage

**Food MCP (the only real usage):**
- `search_restaurants` — match a grandparent's described restaurant to a listing ("Flurys, Park Street" → Swiggy listing)
- `search_menu` — match a named dish across the catalogue
- `get_restaurant_menu` + `place_food_order` — execute anniversary orders

**Not used:** Instamart, Dineout. Attempting to force them in weakens the pitch — honest framing says Food is the only fit.

---

## The hard parts

### 1. Regional language ASR at grandparent voice quality

Nani's Bengali on a landline is harder than Sushila aunty's WhatsApp voice note on a modern phone. Elderly voices are quieter, slower, often in dialect (Bengali-with-Hindi-mixing, Tamil-with-English-mixing). Sarvam Shuka supports 10 Indian languages but quality varies. The pipeline needs speaker-adapted acoustic models for ages 65+ and a human-in-the-loop correction step for the first 4 weeks per user.

### 2. Dish/restaurant disambiguation from imprecise memory

Grandpa says "the mutton biryani on Free School Street with the brass plate." There's no brass plate on the menu description. Need a fuzzy matcher: geographic pincode guess + cuisine + price-range + era cue → candidate set → present to user for confirmation. Accept that 30% of heritage entries will be un-mappable to Swiggy and live as audio-only memory, not orderable.

### 3. Emotional engine calibration

The anniversary-order nudge is the commerce moment and the single most delicate part of the product. The difference between "we remembered her favourite dish" and "we are monetising your grief" is one line of copy. Solution: hard rule that anniversary nudges are sent only to the original setup user (Meera), never pushed to the grandparent's phone. Nudge copy reviewed against a small corpus of tone-safe examples. Never automated — always "would you like to..." not "ordering now unless you cancel." Opt-out available at any point.

---

## 4-week solo-dev demo plan

**Week 1** — Setup flow (grandchild onboarding). Postgres schema for family tree and heritage entries. Twilio outbound voice skeleton in Hindi + Bengali.

**Week 2** — Weekly interview bot: one open question per week. Sarvam ASR + Claude summariser. Heritage entry auto-created from answer.

**Week 3** — Food MCP matcher: dish + restaurant → Swiggy listing. Anniversary engine with Panchang dates. Opt-in order suggestion flow.

**Week 4** — Demo video: grandchild in Mumbai, grandmother in Kolkata. Real weekly-call clip (with consent). Show a heritage entry being created. Skip to shraadh-day order flow (simulated). Closing: *"Kitne log ka nuskha yaad rakhenge?"*

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Active grandparent profiles | 50 by Week 12 |
| Interview response rate | ≥40% (grandparents answering the weekly call) |
| Heritage entries captured per family | ≥20 over 6 months |
| Anniversary orders triggered | 2-4 per family per year |
| User-reported "this mattered" rate | Qualitative NPS is the only honest measure |

---

## If you submit this instead of a Tier S idea

**"This isn't really a commerce product."**
→ Correct. It's an emotional product with a light commerce layer. If Swiggy's bar is GMV-per-user, this fails. If their bar is "featured in a marketing story no competitor can reproduce," this wins. The framing decides.

**"Why does Swiggy care?"**
→ Two reasons. (1) The videos this product will produce — grandchild in Mumbai capturing nani's last food memory from Kolkata — are the most powerful Indian tech ads of the year. That's brand value Swiggy can't buy. (2) Elder-care-adjacent commerce is a megatrend; Aushadhi Sathi (Tier S #5) shares the vein. Legacy is the emotional complement to Aushadhi's functional one.

**"MCP depth is weak."**
→ Admitted. Food MCP is the only real integration, and the core tech is voice + memory graph. If you're applying primarily to showcase MCP engineering, pick a different idea. Legacy is for someone whose strength is product sensitivity, not server orchestration.

**"Isn't this going to feel creepy?"**
→ The default mode is opt-in, initiated by a grandchild, consented by the grandparent. Every message is "would you like to..." The product works only in the consenting case and dies silently otherwise. The tone test is: would you be proud to show your own grandmother this? If not, it's wrong.

**Recommendation:** submit only if (a) you have a personal story driving this and (b) you can produce a tone-perfect demo video. If you can do both, it's a high-prestige but low-traffic application. Consider it a Tier B sleeper — could surprise if the review team is moved by the demo.
