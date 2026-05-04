// Fixture data: Instamart catalog.
// Indian household staples, dairy, snacks, spices, personal care.

export interface Product {
  product_id: string;
  name: string;
  brand: string;
  category: string;
  subcategory: string;
  pack_size: string;
  price: number; // INR
  mrp: number;
  in_stock: boolean;
  delivery_time_min: number;
}

export const PRODUCTS: Product[] = [
  // Dairy
  { product_id: "p_001", name: "Amul Taaza Toned Milk 1L", brand: "Amul", category: "Dairy", subcategory: "Milk", pack_size: "1L", price: 68, mrp: 72, in_stock: true, delivery_time_min: 12 },
  { product_id: "p_002", name: "Amul Butter 100g", brand: "Amul", category: "Dairy", subcategory: "Butter", pack_size: "100g", price: 62, mrp: 65, in_stock: true, delivery_time_min: 12 },
  { product_id: "p_003", name: "Amul Paneer 200g", brand: "Amul", category: "Dairy", subcategory: "Paneer", pack_size: "200g", price: 95, mrp: 100, in_stock: true, delivery_time_min: 12 },
  { product_id: "p_004", name: "Nestle A+ Curd 400g", brand: "Nestle", category: "Dairy", subcategory: "Curd", pack_size: "400g", price: 55, mrp: 60, in_stock: true, delivery_time_min: 12 },

  // Staples
  { product_id: "p_010", name: "Aashirvaad Multigrain Atta 5kg", brand: "Aashirvaad", category: "Staples", subcategory: "Atta", pack_size: "5kg", price: 380, mrp: 420, in_stock: true, delivery_time_min: 15 },
  { product_id: "p_011", name: "Tata Sampann Toor Dal 1kg", brand: "Tata Sampann", category: "Staples", subcategory: "Dal", pack_size: "1kg", price: 185, mrp: 210, in_stock: true, delivery_time_min: 15 },
  { product_id: "p_012", name: "Tata Sampann Moong Dal 500g", brand: "Tata Sampann", category: "Staples", subcategory: "Dal", pack_size: "500g", price: 98, mrp: 110, in_stock: true, delivery_time_min: 15 },
  { product_id: "p_013", name: "Fortune Basmati Rice 5kg", brand: "Fortune", category: "Staples", subcategory: "Rice", pack_size: "5kg", price: 580, mrp: 650, in_stock: true, delivery_time_min: 15 },
  { product_id: "p_014", name: "Fortune Sunflower Oil 1L", brand: "Fortune", category: "Staples", subcategory: "Oil", pack_size: "1L", price: 140, mrp: 155, in_stock: true, delivery_time_min: 15 },

  // Vrat / Fasting staples
  { product_id: "p_020", name: "24 Mantra Sabudana 500g", brand: "24 Mantra", category: "Staples", subcategory: "Vrat", pack_size: "500g", price: 95, mrp: 110, in_stock: true, delivery_time_min: 15 },
  { product_id: "p_021", name: "Kuttu Atta (Buckwheat Flour) 500g", brand: "Tata Sampann", category: "Staples", subcategory: "Vrat", pack_size: "500g", price: 120, mrp: 140, in_stock: true, delivery_time_min: 15 },
  { product_id: "p_022", name: "Sendha Namak (Rock Salt) 500g", brand: "Tata", category: "Staples", subcategory: "Vrat", pack_size: "500g", price: 40, mrp: 45, in_stock: true, delivery_time_min: 15 },
  { product_id: "p_023", name: "Singhare ka Atta (Water Chestnut Flour) 500g", brand: "24 Mantra", category: "Staples", subcategory: "Vrat", pack_size: "500g", price: 150, mrp: 165, in_stock: true, delivery_time_min: 15 },

  // Spices
  { product_id: "p_030", name: "MDH Garam Masala 100g", brand: "MDH", category: "Spices", subcategory: "Masala", pack_size: "100g", price: 78, mrp: 85, in_stock: true, delivery_time_min: 12 },
  { product_id: "p_031", name: "Everest Turmeric Powder 200g", brand: "Everest", category: "Spices", subcategory: "Haldi", pack_size: "200g", price: 75, mrp: 85, in_stock: true, delivery_time_min: 12 },
  { product_id: "p_032", name: "Catch Red Chilli Powder 200g", brand: "Catch", category: "Spices", subcategory: "Mirch", pack_size: "200g", price: 90, mrp: 100, in_stock: true, delivery_time_min: 12 },
  { product_id: "p_033", name: "MDH Chana Masala 100g", brand: "MDH", category: "Spices", subcategory: "Masala", pack_size: "100g", price: 72, mrp: 80, in_stock: true, delivery_time_min: 12 },

  // Snacks
  { product_id: "p_040", name: "Parle-G Biscuits 100g", brand: "Parle", category: "Snacks", subcategory: "Biscuits", pack_size: "100g", price: 12, mrp: 15, in_stock: true, delivery_time_min: 10 },
  { product_id: "p_041", name: "Maggi 2-Minute Noodles 70g (Pack of 4)", brand: "Nestle", category: "Snacks", subcategory: "Instant", pack_size: "4x70g", price: 60, mrp: 64, in_stock: true, delivery_time_min: 10 },
  { product_id: "p_042", name: "Haldiram's Aloo Bhujia 200g", brand: "Haldiram's", category: "Snacks", subcategory: "Namkeen", pack_size: "200g", price: 68, mrp: 75, in_stock: true, delivery_time_min: 10 },

  // Beverages
  { product_id: "p_050", name: "Tata Tea Premium 500g", brand: "Tata", category: "Beverages", subcategory: "Tea", pack_size: "500g", price: 280, mrp: 310, in_stock: true, delivery_time_min: 12 },
  { product_id: "p_051", name: "Bru Instant Coffee 100g", brand: "Bru", category: "Beverages", subcategory: "Coffee", pack_size: "100g", price: 240, mrp: 265, in_stock: true, delivery_time_min: 12 },
  { product_id: "p_052", name: "Bisleri Water 1L (Pack of 6)", brand: "Bisleri", category: "Beverages", subcategory: "Water", pack_size: "6x1L", price: 120, mrp: 150, in_stock: true, delivery_time_min: 15 },

  // Vegetables
  { product_id: "p_060", name: "Onions 1kg", brand: "Fresh", category: "Vegetables", subcategory: "Fresh", pack_size: "1kg", price: 45, mrp: 50, in_stock: true, delivery_time_min: 15 },
  { product_id: "p_061", name: "Tomatoes 1kg", brand: "Fresh", category: "Vegetables", subcategory: "Fresh", pack_size: "1kg", price: 35, mrp: 40, in_stock: true, delivery_time_min: 15 },
  { product_id: "p_062", name: "Potatoes 1kg", brand: "Fresh", category: "Vegetables", subcategory: "Fresh", pack_size: "1kg", price: 30, mrp: 35, in_stock: true, delivery_time_min: 15 },
  { product_id: "p_063", name: "Green Chilli 100g", brand: "Fresh", category: "Vegetables", subcategory: "Fresh", pack_size: "100g", price: 15, mrp: 20, in_stock: true, delivery_time_min: 15 },

  // Personal care
  { product_id: "p_070", name: "Dettol Liquid Handwash 200ml", brand: "Dettol", category: "Personal Care", subcategory: "Handwash", pack_size: "200ml", price: 85, mrp: 99, in_stock: true, delivery_time_min: 12 },
  { product_id: "p_071", name: "Surf Excel Matic Top Load 1kg", brand: "Surf Excel", category: "Household", subcategory: "Detergent", pack_size: "1kg", price: 195, mrp: 220, in_stock: true, delivery_time_min: 15 },

  // Baby
  { product_id: "p_080", name: "Pampers Premium Care Diapers Size M (Pack of 64)", brand: "Pampers", category: "Baby", subcategory: "Diapers", pack_size: "64pcs", price: 999, mrp: 1199, in_stock: true, delivery_time_min: 18 },
  { product_id: "p_081", name: "Lactogen Infant Formula Stage 1 400g", brand: "Nestle", category: "Baby", subcategory: "Formula", pack_size: "400g", price: 520, mrp: 560, in_stock: true, delivery_time_min: 18 },
];

export function searchProducts(opts: {
  query?: string;
  category?: string;
  max_results?: number;
}): Product[] {
  let results = [...PRODUCTS];
  const q = opts.query?.toLowerCase();
  const cat = opts.category?.toLowerCase();

  if (q) {
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q)
    );
  }
  if (cat) {
    results = results.filter((p) => p.category.toLowerCase().includes(cat));
  }
  return results.slice(0, opts.max_results ?? 20);
}

export function findProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.product_id === id);
}
