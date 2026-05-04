// Fixture data: Indian restaurants for the Food mock server.
// Edit freely — the food-server consumes these directly.

export interface MenuItem {
  item_id: string;
  name: string;
  description: string;
  price: number; // INR
  veg: boolean;
  category: string;
  tags?: string[]; // e.g. ['jain', 'no-onion-no-garlic', 'spicy', 'sattvic']
}

export interface Restaurant {
  restaurant_id: string;
  name: string;
  cuisines: string[];
  city: string;
  pincode: string;
  rating: number;
  delivery_time_min: number;
  price_for_two: number;
  veg_only: boolean;
  menu: MenuItem[];
}

export const RESTAURANTS: Restaurant[] = [
  {
    restaurant_id: "rest_001",
    name: "Hotel Saravana Bhavan",
    cuisines: ["South Indian", "Tamil"],
    city: "Chennai",
    pincode: "600017",
    rating: 4.4,
    delivery_time_min: 32,
    price_for_two: 400,
    veg_only: true,
    menu: [
      { item_id: "item_001", name: "Masala Dosa", description: "Crisp dosa with spiced potato filling", price: 140, veg: true, category: "Dosa", tags: ["sattvic"] },
      { item_id: "item_002", name: "Filter Coffee", description: "Traditional South Indian filter kaapi", price: 50, veg: true, category: "Beverages" },
      { item_id: "item_003", name: "Idli Sambhar (4 pcs)", description: "Steamed rice cakes with sambar and chutney", price: 90, veg: true, category: "Breakfast", tags: ["sattvic"] },
      { item_id: "item_004", name: "Rava Kesari", description: "Semolina sweet with ghee and cashews", price: 80, veg: true, category: "Desserts" },
    ],
  },
  {
    restaurant_id: "rest_002",
    name: "Karim's",
    cuisines: ["Mughlai", "North Indian"],
    city: "New Delhi",
    pincode: "110006",
    rating: 4.3,
    delivery_time_min: 45,
    price_for_two: 650,
    veg_only: false,
    menu: [
      { item_id: "item_010", name: "Mutton Nihari", description: "Slow-cooked mutton stew", price: 380, veg: false, category: "Mains" },
      { item_id: "item_011", name: "Chicken Jahangiri", description: "Creamy Mughlai chicken", price: 320, veg: false, category: "Mains" },
      { item_id: "item_012", name: "Rumali Roti", description: "Thin handkerchief bread", price: 30, veg: true, category: "Bread" },
      { item_id: "item_013", name: "Seekh Kebab", description: "Minced mutton skewers", price: 260, veg: false, category: "Starters" },
    ],
  },
  {
    restaurant_id: "rest_003",
    name: "Paradise Biryani",
    cuisines: ["Hyderabadi", "Biryani"],
    city: "Hyderabad",
    pincode: "500081",
    rating: 4.2,
    delivery_time_min: 38,
    price_for_two: 550,
    veg_only: false,
    menu: [
      { item_id: "item_020", name: "Chicken Dum Biryani", description: "Hyderabadi dum biryani with chicken", price: 320, veg: false, category: "Biryani" },
      { item_id: "item_021", name: "Mutton Biryani", description: "Authentic Hyderabadi mutton biryani", price: 420, veg: false, category: "Biryani" },
      { item_id: "item_022", name: "Veg Biryani", description: "Fragrant rice with vegetables", price: 220, veg: true, category: "Biryani" },
      { item_id: "item_023", name: "Mirchi ka Salan", description: "Green chilli curry", price: 120, veg: true, category: "Sides", tags: ["spicy"] },
    ],
  },
  {
    restaurant_id: "rest_004",
    name: "Mahesh Lunch Home",
    cuisines: ["Mangalorean", "Seafood"],
    city: "Mumbai",
    pincode: "400001",
    rating: 4.4,
    delivery_time_min: 41,
    price_for_two: 800,
    veg_only: false,
    menu: [
      { item_id: "item_030", name: "Pomfret Tawa Fry", description: "Pan-fried pomfret with Mangalorean spices", price: 620, veg: false, category: "Seafood" },
      { item_id: "item_031", name: "Neer Dosa (2 pcs)", description: "Delicate rice crepes", price: 80, veg: true, category: "Bread" },
      { item_id: "item_032", name: "Chicken Ghee Roast", description: "Spicy Mangalorean chicken", price: 340, veg: false, category: "Mains" },
    ],
  },
  {
    restaurant_id: "rest_005",
    name: "Punjab Grill",
    cuisines: ["North Indian", "Punjabi"],
    city: "Gurgaon",
    pincode: "122002",
    rating: 4.3,
    delivery_time_min: 40,
    price_for_two: 900,
    veg_only: false,
    menu: [
      { item_id: "item_040", name: "Dal Makhani", description: "Slow-cooked black lentils with cream", price: 290, veg: true, category: "Mains" },
      { item_id: "item_041", name: "Butter Chicken", description: "Classic Punjabi makhani", price: 420, veg: false, category: "Mains" },
      { item_id: "item_042", name: "Tandoori Roti", description: "Whole wheat bread from tandoor", price: 45, veg: true, category: "Bread" },
      { item_id: "item_043", name: "Jeera Aloo (Jain)", description: "Potato without onion or garlic", price: 220, veg: true, category: "Mains", tags: ["jain", "no-onion-no-garlic"] },
    ],
  },
  {
    restaurant_id: "rest_006",
    name: "Haldiram's",
    cuisines: ["North Indian", "Snacks", "Sweets"],
    city: "New Delhi",
    pincode: "110007",
    rating: 4.1,
    delivery_time_min: 28,
    price_for_two: 350,
    veg_only: true,
    menu: [
      { item_id: "item_050", name: "Chole Bhature", description: "Chickpeas with fried bread", price: 180, veg: true, category: "Mains" },
      { item_id: "item_051", name: "Sabudana Khichdi", description: "Tapioca pearls with peanuts — vrat special", price: 160, veg: true, category: "Fasting", tags: ["vrat", "sattvic", "ekadashi-safe"] },
      { item_id: "item_052", name: "Kaju Katli (250g)", description: "Cashew fudge sweets", price: 380, veg: true, category: "Sweets" },
      { item_id: "item_053", name: "Samosa (2 pcs)", description: "Crisp pastry with spiced potato", price: 60, veg: true, category: "Snacks" },
    ],
  },
  {
    restaurant_id: "rest_007",
    name: "Toit Brewpub",
    cuisines: ["Continental", "Brewpub"],
    city: "Bangalore",
    pincode: "560038",
    rating: 4.5,
    delivery_time_min: 35,
    price_for_two: 1200,
    veg_only: false,
    menu: [
      { item_id: "item_060", name: "Margherita Pizza", description: "Classic tomato, basil, mozzarella", price: 420, veg: true, category: "Pizza" },
      { item_id: "item_061", name: "BBQ Chicken Wings", description: "Smoky glaze, 8 pieces", price: 480, veg: false, category: "Starters" },
    ],
  },
  {
    restaurant_id: "rest_008",
    name: "Theobroma",
    cuisines: ["Bakery", "Desserts"],
    city: "Mumbai",
    pincode: "400050",
    rating: 4.6,
    delivery_time_min: 25,
    price_for_two: 500,
    veg_only: true,
    menu: [
      { item_id: "item_070", name: "Dense Loaded Brownie", description: "Signature dark chocolate brownie", price: 220, veg: true, category: "Desserts" },
      { item_id: "item_071", name: "Chicken Tikka Sandwich", description: "Grilled sandwich", price: 280, veg: false, category: "Sandwiches" },
    ],
  },
  {
    restaurant_id: "rest_009",
    name: "Sagar Ratna",
    cuisines: ["South Indian"],
    city: "New Delhi",
    pincode: "110019",
    rating: 4.2,
    delivery_time_min: 30,
    price_for_two: 400,
    veg_only: true,
    menu: [
      { item_id: "item_080", name: "Rava Masala Dosa", description: "Crispy semolina dosa with potato", price: 180, veg: true, category: "Dosa", tags: ["sattvic"] },
      { item_id: "item_081", name: "Mysore Bonda", description: "Fried lentil dumplings", price: 100, veg: true, category: "Snacks" },
      { item_id: "item_082", name: "Coconut Rice", description: "Rice tossed with coconut and curry leaves", price: 200, veg: true, category: "Rice", tags: ["sattvic"] },
    ],
  },
  {
    restaurant_id: "rest_010",
    name: "Biryani Blues",
    cuisines: ["Biryani", "North Indian"],
    city: "Gurgaon",
    pincode: "122001",
    rating: 4.3,
    delivery_time_min: 34,
    price_for_two: 500,
    veg_only: false,
    menu: [
      { item_id: "item_090", name: "Awadhi Chicken Biryani", description: "Lucknowi-style chicken biryani", price: 340, veg: false, category: "Biryani" },
      { item_id: "item_091", name: "Paneer Biryani", description: "Paneer in fragrant rice", price: 240, veg: true, category: "Biryani" },
    ],
  },
];

export function searchRestaurants(opts: {
  query?: string;
  cuisine?: string;
  location?: string;
  veg_only?: boolean;
  max_results?: number;
}): Restaurant[] {
  let results = [...RESTAURANTS];
  const q = opts.query?.toLowerCase();
  const cuisine = opts.cuisine?.toLowerCase();
  const loc = opts.location?.toLowerCase();

  if (q) {
    results = results.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
        r.menu.some((m) => m.name.toLowerCase().includes(q))
    );
  }
  if (cuisine) {
    results = results.filter((r) => r.cuisines.some((c) => c.toLowerCase().includes(cuisine)));
  }
  if (loc) {
    results = results.filter(
      (r) => r.city.toLowerCase().includes(loc) || r.pincode === opts.location
    );
  }
  if (opts.veg_only) {
    results = results.filter((r) => r.veg_only);
  }
  return results.slice(0, opts.max_results ?? 10);
}

export function findRestaurant(id: string): Restaurant | undefined {
  return RESTAURANTS.find((r) => r.restaurant_id === id);
}

export function searchMenu(dishQuery: string, location?: string): Array<{ restaurant: Restaurant; item: MenuItem }> {
  const q = dishQuery.toLowerCase();
  const hits: Array<{ restaurant: Restaurant; item: MenuItem }> = [];
  for (const r of RESTAURANTS) {
    if (location && !r.city.toLowerCase().includes(location.toLowerCase()) && r.pincode !== location) continue;
    for (const item of r.menu) {
      if (item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)) {
        hits.push({ restaurant: r, item });
      }
    }
  }
  return hits;
}
