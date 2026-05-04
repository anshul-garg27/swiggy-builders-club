// Swiggy Food — mock stdio MCP server.
// 7 tools matching the Swiggy Food MCP public manifest.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { searchRestaurants, findRestaurant, searchMenu } from "./fixtures/restaurants.js";
import {
  getFoodCart,
  updateFoodCart,
  placeFoodOrder,
  trackFoodOrder,
} from "./fixtures/state.js";

const server = new McpServer({
  name: "swiggy-food-mock",
  version: "0.1.0",
});

// ---------- Tool 1: search_restaurants ----------
server.registerTool(
  "search_restaurants",
  {
    description:
      "Search restaurants by query (dish, cuisine, or name), optional cuisine filter, and optional location (city name or pincode). Use this to discover where to order from.",
    inputSchema: {
      query: z.string().optional().describe("Search text — e.g. 'biryani', 'south indian', 'karim'"),
      cuisine: z.string().optional().describe("Cuisine filter — e.g. 'Punjabi', 'South Indian'"),
      location: z.string().optional().describe("City name or 6-digit pincode"),
      veg_only: z.boolean().optional().describe("Restrict to vegetarian-only restaurants"),
      max_results: z.number().int().min(1).max(50).optional().describe("Maximum results to return (default 10)"),
    },
  },
  async (args) => {
    const results = searchRestaurants({
      query: args.query,
      cuisine: args.cuisine,
      location: args.location,
      veg_only: args.veg_only,
      max_results: args.max_results,
    });
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              count: results.length,
              restaurants: results.map((r) => ({
                restaurant_id: r.restaurant_id,
                name: r.name,
                cuisines: r.cuisines,
                city: r.city,
                pincode: r.pincode,
                rating: r.rating,
                delivery_time_min: r.delivery_time_min,
                price_for_two: r.price_for_two,
                veg_only: r.veg_only,
              })),
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// ---------- Tool 2: search_menu ----------
server.registerTool(
  "search_menu",
  {
    description:
      "Search for a specific dish across all restaurants, optionally scoped to a location. Useful when the user names a dish but not a restaurant.",
    inputSchema: {
      dish_query: z.string().describe("Dish name or keyword — e.g. 'masala dosa', 'kaju katli'"),
      location: z.string().optional().describe("City or pincode filter"),
    },
  },
  async (args) => {
    const hits = searchMenu(args.dish_query, args.location);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              count: hits.length,
              matches: hits.map((h) => ({
                restaurant_id: h.restaurant.restaurant_id,
                restaurant_name: h.restaurant.name,
                item_id: h.item.item_id,
                item_name: h.item.name,
                price: h.item.price,
                description: h.item.description,
                veg: h.item.veg,
                tags: h.item.tags ?? [],
              })),
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// ---------- Tool 3: get_restaurant_menu ----------
server.registerTool(
  "get_restaurant_menu",
  {
    description: "Get the full menu for a restaurant, grouped by category.",
    inputSchema: {
      restaurant_id: z.string().describe("Restaurant ID from search_restaurants"),
      tag_filter: z
        .string()
        .optional()
        .describe("Filter items by tag — e.g. 'jain', 'ekadashi-safe', 'sattvic', 'no-onion-no-garlic'"),
    },
  },
  async (args) => {
    const restaurant = findRestaurant(args.restaurant_id);
    if (!restaurant) {
      return { content: [{ type: "text", text: JSON.stringify({ error: "Restaurant not found" }) }], isError: true };
    }
    let items = restaurant.menu;
    if (args.tag_filter) {
      const tag = args.tag_filter.toLowerCase();
      items = items.filter((m) => m.tags?.some((t) => t.toLowerCase() === tag));
    }
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              restaurant_id: restaurant.restaurant_id,
              name: restaurant.name,
              cuisines: restaurant.cuisines,
              menu: items,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// ---------- Tool 4: update_food_cart ----------
server.registerTool(
  "update_food_cart",
  {
    description:
      "Add, remove, or set items in the Food cart. Note: switching restaurants clears the cart (matches real Swiggy behavior).",
    inputSchema: {
      restaurant_id: z.string().describe("Restaurant whose items you are updating"),
      items: z
        .array(
          z.object({
            item_id: z.string(),
            quantity: z.number().int().min(1),
            customizations: z.array(z.string()).optional(),
          })
        )
        .min(1),
      mode: z.enum(["add", "remove", "set"]).describe("add = append; remove = decrement; set = replace"),
    },
  },
  async (args) => {
    const restaurant = findRestaurant(args.restaurant_id);
    if (!restaurant) {
      return { content: [{ type: "text", text: JSON.stringify({ error: "Restaurant not found" }) }], isError: true };
    }
    const resolved = args.items
      .map((i) => {
        const item = restaurant.menu.find((m) => m.item_id === i.item_id);
        if (!item) return null;
        return { item, quantity: i.quantity, customizations: i.customizations };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const updated = updateFoodCart(restaurant, resolved, args.mode);
    return { content: [{ type: "text", text: JSON.stringify(updated, null, 2) }] };
  }
);

// ---------- Tool 5: get_food_cart ----------
server.registerTool(
  "get_food_cart",
  { description: "Return the current food cart with item-level detail and bill breakdown.", inputSchema: {} },
  async () => ({
    content: [{ type: "text", text: JSON.stringify(getFoodCart(), null, 2) }],
  })
);

// ---------- Tool 6: place_food_order ----------
server.registerTool(
  "place_food_order",
  {
    description:
      "Place the current food cart as an order. REQUIRES explicit confirmation=true. Defaults to COD. Orders cannot be cancelled.",
    inputSchema: {
      payment_method: z.enum(["cod", "upi", "card"]).default("cod").optional(),
      delivery_address: z.string().describe("Full delivery address including pincode"),
      confirmation: z.literal(true).describe("Must be true — safety gate against accidental orders"),
    },
  },
  async (args) => {
    if (!args.confirmation) {
      return { content: [{ type: "text", text: JSON.stringify({ error: "confirmation must be true" }) }], isError: true };
    }
    try {
      const order = placeFoodOrder();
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

// ---------- Tool 7: track_food_order ----------
server.registerTool(
  "track_food_order",
  {
    description: "Track a food order by ID. Returns status progression over time (placed → confirmed → preparing → dispatched → delivered).",
    inputSchema: {
      order_id: z.string().describe("Order ID returned from place_food_order"),
    },
  },
  async (args) => {
    const order = trackFoodOrder(args.order_id);
    if (!order) {
      return { content: [{ type: "text", text: JSON.stringify({ error: "Order not found" }) }], isError: true };
    }
    return { content: [{ type: "text", text: JSON.stringify(order, null, 2) }] };
  }
);

// ---------- Start stdio transport ----------
const transport = new StdioServerTransport();
await server.connect(transport);
console.error("[swiggy-food-mock] ready");
