# Swiggy MCP Server Mock

Local stdio MCP servers mirroring the three Swiggy Builders Club MCP endpoints (Food, Instamart, Dineout). Use this to build and demo your agent **before** you get real API keys — then swap a single config line when approved.

---

## What's inside

Three independent stdio MCP servers matching Swiggy's public manifest:

| Mock server | Tools | Mirrors |
|---|---|---|
| `swiggy-food-mock` | 7 | `https://mcp.swiggy.com/food` |
| `swiggy-instamart-mock` | 6 | `https://mcp.swiggy.com/im` |
| `swiggy-dineout-mock` | 5 | `https://mcp.swiggy.com/dineout` |

**Total: 18 tools** — matching Swiggy's published "18+ API tools" claim.

All data is fixture-based (Indian restaurants, Instamart catalog, Dineout venues) in `src/fixtures/`. Carts and orders are in-memory — restarts reset them.

---

## Install

Requires Node 20+.

```bash
cd mcp-server-mock
npm install
npm run build
```

## Run locally

Each server is stdio-based (standard for MCP). Start whichever you need:

```bash
# In three separate terminals
npm run dev:food
npm run dev:instamart
npm run dev:dineout
```

Or (after `npm run build`):

```bash
npm run start:food
npm run start:instamart
npm run start:dineout
```

## Wire into Claude Code / Claude Desktop

Add to `~/.claude/mcp.json` (Claude Code) or `~/Library/Application Support/Claude/claude_desktop_config.json` (Claude Desktop):

```json
{
  "mcpServers": {
    "swiggy-food": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/mcp-server-mock/dist/food-server.js"]
    },
    "swiggy-instamart": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/mcp-server-mock/dist/instamart-server.js"]
    },
    "swiggy-dineout": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/mcp-server-mock/dist/dineout-server.js"]
    }
  }
}
```

Restart Claude. Ask "search biryani restaurants near 560102" or "add 500g toor dal to my cart" — the mocks handle it.

A ready-to-edit copy lives at `examples/claude-agent-config.json`.

## Swap to real Swiggy MCP when approved

Replace the `mcpServers` block with Swiggy's real endpoints:

```json
{
  "mcpServers": {
    "swiggy-food":      { "type": "http", "url": "https://mcp.swiggy.com/food" },
    "swiggy-instamart": { "type": "http", "url": "https://mcp.swiggy.com/im" },
    "swiggy-dineout":   { "type": "http", "url": "https://mcp.swiggy.com/dineout" }
  }
}
```

Tool names and shapes are deliberately identical — your agent code does not change.

---

## Tool reference

### swiggy-food (7 tools)

| Tool | Purpose |
|---|---|
| `search_restaurants` | Find restaurants by query, cuisine, or location |
| `search_menu` | Search for a specific dish across restaurants |
| `get_restaurant_menu` | Full menu for a restaurant |
| `update_food_cart` | Add, remove, or set items in the food cart |
| `get_food_cart` | Current cart state and bill breakdown |
| `place_food_order` | Confirm and place an order (requires `confirmation: true`) |
| `track_food_order` | Order status, delivery partner, ETA |

### swiggy-instamart (6 tools)

| Tool | Purpose |
|---|---|
| `search_products` | Search Instamart catalog by query or category |
| `update_cart` | Add, remove, or set items in the Instamart cart |
| `get_cart` | Current Instamart cart with cost breakdown |
| `checkout` | Place an Instamart order (requires `confirmation: true`) |
| `track_order` | Instamart order tracking |
| `get_orders` | Past Instamart orders (note: real API has a known bug on `orderType: DASH`) |

### swiggy-dineout (5 tools)

| Tool | Purpose |
|---|---|
| `search_restaurants_dineout` | Find bookable dine-in restaurants |
| `get_restaurant_details` | Detailed info, menu, offers |
| `get_available_slots` | Booking slot availability for date + party size |
| `book_table` | Confirm and book a table (requires `confirmation: true`) |
| `get_booking_status` | Check a booking status |

---

## Running the example chained flow

`examples/test-chained-flow.ts` demonstrates a Rasoi-style intent that spans two MCP servers: *"Plan Friday dinner during Ekadashi: a vegetarian meal + restock sabudana from Instamart."*

```bash
export ANTHROPIC_API_KEY=sk-ant-...
npx tsx examples/test-chained-flow.ts
```

The script connects Claude Sonnet 4.6 to all three mock servers and runs the chained planning flow. Good starting point for your own agent code.

---

## What this is NOT

- Not affiliated with Swiggy. Tool shapes are inferred from Swiggy's public manifest and developer documentation; real endpoints may have additional parameters, stricter validation, or different error responses.
- Not a replacement for real Swiggy testing. Always validate against production endpoints once you have access.
- Not feature-complete. Order placement in production moves real money; the mock just updates in-memory state.

---

## Swapping fixtures

Real Indian restaurants / products / venues live in `src/fixtures/`. Edit those files freely — tests and demos will use the new data. For a demo video, seed the fixtures with restaurants near your actual pincode.
