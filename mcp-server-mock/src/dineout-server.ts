// Swiggy Dineout — mock stdio MCP server.
// 5 tools matching the Swiggy Dineout MCP public manifest.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { searchDineout, findVenue, generateSlots } from "./fixtures/dineout.js";
import { createBooking, getBooking } from "./fixtures/state.js";

const server = new McpServer({
  name: "swiggy-dineout-mock",
  version: "0.1.0",
});

// ---------- Tool 1: search_restaurants_dineout ----------
server.registerTool(
  "search_restaurants_dineout",
  {
    description: "Find bookable dine-in restaurants. Filter by cuisine, location, or max price for two.",
    inputSchema: {
      query: z.string().optional(),
      cuisine: z.string().optional(),
      location: z.string().optional().describe("City or pincode"),
      max_price_for_two: z.number().int().min(0).optional().describe("INR ceiling for price-for-two"),
      max_results: z.number().int().min(1).max(50).optional(),
    },
  },
  async (args) => {
    const results = searchDineout({
      query: args.query,
      cuisine: args.cuisine,
      location: args.location,
      max_price: args.max_price_for_two,
      max_results: args.max_results,
    });
    return {
      content: [
        { type: "text", text: JSON.stringify({ count: results.length, venues: results }, null, 2) },
      ],
    };
  }
);

// ---------- Tool 2: get_restaurant_details ----------
server.registerTool(
  "get_restaurant_details",
  {
    description: "Get full details of a Dineout venue — cuisines, rating, price, offers, private-dining availability.",
    inputSchema: { venue_id: z.string() },
  },
  async (args) => {
    const venue = findVenue(args.venue_id);
    if (!venue) {
      return { content: [{ type: "text", text: JSON.stringify({ error: "Venue not found" }) }], isError: true };
    }
    return { content: [{ type: "text", text: JSON.stringify(venue, null, 2) }] };
  }
);

// ---------- Tool 3: get_available_slots ----------
server.registerTool(
  "get_available_slots",
  {
    description: "Return booking slot availability for a venue, date, and party size.",
    inputSchema: {
      venue_id: z.string(),
      date: z.string().describe("ISO date — e.g. 2026-05-12"),
      party_size: z.number().int().min(1).max(20),
    },
  },
  async (args) => {
    const venue = findVenue(args.venue_id);
    if (!venue) {
      return { content: [{ type: "text", text: JSON.stringify({ error: "Venue not found" }) }], isError: true };
    }
    const slots = generateSlots(args.venue_id, args.date, args.party_size);
    const available = slots.filter((s) => s.seats_available >= args.party_size);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              venue_id: args.venue_id,
              venue_name: venue.name,
              date: args.date,
              party_size: args.party_size,
              slots: available,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// ---------- Tool 4: book_table ----------
server.registerTool(
  "book_table",
  {
    description: "Reserve a table. REQUIRES explicit confirmation=true.",
    inputSchema: {
      venue_id: z.string(),
      slot_time: z.string().describe("ISO datetime from get_available_slots"),
      party_size: z.number().int().min(1).max(20),
      special_requests: z.string().optional().describe("Dietary needs, occasion, accessibility"),
      confirmation: z.literal(true),
    },
  },
  async (args) => {
    if (!args.confirmation) {
      return { content: [{ type: "text", text: JSON.stringify({ error: "confirmation must be true" }) }], isError: true };
    }
    const venue = findVenue(args.venue_id);
    if (!venue) {
      return { content: [{ type: "text", text: JSON.stringify({ error: "Venue not found" }) }], isError: true };
    }
    const booking = createBooking(venue, args.slot_time, args.party_size, args.special_requests);
    return { content: [{ type: "text", text: JSON.stringify(booking, null, 2) }] };
  }
);

// ---------- Tool 5: get_booking_status ----------
server.registerTool(
  "get_booking_status",
  { description: "Return current status of a booking.", inputSchema: { booking_id: z.string() } },
  async (args) => {
    const booking = getBooking(args.booking_id);
    if (!booking) {
      return { content: [{ type: "text", text: JSON.stringify({ error: "Booking not found" }) }], isError: true };
    }
    return { content: [{ type: "text", text: JSON.stringify(booking, null, 2) }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("[swiggy-dineout-mock] ready");
