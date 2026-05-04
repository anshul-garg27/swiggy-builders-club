// Example: chained multi-server flow demonstrating a Rasoi-style intent.
//
// Intent: "Plan Friday dinner. It's Ekadashi — vegetarian only, no onion/garlic.
// Also restock sabudana and kuttu atta from Instamart for tomorrow's fast."
//
// The script uses the Anthropic SDK to drive Claude Sonnet 4.6 with the three mock
// MCP servers mounted. This is a sketch — run after `npm run build` and with the
// three mock servers configured in your MCP client, or adapt to spawn them locally.
//
// Run:
//   export ANTHROPIC_API_KEY=sk-ant-...
//   npx tsx examples/test-chained-flow.ts
//
// Requires: npm i @anthropic-ai/sdk (already in devDependencies)

import Anthropic from "@anthropic-ai/sdk";

const SYSTEM_PROMPT = `You are Rasoi, a household commerce agent helping an Indian family.
You have three MCP servers available: swiggy-food, swiggy-instamart, swiggy-dineout.

When the user describes a household intent (plan a meal, restock groceries, book a dinner),
decompose it into sub-goals and chain tool calls across the right servers. Always confirm
before placing any order (COD orders cannot be cancelled).

Respect Indian dietary constraints:
- Ekadashi = no grains, no onion/garlic; sabudana, kuttu, singhara are OK
- Jain = no root vegetables, no onion/garlic
- Navratri = similar to Ekadashi but 9-day extended fast
- Sattvic = fresh, non-pungent, no stale food

Prefer restaurants and products that match the stated constraint. Explain your
reasoning before tool calls.`;

async function main() {
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const userIntent = `Plan Friday dinner. It's Ekadashi — vegetarian only, no onion or garlic.
Also restock sabudana and kuttu atta from Instamart for tomorrow's fast. I'm in Mumbai 400050.
Budget ~800 rupees total.`;

  // NOTE: This script is illustrative. Actually wiring MCP tools through the Anthropic SDK
  // requires the MCP TypeScript client (@modelcontextprotocol/sdk/client/*) plus a bridge
  // that forwards Claude's tool calls into MCP's CallToolRequestSchema. See
  // https://modelcontextprotocol.io/docs for the canonical pattern.
  //
  // In Claude Code / Claude Desktop, the MCP mount is automatic once the mcpServers block
  // is in your config — you don't need bridge code. Use this script as a mental model.

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userIntent }],
  });

  console.log("--- Claude's plan (no tools mounted in this script) ---");
  for (const block of message.content) {
    if (block.type === "text") console.log(block.text);
  }

  console.log("\n--- Next steps ---");
  console.log("1. Run `npm run dev:food`, `npm run dev:instamart`, `npm run dev:dineout` in three terminals.");
  console.log("2. Configure Claude Code / Claude Desktop with `examples/claude-agent-config.json`.");
  console.log("3. Send the same intent through Claude Code — tools will fire against the mocks.");
  console.log("4. Record the terminal + the Claude side-by-side for your Swiggy demo video.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
