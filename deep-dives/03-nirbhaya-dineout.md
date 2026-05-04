# 03 — Nirbhaya Dineout: Full Deep Dive

A Dineout booking agent that treats the reservation as step 1 of a 4-step "I'm home safe" ritual, not the endpoint.

---

## The one-sentence pitch

**Nirbhaya Dineout** is a women's-safety layer on top of Swiggy Dineout bookings: the agent picks venues with safety reasoning (lighting, transit proximity, cab pickup, late-hour context), auto-shares the booking with trusted contacts, and runs a post-dinner "did you get home?" handoff — turning a restaurant reservation into a complete trust pipeline.

---

## The 90-second pitch

Every Indian urban woman has a dinner-booking ritual that their male friends don't have. Before she commits to a venue, she's thinking: is this place well-lit? Is the crowd OK for a 4-woman table at 9pm? Is there a metro station within a 5-minute walk or am I dependent on a surge-priced cab at midnight? If she's a mother of a college-going daughter, the same calculation runs: where is she going, with whom, what's the exit plan, when does she say "I'm home"?

Every Dineout-style app treats the booking as the finish line. It isn't. It's step 1 of a four-step ritual: (1) pick a safer venue, (2) tell the people who need to know where you are and when, (3) have a clean exit — cab pre-booked, not hailed at 11:30pm outside a dark restaurant, (4) confirm you're home. Nobody completes step 4 in the app they used for step 1.

Nirbhaya Dineout collapses the ritual into one agent. It scores restaurants on venue-safety features (open lighting, cab pickup zone, distance to nearest police station and well-lit transit), filters Dineout's catalog to a safer subset for the time-of-day + group-composition context, auto-shares the booking and live location with a trusted-contact list at the point of booking, and handles the exit — Uber/Rapido pre-booked for the end of the reservation, "reached safely" auto-ping at the user's home coordinates. The user's mother, partner, or flatmate is looped in without anyone having to remember to text. This is how urban Indian women already operate manually; the agent just removes the coordination load.

The Dineout MCP server is the underused one in the program (almost every applicant will demo Food + Instamart). Nirbhaya Dineout makes Dineout the hero server and earns a moat through a domain — urban women's safety — that no generic agent builder will touch with both hands.

---

## Why this wins the review

Mapping to `00-program-decoded.md` signals:

| Signal Swiggy rewards | How Nirbhaya scores |
|---|---|
| MCP composition | ✔ Dineout primary (under-demoed server!) + Maps + SMS |
| Agent architecture | ✔ Multi-party coordination, trust-state machine |
| Hard sub-problem | ✔ Venue safety scoring from open data + graceful privacy |
| Specific user | ✔ Urban women 18-40; parents of college-going daughters |
| Distribution hypothesis | ✔ Every woman has 5 friends who need this — word-of-mouth |
| Compounding usage | ✔ Every night out = one booking; frequent urban users |
| India-depth | ✔ Dineout cities, Indian transit realities, Indian safety context |
| Banned-list clean | ✔ Swiggy-branded, no aggregation, no scraping (safety features from open data) |

Bonus: it's the rare Tier-S pitch with a credible ESG story. Swiggy can surface this on International Women's Day, International Day for the Elimination of Violence Against Women, or Raksha Bandhan without the narrative feeling forced.

---

## Target user (persona)

**"Ananya, 27, HSR Layout Bangalore."** Product designer at a late-stage SaaS startup. Lives alone in a 1BHK. Two to three dinners a week with friends or colleagues, most in Indiranagar or Koramangala. She won't book anywhere below a 4.2 rating, won't book past 9:30pm in a lane she hasn't been in before, and always cross-checks on Google Maps Street View to see if the pavement outside the restaurant is lit. Her ritual: (1) screenshot the booking to her mom's WhatsApp, (2) share live location at arrival, (3) pre-book an Uber before leaving her flat so she's not standing on the street at 11:15pm tapping "find ride", (4) text her flatmate "home" when she's in.

She doesn't feel unsafe often. She just runs the ritual every time because one bad evening costs more than ten evenings of marginal friction.

**Parallel persona: "Mrs. Iyer, 54, Chennai Alwarpet."** Her daughter is in second year at Stella Maris. Her daughter goes out with college friends. Mrs. Iyer sleeps better when she knows where her daughter is and when her daughter is home. She will pay ₹199/month for this product because the alternative is texting her daughter "reached?" at 11pm and waiting 40 minutes for a reply.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                        User Channels                          │
│  WhatsApp (primary)    Web PWA (booking + trust-contact mgmt) │
│  iOS/Android share-sheet intent handler                       │
└───────────────┬──────────────────────────────┬───────────────┘
                │                              │
                ▼                              ▼
       ┌──────────────────────────────────────────────┐
       │          Agent Runtime (Claude Sonnet 4.6)   │
       │  Tools: Dineout MCP, Maps API, SMS gateway,  │
       │         Cab API, Trust-Contact store          │
       └──────────────────────┬───────────────────────┘
                              │
         ┌──────────┬─────────┼──────────┬────────────┐
         ▼          ▼         ▼          ▼            ▼
    ┌─────────┐ ┌────────┐ ┌───────┐ ┌─────────┐ ┌──────────┐
    │ Safety  │ │ Trust  │ │ Live  │ │ Exit    │ │ Audit &  │
    │ Scorer  │ │ Contact│ │ Loc   │ │ Planner │ │ Consent  │
    │ (ML +   │ │ Graph  │ │ Share │ │ (Cab    │ │ Log      │
    │ open    │ │ (per   │ │ (TTL- │ │ pre-    │ │ (GDPR/   │
    │ data)   │ │ user)  │ │ based)│ │ book)   │ │ DPDP)    │
    └─────────┘ └────────┘ └───────┘ └─────────┘ └──────────┘
                              │
                              ▼
       ┌──────────────────────────────────────────────┐
       │           MCP Client Layer                   │
       └─────────────────┬────────────────────────────┘
                         │
                         ▼
                ┌────────────────────┐
                │ Swiggy Dineout MCP │
                │ (search · details ·│
                │  slots · book)     │
                └────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
   ┌──────────┐   ┌───────────┐   ┌───────────┐
   │ OSM +    │   │ Twilio    │   │ Uber /    │
   │ Gov open │   │ SMS +     │   │ Rapido    │
   │ crime    │   │ WhatsApp  │   │ API       │
   │ data     │   │ Cloud     │   │           │
   └──────────┘   └───────────┘   └───────────┘
```

### Key components

**Safety Scorer.** Per-venue score (0-100) combining: OSM features (street lighting density around the venue, nearest metro/bus stop, pavement presence), publicly-available crime-rate data (NCRB district-level, supplemented by city-specific open data like Bengaluru's police open-data portal), time-of-day overlay (same venue scores differently at 7pm vs 11pm), and Dineout metadata (parking availability, valet service — proxy for controlled pickup zone). Explainable: every score comes with the top-3 factors.

**Trust Contact Graph.** Per-user list of 1-5 contacts with roles (`parent`, `partner`, `flatmate`, `friend`). Granularity rules per contact: parent sees booking + arrival + "reached home"; partner sees everything including live location during the meal; friend sees booking only. User configures once at signup; edits anytime.

**Live Location Share.** TTL-based — auto-expires 90 minutes after the reservation end-time OR on "reached home" confirmation, whichever comes first. We never hold location forever. Contacts see a time-bounded map link; no account, no app install required on their side (just a web link they can open on any phone).

**Exit Planner.** At the end of the meal (detected via reservation end-time + a light-touch "are you wrapping up?" ping), agent offers to pre-book a cab home. Uber/Rapido API integration. User's home address is stored once; cab is booked to that address with one tap. Particularly useful because hailing a cab at 11:30pm outside a crowded restaurant is the single most vulnerable moment in the whole evening.

**Audit & Consent Log.** Every location share, every SMS to a contact, every cab booking is logged with timestamp + user consent state. DPDP Act 2023 compliance from day 1. Every contact gets a "stop sharing" opt-out link in every SMS they receive.

---

## MCP tool usage plan

### Swiggy Dineout MCP

| Tool | When called |
|---|---|
| `search_restaurants_dineout` | User intent (cuisine + area); pre-filtered by agent-side safety score threshold |
| `get_restaurant_details` | For each candidate: pulls address, timings, amenities; feeds Safety Scorer |
| `get_available_slots` | After user picks 2-3 candidates; shows time options |
| `book_table` | Only after trust-contact share consent confirmed |
| `get_booking_details` | For SMS content to trust contacts; for Exit Planner ETA |
| `cancel_booking` | If user's plans change; trust contacts notified of cancellation too |

### Non-Swiggy tools (non-MCP, standard APIs)

| Tool | When called |
|---|---|
| Maps API | Safety scoring (lighting, transit) + live location token generation |
| Twilio SMS / WhatsApp Cloud API | Trust-contact notifications (booking, arrival, home) |
| Uber/Rapido API | Exit cab pre-booking |

### Example chained flow for "book a dinner spot in Indiranagar for 4 women, Friday 9pm"

```
1. Parse intent: group=4F, area=Indiranagar, time=Fri 9pm
2. Dineout MCP: search_restaurants_dineout(area="Indiranagar", party=4, time="Fri 21:00")
3. For top 20 candidates:
   - Dineout MCP: get_restaurant_details(id)
   - Safety Scorer: score(venue, time=21:00, group_profile=4F)
4. Return top 5 ranked by (dineout_rating × 0.5) + (safety_score × 0.5)
5. Present to user: "Glen's Bakehouse (87 safe), Toit (82), Ebony (79)..."
6. User picks Glen's
7. Dineout MCP: get_available_slots(id=glen, date=Fri, size=4)
8. User picks 21:00
9. Agent: "Tell your mom + flatmate? (they'll see booking + arrival ping)"
10. User confirms contacts
11. Dineout MCP: book_table(id, slot, party=4, name=Ananya)
12. Trust Contact Graph: fetch Ananya's mom + flatmate
13. WhatsApp Cloud API: send booking card to each with time-bounded map link
14. Schedule: arrival check at 21:15, exit-planner ping at 22:45, home-safe check at 23:45
```

Halfway through the meal, if there's no arrival confirmation, the agent quietly asks the user "aa gayi? bas confirm karna tha". No alarm unless explicitly asked.

---

## The hard parts

### 1. Safety scoring that isn't paternalistic or wrong

**Problem:** Build a "safety score" badly and you either (a) unfairly penalise perfectly fine areas (racial/class profiling in reverse) or (b) give false confidence ("safe" venue where something bad happens). Both fail the user.

**Approach:**
- **Conservative, explainable features only.** No ML black box. Features are: street lighting density in 200m radius (OSM), distance to well-lit transit (metro station, bus terminus, auto-stand), distance to nearest active police station, venue type (private event space scores higher than open rooftop at midnight), time-of-day interaction.
- **Never label a venue "unsafe."** Language is comparative: "better lighting nearby," "closer to metro." User makes the call.
- **Domain review.** Before launch: review scoring with 3+ women's-safety organisations (e.g., Red Dot Foundation / Safecity) for blind spots. Their critique shapes the feature set.
- **No crime-rate overlay at fine granularity.** NCRB data is district-level at best; using it at venue-level is misleading. We use it only as a city-level baseline, never per-venue.

### 2. Multi-party notification without surveillance creep

**Problem:** The product's value depends on trust contacts getting useful info. But share too much and you've built a surveillance tool that domineering partners or controlling parents can weaponise. The same feature that protects Ananya can be used against a different Ananya.

**Approach:**
- **User is always the primary decision-maker.** Trust contacts receive what the *user* configures, not what they ask for. One-way data flow: user → contact.
- **TTL on every location share.** Nothing persists. Contact sees a map link that expires at reservation end + 90min OR on "home-safe" confirmation.
- **User can silent-mute any contact for any single evening.** One tap: "not tonight." Contact gets nothing. No warning, no explanation. This is the critical autonomy safeguard.
- **No "where was she last Tuesday?" view for contacts.** Ever. No historical trails visible to anyone except the user.

### 3. Hand-off between the booking agent and the cab

**Problem:** The exit-cab pre-booking has to survive real-world chaos — meal runs long, user decides to go for dessert nearby, user Ubers somewhere not home, cab arrives before user is outside. Over-automation is worse than under-automation here.

**Approach:**
- **Never auto-book.** Always a confirm-tap. Agent pings user 30min before reservation end: "leaving at 10:30? want me to call an Uber home?"
- **Grace window.** Cab is booked with a 10min wait tolerance so it waits if user is slow.
- **Fallback to Uber's own share-trip link** if user doesn't want us managing it — we just want them in a trip-shared ride. That's the actual safety goal.

### 4. DPDP Act 2023 compliance from day one

**Problem:** This product holds extremely sensitive data: live location, trust contacts, booking history. India's DPDP Act 2023 is strict, especially for products dealing with minors' guardians (the Mrs. Iyer persona).

**Approach:**
- Consent capture at onboarding is explicit and granular (separate toggles for booking-share, arrival-share, location-share, home-ping)
- Right to erasure implemented as a 1-click flow
- Trust contact's own consent: every contact confirms opt-in via an SMS reply before they ever receive a second notification
- Data minimisation: we don't store historical location trails. Period.
- Privacy review built into Week 4 (not retrofitted later)

---

## 4-week solo-dev demo plan

### Week 1 — Dineout MCP + booking flow
- [ ] Swiggy Dineout MCP connected; test bookings in sandbox
- [ ] WhatsApp Cloud API webhook + basic agent shell
- [ ] `search_restaurants_dineout` → `get_restaurant_details` → `book_table` pipeline
- [ ] Single-user happy path tested end-to-end

### Week 2 — Safety scoring prototype
- [ ] OSM feature extractor for lighting density + transit proximity
- [ ] City-level crime baseline (Bengaluru first)
- [ ] Venue scoring service (explainable top-3 factors per score)
- [ ] Re-rank Dineout search results by combined (rating × safety) score

### Week 3 — Trust contact + live share
- [ ] Trust Contact Graph schema + WhatsApp-based contact onboarding (double opt-in)
- [ ] TTL-based live location map links
- [ ] Booking-share → arrival-ping → home-safe flow wired end-to-end
- [ ] DPDP consent flow (granular toggles, erasure endpoint)

### Week 4 — Exit planner + demo
- [ ] Uber API integration; pre-book flow
- [ ] Exit-time ping + confirm tap
- [ ] Real-user dog-fooding: 3-5 women complete full bookings across 2 cities
- [ ] Demo video: Ananya persona booking → dinner → home-safe, split-screen showing mom's view + own view
- [ ] Women's-safety org review of safety scoring (one partner committed)

### Stretch (v2)
- Tier-2 city coverage (Pune, Jaipur, Kochi added after Mumbai/Bangalore/Delhi/Chennai)
- Corporate partnership: HR teams enable this for women employees in late-shift roles (night-shift cab alternative)
- Integration with Dineout's offer/deal system so safer options aren't more expensive

---

## Naming & branding

- **Nirbhaya** (निर्भया) — "fearless" in Hindi. Named in honour of the 2012 case that catalysed India's conversation on women's safety. Heavy name; the product has to deserve it.
- Alternative: **SaheliEats** / **SakhiDine** — softer, "friend who goes with you."
- Tagline candidate (serious): *"Dinner plan. Home-safe plan."* / *"Har booking, har ghar pohonchna."*
- Tagline candidate (Hinglish warm): *"Ghar aake message kar dena."*
- Critical: never position as "for scared women." Position as "for women who already do this ritual; the agent just does it faster." Competent, not fearful.
- Visible Swiggy Dineout branding on the booking card — this product makes Dineout the hero. That's the whole point for Swiggy's positioning.

---

## Metrics Swiggy will ask about

| Metric | Target |
|---|---|
| Target weekly active users | 300 by Week 8 post-launch (Bangalore + Mumbai first) |
| Average bookings/user/month | 4-6 (matches urban Indian women dining frequency) |
| Trust-contact attach rate | ≥ 80% of bookings opt-in to share |
| Home-safe confirmation rate | ≥ 90% (high = product is working) |
| Dineout conversion lift vs baseline | +15% target (safer recommendations = more confident bookings) |
| D30 retention | ≥ 55% |
| NPS among female users | > 55 |
| Monetisation intent | ₹199/month family plan (post-program); free tier with core safety layer |

---

## What Swiggy gets from featuring this

- **ESG narrative that writes itself.** Safer dining for women on Swiggy Dineout. International Women's Day reel. Raksha Bandhan campaign.
- **Dineout differentiation.** Every Dineout competitor ships "faster booking." None ships "safer booking." Real product moat.
- **Demographic goodwill.** Every urban Indian woman has been waiting for this, even if she couldn't articulate it.
- **Parents of daughters unlock.** Mrs. Iyer persona = new Dineout user. Huge TAM.
- **PR exposure.** National media will cover the launch if the narrative is handled with care. "Swiggy launches India's first safety-first restaurant booking AI."

---

## If Swiggy pushes back

**"Women's safety is a heavy theme — are we sure we want to take this on publicly?"**
→ Done wrong, it's a PR risk. Done right, it's a competitive moat worth decades of marketing spend. The guard-rails — domain-org review, comparative (not judgmental) language, conservative scoring, granular consent — are what makes this shippable. The product is about helping women execute a ritual they already run, not telling them which neighbourhoods are scary.

**"What if the safety score is wrong and something bad happens?"**
→ This is exactly why we don't label venues "safe" or "unsafe" — only comparative features ("better lighting," "closer to metro"). The product's job is to surface information a user would ask for anyway, not to make the decision for her. All language reviewed with women's-safety organisations before launch.

**"Isn't this scope creep into cab booking + SMS + maps, not just Dineout?"**
→ The *only* value-add is composing the full ritual. A "better Dineout search" misses the point. The Dineout MCP is the primary server and the brand-visible surface — cab/SMS/maps are plumbing behind it. We're showing MCP-as-orchestration, which is the pattern Swiggy wants demonstrated.

**"How does this monetise?"**
→ Freemium: core safety layer free forever (it's the brand moat). Premium ₹199/month family plan adds multiple dependents (Mrs. Iyer's three daughters), priority cab booking, weekly digest, extended live-share retention. Annual gift plans sold in the Raksha Bandhan / Mother's Day windows, which match Swiggy's existing gift-card calendar.
