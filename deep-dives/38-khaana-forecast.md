# 38 — Khaana Forecast: Deep Dive

Tier B — 15/25. Anticipatory cart — predicts your next order and one-taps it. Lazy-user UX win; privacy-sensitive and easy to get wrong.

---

## The one-sentence pitch

**Khaana Forecast** is an anticipatory-cart agent that predicts your next Swiggy order from history, time-of-day, weather, and calendar context, then pre-stages it so a single WhatsApp tap at 8:47pm places exactly what you were about to order anyway.

---

## The 90-second pitch

Most Swiggy orders are predictable. The Tuesday 1pm lunch from the same Darshini. The Friday 9pm biryani. The Monday 8am filter coffee. The average heavy user has 40% of their orders coming from the same five restaurants. Yet every order still requires: open app, browse, re-pick, scroll the menu, add, checkout, pay. That's 90 seconds of decision fatigue for a decision the user has already made in their head.

Khaana Forecast runs as a background predictor and a foreground one-tap. Every evening at 6pm, based on your day-of-week/weather/calendar pattern, it DMs you: *"Thursday, 28°C, you look like biryani + masala chaas tonight (Paradise). Tap to confirm."* If you tap, the cart is already staged — no menu, no options, no search. If you don't tap, it never pushes again that day. Over months, its hit rate on predictions climbs from 50% to 75%+.

The product is the opposite of a discovery app. It is the anti-app: no scroll, no decide, no think. For the 70% of weeks that are routine, Khaana Forecast converts Swiggy from a 90-second transaction to a 3-second transaction. For novelty weeks, users just ignore it and use the regular app.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weaknesses:**

1. **Privacy is the hard edge.** "We predicted your Tuesday biryani before you thought of it" reads as creepy if tone is off. Users who notice the prediction getting *too* accurate get uncomfortable fast.
2. **Prediction accuracy cliff.** Sub-70% hit rate kills the one-tap premise. A wrong-prediction tap-and-cancel is strictly worse than the regular app experience.
3. **Cannibalisation risk.** If 100% of predicted orders would have happened anyway, Khaana Forecast adds zero GMV — just shifts channel. Swiggy's review team will smell this immediately.
4. **"Lazy-user UX" isn't a product, it's a UI decision.** Reviewer's instinct: this is a Swiggy-app-home-screen redesign, not a standalone MCP app. Why does it need a separate developer?
5. **Low India-depth score.** The pattern is universal (routine-user behaviour exists everywhere). Nothing Indian-specific in the prediction model.

**What would promote it:**

- **Add a household layer.** Predict not your order but your household's next dinner, considering who's home (GPS/calendar signals with consent), who's cooking, what's in the Instamart stock. Now it's Rasoi-adjacent and the prediction accuracy can lean on family rhythm, not just personal history.
- **Add a budget envelope.** Predict + enforce a monthly food-spend cap. Now it's not just convenience, it's financial help for middle-class users. That's a real Indian value prop.
- **Sell it as a Swiggy-app feature prototype, not a standalone app.** Honest framing: "I'm prototyping anticipatory-cart UX for Swiggy to integrate natively; MCP lets me ship it outside the app as a proof." Candid self-framing may score better than pretending it's a business.

With the budget-envelope variant, this becomes Tier A.

---

## Target user (persona)

**"Rohit, 30, Gurgaon"** — senior engineer, 6 Swiggy orders/week, strong routine. Orders from the same 4 restaurants 70% of the time. Dreads the "what should I eat" decision; usually defaults to the same biryani place after 3 minutes of scrolling. Would pay ₹299/month to not have to open the app for the routine nights. Strong digital literacy; comfortable with prediction-based UX.

Not the user: the exploratory foodie (Darbar's user). They want discovery, not autopilot.

---

## Architecture sketch

```
┌──────────────────────────────────────────────┐
│  WhatsApp (evening prediction push)          │
└───────────────┬──────────────────────────────┘
                │
                ▼
     ┌──────────────────────────────────┐
     │  User Signal Store                │
     │  - order history (Food MCP)       │
     │  - time-of-day pattern            │
     │  - weather (IMD API)              │
     │  - calendar (Google Calendar opt) │
     │  - UPI-salary-day (opt)           │
     └────────────────┬─────────────────┘
                      │
                      ▼
     ┌──────────────────────────────────┐
     │  Prediction Model                 │
     │  - personal gradient-boosted      │
     │    classifier per user            │
     │  - inputs: dayOfWeek, hour, temp, │
     │    calendar-busy, last-3-orders   │
     │  - output: {restaurant, dish, p}  │
     │  - fallback to Claude reasoning   │
     │    when confidence < 0.6          │
     └────────────────┬─────────────────┘
                      │
                      ▼
     ┌──────────────────────────────────┐
     │  Confidence Gate                  │
     │  p ≥ 0.75 → push prediction       │
     │  p < 0.75 → skip (silent)         │
     │  never send a wrong guess         │
     └────────────────┬─────────────────┘
                      │
                      ▼
             ┌──────────────┐
             │  Food MCP    │
             │  stage cart  │
             │  one-tap     │
             │  confirm     │
             └──────────────┘
```

---

## MCP tool usage

**Food MCP:**
- `get_orders` — training data for prediction
- `search_restaurants` — validate prediction target is currently live + delivers
- `get_restaurant_menu` — confirm dish still available
- `update_food_cart` — stage
- `place_food_order` — execute on tap

**Instamart MCP (light):**
- `get_orders` — pantry-stock signal (did they just buy masala? likely cooking tonight → don't predict delivery)

Cross-server is shallow here (pantry signal is a nice-to-have, not core). Honest MCP depth: 3/5.

---

## The hard parts

### 1. Prediction model training per user

Personalised gradient-boosted classifier needs ~50 orders minimum to converge. Below that, cold-start is user-reported preferences + global priors ("Friday dinner = most-ordered dish this past month"). Over 12 weeks, model accuracy climbs from 50% to ~75% for routine users. Calibration is essential: confidence scores need to be actually calibrated, not LLM-vibes-based, because the confidence gate is the product's safety mechanism.

### 2. The "silent skip" rule

The single most important product discipline: when confidence < threshold, the agent sends *nothing*. Sending a low-confidence guess and being wrong kills trust. Calibrating the threshold is empirical — start at 0.75, measure user ignore-rate of predictions, pull threshold up until ignore-rate is below 15%. Over-predict → users stop reading. Under-predict → users don't see value. Finding the threshold is a 6-week tuning loop.

### 3. The privacy line

A prediction message that's too accurate feels like surveillance. Solution: keep copy humble and ask, don't assert. Not *"You always order biryani at 9pm on Thursday"* but *"Biryani mood?"* The model knows more than the copy reveals. Additionally: strict opt-in on calendar/location/UPI-salary signals (each toggleable independently), no signal storage beyond what's needed for the model, explicit "forget me" button that wipes state. Treat prediction data like medical data.

---

## 4-week solo-dev demo plan

**Week 1** — Food MCP auth. Pull developer's own order history (ideally ≥100 orders). Postgres schema for signals. Feature engineering.

**Week 2** — Gradient-boosted classifier v1. Calibration on held-out weeks. Confidence gate skeleton. Evening-push WhatsApp bot (without prediction yet).

**Week 3** — Weather hook. Calendar hook (Google Calendar OAuth, optional). Confidence threshold tuning over 7-day test window.

**Week 4** — Pilot with 3 users who have ≥100 orders of history. Track predict-rate + hit-rate. Demo video: 5-day compressed timelapse showing the push, tap, arrival cycle. Include one "model-guessed-wrong" day where agent correctly stayed silent.

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Prediction push rate | ≤4 per week per user (silent on other days) |
| Push-to-tap conversion | ≥50% |
| Prediction accuracy (on orders placed via Forecast) | ≥75% exact-match, ≥90% restaurant-match |
| False-positive push rate (user explicitly rejects) | ≤10% |
| Incremental vs cannibalised orders | Honest answer: ~80% cannibalised. Remaining 20% is pure additive (orders that would not have happened due to laziness). |

---

## If you submit this instead of a Tier S idea

**"Won't this just cannibalise existing orders?"**
→ Mostly yes, by design. The 20% additive is real (lazy-user-who-otherwise-skipped-dinner), but 80% is channel-shift. The argument to Swiggy is not GMV; it's retention — users who reduce friction stay subscribed longer. Honest framing: this is a retention tool, not a growth tool. If Swiggy's KPI is weekly active users, this helps. If it's GMV growth, this doesn't.

**"Feels creepy."**
→ Real concern. The copy discipline (ask, don't assert) plus the silent-skip rule plus the opt-in signals plus the forget-button are the four levers. Any one missing and the creep factor spikes. This is the hardest product-design challenge in the list.

**"Why is this an MCP app and not a Swiggy feature?"**
→ Honest answer: it should probably be a Swiggy feature. This is prototyping a UX pattern for potential native integration. If you submit it, say so — don't pretend it's a standalone business.

**"What's the engineering signal?"**
→ Calibrated prediction with confidence gating is a real ML system (not just prompt engineering). The calibration discipline — making sure 0.8-confidence predictions are actually right 80% of the time — distinguishes this from a naive LLM-recommends-food product.

**"India-depth?"**
→ Weak. 2/5. The pattern generalises globally. The only Indian-specific signal is salary-day (which is meaningful for middle-class spending rhythm) and weekend-vs-weekday cadence (which shifts for Friday-Saturday vs Saturday-Sunday depending on office type). Not enough to score high here.

**Recommendation:** submit only if you're comfortable framing it as a Swiggy-native-feature prototype, not a standalone app. If you want a stronger Tier A idea in the same anticipatory-UX vein, Salary Day Rasoi (#16) has better India-depth, or merge this into Rasoi as the predictive module. Standalone, this is a nice UX demo but not a strong application.
