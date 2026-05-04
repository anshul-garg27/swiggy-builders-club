# 01 — The Idea Bench

38 product ideas for Swiggy Builders Club, ranked S → A → B, plus a banned list.

Every idea is scored /25 using the rubric in `00-program-decoded.md`:
**India-depth · MCP-depth · Distribution · Eng signal · 4-week feasibility**.

Read Tier S first. If none fit your interest, descend. If you want a truly novel idea not on this list, the Tier S patterns tell you what "strong" looks like — use them as a template.

---

# TIER S — apply-worthy (score ≥ 20/25)

## 1. Rasoi — household commerce agent with ritual awareness
**Score: 23/25** (India 5 · MCP 5 · Dist 4 · Eng 5 · Feas 4)

A persistent agent per Indian household. Learns who lives there (veg in-laws, non-veg kids, Jain grandmother, diabetic dad), the household's fasting/festival calendar (Ekadashi Tue-no-onion, Navratri's 9 days, Shravan Mondays, Karwa Chauth sargi), and consumption rhythm (chai 4×/day, 300g dal/week, 20 rotis/day for 6 people). Plans the week: Instamart restock on Sunday, Food delivery on busy Thursdays, avoids repeating cuisines, respects fasts.

- **Who:** the household primary-operator. Often a matriarch/patriarch in their 50s–70s who doesn't use the Swiggy app today.
- **Insight nobody sees:** every food-AI targets the millennial urban user. The actual food-decision-maker in most Indian homes is someone who finds apps intimidating but is perfectly comfortable with WhatsApp voice notes.
- **MCP usage:** **Food + Instamart chained.** `search_products` → `update_cart` (Instamart) chained with `search_restaurants` → `get_restaurant_menu` → `update_food_cart` (Food) in a single "plan my week" intent.
- **Hard part:** household memory graph + constraint solver (budget × nutrition × taste rotation × fasting calendar) + Hindi/Hinglish voice pipeline that no Western system has ever touched.
- **Distribution:** kids gift a WhatsApp link to parents. Zero CAC. The send-your-parents-this-number moment is the viral loop.
- **Why Swiggy will reward it:** addresses Tier-2/3 expansion directly. The matriarch who never opened the app becomes a daily active user. Uses two MCP servers. Demo video sells itself.
- **4-week demo:** Week 1 — WhatsApp bot + auth; Week 2 — Food MCP + single-intent ordering; Week 3 — Instamart MCP + household memory; Week 4 — voice surface + festival calendar + demo video.

---

## 2. Thali — Hinglish voice ordering for parents & grandparents
**Score: 22/25** (India 5 · MCP 3 · Dist 5 · Eng 4 · Feas 5)

A phone number your mom/dad/nana/nani can call. Hindi/Hinglish, pure voice. "Mujhe aaj dal makhani aur do roti mangwani hai." → order placed. Delivery updates by callback SMS in regional language.

- **Who:** the 55+ demographic across Tier-2/3 India who has never successfully ordered on Swiggy.
- **Insight nobody sees:** voice-first is not a feature, it is a market. 500M Indians will never adopt an app-first interface. They will adopt a phone number.
- **MCP usage:** Food primary. Instamart as v2. `search_restaurants` → `place_food_order` → `track_food_order` all through voice.
- **Hard part:** Hinglish ASR (use Sarvam AI's Bulbul/Shuka or Whisper + custom post-processor), low-latency dialog (<1.2s turn), graceful fallback when misheard.
- **Distribution:** share a WhatsApp contact card with parents. Gift-giving virality.
- **Why Swiggy will reward it:** their largest untapped TAM. English-first apps cannot win here. The demo video (grandmother completing a full order in Hindi) is the money shot.
- **4-week demo:** Week 1 — Twilio Voice + Claude SDK skeleton; Week 2 — Food MCP integration + basic dialog; Week 3 — Hindi ASR + retry logic; Week 4 — production number + demo video with real user.

---

## 3. Nirbhaya Dineout — women's safety layer on dining bookings
**Score: 22/25** (India 4 · MCP 4 · Dist 5 · Eng 4 · Feas 5)

A Dineout-booking agent with safety reasoning. Evaluates venue safety before booking (lighting, crowd profile, police-station proximity, cab pickup zone), late-night context (solo vs group), and auto-shares live location + booking confirmation with trusted contacts. Post-dinner: auto-Uber booking with ETA check.

- **Who:** women and parents-of-daughters in metros booking dinner. 18–40. Huge resonance.
- **Insight nobody sees:** every Dineout app assumes the booking is the endpoint. For many Indian women, the booking is step 1 of a 4-step trust ritual ending with "I'm home safe."
- **MCP usage:** Dineout primary (**uses the server almost nobody will demo**). `search_restaurants_dineout` → `get_restaurant_details` → `get_available_slots` → `book_table`.
- **Hard part:** safety-scoring model (open data: crime stats, time-of-day, venue type, transport density), graceful privacy boundaries (sharing location without over-sharing), multi-party coordination (booker + contacts).
- **Distribution:** women's community groups (The Ladies Compartment, women-only Slacks, alumnae networks). Built-in virality because every woman has 5 friends who need this.
- **Why Swiggy will reward it:** uses Dineout (under-demoed). ESG narrative writes itself. Addresses a real Indian urban concern. Would get featured on International Women's Day.
- **4-week demo:** Week 1 — Dineout MCP + booking flow; Week 2 — safety-scoring prototype (open crime data + venue features); Week 3 — trusted-contact notification + live share; Week 4 — post-dinner handoff.

---

## 4. Remit Khaana — NRI sending food home to parents
**Score: 21/25** (India 4 · MCP 3 · Dist 5 · Eng 4 · Feas 5)

NRI in Boston/London/Dubai opens WhatsApp: "Send dinner to Mom tonight, her usual favorites, before 8pm Lucknow time." Agent finds the right restaurant near Mom's Lucknow pincode, places the order, calls Mom in Hindi to confirm, and messages the NRI with a photo of the thaali when delivered.

- **Who:** 30M+ NRIs with aging parents in India. The guilt-of-distance demographic.
- **Insight nobody sees:** food is the NRI remittance nobody talks about. Money they can send with two taps. Food requires a trusted intermediary that today is either the mom herself (app hostile) or a sibling (unreliable).
- **MCP usage:** Food primary. Cross-timezone scheduling layer.
- **Hard part:** timezone + pincode-distance reasoning, Hindi voice confirmation callback to parents, emotional UX (the thaali photo moment), multi-currency pricing (USD charged, INR delivered).
- **Distribution:** NRI Reddit, Facebook "Indians in [city]" groups. One viral post per metro city.
- **Why Swiggy will reward it:** pure new TAM (NRIs cannot use Swiggy today without Indian phone/UPI). International credit card + remittance wedge. Storytelling gold.
- **4-week demo:** Week 1 — Stripe international payments; Week 2 — Food MCP + pincode targeting; Week 3 — Hindi callback system; Week 4 — the viral demo video (son in NYC sends dal-chawal to mom in Kanpur).

---

## 5. Aushadhi Sathi — elder-care food + medicine coordinator
**Score: 21/25** (India 5 · MCP 4 · Dist 4 · Eng 4 · Feas 4)

Adult children in metros managing parents in their 60s–80s living alone in Tier-2 cities. Agent coordinates: daily meal delivery respecting doctor's diet (low-sodium, diabetic, post-surgery soft), medicine-compatible timing (food 30min before BP meds), Instamart for household basics, and weekly check-in voice call reporting to the adult child.

- **Who:** the "my parents live alone in Patna while I'm in Bangalore" demographic. Growing fast as Indian urbanization creates dispersed families.
- **Insight nobody sees:** elder care in India is 95% informal. Apps target doctors and hospitals. Nobody targets the daily-rhythm coordination gap between a doctor's prescription and a grocery cart.
- **MCP usage:** Food + Instamart chained. Medicine timing imposes dietary constraint that ripples into both servers.
- **Hard part:** prescription parsing (OCR + medical knowledge base), dietary constraint solver, cross-generational UX (adult child configures, parent interacts), delicate failure modes.
- **Distribution:** partnership with senior-living communities, geriatric clinics, ad in NRI parent-care groups.
- **Why Swiggy will reward it:** demographic megatrend (India's elderly population will double by 2050). High retention. Emotional weight. Multi-MCP.

---

## 6. Navjyoti — new-mother Instamart concierge
**Score: 21/25** (India 4 · MCP 3 · Dist 5 · Eng 4 · Feas 5)

First-time parents. The 2am diaper emergency, the 3am formula panic, the "what is this rash" unknown-product moment. Agent learns the baby's stage (0–3mo, 3–6mo, 6–12mo, 1–3yr) and pediatrician's recommended brands. Auto-restocks at inflection points. Answers "can I give this" questions with pediatrician-approved product lists.

- **Who:** new parents 0–3 years in. 27M births/year in India means 80M+ parents in the window.
- **Insight nobody sees:** new-parent commerce is reactive panic today. The 2am emergency is a recurring monthly event, not a once-in-a-lifetime thing.
- **MCP usage:** Instamart primary (diapers, formula, wipes, baby food). Food MCP for postpartum mother meals (traditional ajwain/jeera-heavy diets).
- **Hard part:** stage-aware preference modeling, safety filtering (age-appropriate products only), partner integration with pediatric associations for credibility.
- **Distribution:** new-parent WhatsApp groups (every city has 50+), hospital partnerships, paediatrician referrals.
- **Why Swiggy will reward it:** Instamart's highest-retention demographic. Parents commit to brands for years. Emotional + practical recurring use.

---

## 7. Hospital Food — patient family coordination
**Score: 20/25** (India 5 · MCP 3 · Dist 4 · Eng 4 · Feas 4)

When a family member is admitted to hospital, families order food round-the-clock (the patient, the attendant, relatives visiting). Agent coordinates: doctor-specified dietary restrictions for the patient, different food for the attendant, delivery to specific hospital ward entrances (not the main gate), scheduling aligned to visiting hours.

- **Who:** families with an admitted member. Average Indian family touches this 2–3x per decade.
- **Insight nobody sees:** hospital food ordering is a coordination nightmare today. Different family members, different meals, different wards, strict timing. No app solves the whole pipeline.
- **MCP usage:** Food primary + Instamart for emergency needs (water bottles, fruits).
- **Hard part:** hospital-specific delivery logistics (ward-level, security gate rules, visiting-hour timing), doctor-prescribed diet parsing, multi-attendant group coordination.
- **Distribution:** hospital partnerships, caregiver support communities, Reddit r/india hospital-experience threads.
- **Why Swiggy will reward it:** captive high-volume user, under-served market, emotional weight. Hospitals across Tier-1 metros become distribution channels.

---

## 8. Prakriti — Ayurveda body-type meal agent
**Score: 20/25** (India 5 · MCP 3 · Dist 3 · Eng 4 · Feas 5)

Take a prakriti quiz (Vata/Pitta/Kapha dominant). Agent filters every Swiggy restaurant menu and Instamart catalog by doshic compatibility, seasonal adjustments (summer = reduce pitta-aggravating food), and daily rhythm (heavier lunch, lighter dinner per Ayurvedic principle).

- **Who:** wellness-conscious Indians 25–55, growing Ayurveda-curious urban middle class, international yoga/wellness tourists.
- **Insight nobody sees:** India's wellness market is $25B and growing 15%/yr. Western "clean eating" doesn't map to Indian food. Ayurveda does. No food-AI has ever been built Ayurveda-native.
- **MCP usage:** Food + Instamart. Dosha filter applies identically to both catalogs.
- **Hard part:** building the food-to-doshic-property knowledge graph (thousands of ingredients × 3 doshas × seasonal modifiers), defensibly explaining recommendations.
- **Distribution:** yoga studios, Art of Living communities, wellness influencers on Instagram.
- **Why Swiggy will reward it:** deepest India-moat on the list. Literally impossible for Bay Area AI to replicate without Indian domain partnership. Opens wellness category.

---

## 9. Wedding Week — 7-day wedding food orchestrator
**Score: 20/25** (India 5 · MCP 5 · Dist 3 · Eng 4 · Feas 3)

A wedding family's food is a nightmare: Mehendi snacks, Sangeet cocktail food, Haldi traditional meals, pre-wedding bride/groom diets, reception dinner, post-wedding bidai breakfast. Agent orchestrates the whole week: Instamart bulk orders for DIY snacks, Food bulk orders for catered meals, Dineout for pre-event meet-up dinners.

- **Who:** wedding families in the 6-month pre-wedding window. 13M Indian weddings/year.
- **Insight nobody sees:** the wedding food market is fragmented across caterers, dhabas, and mithai shops — each requiring a separate vendor relationship. Swiggy already has the catalog.
- **MCP usage:** **all three MCP servers.** Instamart + Food + Dineout chained in a single 7-day plan.
- **Hard part:** bulk ordering logic (100 guests × 7 events), multi-venue delivery coordination, dietary guest-list management (veg/non-veg split), budget allocation across events.
- **Distribution:** wedding planners, shaadi.com partnership, Instagram wedding-influencer collabs.
- **Why Swiggy will reward it:** highest ticket size of any idea. Seasonal spike (Nov-Feb) but massive. Only idea using all 3 servers.

---

## 10. Samuh — WhatsApp group ordering for offices & colleges
**Score: 20/25** (India 4 · MCP 3 · Dist 5 · Eng 4 · Feas 5)

Add a bot to a WhatsApp group. At 12:45pm: "Lunch time, type your choice." Parses Hinglish replies ("mujhe chicken biryani", "veg thali", "same as Rohan"), finds a single restaurant that satisfies everyone under constraints ("min 3 veg, max ₹350/person"), places one order, generates UPI split links per person.

- **Who:** office teams (8–40 people), college hostels (20–100 people), coworking spaces.
- **Insight nobody sees:** group ordering today is one person collecting preferences in a spreadsheet. An AI that does it in the group's native channel (WhatsApp) is 10x better.
- **MCP usage:** Food + Dineout (for team dinners).
- **Hard part:** group-NLU in Hinglish, preference aggregation under constraints, UPI deep-link generation with per-person amounts, handling the "actually change my order" chaos.
- **Distribution:** one office installs → adjacent WhatsApp groups see it → viral across a company. College WhatsApp culture amplifies 10x.
- **Why Swiggy will reward it:** B2B-lite wedge with huge per-install volume. Natural Swiggy for Business upsell.

---

# TIER A — strong backups (18–19/25)

## 11. Prasad — festival cooking orchestrator
**Score: 19/25** · Diwali, Rakhi, Eid, Christmas, Onam, Lohri. Agent plans ingredients from Instamart for home-made mithai + Food orders from sweet shops for what you don't make, scaled to guest count. Seasonal but high-ticket.

## 12. Ghar Ka Khana — regional cuisine discovery for migrants
**Score: 19/25** · Bihari in Bangalore finds real litti-chokha. Punjabi in Chennai finds real sarson-da-saag. Uses cuisine embeddings + Indian linguistic cues in menu item names. 40M+ internal migrants. Distribution via community groups.

## 13. Ekadashi — fast-aware dietary agent
**Score: 19/25** · Narrower slice of Rasoi. Pure fasting-calendar filter on Swiggy catalog + ingredient suggestions for vrat cooking. Navratri, Shravan, Karwa Chauth, Ramadan, Jain vrat. Faster to ship than Rasoi.

## 14. Monsoon Shield — weather-triggered pre-order agent
**Score: 19/25** · IMD predicts heavy rain in 6 hours. Agent asks the household "stock up?" and pre-executes Instamart restock + dinner order before delivery windows shut. Chennai floods, Mumbai monsoon, Delhi pollution emergencies. Unique to Indian climate.

## 15. Watch Party Baba — cricket/IPL auto-orderer
**Score: 19/25** · IPL / World Cup match is at 7pm tonight. Agent auto-asks your watch-party WhatsApp group what they want, places a batched order to arrive at kickoff, sends reminders during breaks. Huge viral potential March–May.

## 16. Salary Day Rasoi — month-end cashflow-aware agent
**Score: 19/25** · Tracks your salary-credit day. On the 1st: bulk grocery order. By the 25th: frugal-mode suggestions (cheaper dal, simpler meals). Real middle-class rhythm that no Swiggy feature addresses.

## 17. Mithai Calendar — festive gifting coordinator
**Score: 18/25** · Rakhi → orders sweets from sister to brother across 6 cities. Diwali → 50 hampers to relatives at different addresses. Bulk multi-address logic is a real pain. Instamart + Food.

## 18. Period Partner — discrete women's health Instamart
**Score: 18/25** · Sanitary products + cramp comfort food + painkillers arriving on predicted monthly rhythm. Discrete packaging request, no awkward UPI reference. Monthly compounding use.

## 19. Khichdi Kitchen — sick-day comfort food agent
**Score: 18/25** · You're sick. Auto-orders condition-matched comfort food (khichdi, soup, electrolytes for stomach bug; honey-ginger for cold). Skips decision fatigue when you can barely think.

## 20. Fast Break — Ramadan iftar coordinator
**Score: 18/25** · Sunset-timed food delivery to homes, mosques, community iftars. Bulk iftar for 50-person community spreads. 200M+ Muslim market in India.

## 21. Chai Panchayat — neighborhood apartment pooling
**Score: 18/25** · Four neighbors in an apartment pool Instamart orders for bigger discounts. Hyper-local aggregation. Bangalore apartment + Bombay society + Delhi colony culture.

## 22. BillSplit++ — Dineout group coordinator end-to-end
**Score: 18/25** · Pre-dinner: books table via Dineout, samples preferences, pre-filters menu. Post-dinner: phone-camera → bill OCR → split by who-ate-what + tax/tip/service → UPI deep-links per person.

---

# TIER B — interesting but narrower or riskier (15–17/25)

## 23. College Mess Hack — anti-mess-menu ordering
**17/25** · Tell it your hostel mess menu. Auto-suggests Swiggy orders that don't overlap. Splits with roommates. Viral in college WhatsApp.

## 24. Pantry Vision — fridge/pantry camera restock
**17/25** · Multimodal showcase. Point phone at fridge, CV identifies low stock, Instamart auto-reorders. Requires mobile app, less agent-native.

## 25. Screen Reader Swiggy — accessibility-first ordering
**17/25** · WCAG-perfect voice-first agent for 30M+ visually-impaired Indians. Prestige signal. Niche user base.

## 26. Invoice Bhai — GSTIN business-meal agent
**16/25** · Freelancers/consultants order client lunches with auto GST-invoicing + expense categorization. Niche B2B-lite but high revenue-per-user.

## 27. Tiffin Replace — dabba-replacement weekly subscription
**16/25** · Replaces your tiffin service with curated Swiggy Food orders. Similar economics (₹3000/mo), better variety, nutrition-aware.

## 28. Bhook Radar — circadian hunger prediction
**16/25** · Learns when you typically eat. Pre-loads a cart at your hangry moment. Tap to confirm. Anticipatory UX.

## 29. Zero-Waste Rasoi — food waste tracking
**16/25** · You ordered 2kg tomatoes last week, used 1.2kg. This week: 1.3kg. ESG narrative strong. Requires user cooking-log input.

## 30. Visitor Chef — relatives-visiting mode
**16/25** · "Masi is coming for 5 days" → adjusts Food + Instamart plan. Understands Indian hospitality norms (guests eat first, extra for leftovers, special dishes).

## 31. Khaana Memories — order-history nostalgia agent
**15/25** · "What did I order this day 5 years ago?" Re-orders with one tap. Emotional re-engagement but small.

## 32. Chef Chacha — real-time voice cooking coach
**15/25** · Walks you through a recipe while cooking. Detects you're out of haldi mid-cook → Instamart quick-restock. Real-time voice.

## 33. Pincode Hunter — rural tier-4 "what can I order here"
**15/25** · For users in partially-served pincodes. Scouts what's actually deliverable today. Growth-narrative for Swiggy rural expansion.

## 34. Legacy — family food heritage capture
**15/25** · Records grandma's favorite dishes and restaurants before they're lost. Re-orders on anniversaries. Emotional product, low commercial signal.

## 35. Mood Meal — emotion-adapted food recommendation
**15/25** · Tell it your mood, it orders. Sad → dal-chawal. Celebrating → chaat/biryani. Sounds gimmicky; works because mood-food mapping is culturally real.

## 36. Darbar — regional royal cuisine discovery
**15/25** · Nizami, Awadhi, Mughlai, Chettinad, Malabari. Fine-dining discovery for food enthusiasts. Cultural depth.

## 37. Pyaasa — beverage-specific restock
**15/25** · Chai leaves, bottled water, soft drinks, coffee. Weather-adaptive (summer = more). Small category but recurring.

## 38. Khaana Forecast — anticipatory 1-tap cart
**15/25** · Predicts your next order from history + time + weather + calendar. Pre-loads a cart; one tap to confirm. Lazy-user UX.

---

# BANNED — do not submit these

Pre-rejections per Swiggy's guidelines. Applying with any of these wastes the application slot.

| Idea | Why banned |
|---|---|
| "Best price across Swiggy/Zomato/Blinkit" | Aggregation + competitive intel |
| "Zomato killer running on Swiggy data" | Brand-hiding + competitive |
| "Scrape restaurant menus into my app" | Data scraping beyond scope |
| "Resell MCP access to my clients" | Unapproved third-party resale |
| "Fake-order bot for restaurant rank manipulation" | Order-flow manipulation |
| "MCP security research tool that reverse-engineers calls" | Reverse engineering |
| "Dashboard showing Swiggy delivery-driver patterns" | Data extraction + privacy |
| "Mystery shopper bot that auto-rates restaurants" | Manipulation + misrepresentation |

---

# How to use this list

1. **Read Tier S.** Pick one you can defend in a 60-second pitch.
2. **Sanity-check against the banned list.** If you touch any of those, pivot.
3. **Check `02-rasoi-deep-dive.md`** if you pick Rasoi. If you pick anything else, ask me to write a similar deep-dive for it.
4. **Fill the form** using `03-form-answers.md` as scaffolding.

If none of the 38 feel right, re-read Tier S patterns — that's what a "strong" idea looks like structurally (specific user + banned-list-clean + MCP composition + clear distribution + hard eng). Generate your own from those ingredients.
