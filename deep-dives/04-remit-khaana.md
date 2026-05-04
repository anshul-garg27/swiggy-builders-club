# 04 — Remit Khaana: Full Deep Dive

Food is the NRI remittance nobody talks about. Money moves in two taps; a hot thaali to mom in Lucknow requires a trusted intermediary.

---

## The one-sentence pitch

**Remit Khaana** lets NRIs in Boston / London / Dubai / Singapore send hot meals to their parents in any Indian pincode via WhatsApp, handling USD↔INR payment, cross-timezone scheduling, a Hindi phone-call confirmation to mom, and a post-delivery thaali photo back to the sender.

---

## The 90-second pitch

There are roughly 30 million NRIs with parents still in India. Most of them figured out remittance years ago — two taps on Wise or Remitly and ₹50,000 lands in dad's account before he finishes his morning tea. What they cannot do in two taps is send dinner. The mother doesn't use Swiggy confidently. The father thinks the app is a waste. The NRI son in San Jose could install the app on his mom's phone again but she won't use it. So the ritual remains what it was twenty years ago: the son calls, asks what she ate, she says "roti-sabzi", he feels guilty, he sends money "for Diwali", she deposits it into a fixed deposit, nobody eats anything because of the phone call.

The transaction that should happen is simple. The NRI should be able to send food the way they send money. One message. One confirmation. One receipt. But the current Swiggy flow assumes an Indian phone number, an Indian UPI, an Indian delivery address, and an Indian app user — and the NRI's parents are the weak link on at least two of those. So the guilt-of-distance demographic, the 30 million adult children who will pay whatever it takes to make their mother smile at dinner, cannot complete the purchase.

Remit Khaana fixes the whole pipeline. The NRI opens WhatsApp: *"Dinner for mom tonight, her usual, before 8pm Lucknow time."* The agent translates intent into a geographically-correct Swiggy Food order (Lucknow pincode, mom's saved preferences), charges the NRI's US credit card in USD, handles the INR payment to Swiggy on the backend, and — the crucial step nobody else does — calls mom on the phone in Hindi to confirm she's home and that this is expected, because a random Swiggy delivery arriving unannounced from nowhere is confusing and sometimes rejected. On delivery, the rider sends a photo of the thaali; the NRI gets a push with the photo and her mother's recorded voice note saying *"bahut achha khana tha, tension mat le."* Ritual complete in 90 seconds.

This is not a food-ordering feature. It's a remittance product whose currency is hot food. The margins of the transaction (you will pay a 10-15% premium to send dinner home in 90 seconds; you would have paid 30% for a cross-border UPI workaround you cobbled together) are real. And the demo video — son in NYC sends dal-chawal to mom in Kanpur, her voice note comes back — ends every Swiggy pitch meeting for the next decade.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Remit Khaana scores |
|---|---|
| MCP composition | ◐ Food MCP primary; scheduler + payments + telephony on top |
| Agent architecture | ✔ Multi-timezone planning, callback confirmation, split parties |
| Hard sub-problem | ✔ USD→INR + pincode reasoning + Hindi IVR to parents |
| Specific user | ✔ NRI 30-45 with aging parents in Tier-2/3 |
| Distribution hypothesis | ✔ NRI Reddit + FB "Indians in [city]" + diaspora Slack/WhatsApp |
| Compounding usage | ✔ Weekly if not more; guilt + love = high frequency |
| India-depth | ✔ Pincode, regional cuisine, Hindi callback, Indian banking |
| Banned-list clean | ✔ Swiggy-branded, no aggregation, no scraping |

Bonus: this opens a TAM that is structurally unreachable today — NRIs do not have Indian phone numbers or UPI, which is the current onboarding wall on Swiggy. Solving this expands Swiggy's addressable market by millions of high-ARPU users.

---

## Target user (persona)

**"Arjun Mehta, 34, Jersey City."** Engineering manager at a fintech. Wife and one toddler. Both parents in Lucknow, retired, live alone in Gomti Nagar. He remits ₹40,000/month to his parents' joint account via Wise; it takes four taps, costs him $3.80, clears in 12 minutes. He has tried to install Swiggy on his mother's phone three times. The last time his mother accidentally ordered eight biryanis instead of one (she tapped the number picker thinking it was a scroll) and cried. Arjun was furious with himself, not her.

Every Thursday evening in New Jersey is his parents' Friday morning in Lucknow. He wants to send his mother dinner at 7:45pm Lucknow time (10:15am his time) — her usual dal makhani, jeera rice, two butter nans from Moti Mahal, and if Moti Mahal is closed, then from Royal Café. He wants to pay in USD. He wants his mother to know it's coming so she doesn't mistake the delivery rider for someone with bad intent. He wants a photo of the food on her table after it arrives because that is the moment that undoes the guilt.

Today none of this is possible with any combination of existing tools. Arjun has been cobbling together a workaround involving a cousin in Lucknow, a WhatsApp group with five people, and three separate currency conversions. He would pay $15 extra per meal to have a single button.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    NRI Sender Channels                        │
│  WhatsApp (primary)     Web app (first-time setup wizard)     │
│  iMessage share-sheet (future)                                │
└──────────────────┬──────────────────────────────┬────────────┘
                   │                              │
                   ▼                              ▼
       ┌──────────────────────────────────────────────┐
       │       Agent Runtime (Claude Sonnet 4.6)      │
       │  Memory: recipient profiles, timezone, prefs │
       └──────────────────────┬───────────────────────┘
                              │
    ┌─────────────┬───────────┼───────────┬──────────────┐
    ▼             ▼           ▼           ▼              ▼
┌────────┐  ┌──────────┐ ┌─────────┐ ┌──────────┐ ┌────────────┐
│Timezone│  │Recipient │ │Payment  │ │Hindi     │ │Delivery    │
│ & TZ   │  │ Profile  │ │Orchestr │ │ IVR      │ │ Photo Relay│
│Planner │  │ (mom,dad │ │ (Stripe │ │Callback  │ │(rider pic →│
│(India  │  │ pref +   │ │USD →    │ │(Twilio + │ │ NRI push + │
│clocks) │  │ pincode) │ │Razorpay │ │Sarvam)   │ │ mom voice) │
│        │  │          │ │INR)     │ │          │ │            │
└────────┘  └──────────┘ └─────────┘ └──────────┘ └────────────┘
                              │
                              ▼
       ┌──────────────────────────────────────────────┐
       │             MCP Client Layer                 │
       └──────────────────────┬───────────────────────┘
                              │
                              ▼
                    ┌────────────────────┐
                    │ Swiggy Food MCP    │
                    │ (Indian pincode    │
                    │  search, order,    │
                    │  track)            │
                    └────────────────────┘
```

### Key components

**Timezone & TZ Planner.** Every order has two clocks: the NRI's local time and the recipient's India time. User intents are always rewritten to IST before Swiggy MCP calls. Scheduled orders ("send dinner tonight at 8pm Lucknow") go into a delay queue that fires on the target IST, not the sender's TZ.

**Recipient Profile.** Per recipient (user can have multiple — mom, dad, grandmother in different cities): saved address with pincode, preferred cuisines, restaurant allow/block list, dietary constraints (dad is diabetic, no sweets), relationship label, preferred callback language (Hindi-Urdu, Hindi-Devanagari, Tamil, Telugu, Bengali, Punjabi, Malayalam), sensitivity profile (mom needs voice confirmation; dad doesn't).

**Payment Orchestrator.** Stripe for USD/GBP/AED/SGD collection. Razorpay/Juspay on the Indian side for INR settlement to Swiggy. Wise-style mid-market FX with a transparent 2.5% markup (covers Stripe + RBI remittance friction + margin). LRS compliance: RBI's Liberalised Remittance Scheme allows Indian residents to remit outward; *inward* remittance in the form of services payment to Indian merchants by NRIs is cleaner legally. We settle through a licensed payments intermediary, not via hawala-style cash-in/cash-out.

**Hindi IVR Callback.** The single most important product feature. The moment the order is confirmed in Swiggy, the system calls the recipient's phone in their preferred language. Script: *"Namaste Aunty ji, Arjun ne aapke liye Moti Mahal se dinner bhejwa diya, 35 minute mein aa jayega, rider ka naam [X], number [Y]. Agar kuch dikkat ho, is number par call kar dijiye."* This is not optional. Without this call, unannounced deliveries get refused or confused elderly recipients call their children in a panic.

**Delivery Photo Relay.** At handover, the rider is prompted in-app to snap a photo of the food on the recipient's table (opt-in per order). Photo is pushed to the NRI's WhatsApp with the recipient's voice note if she agrees to record one. This is the whole emotional payload of the product.

---

## MCP tool usage plan

### Swiggy Food MCP

| Tool | When called |
|---|---|
| `search_restaurants` | Scoped to recipient's saved pincode, not sender's location |
| `get_restaurant_menu` | After agent picks top candidates; filter for dietary constraints |
| `search_menu` | For "her usual" ("dal makhani from Moti Mahal") resolution |
| `update_food_cart` | Build the order |
| `get_food_cart` | Read back to NRI in WhatsApp for confirmation |
| `place_food_order` | Fires on explicit sender confirmation |
| `track_food_order` | Polls for status; pushes milestones to NRI |
| `get_orders` | Reference past orders for "usual" intent resolution |

### Non-MCP integrations

| Tool | When called |
|---|---|
| Stripe | Charge NRI in local currency at order placement |
| Razorpay | Settle INR to Swiggy |
| Sarvam Bulbul | Hindi TTS for IVR callback |
| Twilio / Exotel | Phone call to recipient (Indian PSTN) |
| WhatsApp Cloud API | Sender comms channel |
| S3 + CloudFront | Delivery photo hosting (private URLs, 30-day expiry) |

### Example chained flow for "send mom dinner tonight, her usual"

```
1. Sender intent: "send mom dinner tonight, her usual, before 8pm"
2. Recipient Profile lookup: mom = Mrs. Mehta, pincode 226010,
   usual = Moti Mahal [dal makhani, jeera rice, 2 butter nan]
3. TZ Planner: "tonight" for mom in Lucknow = IST target, order by 19:00 IST
4. Food MCP: get_restaurant_menu(moti_mahal) — confirm open + in service area
5. Food MCP: update_food_cart([dal makhani, jeera rice, butter nan ×2])
6. Payment Orchestrator: quote USD $14.80 (₹1,240 + 2.5% FX + $0.40 fees)
7. WhatsApp to NRI: "Confirm? Moti Mahal, mom's usual, ₹1,240 / $14.80"
8. Sender: "yes"
9. Stripe: charge $14.80 → Razorpay: authorize INR ledger
10. Food MCP: place_food_order(payment_ref=razorpay_token)
11. Trigger Hindi IVR callback to mom:
    Sarvam TTS → Twilio call → "Namaste aunty ji, Arjun ne..."
12. Food MCP: track_food_order polled every 2min
13. On "delivered": push rider photo prompt
14. Rider photo uploaded → WhatsApp push to NRI
15. Mom voice note (optional) recorded during IVR closer → pushed to NRI
```

The whole flow from sender message to order placed is under 90 seconds. The Hindi callback to mom starts within 10 seconds of the Swiggy order-placed webhook.

---

## The hard parts

### 1. Cross-currency payment within RBI rules

**Problem:** NRIs paying with US/UK/Dubai cards for Indian-merchant services is a real compliance pathway but has non-obvious edges. You cannot just route a Stripe charge to an Indian merchant — you need a licensed payments intermediary on the Indian side, RBI's OPGSP (online payment gateway service provider) framework for cross-border small-value transactions, and clear bookkeeping for FX markups.

**Approach:**
- Use a licensed cross-border payments provider (Cashfree, PayU, or Razorpay's international product — all have OPGSP licenses)
- Transparent FX: show the user "we charge mid-market + 2.5%" and print the actual rate on the receipt
- Single-transaction cap at $100 initially (well below OPGSP thresholds, avoids KYC escalation)
- Every transaction has a clear purpose code (`P0802` — service payment) — cleaner than anything "remittance" labelled

### 2. Pincode targeting and "is this address even deliverable"

**Problem:** The NRI doesn't know if their mother's society is in Swiggy's delivery radius. They don't know which restaurants deliver to pincode 226010 at 7pm on a Wednesday. They can't tell from their side whether the order will actually reach her.

**Approach:**
- Pincode → deliverability check is the first call after intent parsing: `search_restaurants(pincode=X, serviceability=true)`
- If pincode is not serviceable, fall back to nearest serviceable area + flag to NRI ("Moti Mahal doesn't deliver to Gomti Nagar Phase 3 tonight — can try Royal Café or order from Hazratganj Moti Mahal")
- Save serviceable/non-serviceable learnings per recipient to speed up future orders

### 3. Recipient consent and age-appropriate UX

**Problem:** The recipient is often a 65-75 year old who did not install anything. Their number is receiving calls from "Swiggy" that they didn't ask for. If we design this poorly, we're harassing elderly strangers on behalf of their adult children.

**Approach:**
- First-time recipient flow: when an NRI adds a parent, we send a single gentle IVR to the parent explaining *"Aapke bête Arjun ne Swiggy par aapko khana bhejne ki sewa shuru ki hai. Agar aap theek hain, agle order par aapko phone aayega. Agar nahi chahiye, is number par 2 dabayein."*
- Parent can opt out any time by pressing a key during the callback
- Adult child sees opt-out status; if parent opts out, adult child gets a push asking them to call their parent directly and sort it out
- Frequency cap: max 2 calls to a recipient per 24h (to avoid call spam if the adult child orders a lot)

### 4. Emotional UX: the photo moment

**Problem:** The rider-photo-of-thaali is the product's killer feature and also its biggest failure mode. Riders won't always take a photo. Recipients won't always want to pose. The NRI's expectation (*"I'm going to see mom smiling at her dinner"*) has to be managed gracefully when the moment fails.

**Approach:**
- Opt-in per order, both sides. Default opt-in for first-time; user can silence photo feature on any future order.
- Rider incentive: ₹15 tip for a successful photo upload, built into the order total
- If no photo, send a warm fallback WhatsApp to the NRI: *"Dinner delivered at 7:47pm. Mom was home."* — matter-of-fact, not performative
- Voice note from recipient is also optional, captured at the end of the IVR call; if she says nothing, no push, no guilt

---

## 4-week solo-dev demo plan

### Week 1 — Cross-border payment + identity
- [ ] Stripe (US/UK/SG) collection wired in test mode
- [ ] Razorpay/Cashfree cross-border settlement sandbox
- [ ] NRI onboarding: signup, KYC-lite (name + phone + country + ID), recipient add flow
- [ ] WhatsApp Cloud API webhook for sender messages
- [ ] First-time recipient IVR (Sarvam TTS + Twilio) — opt-in callback

### Week 2 — Food MCP + pincode targeting
- [ ] Swiggy Food MCP connected
- [ ] Recipient profile with pincode-targeted search
- [ ] Single-intent happy path: "send mom dinner" → order placed in Lucknow from NY
- [ ] USD charged → INR settled pipeline working end-to-end
- [ ] TZ-aware scheduler (store IST-native targets)

### Week 3 — Hindi callback + repair flow
- [ ] Production Hindi IVR: order-confirmed call, script per recipient's preferred language
- [ ] Recipient opt-out mechanism (press 2 during IVR)
- [ ] Failure modes: restaurant closed, pincode not serviceable, recipient not reachable — all graceful
- [ ] Adult-child WhatsApp view of recipient opt-in state

### Week 4 — Photo relay + demo video
- [ ] Rider photo capture flow (in-app opt-in, ₹15 tip incentive on upload)
- [ ] Photo delivery to NRI with recipient voice note if available
- [ ] Record the demo: Arjun persona in NY sends dal-chawal to mom in Kanpur (this is the video)
- [ ] Architecture one-pager; compliance one-pager (OPGSP + DPDP)

### Stretch (v2)
- Scheduled recurring orders ("send mom lunch every Wednesday")
- Multi-recipient orders ("send dad + mom + nana nani dinner tonight")
- Wedding remittance: NRI sends sweets to 30 relatives across India for a wedding (multi-address logic)
- Reverse flow: Indian parents sending food to NRI-returning-on-vacation

---

## Naming & branding

- **Remit Khaana** — "Remit" is the word NRIs already know (remittance). "Khaana" is the thing. Together: self-explanatory in 4 syllables.
- Alternate: **Ghar Khana** (ghar = home), **Maa Bhej** (mom send), **DilBhej** (heart send)
- Tagline candidate (English-primary): *"Send dinner home the way you send money."*
- Tagline (Hinglish warm): *"Paisa toh bhej dete ho. Ab khana bhejo."*
- Brand positioning: NOT "food delivery for NRIs." It's "the remittance product where the currency is a hot thaali." Financial-product framing elevates it above the food-ordering noise.
- Visible Swiggy branding throughout — every delivery notification says "Swiggy", every receipt says "Swiggy Food via Remit Khaana."

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Target weekly active senders | 250 by Week 12 post-launch |
| Average orders/sender/month | 6-8 (high; guilt + love = high frequency) |
| Average order value | ₹1,200 ($14-16) — higher than domestic Swiggy average |
| Recipient opt-in rate | ≥ 85% |
| Photo-moment success rate | ≥ 60% of opt-in orders |
| Cross-border payment success rate | ≥ 98% (below this, pipeline is broken) |
| D30 retention among senders | ≥ 70% (once you've sent mom dinner, you keep sending) |
| Monetisation | 2.5% FX markup + ₹50 service fee per order = ~₹80-100 revenue/order |
| Unit economics | Net revenue per order > fulfillment cost (Swiggy + Stripe + SMS/IVR) from Day 1 |

---

## What Swiggy gets from featuring this

- **New TAM unlocked.** NRIs cannot currently use Swiggy because they don't have Indian phone+UPI. 30M+ high-ARPU users in USD/GBP/AED come online.
- **The single best demo video of the year.** Son in NYC sends dal-chawal to mom in Kanpur; her voice note plays back. Hits Indian diaspora media in 48 hours.
- **Cross-border revenue stream.** Swiggy gets USD-priced orders without building USD payment rails.
- **Narrative inversion.** Swiggy becomes the platform that connects NRI families, not just the delivery app. Emotional brand repositioning worth a year of above-the-line marketing.
- **Feeds into Dineout.** NRIs visiting home want to take their parents out. Remit Khaana is the wedge; Dineout bookings during NRI-visit windows are the follow-up.

---

## If Swiggy pushes back

**"Cross-border payments are a regulatory headache. Are we sure this is legal?"**
→ It is, under the OPGSP framework. We'll use a licensed intermediary (Cashfree / Razorpay Intl / Worldline) rather than building our own rails. Every transaction is a service payment with a clear purpose code (P0802), well under OPGSP's per-transaction cap. We'll share a one-page compliance summary signed off by a payments lawyer before going to production.

**"What if the parent rejects the delivery or the order goes to a stranger?"**
→ Hindi IVR callback before order placement is the mitigation. Recipient's opt-in state is checked before each order; failing opt-in triggers a WhatsApp ping to the NRI to resolve. Rider photo + voice note provide a delivery proof trail even when things are fine.

**"How is this different from me telling my brother to order on Swiggy for my parents?"**
→ The whole point is that 80% of NRIs don't have a brother in the same city as their parents. Parents often live alone. Even when a sibling exists, asking them every week to place food orders is exactly the kind of emotional labour the NRI is trying to avoid. Remit Khaana makes the NRI the direct agent, not a proxy through their sibling.

**"Is this big enough to be worth a featured slot?"**
→ 30M NRIs × $15 per order × 4 orders/month = $1.8B/year theoretical TAM. Realistically at 5% penetration over 3 years: $90M/year revenue, $3M/year gross margin for Swiggy from service fees alone. That's a real business, not a vanity feature. And the PR story is probably worth more than the revenue in the first two years.
