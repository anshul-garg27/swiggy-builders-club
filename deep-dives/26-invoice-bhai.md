# 26 — Invoice Bhai: Deep Dive

A Tier B pick with real B2B-lite revenue potential. GST compliance is the moat; narrow audience is the ceiling.

---

## The one-sentence pitch

**Invoice Bhai** is a WhatsApp agent for Indian freelancers, consultants, and small-business owners that places Swiggy Food orders for client meetings with automatic GST-compliant invoice extraction, expense categorisation, and reimbursement export to Tally, QuickBooks, or Zoho Books.

---

## The 90-second pitch

Any freelance consultant, boutique agency founder, or solo lawyer in India who expenses client meals lives a small paperwork hell. You order biryani for a client meeting, the Swiggy invoice arrives without your company GSTIN, your accountant refuses to accept it for ITC, and you spend 20 minutes on chat support to get a revised invoice. Multiply by 8 meetings a month and 50 such professionals per tier-1 city, and you have a real pain point Swiggy's main app does not directly solve.

Invoice Bhai fixes this at order time. The agent already knows your GSTIN, your company name, your HSN category defaults, and your active client list. "Order lunch for my meeting with ABC Corp at 2pm, 4 people, under ₹2000" triggers a flow that places a Food order, captures a GST-valid invoice with your business GSTIN embedded, auto-tags the expense to the "ABC Corp project", and pushes the entry into your accounting tool's API.

It's narrow — only a subset of Indian professionals care about ITC on meal expenses. But the per-user value is high: people will pay ₹200–₹500/month for this.

---

## Why this is Tier B (and what would promote it to Tier A/S)

**Honest weakness:**

- Narrow audience. Salaried employees don't care; businesses big enough to have admin teams already have procurement systems.
- Depends on Swiggy's MCP actually exposing GSTIN-on-invoice functionality. If the MCP doesn't support `set_gstin_on_order` or equivalent, the whole thesis collapses.
- GST rules change. Finance Ministry can redefine ITC on meal expenses tomorrow and break the product.
- No natural virality — tax compliance is not a gift-your-parents moment.

**Path to promotion:**

- Pair with a **CA-firm white-label channel** — every small-business CA could resell this to their client base. That's real distribution.
- Bundle with **travel + conference expense workflows** (Dineout + Food + Instamart on corporate trips) and it becomes a Swiggy for Business wedge that scores Tier A easily.
- Add **multi-employee team spend** (your 5-person agency, shared wallet, per-person spend caps) and you have a B2B SaaS wedge.

---

## Target user (persona)

**"Anirban, 41, Kolkata independent legal consultant"** — registered proprietorship, GSTIN on file, meets 3 clients per week over lunch. Expenses ₹15,000/month in client meals, of which he'd like to claim GST ITC (~₹2,700/month). Currently fails to reclaim 40% because invoices arrive without GSTIN. His CA charges him ₹5,000/month and still grumbles. He'd happily pay ₹400/month for this to just work.

---

## Architecture sketch

```
WhatsApp (text + voice)
        │
        ▼
┌──────────────────────────────┐
│  Agent Runtime (Sonnet 4.6)   │
│  - Expense reasoning          │
│  - Client/project disambig    │
└───────────────┬──────────────┘
                │
      ┌─────────┴─────────┐
      ▼                   ▼
┌─────────────┐    ┌──────────────────┐
│ GST/Invoice │    │ Swiggy Food MCP  │
│ Service      │    │ search/order     │
│ - GSTIN set  │    │ + get_invoice    │
│ - HSN map    │    └──────────────────┘
│ - validator  │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────┐
│  Accounting Push              │
│  - Tally XML export           │
│  - Zoho Books API             │
│  - QuickBooks API             │
└──────────────────────────────┘
```

---

## MCP tool usage

Swiggy Food MCP:

- `search_restaurants` — filter by client meeting time, distance from meeting address
- `get_restaurant_menu` — build a "client-meeting appropriate" cart (not too casual)
- `place_food_order` — with GSTIN attached if MCP supports it
- `get_invoice` / `get_order_details` — pull the final invoice after delivery

Swiggy Dineout MCP for v2 (dine-in client meetings).

---

## The hard parts

### 1. GSTIN-on-invoice guarantee

If the Swiggy Food MCP exposes GSTIN setting at order time, this is easy. If not, invoices will arrive with the restaurant's GSTIN but no buyer GSTIN, which breaks ITC claims. Approach: verify GSTIN support up-front. If missing, automate the "request revised invoice" flow via Swiggy support APIs. Until MCP supports it cleanly, ship an honest "ITC only on restaurants that send GSTIN-compliant invoices by default" filter.

### 2. HSN / SAC code tagging

Restaurant services fall under SAC 9963. But the ITC rules differ based on whether the food is "outdoor catering" vs "restaurant service" vs "room service". Approach: maintain a static SAC-code rules table, default to SAC 9963 (restaurant), surface the classification to the user in the expense log, let them override.

### 3. Accounting tool integration

Tally is the dominant tool in Indian small business but its API is famously awkward (XML-based, often needs Tally Server running on premise). Zoho Books and QuickBooks Online are easier. Approach: ship Zoho Books + QuickBooks first (cloud APIs), Tally as exportable XML the user's CA can import manually. Label this tradeoff honestly in the product.

---

## 4-week solo-dev demo plan

**Week 1 — Foundation**
- WhatsApp Cloud API + Claude SDK skeleton
- GSTIN validator (PAN-aware regex + GSTN API check)
- Onboarding flow: capture user's GSTIN, company name, default client list

**Week 2 — Food MCP + GSTIN**
- Swiggy Food MCP order flow end-to-end
- Test invoice retrieval and GSTIN embedding
- Fallback: invoice-revision request flow

**Week 3 — Expense categorisation**
- LLM-based auto-tagging to client + project from conversation context
- SAC code classifier
- In-chat expense summary: "You've spent ₹12,400 on ABC Corp this month, ₹2,232 ITC claimable"

**Week 4 — Accounting export + demo**
- Zoho Books API + Tally XML export
- Monthly expense report PDF
- Demo video: freelancer-to-client-order-to-reimbursement in one chat

---

## Metrics Swiggy will ask about

| Metric | Answer |
|---|---|
| Target paying users | 200 by Month 6 at ₹400/month = ₹80k MRR |
| Avg monthly order value per user | ₹10,000–₹20,000 |
| ITC claim success rate | ≥ 95% (product is broken if this drops) |
| Target segments | Freelance consultants, small-agency founders, solo lawyers, CAs themselves |
| Distribution | CA firm white-label partnerships + LinkedIn targeting |

---

## If you submit this instead of a Tier S idea

**"Why not let professionals use Swiggy for Business directly?"**
→ Swiggy for Business is a B2B tier designed for larger companies. A solo consultant with a monthly spend of ₹15k doesn't qualify and wouldn't want the procurement UI overhead. Invoice Bhai is a lighter wrapper for the long-tail.

**"What if the Food MCP doesn't expose GSTIN setting?"**
→ Then the whole thesis gets harder. First step on receiving MCP access is to verify this. If it's missing, I pivot to "invoice reconciliation agent" — orders go through as normal, agent chases down GSTIN-compliant invoices post-fact via Swiggy support workflows. Less elegant but still saves users 30 minutes per order.

**"This feels like a feature, not a product."**
→ Fair. The long-term product is "AI accountant for Indian freelancers," of which Swiggy-meal-expenses is the first wedge. If the demo is narrow but high-quality, the review team can imagine the broader product.

**"What's the distribution strategy? Tax compliance isn't viral."**
→ Two channels: CA-firm partnerships (every CA has 40+ small-business clients they'd happily cross-sell this to for a rev share) and LinkedIn targeting ("freelancer + consultant" filters in tier-1 cities). Not WhatsApp-viral, but concentrated high-intent.

**"GST law changes risk the product."**
→ Real risk. Mitigation: build the HSN/SAC rules as a table, not hard-coded logic. When GST Council changes ITC eligibility on F&B, update the table.
