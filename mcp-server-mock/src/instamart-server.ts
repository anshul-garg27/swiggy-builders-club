// Swiggy Instamart — mock stdio MCP server.
// 6 tools matching the Swiggy Instamart MCP public manifest.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { searchProducts, findProduct } from "./fixtures/products.js";
import {
  getInstamartCart,
  updateInstamartCart,
  placeInstamartOrder,
  trackInstamartOrder,
  listInstamartOrders,
} from "./fixtures/state.js";

const server = new McpServer({
  name: "swiggy-instamart-mock",
  version: "0.1.0",
});

// ---------- Tool 1: search_products ----------
server.registerTool(
  "search_products",
  {
    description:
      "Search the Instamart catalog by query or category. Returns products with pricing, pack size, stock status, and delivery ETA.",
    inputSchema: {
      query: z.string().optional().describe("Search text — e.g. 'toor dal', 'sabudana', 'diapers'"),
      category: z
        .string()
        .optional()
        .describe("Top-level category — e.g. 'Dairy', 'Staples', 'Spices', 'Baby', 'Vegetables'"),
      max_results: z.number().int().min(1).max(100).optional(),
    },
  },
  async (args) => {
    const products = searchProducts({
      query: args.query,
      category: args.category,
      max_results: args.max_results,
    });
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ count: products.length, products }, null, 2),
        },
      ],
    };
  }
);

// ---------- Tool 2: update_cart ----------
server.registerTool(
  "update_cart",
  {
    description: "Add, remove, or set items in the Instamart cart.",
    inputSchema: {
      items: z
        .array(
          z.object({
            product_id: z.string(),
            quantity: z.number().int().min(1),
          })
        )
        .min(1),
      mode: z.enum(["add", "remove", "set"]),
    },
  },
  async (args) => {
    const resolved = args.items
      .map((i) => {
        const product = findProduct(i.product_id);
        if (!product) return null;
        return { product, quantity: i.quantity };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (resolved.length === 0) {
      return { content: [{ type: "text", text: JSON.stringify({ error: "No valid products" }) }], isError: true };
    }
    const cart = updateInstamartCart(resolved, args.mode);
    return { content: [{ type: "text", text: JSON.stringify(cart, null, 2) }] };
  }
);

// ---------- Tool 3: get_cart ----------
server.registerTool(
  "get_cart",
  { description: "Return the current Instamart cart with item-level detail and bill breakdown.", inputSchema: {} },
  async () => ({
    content: [{ type: "text", text: JSON.stringify(getInstamartCart(), null, 2) }],
  })
);

// ---------- Tool 4: checkout ----------
server.registerTool(
  "checkout",
  {
    description:
      "Place the current Instamart cart as an order. REQUIRES explicit confirmation=true. Defaults to COD. Orders cannot be cancelled.",
    inputSchema: {
      payment_method: z.enum(["cod", "upi", "card"]).default("cod").optional(),
      delivery_address: z.string().describe("Full delivery address including pincode"),
      order_type: z.enum(["INSTANT", "DASH", "SCHEDULED"]).default("INSTANT").optional(),
      confirmation: z.literal(true).describe("Must be true — safety gate against accidental orders"),
    },
  },
  async (args) => {
    if (!args.confirmation) {
      return { content: [{ type: "text", text: JSON.stringify({ error: "confirmation must be true" }) }], isError: true };
    }
    try {
      const order = placeInstamartOrder(args.order_type ?? "INSTANT");
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                ...order,
                payment_method: args.payment_method ?? "cod",
                delivery_address: args.delivery_address,
                message: "Order placed. Cannot be cancelled.",
              },
              null,
              2
            ),
          },
        ],
      };
    } catch (err) {
      return { content: [{ type: "text", text: JSON.stringify({ error: (err as Error).message }) }], isError: true };
    }
  }
);

// ---------- Tool 5: track_order ----------
server.registerTool(
  "track_order",
  {
    description: "Track an Instamart order by ID.",
    inputSchema: { order_id: z.string() },
  },
  async (args) => {
    const order = trackInstamartOrder(args.order_id);
    if (!order) {
      return { content: [{ type: "text", text: JSON.stringify({ error: "Order not found" }) }], isError: true };
    }
    return { content: [{ type: "text", text: JSON.stringify(order, null, 2) }] };
  }
);

// ---------- Tool 6: get_orders ----------
// NOTE: the real Swiggy Instamart MCP has a known bug where order_type='DASH' always returns 0.
// The mock returns correctly filtered data. See GitHub issue #15.
server.registerTool(
  "get_orders",
  {
    description:
      "List past Instamart orders. Optional filter by order_type (INSTANT | DASH | SCHEDULED). Note: real API has a known bug on DASH filter.",
    inputSchema: {
      limit: z.number().int().min(1).max(100).optional(),
      order_type: z.enum(["INSTANT", "DASH", "SCHEDULED"]).optional(),
    },
  },
  async (args) => {
    const orders = listInstamartOrders({ limit: args.limit, order_type: args.order_type });
    return {
      content: [{ type: "text", text: JSON.stringify({ count: orders.length, orders }, null, 2) }],
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("[swiggy-instamart-mock] ready");
