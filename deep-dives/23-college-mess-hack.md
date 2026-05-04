# 23 — College Mess Hack: Deep Dive

A Tier B pick. Reach for this only if you cannot ship Tier S and you have real college-hostel distribution today.

---

## The one-sentence pitch

**College Mess Hack** is a WhatsApp agent that reads your hostel mess menu, suggests Swiggy Food orders that don't overlap with what the mess is serving, splits the bill with roommates via UPI, and fits a typical student ₹150–₹250 per-meal budget.

---

## The 90-second pitch

Every Indian college hostel student eats from a mess menu they did not choose. The menu repeats weekly. By Wednesday most students are bored of it, by Sunday lunch they are actively avoiding it. Today they group-order on WhatsApp with zero structure — one person copy-pasting preferences into Swiggy, one person asking who wants what, one person chasing UPI. The process breaks down every single time.

College Mess Hack sits in the hostel WhatsApp group as a bot. Students upload the weekly mess menu once (photo of the noticeboard). At lunch or dinner time, the bot reads the mess menu for that slot, proposes three Swiggy options that explicitly *don't* overlap with what the mess is serving, takes Hinglish RSVPs from whoever types in the group, places a single order, and generates a per-person UPI link that matches each person's items.

The idea is narrower than Samuh (Tier S group ordering), because the entire insight is the mess-menu read. But in a hostel WhatsApp group with 40 people ordering 4 nights a week, retention is real.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weakness:**

- Narrow user base. College hostels only. A graduate student stops being a user the month they graduate.
- Distribution is community-gated — you need to already be inside a hostel WhatsApp group to get adoption.
- Mess menu OCR is a non-trivial engineering problem for a narrow payoff (handwritten menus, regional language headers, inconsistent formatting).
- Samuh (idea #10) already covers group ordering and is more general.

**Path to promotion:**

- If you add **canteen-less micro-campus food planning for corporate offices** (same pattern, higher ticket, better retention), it becomes a broader B2B-lite wedge — that's closer to Tier A.
- If you can secure an **IIT/IIM hostel pilot partnership** before applying, the distribution story flips from narrow to concentrated-and-real, which Swiggy rewards.

---

## Target user (persona)

**"Karan, 21, IIT Kharagpur Nehru Hall, second-year"** — eats in the hostel mess but 3–4 nights a week wants to skip it. Already in a 60-person floor WhatsApp group where a different roommate every night tries to coordinate a Swiggy order. He has ₹200 to spend on dinner tonight, wants biryani, and the mess is serving rajma-chawal (again).

---

## Architecture sketch

```
WhatsApp Group (hostel floor)
        │
        ▼
┌──────────────────────────┐
│  WhatsApp Cloud API      │
│  bot added to group      │
└───────────┬──────────────┘
            │
            ▼
┌──────────────────────────┐
│  Menu OCR Service         │
│  (Gemini Vision or GPT-4o │
│   multimodal; Hindi+Eng)  │
└───────────┬──────────────┘
            │
            ▼
┌──────────────────────────┐
│  Agent (Sonnet 4.6)       │
│  - Mess diff logic        │
│  - Group NLU aggregation  │
│  - UPI split math         │
└───────────┬──────────────┘
            │
            ▼
┌──────────────────────────┐
│  Swiggy Food MCP          │
│  search_restaurants       │
│  update_food_cart         │
│  place_food_order         │
└──────────────────────────┘
```

---

## MCP tool usage

Only Swiggy Food MCP:

- `search_restaurants` — find candidates that don't overlap with mess menu
- `get_restaurant_menu` — filter dishes and build consensus set
- `update_food_cart` — per-person additions
- `place_food_order` — one consolidated order for the group
- `track_food_order` — delivery updates into the group chat

---

## The hard parts

### 1. Hostel mess menu OCR

Mess menus are pinned on noticeboards. They're handwritten, printed in Marathi/Tamil/Bengali/Hindi, or typed in inconsistent Word docs. Approach: accept a photo upload once a week, run Gemini Vision with a strict JSON schema ("for each day × meal slot, list dishes"), and let the first-week student who uploads correct any mistakes in a quick chat review. Cache the parsed menu for the whole week.

### 2. "Non-overlap" reasoning

The core insight is "order something the mess isn't serving." That requires a canonical dish ontology so that "rajma" from the mess and "rajma chawal" from a restaurant are matched. Approach: use an embedding-based matcher over a seed dictionary of 500 common Indian dishes. When overlap score > 0.7, mark the Swiggy item as "redundant" in the suggestion list.

### 3. Group UPI split under chaos

Five people type "same as Ravi" in a 40-person chat while three people change their mind mid-order. Approach: lock-in window ("bot typing orders in 3 minutes"), per-person cart summary posted back before checkout, UPI deep-links generated *per item* so if someone backs out the system reconciles without recomputing everyone's share.

---

## 4-week solo-dev demo plan

**Week 1 — Foundation**
- WhatsApp Cloud API setup + bot added to one test group
- Gemini Vision menu OCR on 5 real mess menus
- Basic dish ontology seed (200 Indian dishes)

**Week 2 — Food MCP + non-overlap**
- Swiggy Food MCP connected
- Implement overlap-score filter over `get_restaurant_menu` results
- Bot responds to "/dinner" command with 3 non-overlapping suggestions

**Week 3 — Group ordering**
- Hinglish RSVP parser ("mujhe biryani chahiye", "same as above", "skip me")
- Consolidated cart build from group messages
- UPI deep-link split per-item

**Week 4 — Demo & polish**
- Run a real 20-person hostel dinner order end-to-end
- Record demo: chaos in → single clean order out
- Failure-mode handling: re-vote if a restaurant closes mid-flow

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target hostels by Week 8 | 5 floors across 2 campuses |
| Orders per hostel per week | 12–20 (4 nights × 3–5 active groups) |
| Average ticket size | ₹1,500–₹3,000 per group order |
| Retention | Weekly active group chat → expect D30 ≥ 75% during semester |
| Seasonal risk | Dies entirely during vacations; ~9 months/year usable |

---

## If you submit this instead of a Tier S idea

**"Why not just use Samuh (idea #10)?"**
→ Fair pushback. The only reason to pick Mess Hack over Samuh is if you're actively inside a hostel network and can demo real adoption in Week 4. Otherwise Samuh generalises better and scores higher on every axis except India-depth.

**"Mess menu OCR sounds brittle."**
→ It is. The honest answer is that you accept one manual correction per week per hostel. That's cheap because the menu only changes weekly. If OCR confidence drops below 80% on a dish, the bot asks a student to confirm.

**"What about summer/Diwali/semester-break churn?"**
→ Real problem. Expect 3-month dead zones. Mitigation: the same group-ordering engine works for corporate WhatsApp groups — plan to pivot usage into tech-park WhatsApp floors during breaks. If you state this upfront, it reads as honesty, not hand-waving.

**"Isn't campus food tightly regulated? Could this get banned by warden offices?"**
→ Individual students already order Swiggy; you're only coordinating, not introducing new delivery volume. No new policy surface.
