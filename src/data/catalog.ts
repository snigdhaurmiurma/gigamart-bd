export interface Category {
  slug: string;
  name: string;
  bnName: string;
  icon: string;
  subcategories: string[];
  accentColor: string;
  image?: string;
}

export interface Brand {
  slug: string;
  name: string;
  tagline: string;
  color: string;
  bg: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  message: string;
  createdAt: string;
  status: "New" | "Resolved";
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  bnTitle: string;
  categorySlug: string;
  subcategory: string;
  brand: string;
  price: number;
  oldPrice: number;
  discountPercent: number;
  rating: number;
  reviews: number;
  stock: number;
  isHotDeal?: boolean;
  isFeatured?: boolean;
  image: string;
  gallery?: string[];
  colors?: ProductColor[];
  variants: string[];
  description: string;
  bnDescription: string;
  specs: { label: string; value: string }[];
}

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  bnTitle: string;
  brand: string;
  price: number;
  oldPrice: number;
  image: string;
  variant: string;
  quantity: number;
}

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled"
  | "Returned";

export type PaymentMethod = "cod" | "bkash" | "nagad" | "rocket" | "card";
export type PaymentStatus = "Paid" | "Pending COD" | "Refunded";

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedPurchase?: boolean;
}

export interface SavedAddress {
  id: string;
  ownerKey?: string;
  label: string;
  fullName: string;
  phone: string;
  address: string;
  zone: "inside-dhaka" | "sub-dhaka" | "outside-dhaka";
}

export interface CouponRule {
  code: string;
  label: string;
  type: "percent" | "fixed" | "freeship";
  value: number;
  minSubtotal?: number;
}

export const COUPONS: CouponRule[] = [
  { code: "GIGA10", label: "10% OFF on any order", type: "percent", value: 10 },
  { code: "WELCOME100", label: "৳100 OFF on orders over ৳500", type: "fixed", value: 100, minSubtotal: 500 },
  { code: "FREESHIP", label: "Free Delivery anywhere in BD", type: "freeship", value: 0 },
];

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  deliveryZone: "inside-dhaka" | "sub-dhaka" | "outside-dhaka";
  deliveryCharge: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paidAt?: string;
  trxId?: string;
  couponCode?: string;
  discountAmount: number;
  subtotal: number;
  total: number;
  status: OrderStatus;
  items: CartItem[];
}

export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  bnSubtitle: string;
  ctaText: string;
  ctaHref: string;
  image: string;
  theme: "dark" | "light";
}

export const CATEGORIES: Category[] = [
  {
    slug: "grocery-cooking",
    name: "Grocery & Cooking",
    bnName: "চাল, ডাল ও রান্নার সামগ্রী",
    icon: "ShoppingBasket",
    subcategories: [
      "Cooking Oil",
      "Rice & Flour",
      "Salt & Sugar",
      "Dal & Pulses",
      "Semai & Noodles",
      "Ghee & Butter",
    ],
    accentColor: "#0e7a40",
  },
  {
    slug: "spices-masala",
    name: "Spices & Masala",
    bnName: "মসলা ও রেডি মিক্স",
    icon: "Flame",
    subcategories: [
      "Ready Mix Masala",
      "Ground Spices",
      "Whole Spices",
      "Biryani & Curry Mix",
      "Pickles & Achar",
      "Herbs & Seasoning",
    ],
    accentColor: "#dc2626",
  },
  {
    slug: "snacks-beverages",
    name: "Snacks & Beverages",
    bnName: "স্ন্যাকস ও পানীয়",
    icon: "Coffee",
    subcategories: [
      "Chanachur & Chips",
      "Mango Juice & Drinks",
      "Tea & Coffee",
      "Sauces & Ketchup",
      "Biscuits & Cookies",
      "Noodles & Pasta",
    ],
    accentColor: "#f44e20",
  },
  {
    slug: "personal-care",
    name: "Beauty & Personal Care",
    bnName: "সৌন্দর্য ও পার্সোনাল কেয়ার",
    icon: "Sparkles",
    subcategories: [
      "Skincare & Lotion",
      "Soap & Shower Gel",
      "Hair Oil & Shampoo",
      "Face Wash & Cleansers",
      "Lip & Winter Care",
      "Oral & Hygiene Care",
    ],
    accentColor: "#db2777",
  },
  {
    slug: "smartphones-gadgets",
    name: "Smartphones & Gadgets",
    bnName: "স্মার্টফোন ও গ্যাজেট",
    icon: "Smartphone",
    subcategories: [
      "Smartphones",
      "Earbuds & Audio",
      "Smartwatches",
      "Power Banks",
      "Chargers & Cables",
      "Phone Covers & Glass",
    ],
    accentColor: "#2563eb",
  },
  {
    slug: "computers-tech",
    name: "Computers & Accessories",
    bnName: "কম্পিউটার ও এক্সেসরিজ",
    icon: "Monitor",
    subcategories: [
      "Gaming Monitors",
      "Motherboards & GPUs",
      "Keyboards & Mice",
      "Laptops & Storage",
      "Routers & Networking",
      "PC Cooling & Cases",
    ],
    accentColor: "#ea580c",
  },
  {
    slug: "home-appliances",
    name: "Home & Kitchen Appliances",
    bnName: "হোম ও কিচেন অ্যাপ্লায়েন্স",
    icon: "Refrigerator",
    subcategories: [
      "Refrigerators & Cooling",
      "Rice Cookers & Blenders",
      "Fans & Air Coolers",
      "Irons & Kettles",
      "Microwave & Ovens",
      "Water Purifiers",
    ],
    accentColor: "#0f766e",
  },
  {
    slug: "footwear-fashion",
    name: "Footwear & Fashion",
    bnName: "জুতা ও ফ্যাশন",
    icon: "Footprints",
    subcategories: [
      "Sneakers & Casual",
      "Men's Formal & Loafers",
      "Women's Sandals",
      "Sports & Running Shoes",
      "Boots & Winter Wear",
      "Bags & Accessories",
    ],
    accentColor: "#b91c1c",
  },
  {
    slug: "organic-traditional",
    name: "Organic & Traditional",
    bnName: "অর্গানিক ও দেশি পণ্য",
    icon: "Leaf",
    subcategories: [
      "Sundarban Honey",
      "Pure Mustard Oil",
      "Homemade Pickles",
      "Deshi Ghee",
      "Black Seed & Herbal Oils",
      "Organic Dates & Nuts",
    ],
    accentColor: "#15803d",
  },
  {
    slug: "baby-household",
    name: "Baby & Household Care",
    bnName: "বেবি ও হাউসহোল্ড কেয়ার",
    icon: "Baby",
    subcategories: [
      "Baby Lotion & Soap",
      "Baby Oils & Powder",
      "Detergents & Cleaners",
      "Dishwash & Kitchen",
      "Handwash & Sanitizers",
      "Tissue & Diapers",
    ],
    accentColor: "#0284c7",
  },
];

export const CATEGORY_IMAGES: Record<string, string> = {
  "grocery-cooking": "/images/categories/grocery-cooking.jpg?v=2",
  "spices-masala": "/images/categories/spices-masala.jpg?v=2",
  "snacks-beverages": "/images/categories/snacks-beverages.jpg?v=2",
  "personal-care": "/images/categories/personal-care.jpg?v=2",
  "smartphones-gadgets": "/images/categories/smartphones-gadgets.jpg?v=2",
  "computers-tech": "/images/categories/computers-tech.jpg?v=2",
  "home-appliances": "/images/categories/home-appliances.jpg?v=2",
  "footwear-fashion": "/images/categories/footwear-fashion.jpg?v=2",
  "organic-traditional": "/images/categories/organic-traditional.jpg?v=2",
  "baby-household": "/images/categories/baby-household.jpg?v=2",
};

export function getCategoryImage(slug: string, fallback?: string): string {
  return (
    CATEGORY_IMAGES[slug] ||
    fallback ||
    "/images/categories/grocery-cooking.jpg?v=2"
  );
}

export const BRANDS: Brand[] = [
  { slug: "ruchi", name: "Ruchi", tagline: "Snacks & Sauces", color: "#f44e20", bg: "#fff7ed" },
  { slug: "aci-pure", name: "ACI Pure", tagline: "Pure Cooking Essentials", color: "#0e7a40", bg: "#ecfdf5" },
  { slug: "radhuni", name: "Radhuni", tagline: "Authentic Bangla Spices", color: "#dc2626", bg: "#fef2f2" },
  { slug: "bata", name: "Bata", tagline: "Comfort Footwear", color: "#e11d48", bg: "#fff1f2" },
  { slug: "symphony", name: "Symphony", tagline: "Smartphones & Audio", color: "#1d4ed8", bg: "#eff6ff" },
  { slug: "pran", name: "Pran", tagline: "Drinks & Tea", color: "#15803d", bg: "#f0fdf4" },
  { slug: "meril", name: "Meril", tagline: "Daily Skincare & Baby", color: "#db2777", bg: "#fdf2f8" },
  { slug: "gigabyte", name: "Gigabyte", tagline: "Pro PC & Gaming", color: "#ea580c", bg: "#fff7ed" },
  { slug: "walton", name: "Walton", tagline: "Smart Home Appliances", color: "#0f766e", bg: "#f0fdfa" },
  { slug: "teer", name: "Teer", tagline: "Aromatic Rice & Flour", color: "#1e40af", bg: "#eff6ff" },
  { slug: "jiver-sadh", name: "Jiver Sadh", tagline: "Natural Honey & Achar", color: "#b45309", bg: "#fffbeb" },
  { slug: "akij-essential", name: "Akij Essential", tagline: "Everyday Quality", color: "#047857", bg: "#ecfdf5" },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-grocery",
    badge: "MEGA BAZAR OFFER · UP TO 25% OFF",
    title: "Fresh Grocery & Pure Spices Delivered Fast",
    bnSubtitle: "খাঁটি তেল, চাল, মসলা ও নিত্যপ্রয়োজনীয় বাজার এখন এক ক্লিকেই ঘরে পৌঁছাবে!",
    ctaText: "বাজার শুরু করুন",
    ctaHref: "/category/grocery-cooking",
    image: "/images/hero/hero-grocery.jpg",
    theme: "dark",
  },
  {
    id: "slide-tech",
    badge: "OFFICIAL WARRANTY · 0% WORRY",
    title: "Walton, Gigabyte & Symphony Tech Fest",
    bnSubtitle: "অফিশিয়াল ওয়ারেন্টি সহ স্মার্টফোন, গেমিং মনিটর ও হোম অ্যাপ্লায়েন্সে বিশেষ ছাড়।",
    ctaText: "অফার দেখুন",
    ctaHref: "/category/computers-tech",
    image: "/images/hero/hero-tech.jpg",
    theme: "dark",
  },
  {
    id: "slide-fashion",
    badge: "SEASONAL COLLECTION · USE CODE GIGA10",
    title: "Bata Footwear & Meril Daily Care Essentials",
    bnSubtitle: "স্টাইলিশ জুতা এবং প্রাকৃতিক স্কিনকেয়ার প্রোডাক্টে অতিরিক্ত ১০% ছাড় (কোড: GIGA10)",
    ctaText: "কালেকশন দেখুন",
    ctaHref: "/category/footwear-fashion",
    image: "/images/hero/hero-fashion.jpg",
    theme: "light",
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  // 1. Grocery & Cooking
  {
    id: "gm-101",
    slug: "aci-pure-soyabean-oil-5l",
    title: "ACI Pure Fortified Soyabean Oil 5L",
    bnTitle: "এসিআই পিওর ফর্টিফাইড সয়াবিন তেল ৫ লিটার",
    categorySlug: "grocery-cooking",
    subcategory: "Cooking Oil",
    brand: "ACI Pure",
    price: 860,
    oldPrice: 920,
    discountPercent: 7,
    rating: 4.9,
    reviews: 214,
    stock: 48,
    isHotDeal: true,
    isFeatured: true,
    image: "/images/products/aci-pure-soyabean-oil-5l.jpg",
    variants: ["5 Litre Jar", "2 Litre Bottle", "1 Litre Bottle"],
    description:
      "Vitamin A & D fortified pure refined soyabean oil from ACI Pure. Cholesterol-free, light golden texture ideal for daily Bangladeshi cooking and deep frying.",
    bnDescription:
      "ভিটামিন এ এবং ডি সমৃদ্ধ এসিআই পিওর রিফাইন্ড সয়াবিন তেল। প্রতিদিনের স্বাস্থ্যকর রান্নার জন্য শতভাগ বিশুদ্ধ।",
    specs: [
      { label: "Brand", value: "ACI Pure" },
      { label: "Net Volume", value: "5 Litre" },
      { label: "Fortification", value: "Vitamin A & D" },
      { label: "Origin", value: "Bangladesh (BSTI Certified)" },
    ],
  },
  {
    id: "gm-102",
    slug: "teer-chinigura-aromatic-rice-2kg",
    title: "Teer Chinigura Aromatic Rice 2kg",
    bnTitle: "তীর চিনিগুঁড়া সুগন্ধি পোলাও চাল ২ কেজি",
    categorySlug: "grocery-cooking",
    subcategory: "Rice & Flour",
    brand: "Teer",
    price: 295,
    oldPrice: 330,
    discountPercent: 11,
    rating: 4.8,
    reviews: 162,
    stock: 75,
    isFeatured: true,
    image: "/images/products/teer-chinigura-aromatic-rice-2kg.jpg",
    variants: ["2kg Pack", "1kg Pack", "5kg Family Pack"],
    description:
      "Premium aged Dinajpur Chinigura aromatic rice packed hygienically by Teer. Perfect for fragrant Polao, Kacchi Biryani, and Payesh.",
    bnDescription:
      "দিনাজপুরের বাছাইকৃত খাঁটি চিনিগুঁড়া সুগন্ধি চাল। পোলাও, বিরিয়ানি ও পায়েসের জন্য অতুলনীয় স্বাদ।",
    specs: [
      { label: "Brand", value: "Teer" },
      { label: "Weight", value: "2 kg" },
      { label: "Grain Type", value: "Aromatic Chinigura" },
      { label: "Packaging", value: "Hygienic Food-Grade Pouch" },
    ],
  },
  {
    id: "gm-103",
    slug: "akij-essential-atta-2kg",
    title: "Akij Essential Whole Wheat Atta 2kg",
    bnTitle: "আকিজ এসেনশিয়াল হোল হুইট আটা ২ কেজি",
    categorySlug: "grocery-cooking",
    subcategory: "Rice & Flour",
    brand: "Akij Essential",
    price: 128,
    oldPrice: 145,
    discountPercent: 12,
    rating: 4.7,
    reviews: 98,
    stock: 120,
    image: "/images/products/akij-essential-atta-2kg.jpg",
    variants: ["2kg Pack", "1kg Pack"],
    description:
      "Stone-ground fiber-rich whole wheat atta that keeps rotis soft and fresh for hours. Milled cleanly with zero artificial whitening.",
    bnDescription:
      "নরম ও পুষ্টিকর রুটির জন্য ফাইবার সমৃদ্ধ আকিজ এসেনশিয়াল খাঁটি গমের আটা।",
    specs: [
      { label: "Brand", value: "Akij Essential" },
      { label: "Weight", value: "2 kg" },
      { label: "Type", value: "Whole Wheat Chakki Atta" },
      { label: "Shelf Life", value: "6 Months" },
    ],
  },
  {
    id: "gm-104",
    slug: "aci-pure-salt-1kg",
    title: "ACI Pure Vacuum Evaporated Salt 1kg",
    bnTitle: "এসিআই পিওর ভ্যাকুয়াম ইভাপোরেটেড লবণ ১ কেজি",
    categorySlug: "grocery-cooking",
    subcategory: "Salt & Sugar",
    brand: "ACI Pure",
    price: 42,
    oldPrice: 45,
    discountPercent: 7,
    rating: 4.9,
    reviews: 310,
    stock: 200,
    image: "/images/products/aci-pure-salt-1kg.jpg",
    variants: ["1kg Pack", "500g Pack"],
    description:
      "Free-flowing vacuum-evaporated iodized crystal salt, processed without human touch for guaranteed purity.",
    bnDescription:
      "ভ্যাকুয়াম ইভাপোরেশন পদ্ধতিতে তৈরি শতভাগ বিশুদ্ধ আয়োডিনযুক্ত ঝরঝরে লবণ।",
    specs: [
      { label: "Brand", value: "ACI Pure" },
      { label: "Weight", value: "1 kg" },
      { label: "Iodine", value: "Balanced Fortified" },
      { label: "Texture", value: "Free-Flowing Fine Crystal" },
    ],
  },

  // 2. Spices & Masala
  {
    id: "gm-201",
    slug: "radhuni-biryani-masala-40g",
    title: "Radhuni Ready Mix Biryani Masala 40g (Pack of 3)",
    bnTitle: "রাঁধুনী রেডি মিক্স বিরিয়ানি মসলা ৪০ গ্রাম (৩টি প্যাক)",
    categorySlug: "spices-masala",
    subcategory: "Ready Mix Masala",
    brand: "Radhuni",
    price: 180,
    oldPrice: 210,
    discountPercent: 14,
    rating: 4.9,
    reviews: 185,
    stock: 90,
    isHotDeal: true,
    isFeatured: true,
    image: "/images/products/radhuni-biryani-masala-40g.jpg",
    variants: ["Pack of 3 (40g each)", "Single 40g Box", "Kacchi Biryani Mix"],
    description:
      "Authentic Dhaka-style aromatic biryani spice blend crafted by Radhuni. Cook restaurant-grade biryani effortlessly at home.",
    bnDescription:
      "ঘরেই পুরান ঢাকার ঐতিহ্যবাহী স্বাদে বিরিয়ানি রান্নার জন্য রাঁধুনী রেডি মিক্স মসলা।",
    specs: [
      { label: "Brand", value: "Radhuni" },
      { label: "Quantity", value: "3 x 40g Boxes" },
      { label: "Best For", value: "Beef, Mutton & Chicken Biryani" },
      { label: "Certification", value: "Halal & BSTI Approved" },
    ],
  },
  {
    id: "gm-202",
    slug: "radhuni-turmeric-powder-500g",
    title: "Radhuni Pure Turmeric (Holud) Powder 500g",
    bnTitle: "রাঁধুনী খাঁটি হলুদ গুঁড়া ৫০০ গ্রাম",
    categorySlug: "spices-masala",
    subcategory: "Ground Spices",
    brand: "Radhuni",
    price: 285,
    oldPrice: 315,
    discountPercent: 10,
    rating: 4.8,
    reviews: 143,
    stock: 64,
    image: "/images/products/radhuni-turmeric-powder-500g.jpg",
    variants: ["500g Pouch", "200g Box", "100g Pouch"],
    description:
      "Rich curcumin natural turmeric powder sourced from Chittagong Hill Tracts and ground cleanly with zero artificial color.",
    bnDescription:
      "কোনো কৃত্রিম রঙ ছাড়াই প্রাকৃতিক সুগন্ধ ও রঙের নিশ্চয়তা নিয়ে রাঁধুনী হলুদ গুঁড়া।",
    specs: [
      { label: "Brand", value: "Radhuni" },
      { label: "Weight", value: "500 g" },
      { label: "Purity", value: "100% Natural Ground Turmeric" },
      { label: "Added Color", value: "None" },
    ],
  },
  {
    id: "gm-203",
    slug: "aci-pure-red-chili-powder-200g",
    title: "ACI Pure Red Chili (Morich) Powder 200g",
    bnTitle: "এসিআই পিওর মরিচ গুঁড়া ২০০ গ্রাম",
    categorySlug: "spices-masala",
    subcategory: "Ground Spices",
    brand: "ACI Pure",
    price: 145,
    oldPrice: 165,
    discountPercent: 12,
    rating: 4.7,
    reviews: 89,
    stock: 82,
    image: "/images/products/aci-pure-red-chili-powder-200g.jpg",
    variants: ["200g Pack", "500g Pack"],
    description:
      "Sun-dried selected Bogura red chilies cold-ground to retain vibrant natural color and authentic Bangladeshi heat.",
    bnDescription:
      "বগুড়ার বাছাইকৃত লাল মরিচ থেকে তৈরি ঝাল ও খাঁটি এসিআই পিওর মরিচ গুঁড়া।",
    specs: [
      { label: "Brand", value: "ACI Pure" },
      { label: "Weight", value: "200 g" },
      { label: "Origin", value: "Bogura, Bangladesh" },
      { label: "Process", value: "Low-Temperature Grinding" },
    ],
  },

  // 3. Snacks & Beverages
  {
    id: "gm-301",
    slug: "ruchi-bbq-chanachur-350g",
    title: "Ruchi BBQ Chanachur Family Pack 350g",
    bnTitle: "রুচি বারবিকিউ চানাচুর ফ্যামিলি প্যাক ৩৫০ গ্রাম",
    categorySlug: "snacks-beverages",
    subcategory: "Chanachur & Chips",
    brand: "Ruchi",
    price: 115,
    oldPrice: 135,
    discountPercent: 15,
    rating: 4.9,
    reviews: 278,
    stock: 140,
    isHotDeal: true,
    isFeatured: true,
    image: "/images/products/ruchi-bbq-chanachur-350g.jpg",
    variants: ["350g Family Pack", "150g Pack", "Jhal Chanachur 350g"],
    description:
      "Bangladesh's favorite smoky BBQ flavored crunchy chanachur with roasted peanuts, chickpea noodles, and zesty spices.",
    bnDescription:
      "বিকেলের চায়ের আড্ডায় সবার প্রিয় মচমচে ও স্মোকি ফ্লেভারের রুচি বারবিকিউ চানাচুর।",
    specs: [
      { label: "Brand", value: "Ruchi" },
      { label: "Weight", value: "350 g" },
      { label: "Flavor", value: "Smoky BBQ Spice" },
      { label: "Pack Type", value: "Nitrogen-Flushed Fresh Pack" },
    ],
  },
  {
    id: "gm-302",
    slug: "pran-frooto-mango-juice-1l",
    title: "Pran Frooto Mango Fruit Drink 1L (Pack of 2)",
    bnTitle: "প্রাণ ফ্রুটো আমের জুস ১ লিটার (২টির কম্বো)",
    categorySlug: "snacks-beverages",
    subcategory: "Mango Juice & Drinks",
    brand: "Pran",
    price: 175,
    oldPrice: 200,
    discountPercent: 13,
    rating: 4.8,
    reviews: 194,
    stock: 96,
    image: "/images/products/pran-frooto-mango-juice-1l.jpg",
    variants: ["1L x 2 Combo", "250ml x 6 Pack"],
    description:
      "Made from real Rajshahi ripe mangoes for thick, refreshing summer sweetness all year round.",
    bnDescription:
      "রাজশাহীর পাকা আম থেকে তৈরি প্রাণ ফ্রুটো — পরিবারের সবার প্রিয় রিফ্রেশিং ম্যাঙ্গো ড্রিংক।",
    specs: [
      { label: "Brand", value: "Pran" },
      { label: "Volume", value: "2 x 1 Litre PET" },
      { label: "Flavor", value: "Ripe Rajshahi Mango" },
      { label: "Serve", value: "Best Served Chilled" },
    ],
  },
  {
    id: "gm-303",
    slug: "ruchi-hot-tomato-sauce-330g",
    title: "Ruchi Hot Tomato Sauce Glass Bottle 330g",
    bnTitle: "রুচি হট টমেটো সস গ্লাস বোতল ৩৩০ গ্রাম",
    categorySlug: "snacks-beverages",
    subcategory: "Chanachur & Chips",
    brand: "Ruchi",
    price: 135,
    oldPrice: 150,
    discountPercent: 10,
    rating: 4.7,
    reviews: 112,
    stock: 85,
    image: "/images/products/ruchi-hot-tomato-sauce-330g.jpg",
    variants: ["330g Glass Bottle", "500g Squeeze Bottle"],
    description:
      "Rich tangy red tomato sauce with a spicy kick, perfect with singara, samosa, fried chicken, and noodles.",
    bnDescription:
      "টাটকা লাল টমেটো দিয়ে তৈরি ঝাল-টক স্বাদের রুচি হট টমেটো সস।",
    specs: [
      { label: "Brand", value: "Ruchi" },
      { label: "Net Weight", value: "330 g" },
      { label: "Container", value: "Sealed Glass Bottle" },
      { label: "Taste Profile", value: "Tangy & Spicy" },
    ],
  },
  {
    id: "gm-304",
    slug: "pran-premium-black-tea-400g",
    title: "Pran Sylhet Premium Black Tea 400g",
    bnTitle: "প্রাণ সিলেট প্রিমিয়াম ব্ল্যাক টি ৪০০ গ্রাম",
    categorySlug: "snacks-beverages",
    subcategory: "Tea & Coffee",
    brand: "Pran",
    price: 240,
    oldPrice: 275,
    discountPercent: 13,
    rating: 4.8,
    reviews: 129,
    stock: 72,
    image: "/images/products/pran-premium-black-tea-400g.jpg",
    variants: ["400g Box", "200g Pouch", "50 Tea Bags"],
    description:
      "Strong liquor, rich golden aroma CTC tea leaves handpicked from the lush gardens of Sylhet.",
    bnDescription:
      "সিলেটের বাছাইকৃত চা বাগানের পাতা থেকে তৈরি কড়া লিকার ও চমৎকার ঘ্রাণের প্রিমিয়াম চা।",
    specs: [
      { label: "Brand", value: "Pran" },
      { label: "Weight", value: "400 g" },
      { label: "Tea Grade", value: "BOP / CTC Leaf Blend" },
      { label: "Origin", value: "Sylhet, Bangladesh" },
    ],
  },

  // 4. Beauty & Personal Care
  {
    id: "gm-401",
    slug: "meril-vitamin-c-body-lotion-400ml",
    title: "Meril Vitamin C & Olive Body Lotion 400ml",
    bnTitle: "মেরিল ভিটামিন সি ও অলিভ বডি লোশন ৪০০ মি.লি.",
    categorySlug: "personal-care",
    subcategory: "Skincare & Lotion",
    brand: "Meril",
    price: 340,
    oldPrice: 390,
    discountPercent: 13,
    rating: 4.8,
    reviews: 164,
    stock: 58,
    isHotDeal: true,
    image: "/images/products/meril-vitamin-c-body-lotion-400ml.jpg",
    variants: ["400ml Pump Bottle", "200ml Bottle"],
    description:
      "Non-sticky 24-hour moisturizing formula enriched with Vitamin C and Mediterranean Olive Oil for soft, glowing skin.",
    bnDescription:
      "ভিটামিন সি এবং অলিভ অয়েল সমৃদ্ধ মেরিল বডি লোশন — ত্বক রাখে ২৪ ঘণ্টা কোমল ও উজ্জ্বল।",
    specs: [
      { label: "Brand", value: "Meril" },
      { label: "Volume", value: "400 ml" },
      { label: "Key Ingredients", value: "Vitamin C, Olive Oil, Vitamin E" },
      { label: "Skin Type", value: "All Skin Types" },
    ],
  },
  {
    id: "gm-402",
    slug: "meril-milk-soap-pack-4",
    title: "Meril Milk & Rose Moisturizing Soap (Pack of 4)",
    bnTitle: "মেরিল মিল্ক ও রোজ ময়েশ্চারাইজিং সাবান (৪টির প্যাক)",
    categorySlug: "personal-care",
    subcategory: "Soap & Shower Gel",
    brand: "Meril",
    price: 220,
    oldPrice: 250,
    discountPercent: 12,
    rating: 4.9,
    reviews: 205,
    stock: 110,
    image: "/images/products/meril-milk-soap-pack-4.jpg",
    variants: ["Pack of 4 (100g each)", "Milk & Beli Pack of 4"],
    description:
      "Creamy milk protein and fresh rose essence soap bars that cleanse gently while locking in natural moisture.",
    bnDescription:
      "খাঁটি মিল্ক ক্রিম ও গোলাপের সুবাসে সমৃদ্ধ মেরিল ময়েশ্চারাইজিং সাবানের ফ্যামিলি প্যাক।",
    specs: [
      { label: "Brand", value: "Meril" },
      { label: "Pack Size", value: "4 x 100g Bars" },
      { label: "Fragrance", value: "Fresh Rose & Cream" },
      { label: "Dermatologically Tested", value: "Yes" },
    ],
  },
  {
    id: "gm-403",
    slug: "meril-herbal-hair-oil-200ml",
    title: "Meril Revive Herbal Hair Care Oil 200ml",
    bnTitle: "মেরিল রিভাইভ হারবাল হেয়ার কেয়ার অয়েল ২০০ মি.লি.",
    categorySlug: "personal-care",
    subcategory: "Hair Oil & Shampoo",
    brand: "Meril",
    price: 195,
    oldPrice: 225,
    discountPercent: 13,
    rating: 4.6,
    reviews: 74,
    stock: 66,
    image: "/images/products/meril-herbal-hair-oil-200ml.jpg",
    variants: ["200ml Bottle", "400ml Bottle"],
    description:
      "Lightweight herbal hair oil infused with Amla, Bhringraj, and Vitamin E to reduce hair fall and nourish roots.",
    bnDescription:
      "আমলকী, ভৃঙ্গরাজ ও ভিটামিন ই সমৃদ্ধ হালকা ও নন-স্টিকি হারবাল হেয়ার অয়েল।",
    specs: [
      { label: "Brand", value: "Meril" },
      { label: "Volume", value: "200 ml" },
      { label: "Formula", value: "Non-Sticky Herbal Blend" },
      { label: "Benefit", value: "Root Nourishment & Shine" },
    ],
  },

  // 5. Smartphones & Gadgets
  {
    id: "gm-501",
    slug: "symphony-z70-pro-5g",
    title: "Symphony Z70 Pro (8GB/128GB, 50MP AI Camera)",
    bnTitle: "সিম্ফনি Z70 প্রো (৮ জিবি/১২৮ জিবি, ৫০ মেগাপিক্সেল এআই)",
    categorySlug: "smartphones-gadgets",
    subcategory: "Smartphones",
    brand: "Symphony",
    price: 11990,
    oldPrice: 13499,
    discountPercent: 11,
    rating: 4.7,
    reviews: 94,
    stock: 22,
    isHotDeal: true,
    isFeatured: true,
    image: "/images/products/symphony-z70-pro-5g.jpg",
    variants: ["Midnight Black (8/128GB)", "Emerald Green (8/128GB)"],
    description:
      "6.6-inch 90Hz Punch-Hole Display, 50MP Dual AI Rear Camera, massive 5000mAh battery with 18W fast charging and 1-year official Symphony Bangladesh warranty.",
    bnDescription:
      "৯০ হার্টজ ডিসপ্লে, ৫০ মেগাপিক্সেল ক্যামেরা এবং ৫০০০ এমএএইচ ব্যাটারি সহ ১ বছরের অফিশিয়াল ওয়ারেন্টি।",
    specs: [
      { label: "Brand", value: "Symphony" },
      { label: "Memory", value: "8GB RAM + 128GB ROM" },
      { label: "Battery", value: "5000mAh · 18W Fast Charge" },
      { label: "Warranty", value: "1 Year Official Brand Warranty" },
    ],
  },
  {
    id: "gm-502",
    slug: "symphony-airbuds-pro-anc",
    title: "Symphony AirBuds Pro Active Noise Cancelling",
    bnTitle: "সিম্ফনি এয়ারবাডস প্রো অ্যাক্টিভ নয়েজ ক্যান্সেলিং",
    categorySlug: "smartphones-gadgets",
    subcategory: "Earbuds & Audio",
    brand: "Symphony",
    price: 1690,
    oldPrice: 2150,
    discountPercent: 21,
    rating: 4.6,
    reviews: 81,
    stock: 45,
    image: "/images/products/symphony-airbuds-pro-anc.jpg",
    variants: ["Pearl White", "Matte Black"],
    description:
      "True wireless ANC earbuds with Bluetooth 5.3, low-latency gaming mode, quad-mic ENC calling, and up to 30 hours total playback.",
    bnDescription:
      "ব্লুটুথ ৫.৩, নয়েজ ক্যান্সেলিং ও ৩০ ঘণ্টার ব্যাটারি ব্যাকআপ সহ স্মার্ট ওয়্যারলেস এয়ারবাডস।",
    specs: [
      { label: "Brand", value: "Symphony" },
      { label: "Bluetooth", value: "v5.3 Low Latency" },
      { label: "Battery Life", value: "Up to 30 Hours with Case" },
      { label: "Water Resistance", value: "IPX5 Splash Proof" },
    ],
  },
  {
    id: "gm-503",
    slug: "walton-tick-amoled-smartwatch",
    title: "Walton Tick AMOLED Bluetooth Calling Smartwatch",
    bnTitle: "ওয়ালটন টিক অ্যামোলেড ব্লুটুথ কলিং স্মার্টওয়াচ",
    categorySlug: "smartphones-gadgets",
    subcategory: "Smartwatches",
    brand: "Walton",
    price: 3250,
    oldPrice: 3890,
    discountPercent: 16,
    rating: 4.8,
    reviews: 67,
    stock: 34,
    image: "/images/products/walton-tick-amoled-smartwatch.jpg",
    variants: ["Obsidian Black", "Graphite Silver"],
    description:
      "1.43-inch vibrant AMOLED always-on display, clear Bluetooth voice calling, SpO2 & heart rate tracking, and 100+ sports modes.",
    bnDescription:
      "১.৪৩ ইঞ্চি অ্যামোলেড ডিসপ্লে, ব্লুটুথ কলিং এবং হেলথ ট্র্যাকিং ফিচার সহ ওয়ালটন স্মার্টওয়াচ।",
    specs: [
      { label: "Brand", value: "Walton" },
      { label: "Display", value: "1.43\" AMOLED Always-On" },
      { label: "Calling", value: "HD Bluetooth Calling" },
      { label: "Battery", value: "Up to 7 Days Typical Use" },
    ],
  },

  // 6. Computers & Accessories
  {
    id: "gm-601",
    slug: "gigabyte-g24f-2-gaming-monitor",
    title: "Gigabyte G24F 2 23.8\" 180Hz IPS Gaming Monitor",
    bnTitle: "গিগাবাইট G24F 2 ২৩.৮ ইঞ্চি ১৮০ হার্টজ আইপিএস গেমিং মনিটর",
    categorySlug: "computers-tech",
    subcategory: "Gaming Monitors",
    brand: "Gigabyte",
    price: 23500,
    oldPrice: 26500,
    discountPercent: 11,
    rating: 4.9,
    reviews: 128,
    stock: 15,
    isHotDeal: true,
    isFeatured: true,
    image: "/images/products/gigabyte-g24f-2-gaming-monitor.jpg",
    variants: ["23.8\" 180Hz FHD IPS"],
    description:
      "Super Speed IPS panel with 180Hz OC refresh rate, 1ms MPRT response time, 125% sRGB color accuracy, and ergonomic height-adjustable stand.",
    bnDescription:
      "১৮০ হার্টজ রিফ্রেশ রেট, ১ এমএস রেসপন্স টাইম ও সুপার স্পিড আইপিএস প্যানেল — গেমিং ও ক্রিয়েটিভ কাজের সেরা মনিটর।",
    specs: [
      { label: "Brand", value: "Gigabyte" },
      { label: "Panel", value: "23.8\" SS IPS (1920x1080)" },
      { label: "Refresh Rate", value: "165Hz / 180Hz OC" },
      { label: "Warranty", value: "3 Years Official Warranty" },
    ],
  },
  {
    id: "gm-602",
    slug: "gigabyte-b760m-ds3h-motherboard",
    title: "Gigabyte B760M DS3H DDR5 Micro-ATX Motherboard",
    bnTitle: "গিগাবাইট B760M DS3H DDR5 মাইক্রো-এটিএক্স মাদারবোর্ড",
    categorySlug: "computers-tech",
    subcategory: "Motherboards & GPUs",
    brand: "Gigabyte",
    price: 16800,
    oldPrice: 18500,
    discountPercent: 9,
    rating: 4.8,
    reviews: 56,
    stock: 19,
    image: "/images/products/gigabyte-b760m-ds3h-motherboard.jpg",
    variants: ["DDR5 Standard", "DDR5 AX Wi-Fi"],
    description:
      "Supports Intel 14th/13th/12th Gen processors with Hybrid 6+2+1 Digital VRM, Dual PCIe 4.0 M.2 slots, and 2.5GbE LAN.",
    bnDescription:
      "ইন্টেল ১২/১৩/১৪ প্রজন্মের প্রসেসর ও DDR5 র‍্যাম সাপোর্টেড গিগাবাইট প্রিমিয়াম মাদারবোর্ড।",
    specs: [
      { label: "Brand", value: "Gigabyte" },
      { label: "Socket", value: "LGA 1700 (Intel 12th–14th Gen)" },
      { label: "Memory Support", value: "4x DDR5 up to 7600MHz (OC)" },
      { label: "Warranty", value: "3 Years Official Warranty" },
    ],
  },
  {
    id: "gm-603",
    slug: "gigabyte-aorus-k1-mechanical-keyboard",
    title: "Gigabyte AORUS K1 RGB Mechanical Gaming Keyboard",
    bnTitle: "গিগাবাইট অরাস K1 আরজিবি মেকানিক্যাল গেমিং কীবোর্ড",
    categorySlug: "computers-tech",
    subcategory: "Keyboards & Mice",
    brand: "Gigabyte",
    price: 7490,
    oldPrice: 8600,
    discountPercent: 13,
    rating: 4.8,
    reviews: 43,
    stock: 27,
    image: "/images/products/gigabyte-aorus-k1-mechanical-keyboard.jpg",
    variants: ["Cherry MX Red Switch"],
    description:
      "Full-size Cherry MX Red mechanical switches with RGB Fusion 2.0 per-key lighting, full anti-ghosting, and braided cable.",
    bnDescription:
      "অরিজিনাল চেরি এমএক্স রেড সুইচ এবং আরজিবি ফিউশন লাইটিং সমৃদ্ধ প্রো গেমিং কীবোর্ড।",
    specs: [
      { label: "Brand", value: "Gigabyte" },
      { label: "Switches", value: "Cherry MX Red Mechanical" },
      { label: "Backlight", value: "16.7M RGB Per-Key" },
      { label: "Warranty", value: "2 Years Official Warranty" },
    ],
  },

  // 7. Home & Kitchen Appliances
  {
    id: "gm-701",
    slug: "walton-wfe-2b5-inverter-fridge",
    title: "Walton WFE-2B5 262L Intelligent Inverter Refrigerator",
    bnTitle: "ওয়ালটন ২৬২ লিটার ইন্টেলিজেন্ট ইনভার্টার রেফ্রিজারেটর",
    categorySlug: "home-appliances",
    subcategory: "Refrigerators & Cooling",
    brand: "Walton",
    price: 38900,
    oldPrice: 43500,
    discountPercent: 11,
    rating: 4.9,
    reviews: 152,
    stock: 12,
    isHotDeal: true,
    isFeatured: true,
    image: "/images/products/walton-wfe-2b5-inverter-fridge.jpg",
    variants: ["Tempered Black Glass", "Mirror Wine Red"],
    description:
      "Energy-saving Intelligent Inverter compressor with Nano Healthcare technology, 100% copper condenser, and 12-year official compressor warranty.",
    bnDescription:
      "বিদ্যুৎ সাশ্রয়ী ইন্টেলিজেন্ট ইনভার্টার প্রযুক্তি ও ১২ বছরের কম্প্রেসার ওয়ারেন্টি সহ ওয়ালটন ফ্রিজ।",
    specs: [
      { label: "Brand", value: "Walton" },
      { label: "Gross Capacity", value: "262 Litre" },
      { label: "Technology", value: "Intelligent Inverter · R600a" },
      { label: "Compressor Warranty", value: "12 Years Official" },
    ],
  },
  {
    id: "gm-702",
    slug: "walton-wbl-pro-blender-750w",
    title: "Walton WBL-Pro Heavy Duty Mixer Grinder 750W",
    bnTitle: "ওয়ালটন ৭৫০ ওয়াট হেভি ডিউটি মিক্সার গ্রাইন্ডার ও ব্লেন্ডার",
    categorySlug: "home-appliances",
    subcategory: "Rice Cookers & Blenders",
    brand: "Walton",
    price: 3650,
    oldPrice: 4200,
    discountPercent: 13,
    rating: 4.8,
    reviews: 118,
    stock: 36,
    image: "/images/products/walton-wbl-pro-blender-750w.jpg",
    variants: ["3-Jar Stainless Set (750W)"],
    description:
      "100% pure copper 750W motor with 3 stainless steel jars (liquidizing, dry masala grinding, chutney) and overload thermal protector.",
    bnDescription:
      "শতভাগ কপার মোটর ও ৩টি স্টেইনলেস স্টিল জার সহ মসলা ও জুস ব্লেন্ড করার সেরা মিক্সার গ্রাইন্ডার।",
    specs: [
      { label: "Brand", value: "Walton" },
      { label: "Motor Power", value: "750W Pure Copper" },
      { label: "Jars Included", value: "3 Stainless Steel Jars" },
      { label: "Warranty", value: "1 Year Official Warranty" },
    ],
  },
  {
    id: "gm-703",
    slug: "walton-wrc-28-rice-cooker",
    title: "Walton WRC-28SS 2.8L Stainless Rice Cooker",
    bnTitle: "ওয়ালটন ২.৮ লিটার স্টেইনলেস স্টিল রাইস কুকার",
    categorySlug: "home-appliances",
    subcategory: "Rice Cookers & Blenders",
    brand: "Walton",
    price: 2890,
    oldPrice: 3300,
    discountPercent: 12,
    rating: 4.7,
    reviews: 95,
    stock: 44,
    image: "/images/products/walton-wrc-28-rice-cooker.jpg",
    variants: ["2.8L Double Pot", "1.8L Double Pot"],
    description:
      "Family-sized 2.8L automatic rice cooker with double inner pot, steamer tray, keep-warm function, and floral stainless body.",
    bnDescription:
      "ডাবল ইনার পট এবং স্টিমার ট্রে সহ বড় পরিবারের জন্য আদর্শ ওয়ালটন ২.৮ লিটার রাইস কুকার।",
    specs: [
      { label: "Brand", value: "Walton" },
      { label: "Capacity", value: "2.8 Litre (Double Pot)" },
      { label: "Power", value: "1000W Fast Cook" },
      { label: "Warranty", value: "1 Year Official Warranty" },
    ],
  },
  {
    id: "gm-704",
    slug: "walton-electric-kettle-1-8l",
    title: "Walton WKL-18S 1.8L Rapid Boil Electric Kettle",
    bnTitle: "ওয়ালটন ১.৮ লিটার র‍্যাপিড বয়েল ইলেকট্রিক কেটলি",
    categorySlug: "home-appliances",
    subcategory: "Irons & Kettles",
    brand: "Walton",
    price: 1350,
    oldPrice: 1590,
    discountPercent: 15,
    rating: 4.7,
    reviews: 136,
    stock: 60,
    image: "/images/products/walton-electric-kettle-1-8l.jpg",
    variants: ["1.8L Stainless Steel"],
    description:
      "304 food-grade stainless steel body with 1500W concealed heating element, 360-degree cordless base, and auto shut-off boil-dry protection.",
    bnDescription:
      "মাত্র কয়েক মিনিটে পানি ফোটানোর জন্য ফুড-গ্রেড স্টেইনলেস স্টিল ও অটো শাট-অফ কেটলি।",
    specs: [
      { label: "Brand", value: "Walton" },
      { label: "Capacity", value: "1.8 Litre" },
      { label: "Power", value: "1500W Auto Shut-Off" },
      { label: "Material", value: "304 Food-Grade Steel" },
    ],
  },

  // 8. Footwear & Fashion
  {
    id: "gm-801",
    slug: "bata-north-star-classic-sneaker",
    title: "Bata North Star Classic White Leather Sneaker",
    bnTitle: "বাটা নর্থ স্টার ক্লাসিক হোয়াইট লেদার স্নিকার",
    categorySlug: "footwear-fashion",
    subcategory: "Sneakers & Casual",
    brand: "Bata",
    price: 2490,
    oldPrice: 2990,
    discountPercent: 17,
    rating: 4.9,
    reviews: 184,
    stock: 38,
    isHotDeal: true,
    isFeatured: true,
    image: "/images/products/bata-north-star-classic-sneaker.jpg",
    variants: ["EU 40", "EU 41", "EU 42", "EU 43", "EU 44"],
    description:
      "Iconic North Star low-top court sneaker featuring breathable cushioned insole, anti-slip rubber outsole, and timeless clean streetwear styling.",
    bnDescription:
      "দীর্ঘক্ষণ আরামদায়ক ব্যবহার ও আধুনিক স্টাইলের জন্য বাটা নর্থ স্টার ক্লাসিক স্নিকার।",
    specs: [
      { label: "Brand", value: "Bata (North Star)" },
      { label: "Upper", value: "Premium Synthetic Leather" },
      { label: "Insole", value: "Memory Foam Cushioned" },
      { label: "Outsole", value: "Anti-Slip TPR Rubber" },
    ],
  },
  {
    id: "gm-802",
    slug: "bata-comfit-mens-leather-loafer",
    title: "Bata Comfit Executive Genuine Leather Loafer",
    bnTitle: "বাটা কমফিট এক্সিকিউটিভ জেনুইন লেদার লোফার",
    categorySlug: "footwear-fashion",
    subcategory: "Men's Formal & Loafers",
    brand: "Bata",
    price: 3190,
    oldPrice: 3690,
    discountPercent: 14,
    rating: 4.8,
    reviews: 109,
    stock: 29,
    image: "/images/products/bata-comfit-mens-leather-loafer.jpg",
    variants: ["Brown · EU 41", "Brown · EU 42", "Black · EU 42", "Black · EU 43"],
    description:
      "Hand-stitched genuine cow leather slip-on loafer engineered with Bata Comfit ergonomic arch support for all-day office comfort.",
    bnDescription:
      "অফিস ও ফরমাল অনুষ্ঠানের জন্য আসল চামড়ার তৈরি আরামদায়ক বাটা কমফিট লোফার।",
    specs: [
      { label: "Brand", value: "Bata Comfit" },
      { label: "Material", value: "100% Genuine Leather" },
      { label: "Fit", value: "Slip-On Ergonomic Arch" },
      { label: "Occasion", value: "Formal & Smart Casual" },
    ],
  },
  {
    id: "gm-803",
    slug: "bata-marie-claire-comfort-sandal",
    title: "Bata Marie Claire Soft-Sole Women's Sandal",
    bnTitle: "বাটা মারি ক্লেয়ার সফট-সোল উইমেন্স স্যান্ডেল",
    categorySlug: "footwear-fashion",
    subcategory: "Women's Sandals",
    brand: "Bata",
    price: 1590,
    oldPrice: 1890,
    discountPercent: 16,
    rating: 4.8,
    reviews: 92,
    stock: 41,
    image: "/images/products/bata-marie-claire-comfort-sandal.jpg",
    variants: ["Rose Beige · EU 37", "Rose Beige · EU 38", "Black · EU 39"],
    description:
      "Chic Parisian-inspired lightweight women's sandal with plush cushioned footbed for effortless everyday elegance.",
    bnDescription:
      "হালকা ওজন ও নরম সোল যুক্ত আধুনিক ডিজাইনের বাটা মারি ক্লেয়ার স্যান্ডেল।",
    specs: [
      { label: "Brand", value: "Bata Marie Claire" },
      { label: "Heel Height", value: "1.5 inch Comfort Block" },
      { label: "Footbed", value: "Ultra-Soft Cushioned" },
      { label: "Style", value: "Everyday Casual & Festive" },
    ],
  },

  // 9. Organic & Traditional Foods
  {
    id: "gm-901",
    slug: "jiver-sadh-sundarban-honey-500g",
    title: "Jiver Sadh 100% Raw Sundarban Natural Honey 500g",
    bnTitle: "জিভের স্বাদ ১০০% খাঁটি সুন্দরবনের প্রাকৃতিক মধু ৫০০ গ্রাম",
    categorySlug: "organic-traditional",
    subcategory: "Sundarban Honey",
    brand: "Jiver Sadh",
    price: 620,
    oldPrice: 750,
    discountPercent: 17,
    rating: 4.9,
    reviews: 231,
    stock: 54,
    isHotDeal: true,
    isFeatured: true,
    image: "/images/products/jiver-sadh-sundarban-honey-500g.jpg",
    variants: ["500g Glass Jar", "1kg Family Jar", "250g Trial Jar"],
    description:
      "Unprocessed raw Khalisha flower honey ethically harvested from the Sundarbans mangrove forest. Lab-tested for zero added sugar.",
    bnDescription:
      "সুন্দরবনের খলিশা ফুলের শতভাগ খাঁটি ও ল্যাব-টেস্টেড প্রাকৃতিক মধু — কোনো কৃত্রিম চিনি নেই।",
    specs: [
      { label: "Brand", value: "Jiver Sadh" },
      { label: "Net Weight", value: "500 g" },
      { label: "Source", value: "Sundarbans Khalisha Flower" },
      { label: "Processing", value: "100% Raw & Unheated" },
    ],
  },
  {
    id: "gm-902",
    slug: "jiver-sadh-ghani-mustard-oil-1l",
    title: "Jiver Sadh Cold-Pressed Ghani Mustard Oil 1L",
    bnTitle: "জিভের স্বাদ কাঠের ঘানিতে ভাঙানো খাঁটি সরিষার তেল ১ লিটার",
    categorySlug: "organic-traditional",
    subcategory: "Pure Mustard Oil",
    brand: "Jiver Sadh",
    price: 330,
    oldPrice: 380,
    discountPercent: 13,
    rating: 4.9,
    reviews: 147,
    stock: 68,
    image: "/images/products/jiver-sadh-ghani-mustard-oil-1l.jpg",
    variants: ["1 Litre Bottle", "2 Litre Value Pack", "5 Litre Jar"],
    description:
      "Traditional wooden ghani cold-pressed deshi mustard oil with sharp natural pungency ideal for Bhorta, Ilish, and Tehari.",
    bnDescription:
      "কাঠের ঘানিতে ভাঙানো ঝাঁঝালো ও খাঁটি দেশি সরিষার তেল — ভর্তা, ইলিশ ও তেহারির জন্য সেরা।",
    specs: [
      { label: "Brand", value: "Jiver Sadh" },
      { label: "Volume", value: "1 Litre" },
      { label: "Extraction", value: "100% Wooden Ghani Cold-Pressed" },
      { label: "Seed Variety", value: "Deshi Maghi Mustard" },
    ],
  },
  {
    id: "gm-903",
    slug: "jiver-sadh-kashmiri-mango-achar-400g",
    title: "Jiver Sadh Traditional Sweet-Spicy Mango Achar 400g",
    bnTitle: "জিভের স্বাদ ঘরোয়া টক-ঝাল-মিষ্টি আমের আচার ৪০০ গ্রাম",
    categorySlug: "organic-traditional",
    subcategory: "Homemade Pickles",
    brand: "Jiver Sadh",
    price: 265,
    oldPrice: 310,
    discountPercent: 15,
    rating: 4.8,
    reviews: 118,
    stock: 76,
    image: "/images/products/jiver-sadh-kashmiri-mango-achar-400g.jpg",
    variants: ["400g Glass Jar (Mango)", "400g Glass Jar (Jolpai)"],
    description:
      "Sun-cured Rajshahi green mangoes pickled in pure ghani mustard oil and roasted panch-phoron spices — tastes just like grandma's kitchen.",
    bnDescription:
      "খাঁটি সরিষার তেল ও পাঁচফোড়ন দিয়ে রোদে শুকানো ঐতিহ্যবাহী ঘরোয়া আমের আচার।",
    specs: [
      { label: "Brand", value: "Jiver Sadh" },
      { label: "Weight", value: "400 g" },
      { label: "Oil Used", value: "100% Ghani Mustard Oil" },
      { label: "Preservatives", value: "Zero Artificial Preservatives" },
    ],
  },

  // 10. Baby & Household Care
  {
    id: "gm-1001",
    slug: "meril-baby-soft-lotion-200ml",
    title: "Meril Baby Gentle Moisture Lotion 200ml",
    bnTitle: "মেরিল বেবি জেন্টল ময়েশ্চার লোশন ২০০ মি.লি.",
    categorySlug: "baby-household",
    subcategory: "Baby Lotion & Soap",
    brand: "Meril",
    price: 245,
    oldPrice: 280,
    discountPercent: 13,
    rating: 4.9,
    reviews: 173,
    stock: 80,
    image: "/images/products/meril-baby-soft-lotion-200ml.jpg",
    variants: ["200ml Bottle", "100ml Bottle"],
    description:
      "Hypoallergenic, paraben-free pH-balanced baby lotion enriched with Jojoba oil and Vitamin E for delicate newborn skin.",
    bnDescription:
      "প্যারাবেন-মুক্ত ও জোজোবা অয়েল সমৃদ্ধ মেরিল বেবি লোশন — শিশুর কোমল ত্বকের সুরক্ষায়।",
    specs: [
      { label: "Brand", value: "Meril Baby" },
      { label: "Volume", value: "200 ml" },
      { label: "Formula", value: "Paraben-Free · Pediatrician Tested" },
      { label: "Age", value: "0+ Months" },
    ],
  },
  {
    id: "gm-1002",
    slug: "aci-pure-power-detergent-2kg",
    title: "ACI Smart Active Clean Laundry Detergent 2kg",
    bnTitle: "এসিআই স্মার্ট অ্যাক্টিভ ক্লিন ডিটারজেন্ট পাউডার ২ কেজি",
    categorySlug: "baby-household",
    subcategory: "Detergents & Cleaners",
    brand: "ACI Pure",
    price: 360,
    oldPrice: 410,
    discountPercent: 12,
    rating: 4.7,
    reviews: 88,
    stock: 94,
    image: "/images/products/aci-pure-power-detergent-2kg.jpg",
    variants: ["2kg Value Pack", "1kg Pack"],
    description:
      "Triple-enzyme stain-buster detergent powder safe for both hand wash and semi-automatic machines, leaving fresh floral fragrance.",
    bnDescription:
      "কঠিন দাগ দূর করে কাপড় রাখে উজ্জ্বল ও সুবাসিত — এসিআই অ্যাক্টিভ ক্লিন ডিটারজেন্ট।",
    specs: [
      { label: "Brand", value: "ACI Pure" },
      { label: "Weight", value: "2 kg" },
      { label: "Wash Type", value: "Hand & Machine Wash" },
      { label: "Fragrance", value: "Fresh Blossom" },
    ],
  },
  {
    id: "gm-1003",
    slug: "akij-essential-lemon-dishwash-500ml",
    title: "Akij Essential Fresh Lemon Dishwash Liquid 500ml",
    bnTitle: "আকিজ এসেনশিয়াল ফ্রেশ লেমন ডিশওয়াশ লিকুইড ৫০০ মি.লি.",
    categorySlug: "baby-household",
    subcategory: "Dishwash & Kitchen",
    brand: "Akij Essential",
    price: 155,
    oldPrice: 180,
    discountPercent: 14,
    rating: 4.8,
    reviews: 102,
    stock: 115,
    image: "/images/products/akij-essential-lemon-dishwash-500ml.jpg",
    variants: ["500ml Bottle", "1L Refill Pouch"],
    description:
      "Concentrated lemon grease-cutting gel that leaves plates, glassware, and cookware sparkling clean while staying gentle on hands.",
    bnDescription:
      "লেবুর শক্তিতে থালা-বাসনের তেল-চর্বি দূর করে সহজেই এবং হাত রাখে কোমল।",
    specs: [
      { label: "Brand", value: "Akij Essential" },
      { label: "Volume", value: "500 ml" },
      { label: "Scent", value: "Natural Fresh Lemon" },
      { label: "Skin Safety", value: "pH Neutral Hand-Safe" },
    ],
  },
  // Additional 17 products to fill full 5-column universal e-commerce rows across all 10 categories
  {
    id: "gm-105",
    slug: "teer-refined-sugar-1kg",
    title: "Teer Pure White Refined Sugar 1kg",
    bnTitle: "তীর খাঁটি রিফাইন্ড সাদা চিনি ১ কেজি",
    categorySlug: "grocery-cooking",
    subcategory: "Salt & Sugar",
    brand: "Teer",
    price: 138,
    oldPrice: 150,
    discountPercent: 8,
    rating: 4.8,
    reviews: 145,
    stock: 130,
    image: "/images/products/teer-refined-sugar-1kg.jpg",
    variants: ["1kg Pack", "2kg Pack"],
    description: "Sparkling white sulphur-free refined crystal sugar hygienically packed by Teer.",
    bnDescription: "সালফার-মুক্ত ও হাতের স্পর্শ ছাড়াই প্যাকেটজাত তীর রিফাইন্ড চিনি।",
    specs: [
      { label: "Brand", value: "Teer" },
      { label: "Weight", value: "1 kg" },
      { label: "Type", value: "Sulphur-Free Refined Crystal" },
    ],
  },
  {
    id: "gm-204",
    slug: "radhuni-cumin-powder-200g",
    title: "Radhuni Pure Cumin (Jeera) Powder 200g",
    bnTitle: "রাঁধুনী খাঁটি জিরা গুঁড়া ২০০ গ্রাম",
    categorySlug: "spices-masala",
    subcategory: "Ground Spices",
    brand: "Radhuni",
    price: 265,
    oldPrice: 295,
    discountPercent: 10,
    rating: 4.9,
    reviews: 112,
    stock: 70,
    image: "/images/products/radhuni-cumin-powder-200g.jpg",
    variants: ["200g Box", "100g Pouch"],
    description: "Aromatic roasted & finely ground pure cumin seeds for rich Bangladeshi curries.",
    bnDescription: "বাছাইকৃত জিরা থেকে তৈরি সুগন্ধি ও খাঁটি রাঁধুনী জিরা গুঁড়া।",
    specs: [
      { label: "Brand", value: "Radhuni" },
      { label: "Weight", value: "200 g" },
      { label: "Purity", value: "100% Natural Cumin" },
    ],
  },
  {
    id: "gm-205",
    slug: "radhuni-garam-masala-100g",
    title: "Radhuni Royal Garam Masala Powder 100g",
    bnTitle: "রাঁধুনী রয়্যাল গরম মসলা গুঁড়া ১০০ গ্রাম",
    categorySlug: "spices-masala",
    subcategory: "Ready Mix Masala",
    brand: "Radhuni",
    price: 155,
    oldPrice: 175,
    discountPercent: 11,
    rating: 4.8,
    reviews: 96,
    stock: 88,
    image: "/images/products/radhuni-garam-masala-100g.jpg",
    variants: ["100g Box", "40g Box"],
    description: "Balanced blend of cardamom, cinnamon, cloves, and nutmeg for korma, roast, and bhuna.",
    bnDescription: "এলাচ, দারুচিনি, লবঙ্গ ও জায়ফলের সঠিক অনুপাতে তৈরি খাঁটি গরম মসলা।",
    specs: [
      { label: "Brand", value: "Radhuni" },
      { label: "Weight", value: "100 g" },
      { label: "Best For", value: "Beef Bhuna, Korma & Roast" },
    ],
  },
  {
    id: "gm-305",
    slug: "ruchi-muri-mix-jhal-300g",
    title: "Ruchi Jhal Chanachur Extra Crispy 300g",
    bnTitle: "রুচি ঝাল চানাচুর এক্সট্রা ক্রিস্পি ৩০০ গ্রাম",
    categorySlug: "snacks-beverages",
    subcategory: "Chanachur & Chips",
    brand: "Ruchi",
    price: 98,
    oldPrice: 115,
    discountPercent: 15,
    rating: 4.8,
    reviews: 164,
    stock: 150,
    image: "/images/products/ruchi-muri-mix-jhal-300g.jpg",
    variants: ["300g Pack", "150g Pack"],
    description: "Spicy deshi jhal chanachur ideal for jhalmuri, evening tea, and crunchy snacking.",
    bnDescription: "ঝালমুড়ি ও বিকেলের চায়ের সাথে সেরা মচমচে রুচি ঝাল চানাচুর।",
    specs: [
      { label: "Brand", value: "Ruchi" },
      { label: "Weight", value: "300 g" },
      { label: "Flavor", value: "Deshi Spicy Jhal" },
    ],
  },
  {
    id: "gm-404",
    slug: "meril-petroleum-jelly-100ml",
    title: "Meril Pure Moisturizing Petroleum Jelly 100ml",
    bnTitle: "মেরিল পিওর ময়েশ্চারাইজিং পেট্রোলিয়াম জেলি ১০০ মি.লি.",
    categorySlug: "personal-care",
    subcategory: "Skincare & Lotion",
    brand: "Meril",
    price: 135,
    oldPrice: 155,
    discountPercent: 13,
    rating: 4.9,
    reviews: 240,
    stock: 120,
    image: "/images/products/meril-petroleum-jelly-100ml.jpg",
    variants: ["100ml Jar", "50ml Jar"],
    description: "Triple-purified gentle moisture barrier that heals dry lips, elbows, and cracked heels.",
    bnDescription: "শুষ্ক ত্বক ও ঠোঁটের সুরক্ষায় শতভাগ বিশুদ্ধ মেরিল পেট্রোলিয়াম জেলি।",
    specs: [
      { label: "Brand", value: "Meril" },
      { label: "Volume", value: "100 ml" },
      { label: "Purity", value: "Triple-Purified Jelly" },
    ],
  },
  {
    id: "gm-405",
    slug: "meril-glycerin-face-wash-100ml",
    title: "Meril Vitamin E & Rose Glow Face Wash 100ml",
    bnTitle: "মেরিল ভিটামিন ই ও রোজ গ্লো ফেস ওয়াশ ১০০ মি.লি.",
    categorySlug: "personal-care",
    subcategory: "Skincare & Lotion",
    brand: "Meril",
    price: 210,
    oldPrice: 245,
    discountPercent: 14,
    rating: 4.7,
    reviews: 91,
    stock: 74,
    image: "/images/products/meril-glycerin-face-wash-100ml.jpg",
    variants: ["100ml Tube", "50ml Tube"],
    description: "Soap-free daily gel cleanser enriched with Vitamin E beads to remove oil and dust gently.",
    bnDescription: "ভিটামিন ই সমৃদ্ধ জেন্টল ফেস ওয়াশ — মুখ রাখে তেলমুক্ত ও সতেজ।",
    specs: [
      { label: "Brand", value: "Meril" },
      { label: "Volume", value: "100 ml" },
      { label: "Formula", value: "Soap-Free Daily Cleanser" },
    ],
  },
  {
    id: "gm-504",
    slug: "symphony-innova-30-pro",
    title: "Symphony Innova 30 Pro (6GB/128GB, 6.56\" HD+)",
    bnTitle: "সিম্ফনি ইনোভা ৩০ প্রো (৬ জিবি/১২৮ জিবি)",
    categorySlug: "smartphones-gadgets",
    subcategory: "Smartphones",
    brand: "Symphony",
    price: 10490,
    oldPrice: 11699,
    discountPercent: 10,
    rating: 4.7,
    reviews: 78,
    stock: 26,
    image: "/images/products/symphony-innova-30-pro.jpg",
    variants: ["Forest Green (6/128GB)", "Space Black (6/128GB)"],
    description: "Sleek matte-glass design, 52MP dual camera, side fingerprint sensor, and 5000mAh all-day battery.",
    bnDescription: "৫২ মেগাপিক্সেল ক্যামেরা, সাইড ফিঙ্গারপ্রিন্ট ও ৫০০০ এমএএইচ ব্যাটারি সহ সিম্ফনি ইনোভা।",
    specs: [
      { label: "Brand", value: "Symphony" },
      { label: "Memory", value: "6GB RAM + 128GB Storage" },
      { label: "Warranty", value: "1 Year Official Symphony BD" },
    ],
  },
  {
    id: "gm-505",
    slug: "walton-powerbank-20000mah",
    title: "Walton 20,000mAh 22.5W Fast Charging Power Bank",
    bnTitle: "ওয়ালটন ২০,০০০ এমএএইচ ফাস্ট চার্জিং পাওয়ার ব্যাংক",
    categorySlug: "smartphones-gadgets",
    subcategory: "Power Banks",
    brand: "Walton",
    price: 1890,
    oldPrice: 2250,
    discountPercent: 16,
    rating: 4.8,
    reviews: 104,
    stock: 48,
    image: "/images/products/walton-powerbank-20000mah.jpg",
    variants: ["Matte Black (20,000mAh)"],
    description: "PD + QC 3.0 22.5W bidirectional Type-C fast charging with LED percentage display.",
    bnDescription: "ডিজিটাল ডিসপ্লে ও ২২.৫ ওয়াট ফাস্ট চার্জিং সাপোর্ট সহ ওয়ালটন পাওয়ার ব্যাংক।",
    specs: [
      { label: "Brand", value: "Walton" },
      { label: "Capacity", value: "20,000mAh Li-Polymer" },
      { label: "Output", value: "22.5W PD + Dual USB" },
    ],
  },
  {
    id: "gm-604",
    slug: "gigabyte-rtx-4060-eagle-8gb",
    title: "Gigabyte GeForce RTX 4060 Eagle OC 8GB GPU",
    bnTitle: "গিগাবাইট RTX 4060 ঈগল ওসি ৮ জিবি গ্রাফিক্স কার্ড",
    categorySlug: "computers-tech",
    subcategory: "Motherboards & GPUs",
    brand: "Gigabyte",
    price: 41500,
    oldPrice: 45000,
    discountPercent: 8,
    rating: 4.9,
    reviews: 64,
    stock: 9,
    image: "/images/products/gigabyte-rtx-4060-eagle-8gb.jpg",
    variants: ["8GB GDDR6 Triple-Fan"],
    description: "WINDFORCE 3X cooling system, DLSS 3 frame generation, and Ada Lovelace ray tracing performance.",
    bnDescription: "উইন্ডফোর্স ৩এক্স কুলিং ও ডিএলএসএস ৩ সহ গেমিং ও ভিডিও এডিটিংয়ের সেরা গ্রাফিক্স কার্ড।",
    specs: [
      { label: "Brand", value: "Gigabyte" },
      { label: "VRAM", value: "8GB GDDR6" },
      { label: "Warranty", value: "3 Years Official Warranty" },
    ],
  },
  {
    id: "gm-605",
    slug: "gigabyte-aorus-m4-gaming-mouse",
    title: "Gigabyte AORUS M4 Ambidextrous RGB Gaming Mouse",
    bnTitle: "গিগাবাইট অরাস M4 আরজিবি গেমিং মাউস",
    categorySlug: "computers-tech",
    subcategory: "Keyboards & Mice",
    brand: "Gigabyte",
    price: 3290,
    oldPrice: 3800,
    discountPercent: 13,
    rating: 4.8,
    reviews: 52,
    stock: 31,
    image: "/images/products/gigabyte-aorus-m4-gaming-mouse.jpg",
    variants: ["6400 DPI Matte Black"],
    description: "Real 6400 DPI optical sensor, Japanese Omron 50M switches, and customizable RGB Fusion lighting.",
    bnDescription: "৬৪০০ ডিপিআই অপটিক্যাল সেন্সর ও ওমরন সুইচ সমৃদ্ধ প্রো গেমিং মাউস।",
    specs: [
      { label: "Brand", value: "Gigabyte" },
      { label: "Sensor", value: "6400 DPI Optical" },
      { label: "Switches", value: "Omron 50-Million Click" },
    ],
  },
  {
    id: "gm-705",
    slug: "walton-high-speed-stand-fan",
    title: "Walton WSF-16R 16\" High-Speed Remote Stand Fan",
    bnTitle: "ওয়ালটন ১৬ ইঞ্চি হাই-স্পিড রিমোট স্ট্যান্ড ফ্যান",
    categorySlug: "home-appliances",
    subcategory: "Fans & Air Coolers",
    brand: "Walton",
    price: 4490,
    oldPrice: 4990,
    discountPercent: 10,
    rating: 4.8,
    reviews: 121,
    stock: 35,
    image: "/images/products/walton-high-speed-stand-fan.jpg",
    variants: ["16\" Remote Control"],
    description: "Silent aerodynamic 5-blade copper motor stand fan with remote control and 7.5-hour sleep timer.",
    bnDescription: "শক্তিশালী বাতাস, রিমোট কন্ট্রোল ও স্লিপ টাইমার সহ ওয়ালটন ১৬ ইঞ্চি স্ট্যান্ড ফ্যান।",
    specs: [
      { label: "Brand", value: "Walton" },
      { label: "Blade Size", value: "16 Inch (5-Blade)" },
      { label: "Warranty", value: "2 Years Official Motor Warranty" },
    ],
  },
  {
    id: "gm-804",
    slug: "bata-power-running-shoe",
    title: "Bata Power XO Lightweight Running Shoe",
    bnTitle: "বাটা পাওয়ার এক্সও লাইটওয়েট রানিং জুতা",
    categorySlug: "footwear-fashion",
    subcategory: "Sneakers & Casual",
    brand: "Bata",
    price: 2790,
    oldPrice: 3290,
    discountPercent: 15,
    rating: 4.8,
    reviews: 138,
    stock: 42,
    image: "/images/products/bata-power-running-shoe.jpg",
    variants: ["Royal Blue · EU 41", "Royal Blue · EU 42", "Black · EU 43"],
    description: "Ultra-breathable knit mesh upper with responsive Phylon cushioning for gym, jogging, and daily walks.",
    bnDescription: "জিম, জগিং ও প্রতিদিনের হাঁটার জন্য অত্যন্ত হালকা ও আরামদায়ক বাটা পাওয়ার রানিং জুতা।",
    specs: [
      { label: "Brand", value: "Bata Power" },
      { label: "Upper", value: "Breathable Engineered Mesh" },
      { label: "Sole", value: "Shock-Absorbing Phylon" },
    ],
  },
  {
    id: "gm-805",
    slug: "bata-weinbrenner-leather-boot",
    title: "Bata Weinbrenner Rugged Outdoor Leather Boot",
    bnTitle: "বাটা ওয়েনব্রেনার রাগেড আউটডোর লেদার বুট",
    categorySlug: "footwear-fashion",
    subcategory: "Men's Formal & Loafers",
    brand: "Bata",
    price: 3890,
    oldPrice: 4490,
    discountPercent: 13,
    rating: 4.9,
    reviews: 77,
    stock: 24,
    image: "/images/products/bata-weinbrenner-leather-boot.jpg",
    variants: ["Tan Brown · EU 41", "Tan Brown · EU 42", "Dark Brown · EU 43"],
    description: "Durable full-grain leather ankle boot with deep-lug grip sole built for travel and winter style.",
    bnDescription: "ভ্রমণ ও শীতের স্টাইলের জন্য আসল চামড়ার তৈরি টেকসই বাটা ওয়েনব্রেনার বুট।",
    specs: [
      { label: "Brand", value: "Bata Weinbrenner" },
      { label: "Material", value: "Full-Grain Leather" },
      { label: "Outsole", value: "Heavy-Grip Rubber Lug" },
    ],
  },
  {
    id: "gm-904",
    slug: "jiver-sadh-deshi-ghee-400g",
    title: "Jiver Sadh Baghabari Pure Deshi Gawa Ghee 400g",
    bnTitle: "জিভের স্বাদ বাঘাবাড়ির খাঁটি দেশি গাওয়া ঘি ৪০০ গ্রাম",
    categorySlug: "organic-traditional",
    subcategory: "Deshi Ghee",
    brand: "Jiver Sadh",
    price: 780,
    oldPrice: 890,
    discountPercent: 12,
    rating: 4.9,
    reviews: 189,
    stock: 46,
    image: "/images/products/jiver-sadh-deshi-ghee-400g.jpg",
    variants: ["400g Glass Jar", "200g Glass Jar", "900g Family Jar"],
    description: "Granular golden traditional Baghabari cow milk ghee slow-churned for unmistakable rich aroma.",
    bnDescription: "বাঘাবাড়ির খাঁটি গরুর দুধের তৈরি দানাদার ও সুগন্ধি দেশি গাওয়া ঘি।",
    specs: [
      { label: "Brand", value: "Jiver Sadh" },
      { label: "Weight", value: "400 g" },
      { label: "Source", value: "Baghabari Pure Cow Milk" },
    ],
  },
  {
    id: "gm-905",
    slug: "jiver-sadh-black-seed-oil-250ml",
    title: "Jiver Sadh Cold-Pressed Kalojira (Black Seed) Oil 250ml",
    bnTitle: "জিভের স্বাদ খাঁটি কালোজিরার তেল ২৫০ মি.লি.",
    categorySlug: "organic-traditional",
    subcategory: "Pure Mustard Oil",
    brand: "Jiver Sadh",
    price: 490,
    oldPrice: 560,
    discountPercent: 13,
    rating: 4.8,
    reviews: 95,
    stock: 52,
    image: "/images/products/jiver-sadh-black-seed-oil-250ml.jpg",
    variants: ["250ml Glass Bottle", "100ml Bottle"],
    description: "100% virgin first cold-pressed black cumin seed oil for daily immunity, wellness, and skincare.",
    bnDescription: "রোগ প্রতিরোধ ক্ষমতা ও সুস্বাস্থ্যের জন্য শতভাগ খাঁটি কোল্ড-প্রেসড কালোজিরার তেল।",
    specs: [
      { label: "Brand", value: "Jiver Sadh" },
      { label: "Volume", value: "250 ml" },
      { label: "Method", value: "First Cold-Pressed Virgin" },
    ],
  },
  {
    id: "gm-1004",
    slug: "meril-baby-olive-oil-200ml",
    title: "Meril Baby 100% Pure Spanish Olive Oil 200ml",
    bnTitle: "মেরিল বেবি খাঁটি স্প্যানিশ অলিভ অয়েল ২০০ মি.লি.",
    categorySlug: "baby-household",
    subcategory: "Baby Lotion & Soap",
    brand: "Meril",
    price: 390,
    oldPrice: 440,
    discountPercent: 11,
    rating: 4.9,
    reviews: 158,
    stock: 72,
    image: "/images/products/meril-baby-olive-oil-200ml.jpg",
    variants: ["200ml Bottle", "100ml Bottle"],
    description: "Gentle Spanish olive oil enriched with Vitamin E for soothing baby massage and skin nourishment.",
    bnDescription: "শিশুর কোমল ত্বক ও ম্যাসাজের জন্য ভিটামিন ই সমৃদ্ধ মেরিল বেবি অলিভ অয়েল।",
    specs: [
      { label: "Brand", value: "Meril Baby" },
      { label: "Volume", value: "200 ml" },
      { label: "Origin", value: "Imported Spanish Olive Oil" },
    ],
  },
  {
    id: "gm-1005",
    slug: "akij-essential-handwash-250ml",
    title: "Akij Essential Germ Guard Liquid Handwash 250ml",
    bnTitle: "আকিজ এসেনশিয়াল জার্ম গার্ড লিকুইড হ্যান্ডওয়াশ ২৫০ মি.লি.",
    categorySlug: "baby-household",
    subcategory: "Tissue & Hygiene",
    brand: "Akij Essential",
    price: 115,
    oldPrice: 135,
    discountPercent: 15,
    rating: 4.7,
    reviews: 84,
    stock: 130,
    image: "/images/products/akij-essential-handwash-250ml.jpg",
    variants: ["250ml Pump Bottle", "200ml Refill Pouch"],
    description: "Antibacterial pH-balanced handwash with aloe vera moisture for everyday family hygiene.",
    bnDescription: "জীবাণু সুরক্ষা ও অ্যালোভেরা ময়েশ্চার যুক্ত আকিজ এসেনশিয়াল লিকুইড হ্যান্ডওয়াশ।",
    specs: [
      { label: "Brand", value: "Akij Essential" },
      { label: "Volume", value: "250 ml" },
      { label: "Protection", value: "99.9% Germ Protection" },
    ],
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "GM-2026-1001",
    createdAt: "2026-11-28T10:15:00Z",
    customerName: "Tanvir Ahmed",
    phone: "01711-223344",
    email: "tanvir@example.com",
    address: "House 14, Road 7, Dhanmondi, Dhaka-1209",
    deliveryZone: "inside-dhaka",
    deliveryCharge: 70,
    paymentMethod: "bkash",
    paymentStatus: "Paid",
    paidAt: "2026-11-28T10:15:12Z",
    trxId: "BKX9845120A",
    couponCode: "GIGA10",
    discountAmount: 159,
    subtotal: 1595,
    total: 1506,
    status: "Shipped",
    items: [
      {
        productId: "gm-101",
        slug: "aci-pure-soyabean-oil-5l",
        title: "ACI Pure Fortified Soyabean Oil 5L",
        bnTitle: "এসিআই পিওর ফর্টিফাইড সয়াবিন তেল ৫ লিটার",
        brand: "ACI Pure",
        price: 860,
        oldPrice: 920,
        image: "/images/products/aci-pure-soyabean-oil-5l.jpg",
        variant: "5 Litre Jar",
        quantity: 1,
      },
      {
        productId: "gm-901",
        slug: "jiver-sadh-sundarban-honey-500g",
        title: "Jiver Sadh 100% Raw Sundarban Natural Honey 500g",
        bnTitle: "জিভের স্বাদ ১০০% খাঁটি সুন্দরবনের প্রাকৃতিক মধু ৫০০ গ্রাম",
        brand: "Jiver Sadh",
        price: 620,
        oldPrice: 750,
        image: "/images/products/jiver-sadh-sundarban-honey-500g.jpg",
        variant: "500g Glass Jar",
        quantity: 1,
      },
      {
        productId: "gm-301",
        slug: "ruchi-bbq-chanachur-350g",
        title: "Ruchi BBQ Chanachur Family Pack 350g",
        bnTitle: "রুচি বারবিকিউ চানাচুর ফ্যামিলি প্যাক ৩৫০ গ্রাম",
        brand: "Ruchi",
        price: 115,
        oldPrice: 135,
        image: "/images/products/ruchi-bbq-chanachur-350g.jpg",
        variant: "350g Family Pack",
        quantity: 1,
      },
    ],
  },
  {
    id: "GM-2026-1002",
    createdAt: "2026-11-29T14:30:00Z",
    customerName: "Nusrat Jahan",
    phone: "01819-556677",
    address: "Sector 11, Road 4, Uttara, Dhaka-1230",
    deliveryZone: "inside-dhaka",
    deliveryCharge: 70,
    paymentMethod: "cod",
    paymentStatus: "Paid",
    paidAt: "2026-11-30T09:10:00Z",
    discountAmount: 0,
    subtotal: 2490,
    total: 2560,
    status: "Delivered",
    items: [
      {
        productId: "gm-801",
        slug: "bata-north-star-classic-sneaker",
        title: "Bata North Star Classic White Leather Sneaker",
        bnTitle: "বাটা নর্থ স্টার ক্লাসিক হোয়াইট লেদার স্নিকার",
        brand: "Bata",
        price: 2490,
        oldPrice: 2990,
        image: "/images/products/bata-north-star-classic-sneaker.jpg",
        variant: "EU 41",
        quantity: 1,
      },
    ],
  },
  {
    id: "GM-2026-1003",
    createdAt: "2026-11-30T06:40:00Z",
    customerName: "Mahmudul Hasan",
    phone: "01912-889900",
    address: "Agrabad C/A, Chattogram-4100",
    deliveryZone: "outside-dhaka",
    deliveryCharge: 130,
    paymentMethod: "nagad",
    paymentStatus: "Paid",
    paidAt: "2026-11-30T06:40:21Z",
    trxId: "NGD7712045C",
    discountAmount: 0,
    subtotal: 23500,
    total: 23630,
    status: "Confirmed",
    items: [
      {
        productId: "gm-601",
        slug: "gigabyte-g24f-2-gaming-monitor",
        title: "Gigabyte G24F 2 23.8\" 180Hz IPS Gaming Monitor",
        bnTitle: "গিগাবাইট G24F 2 ২৩.৮ ইঞ্চি ১৮০ হার্টজ আইপিএস গেমিং মনিটর",
        brand: "Gigabyte",
        price: 23500,
        oldPrice: 26500,
        image: "/images/products/gigabyte-g24f-2-gaming-monitor.jpg",
        variant: "23.8\" 180Hz FHD IPS",
        quantity: 1,
      },
    ],
  },
];

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: "rev-1",
    productId: "gm-101",
    author: "Farhana Rahman",
    rating: 5,
    comment: "১০০% আসল সিলড জার পেয়েছি। ঢাকায় ১৮ ঘণ্টার মধ্যে ডেলিভারি দিয়েছে!",
    createdAt: "2026-11-26T09:15:00Z",
    verifiedPurchase: true,
  },
  {
    id: "rev-2",
    productId: "gm-901",
    author: "Kamrul Islam",
    rating: 5,
    comment: "Pure raw Sundarban honey aroma — tested at home, genuinely authentic.",
    createdAt: "2026-11-27T14:20:00Z",
    verifiedPurchase: true,
  },
  {
    id: "rev-3",
    productId: "gm-601",
    author: "Samiul Haque",
    rating: 5,
    comment: "Zero dead pixels, smooth 180Hz display, and sealed official Gigabyte warranty card included.",
    createdAt: "2026-11-28T18:05:00Z",
    verifiedPurchase: true,
  },
  {
    id: "rev-4",
    productId: "gm-801",
    author: "Nusrat Jahan",
    rating: 5,
    comment: "Super comfortable Bata North Star sneakers, exact EU sizing!",
    createdAt: "2026-11-29T16:40:00Z",
    verifiedPurchase: true,
  },
];

export const POLICY_PAGES: Record<
  string,
  { title: string; bnTitle: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  "about-us": {
    title: "About GigaMart BD",
    bnTitle: "গিগামার্ট বিডি সম্পর্কে",
    updated: "November 2026",
    sections: [
      {
        heading: "Bangladesh's Trusted Online Superstore",
        body: "GigaMart BD brings authentic Bangladeshi and global brands straight to your doorstep — from daily groceries, pure spices, and organic Sundarban honey to Walton appliances, Gigabyte gaming hardware, Symphony smartphones, and Bata footwear.",
      },
      {
        heading: "100% Genuine Products & Fast Delivery",
        body: "Every product sold on GigaMart BD is sourced directly from authorized distributors and official brand partners. We deliver within 24 hours inside Dhaka Metro and 48–72 hours across all 64 districts of Bangladesh.",
      },
    ],
  },
  "privacy-policy": {
    title: "Privacy Policy",
    bnTitle: "গোপনীয়তা নীতিমালা",
    updated: "November 2026",
    sections: [
      {
        heading: "Data We Collect",
        body: "We collect only the essential contact and delivery information (name, mobile number, shipping address, and order details) required to fulfill and deliver your orders smoothly across Bangladesh.",
      },
      {
        heading: "Your Security Matters",
        body: "GigaMart BD never sells or shares customer phone numbers or addresses with third-party marketers. Payment transaction IDs for bKash and Nagad are strictly used for order verification.",
      },
    ],
  },
  "return-policy": {
    title: "Return & Refund Policy",
    bnTitle: "রিটার্ন ও রিফান্ড নীতিমালা",
    updated: "November 2026",
    sections: [
      {
        heading: "Easy 7-Day Return Guarantee",
        body: "If you receive a damaged, defective, or incorrect product, notify our customer support hotline or WhatsApp within 7 days of delivery with your order ID and product photo for a free replacement or full refund.",
      },
      {
        heading: "Instant Refund Processing",
        body: "Approved refunds are processed within 3–5 working days via bKash, Nagad, or bank transfer depending on your original payment method.",
      },
    ],
  },
  "terms-conditions": {
    title: "Terms & Conditions",
    bnTitle: "শর্তাবলী",
    updated: "November 2026",
    sections: [
      {
        heading: "Orders & Pricing",
        body: "All prices on GigaMart BD are displayed in Bangladeshi Taka (৳) inclusive of applicable VAT. Coupon codes such as GIGA10 apply automatically at checkout while active.",
      },
      {
        heading: "Warranty Claims",
        body: "Electronics and home appliances from Walton, Symphony, and Gigabyte carry official manufacturer warranty serviced through authorized service centers nationwide.",
      },
    ],
  },
  "delivery-policy": {
    title: "Shipping & Delivery Policy",
    bnTitle: "ডেলিভারি ও শিপিং নীতিমালা",
    updated: "November 2026",
    sections: [
      {
        heading: "Transparent Delivery Charges",
        body: "Inside Dhaka City: ৳70 (24-hour express delivery). Sub-Dhaka (Savar, Gazipur, Keraniganj, Narayanganj): ৳100 (24–48 hours). Outside Dhaka (All 64 Districts): ৳130 (48–72 hours via Steadfast/Pathao/RedX).",
      },
      {
        heading: "Cash on Delivery Available",
        body: "Inspect your parcel on arrival and pay conveniently via Cash on Delivery, bKash, or Nagad.",
      },
    ],
  },
  faq: {
    title: "Frequently Asked Questions",
    bnTitle: "সাধারণ জিজ্ঞাসা (FAQ)",
    updated: "November 2026",
    sections: [
      {
        heading: "How do I track my GigaMart BD order?",
        body: "Click 'Track Order' in the top header and enter your Order ID (for example, GM-2026-1001) to view real-time shipping status.",
      },
      {
        heading: "Is there any active discount coupon?",
        body: "Yes! Enter coupon code GIGA10 at checkout to receive an instant 10% discount on your entire cart.",
      },
    ],
  },
};

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-IN")}`;
}
