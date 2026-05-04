# 24 — Pantry Vision: Deep Dive

A Tier B pick. Visually spectacular demo; harder to defend as "agent-native."

---

## The one-sentence pitch

**Pantry Vision** is a mobile app where you point your camera at your fridge, pantry shelf, or atta dabba, and it auto-identifies what's running low and queues an Instamart cart for one-tap checkout.

---

## The 90-second pitch

Most Indian households do not maintain a shopping list. They notice they're out of haldi when they reach for it mid-cook. They notice the atta dabba is empty when Sunday breakfast fails. The restock is reactive — a panicked 10pm Instamart order when something ran out hours earlier.

Pantry Vision makes restocking ambient. Open the app, scan your fridge shelf, your masala rack, your atta-dal-chawal dabbas in the kitchen. A computer-vision model identifies items and estimates fill level (empty → full). The agent then assembles an Instamart cart matching your historical brand preferences and delivery-window patterns, which you approve with one tap.

The product is a legitimate multimodal showcase. The weakness is that it requires a mobile app and physical camera motion, which pushes it out of the pure-agent paradigm Swiggy's MCP program is built around. This is a real Tier B trade-off — prestige demo versus canonical agent-native flow.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weakness:**

- **Not agent-native.** MCP program rewards WhatsApp / voice / embedded agents. A mobile app with a camera flow is closer to a traditional product than an agent.
- Computer-vision identification of Indian pantry items is harder than it looks — unbranded dabbas, Hindi labels, hand-labeled jars, opaque containers.
- User has to actually open the app and take photos, which defeats the "ambient restock" promise.
- The agentic reasoning is thin — once the CV is done, the rest is just a search + cart + checkout loop.

**Path to promotion:**

- Pair with a **voice layer** ("hey, I just used the last of haldi") so input doesn't require a camera. That moves it closer to agent-native.
- Add **proactive behaviour** — learned consumption rate from past orders suggests restocks before the user even scans. That turns it into Khaana Forecast (#38) + vision, which is genuinely stronger.
- Partner with an IoT fridge brand (Samsung Family Hub, LG ThinQ) to auto-push pantry photos. Eliminates the user's camera step and reframes the whole thing as ambient.

---

## Target user (persona)

**"Priya, 34, Bangalore software engineer"** — owns a 3BHK with her husband and a 4-year-old. Dual-income household. Groceries get ordered when someone notices a gap, which is usually at the wrong time. She would happily do a 30-second "fridge scan" on Sunday morning if it replaced her current "guess + cross-check + regret what I forgot" routine.

---

## Architecture sketch

```
┌──────────────────────────────┐
│  Mobile App (React Native)   │
│  - Camera capture            │
│  - Photo upload              │
└───────────────┬──────────────┘
                │
                ▼
┌──────────────────────────────┐
│  Vision Service              │
│  - Claude Sonnet 4.6 vision  │
│    OR Gemini 2.5 Pro multi   │
│  - Prompt: "list items +     │
│    fill level 0-1"           │
└───────────────┬──────────────┘
                │
                ▼
┌──────────────────────────────┐
│  Agent Runtime               │
│  - SKU matching              │
│  - Past-order preference     │
│    lookup                    │
│  - Threshold policy          │
└───────────────┬──────────────┘
                │
                ▼
┌──────────────────────────────┐
│  Swiggy Instamart MCP        │
│  search_products             │
│  update_cart                 │
│  checkout                    │
└──────────────────────────────┘
```

---

## MCP tool usage

Swiggy Instamart MCP only:

- `search_products` — match identified items to SKUs
- `get_product_details` — confirm brand + size for the SKU that matches historical preference
- `update_cart` — add items below fill threshold
- `get_cart` — summary for user confirmation
- `checkout` — execute on approval

No Food MCP. No chaining. That simplicity is part of why it scores lower — single-server, single-intent.

---

## The hard parts

### 1. Indian pantry CV accuracy

Frontier vision models were trained on Western kitchens. They confuse haldi for cumin powder, misread Hindi labels, fail on unbranded steel dabbas. Approach: build a 500-image eval set of real Indian kitchens, prompt-engineer a structured JSON output ("item_name, confidence, fill_level_0_to_1"), and gate auto-reorder behind confidence ≥ 0.85 with fallback to user correction for anything below.

### 2. Fill-level estimation from opaque containers

Most Indian pantry staples live in opaque stainless steel or ceramic dabbas. You cannot see how full they are. Approach: ask the user to do the physical lift-and-weight intuition once per container (tell the app "this dabba is half full"), then track consumption rate via order history — after that you don't need to see inside.

### 3. Brand-preference matching

Aashirvaad vs Fortune atta, Everest vs MDH masala. Users are loyal. Approach: use Instamart order history via `get_orders` to build a per-user "favourite brand" map. When vision identifies "atta", the restock defaults to the historically ordered brand, not the cheapest or the first result.

---

## 4-week solo-dev demo plan

**Week 1 — Mobile shell + vision**
- Expo React Native app with camera capture
- Vision prompt pipeline via Claude Sonnet 4.6 multimodal
- 50-image eval across 5 real kitchens

**Week 2 — Instamart MCP + SKU matching**
- `search_products` integration
- CV label → Instamart SKU fuzzy matching
- Default brand learned from past `get_orders`

**Week 3 — Cart assembly + confirmation UX**
- Fill-level thresholds (< 0.25 = add to cart, < 0.5 = suggest)
- One-tap approval → `checkout`
- Explain-why card ("adding atta because last dabba was scanned empty 3 days ago")

**Week 4 — Demo video**
- Real Indian kitchen, real restock in under 60 seconds
- Edge-case handling reel (unlabeled jar, multiple brands in same shelf)

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| CV identification accuracy | Target ≥ 85% on 500-image eval (honest — below that is unsafe to auto-cart) |
| Target households | 100 active scans/week by Week 8 |
| Scan-to-order conversion | ≥ 40% of scans result in a placed order |
| Avg order size | ₹800–₹1,500 (restock, not emergency) |
| Retention | Weekly cadence; monitor D30 (expect 35–50% — camera friction is the churn driver) |

---

## If you submit this instead of a Tier S idea

**"Why build a mobile app when MCP is designed for agents?"**
→ Honest answer: because vision is where multimodal shines and Swiggy's examples list a Multi-Modal Agent. If you can't square this, pick a different idea. One hedge is to expose the same pipeline as a WhatsApp flow: user sends a photo, the bot scans + suggests. That removes the app requirement.

**"CV on Indian pantry is hard. What's your confidence plan?"**
→ I will not auto-cart anything below 0.85 confidence. Below that I surface the item for user confirmation. The agent fails safe; it doesn't order a bag of rice the user didn't want.

**"Isn't this just a camera feature for the Swiggy app?"**
→ Yes, and Swiggy could build it natively. The program value is the demo reel and the pattern — a reference implementation of vision-triggered commerce on MCP. If Swiggy adopts the pattern internally, that's a feature, not a bug, for the builder's career.

**"What about privacy — photos of people's kitchens?"**
→ Photos processed ephemerally, never stored. Only structured output (item list + fill level) is retained. Stated in the tech-stack field to reassure.
