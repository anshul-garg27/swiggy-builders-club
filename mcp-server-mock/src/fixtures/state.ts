// In-memory state for carts, orders, and bookings.
// Resets on server restart. Good enough for dev; replace with persistent store for production.

import type { MenuItem, Restaurant } from "./restaurants.js";
import type { Product } from "./products.js";
import type { DineoutVenue } from "./dineout.js";

// ============ Food Cart ============

export interface FoodCartItem {
  item_id: string;
  name: string;
  quantity: number;
  price: number;
  customizations?: string[];
}

export interface FoodCart {
  cart_id: string;
  restaurant_id: string | null;
  restaurant_name: string | null;
  items: FoodCartItem[];
  subtotal: number;
  delivery_fee: number;
  taxes: number;
  total: number;
}

let foodCart: FoodCart = {
  cart_id: "cart_food_001",
  restaurant_id: null,
  restaurant_name: null,
  items: [],
  subtotal: 0,
  delivery_fee: 0,
  taxes: 0,
  total: 0,
};

export function getFoodCart(): FoodCart {
  return foodCart;
}

export function resetFoodCart(): void {
  foodCart = {
    cart_id: "cart_food_001",
    restaurant_id: null,
    restaurant_name: null,
    items: [],
    subtotal: 0,
    delivery_fee: 0,
    taxes: 0,
    total: 0,
  };
}

export function updateFoodCart(
  restaurant: Restaurant,
  items: Array<{ item: MenuItem; quantity: number; customizations?: string[] }>,
  mode: "add" | "remove" | "set"
): FoodCart {
  if (mode === "set") {
    foodCart.items = [];
  }
  if (foodCart.restaurant_id && foodCart.restaurant_id !== restaurant.restaurant_id) {
    // Switching restaurants clears cart in real Swiggy
    foodCart.items = [];
  }
  foodCart.restaurant_id = restaurant.restaurant_id;
  foodCart.restaurant_name = restaurant.name;

  for (const { item, quantity, customizations } of items) {
    const existing = foodCart.items.find((ci) => ci.item_id === item.item_id);
    if (mode === "add") {
      if (existing) existing.quantity += quantity;
      else foodCart.items.push({ item_id: item.item_id, name: item.name, quantity, price: item.price, customizations });
    } else if (mode === "remove") {
      if (existing) {
        existing.quantity -= quantity;
        if (existing.quantity <= 0) {
          foodCart.items = foodCart.items.filter((ci) => ci.item_id !== item.item_id);
        }
      }
    } else {
      // set
      foodCart.items.push({ item_id: item.item_id, name: item.name, quantity, price: item.price, customizations });
    }
  }

  recalculateFood();
  return foodCart;
}

function recalculateFood(): void {
  foodCart.subtotal = foodCart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  foodCart.delivery_fee = foodCart.subtotal > 0 ? 29 : 0;
  foodCart.taxes = Math.round(foodCart.subtotal * 0.05);
  foodCart.total = foodCart.subtotal + foodCart.delivery_fee + foodCart.taxes;
}

// ============ Instamart Cart ============

export interface InstamartCartItem {
  product_id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface InstamartCart {
  cart_id: string;
  items: InstamartCartItem[];
  subtotal: number;
  delivery_fee: number;
  total: number;
}

let instamartCart: InstamartCart = {
  cart_id: "cart_im_001",
  items: [],
  subtotal: 0,
  delivery_fee: 0,
  total: 0,
};

export function getInstamartCart(): InstamartCart {
  return instamartCart;
}

export function resetInstamartCart(): void {
  instamartCart = {
    cart_id: "cart_im_001",
    items: [],
    subtotal: 0,
    delivery_fee: 0,
    total: 0,
  };
}

export function updateInstamartCart(
  items: Array<{ product: Product; quantity: number }>,
  mode: "add" | "remove" | "set"
): InstamartCart {
  if (mode === "set") {
    instamartCart.items = [];
  }
  for (const { product, quantity } of items) {
    const existing = instamartCart.items.find((ci) => ci.product_id === product.product_id);
    if (mode === "add") {
      if (existing) existing.quantity += quantity;
      else instamartCart.items.push({ product_id: product.product_id, name: product.name, quantity, price: product.price });
    } else if (mode === "remove") {
      if (existing) {
        existing.quantity -= quantity;
        if (existing.quantity <= 0) {
          instamartCart.items = instamartCart.items.filter((ci) => ci.product_id !== product.product_id);
        }
      }
    } else {
      instamartCart.items.push({ product_id: product.product_id, name: product.name, quantity, price: product.price });
    }
  }
  recalculateInstamart();
  return instamartCart;
}

function recalculateInstamart(): void {
  instamartCart.subtotal = instamartCart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  instamartCart.delivery_fee = instamartCart.subtotal < 199 && instamartCart.subtotal > 0 ? 20 : 0;
  instamartCart.total = instamartCart.subtotal + instamartCart.delivery_fee;
}

// ============ Orders ============

export type OrderStatus = "placed" | "confirmed" | "preparing" | "dispatched" | "delivered";

export interface FoodOrder {
  order_id: string;
  restaurant_name: string;
  items: FoodCartItem[];
  total: number;
  status: OrderStatus;
  placed_at: string;
  eta_min: number;
  delivery_partner: { name: string; phone: string } | null;
}

export interface InstamartOrder {
  order_id: string;
  items: InstamartCartItem[];
  total: number;
  status: OrderStatus;
  placed_at: string;
  eta_min: number;
  order_type: "INSTANT" | "DASH" | "SCHEDULED";
}

const foodOrders: FoodOrder[] = [];
const instamartOrders: InstamartOrder[] = [];

export function placeFoodOrder(): FoodOrder {
  if (!foodCart.restaurant_name || foodCart.items.length === 0) {
    throw new Error("Food cart is empty");
  }
  const order: FoodOrder = {
    order_id: `fo_${Date.now()}`,
    restaurant_name: foodCart.restaurant_name,
    items: [...foodCart.items],
    total: foodCart.total,
    status: "placed",
    placed_at: new Date().toISOString(),
    eta_min: 35,
    delivery_partner: null,
  };
  foodOrders.push(order);
  resetFoodCart();
  return order;
}

export function placeInstamartOrder(orderType: "INSTANT" | "DASH" | "SCHEDULED" = "INSTANT"): InstamartOrder {
  if (instamartCart.items.length === 0) {
    throw new Error("Instamart cart is empty");
  }
  const order: InstamartOrder = {
    order_id: `imo_${Date.now()}`,
    items: [...instamartCart.items],
    total: instamartCart.total,
    status: "placed",
    placed_at: new Date().toISOString(),
    eta_min: 14,
    order_type: orderType,
  };
  instamartOrders.push(order);
  resetInstamartCart();
  return order;
}

export function trackFoodOrder(orderId: string): FoodOrder | undefined {
  const order = foodOrders.find((o) => o.order_id === orderId);
  if (order) advanceOrderStatus(order);
  return order;
}

export function trackInstamartOrder(orderId: string): InstamartOrder | undefined {
  const order = instamartOrders.find((o) => o.order_id === orderId);
  if (order) advanceOrderStatus(order);
  return order;
}

function advanceOrderStatus(order: FoodOrder | InstamartOrder): void {
  const elapsed = (Date.now() - new Date(order.placed_at).getTime()) / 1000;
  if (elapsed < 60) order.status = "placed";
  else if (elapsed < 180) order.status = "confirmed";
  else if (elapsed < 600) order.status = "preparing";
  else if (elapsed < order.eta_min * 60) order.status = "dispatched";
  else order.status = "delivered";

  if ("delivery_partner" in order && order.status === "dispatched" && !order.delivery_partner) {
    order.delivery_partner = { name: "Rajesh K.", phone: "+91-98XXX-XXXXX" };
  }
}

export function listInstamartOrders(opts: { limit?: number; order_type?: "INSTANT" | "DASH" | "SCHEDULED" } = {}): InstamartOrder[] {
  let results = [...instamartOrders];
  if (opts.order_type) {
    // NOTE: Real Swiggy MCP has a known bug where orderType: DASH always returns 0.
    // The mock does the right thing; this comment is a hint for developers.
    results = results.filter((o) => o.order_type === opts.order_type);
  }
  return results.slice(0, opts.limit ?? 10);
}

// ============ Dineout Bookings ============

export interface Booking {
  booking_id: string;
  venue_id: string;
  venue_name: string;
  slot_time: string;
  party_size: number;
  status: "confirmed" | "cancelled" | "attended";
  special_requests?: string;
}

const bookings: Booking[] = [];

export function createBooking(venue: DineoutVenue, slotTime: string, partySize: number, specialRequests?: string): Booking {
  const booking: Booking = {
    booking_id: `bk_${Date.now()}`,
    venue_id: venue.venue_id,
    venue_name: venue.name,
    slot_time: slotTime,
    party_size: partySize,
    status: "confirmed",
    special_requests: specialRequests,
  };
  bookings.push(booking);
  return booking;
}

export function getBooking(bookingId: string): Booking | undefined {
  return bookings.find((b) => b.booking_id === bookingId);
}
