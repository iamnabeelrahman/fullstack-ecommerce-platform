import {
  BlogStatus,
  CouponType,
  EnquiryStatus,
  InventoryMovementType,
  LeadStatus,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
  PrismaClient,
  ProductStatus,
  QuotationStatus,
  ReviewStatus,
  UserStatus,
} from "@prisma/client";
import { hashPassword } from "../lib/password";

const prisma = new PrismaClient();
const DEMO_PASSWORD = "AureliaDemo!2026";
const now = new Date();
// Fixed reference year keeps unique demo order/CRM keys stable across repeated runs.
const year = 2026;
const daysFromNow = (days: number) =>
  new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
const money = (value: number) => new Prisma.Decimal(value.toFixed(2));
const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const roleDefinitions = [
  {
    code: "SUPER_ADMIN",
    name: "Super Admin",
    description: "Full access to every store module and setting.",
  },
  {
    code: "STORE_MANAGER",
    name: "Store Manager",
    description:
      "Oversees store operations, orders, customers, CRM and content.",
  },
  {
    code: "PRODUCT_MANAGER",
    name: "Product Manager",
    description: "Manages the catalog, categories and product merchandising.",
  },
  {
    code: "INVENTORY_MANAGER",
    name: "Inventory Manager",
    description: "Controls stock levels, locations and inventory movements.",
  },
  {
    code: "SALES_EXECUTIVE",
    name: "Sales Executive",
    description: "Manages orders, sales follow-up and customer quotations.",
  },
  {
    code: "CRM_EXECUTIVE",
    name: "CRM Executive",
    description: "Manages enquiries, leads, customer follow-up and quotations.",
  },
  {
    code: "CONTENT_MANAGER",
    name: "Content Manager",
    description:
      "Publishes editorial content and manages product storytelling.",
  },
  {
    code: "CUSTOMER_SUPPORT_EXECUTIVE",
    name: "Customer Support Executive",
    description: "Supports customers with orders and service enquiries.",
  },
  {
    code: "CUSTOMER",
    name: "Customer",
    description:
      "Customer account access to the storefront and personal orders.",
  },
] as const;

const permissionDefinitions = [
  ["dashboard:read", "View dashboard"],
  ["products:read", "View products"],
  ["products:write", "Manage products"],
  ["orders:read", "View orders"],
  ["orders:write", "Manage orders"],
  ["inventory:read", "View inventory"],
  ["inventory:write", "Manage inventory"],
  ["customers:read", "View customers"],
  ["customers:write", "Manage customers"],
  ["crm:read", "View CRM"],
  ["crm:write", "Manage CRM"],
  ["content:read", "View content"],
  ["content:write", "Manage content"],
  ["coupons:read", "View coupons"],
  ["coupons:write", "Manage coupons"],
  ["reviews:moderate", "Moderate product reviews"],
  ["settings:read", "View store settings"],
  ["settings:write", "Manage store settings"],
  ["account:read", "View own account"],
  ["orders:own", "View own orders"],
  ["reviews:write", "Write product reviews"],
] as const;

const allStaffPermissions = permissionDefinitions
  .map(([code]) => code)
  .filter(
    (code) => !["account:read", "orders:own", "reviews:write"].includes(code),
  );
const rolePermissionCodes: Record<string, string[]> = {
  SUPER_ADMIN: allStaffPermissions,
  STORE_MANAGER: [
    "dashboard:read",
    "products:read",
    "products:write",
    "orders:read",
    "orders:write",
    "inventory:read",
    "customers:read",
    "customers:write",
    "crm:read",
    "crm:write",
    "content:read",
    "content:write",
    "coupons:read",
    "coupons:write",
    "reviews:moderate",
    "settings:read",
    "settings:write",
  ],
  PRODUCT_MANAGER: [
    "dashboard:read",
    "products:read",
    "products:write",
    "inventory:read",
    "content:read",
  ],
  INVENTORY_MANAGER: [
    "dashboard:read",
    "products:read",
    "inventory:read",
    "inventory:write",
    "orders:read",
  ],
  SALES_EXECUTIVE: [
    "dashboard:read",
    "products:read",
    "orders:read",
    "orders:write",
    "customers:read",
    "crm:read",
    "crm:write",
    "coupons:read",
  ],
  CRM_EXECUTIVE: [
    "dashboard:read",
    "customers:read",
    "crm:read",
    "crm:write",
    "orders:read",
    "products:read",
  ],
  CONTENT_MANAGER: [
    "dashboard:read",
    "products:read",
    "content:read",
    "content:write",
  ],
  CUSTOMER_SUPPORT_EXECUTIVE: [
    "dashboard:read",
    "orders:read",
    "orders:write",
    "customers:read",
    "customers:write",
    "crm:read",
    "crm:write",
    "products:read",
  ],
  CUSTOMER: ["products:read", "account:read", "orders:own", "reviews:write"],
};

const staffDefinitions = [
  {
    name: "Aarav Mehta",
    email: "admin@aurelia.test",
    phone: "+91 98765 40001",
    role: "SUPER_ADMIN",
  },
  {
    name: "Ishita Kapoor",
    email: "manager@aurelia.test",
    phone: "+91 98765 40002",
    role: "STORE_MANAGER",
  },
  {
    name: "Rohan Malhotra",
    email: "products@aurelia.test",
    phone: "+91 98765 40003",
    role: "PRODUCT_MANAGER",
  },
  {
    name: "Mira Khanna",
    email: "inventory@aurelia.test",
    phone: "+91 98765 40004",
    role: "INVENTORY_MANAGER",
  },
  {
    name: "Kabir Sethi",
    email: "sales@aurelia.test",
    phone: "+91 98765 40005",
    role: "SALES_EXECUTIVE",
  },
  {
    name: "Ananya Rao",
    email: "crm@aurelia.test",
    phone: "+91 98765 40006",
    role: "CRM_EXECUTIVE",
  },
  {
    name: "Devika Bose",
    email: "content@aurelia.test",
    phone: "+91 98765 40007",
    role: "CONTENT_MANAGER",
  },
  {
    name: "Arjun Nair",
    email: "support@aurelia.test",
    phone: "+91 98765 40008",
    role: "CUSTOMER_SUPPORT_EXECUTIVE",
  },
] as const;

const customerNames = [
  "Olivia Morgan",
  "Aarav Sharma",
  "Priya Iyer",
  "Noah Bennett",
  "Diya Chawla",
  "Ishaan Verma",
  "Maya Srinivasan",
  "Arjun Patel",
  "Sofia Williams",
  "Kabir Anand",
  "Anika Desai",
  "Reyansh Gupta",
  "Meera Reddy",
  "Ethan Clarke",
  "Zara Khan",
  "Vivaan Joshi",
  "Aisha Thomas",
  "Aditya Menon",
  "Isabella Martin",
  "Saanvi Kulkarni",
  "Riya Mukherjee",
  "Lucas Wilson",
  "Kavya Bhatia",
  "Neil Fernandes",
  "Tara Nambiar",
  "Rehan Siddiqui",
  "Pia Chatterjee",
  "Dhruv Saxena",
  "Amara D'Souza",
  "Vihaan Das",
];

const addressBook = [
  {
    line1: "14, Hauz Khas Village",
    line2: "Near the old water tank",
    city: "New Delhi",
    state: "Delhi",
    postalCode: "110016",
  },
  {
    line1: "28, Indiranagar 12th Main",
    line2: "Above the corner bakery",
    city: "Bengaluru",
    state: "Karnataka",
    postalCode: "560038",
  },
  {
    line1: "6, Pali Hill Road",
    line2: "Bandra West",
    city: "Mumbai",
    state: "Maharashtra",
    postalCode: "400050",
  },
  {
    line1: "31, Boat Club Road",
    line2: "Opposite the riverside gardens",
    city: "Pune",
    state: "Maharashtra",
    postalCode: "411001",
  },
  {
    line1: "9, Jubilee Hills Road No. 36",
    line2: "Near the park entrance",
    city: "Hyderabad",
    state: "Telangana",
    postalCode: "500033",
  },
  {
    line1: "17, Alwarpet Street",
    line2: "Teynampet",
    city: "Chennai",
    state: "Tamil Nadu",
    postalCode: "600018",
  },
  {
    line1: "42, Southern Avenue",
    line2: "Lake Market",
    city: "Kolkata",
    state: "West Bengal",
    postalCode: "700029",
  },
  {
    line1: "5, C-Scheme, Ashok Marg",
    line2: "Near Central Park",
    city: "Jaipur",
    state: "Rajasthan",
    postalCode: "302001",
  },
  {
    line1: "22, Law Garden Road",
    line2: "Ellisbridge",
    city: "Ahmedabad",
    state: "Gujarat",
    postalCode: "380006",
  },
  {
    line1: "8, Vesu Main Road",
    line2: "Opposite the community garden",
    city: "Surat",
    state: "Gujarat",
    postalCode: "395007",
  },
  {
    line1: "19, Banjara Hills Road No. 2",
    line2: "Near the old post office",
    city: "Hyderabad",
    state: "Telangana",
    postalCode: "500034",
  },
  {
    line1: "3, Civil Lines",
    line2: "Near the heritage museum",
    city: "Lucknow",
    state: "Uttar Pradesh",
    postalCode: "226001",
  },
];

const categoryDefinitions = [
  {
    name: "Antique Furniture",
    slug: "antique-furniture",
    description: "Cabinets, tables, seating and storied furniture.",
  },
  {
    name: "Lighting",
    slug: "lighting",
    description: "Period lamps, chandeliers and architectural lighting.",
  },
  {
    name: "Art & Paintings",
    slug: "art-paintings",
    description: "Original paintings, prints and works on paper.",
  },
  {
    name: "Sculptures",
    slug: "sculptures",
    description: "Carved, cast and modelled decorative sculpture.",
  },
  {
    name: "Clocks & Timepieces",
    slug: "clocks-timepieces",
    description: "Mechanical clocks and collectible timepieces.",
  },
  {
    name: "Ceramics & Porcelain",
    slug: "ceramics-porcelain",
    description: "Hand-thrown ceramics, porcelain and studio pottery.",
  },
  {
    name: "Silver & Metalware",
    slug: "silver-metalware",
    description: "Silver, brass and other finely worked metal objects.",
  },
  {
    name: "Textiles & Rugs",
    slug: "textiles-rugs",
    description: "Vintage textiles, tapestries and hand-knotted rugs.",
  },
  {
    name: "Books & Manuscripts",
    slug: "books-manuscripts",
    description: "Rare books, maps, letters and archival paper.",
  },
  {
    name: "Jewellery",
    slug: "jewellery",
    description: "Period and estate jewellery with considered provenance.",
  },
  {
    name: "Decorative Objects",
    slug: "decorative-objects",
    description: "Small objects, curiosities and collector's pieces.",
  },
  {
    name: "Architectural Salvage",
    slug: "architectural-salvage",
    description: "Recovered architectural details and antique fittings.",
  },
] as const;

const collectionDefinitions = [
  {
    name: "The Regency Edit",
    slug: "regency-edit",
    description:
      "Elegant forms and fine craftsmanship from the Regency period.",
  },
  {
    name: "Art Deco Icons",
    slug: "art-deco-icons",
    description:
      "Confident geometry, rich materials and streamlined silhouettes.",
  },
  {
    name: "Victorian Grandeur",
    slug: "victorian-grandeur",
    description: "Layered ornament and expressive Victorian-era objects.",
  },
  {
    name: "Mid-Century Modern",
    slug: "mid-century-modern",
    description: "Clean lines and enduring modernist design.",
  },
  {
    name: "European Provenance",
    slug: "european-provenance",
    description: "Collected European pieces with a strong sense of place.",
  },
  {
    name: "Indian Heritage",
    slug: "indian-heritage",
    description: "Objects shaped by India's regional craft traditions.",
  },
  {
    name: "The Gilded Age",
    slug: "gilded-age",
    description: "Decorative highlights with a little theatrical sparkle.",
  },
  {
    name: "The Collector's Cabinet",
    slug: "collectors-cabinet",
    description: "Rare, curious and conversation-starting finds.",
  },
  {
    name: "Objects with Patina",
    slug: "objects-with-patina",
    description: "Beautifully lived-in pieces whose surfaces tell a story.",
  },
  {
    name: "Small Treasures",
    slug: "small-treasures",
    description: "Thoughtful antique accents for shelves, desks and gifting.",
  },
] as const;

const productNames = [
  "George III Mahogany Campaign Chest",
  "Regency Rosewood Writing Table",
  "Victorian Walnut Hall Bench",
  "Edwardian Inlaid Display Cabinet",
  "French Provincial Oak Farmhouse Table",
  "Art Deco Opaline Glass Pendant",
  "Brass and Alabaster Library Lamp",
  "Murano-Style Venetian Chandelier",
  "Pair of 1930s Enamel Sconces",
  "Colonial Teak and Brass Lantern",
  "Bengal School Watercolour Landscape",
  "French Impressionist Floral Study",
  "Mughal Garden Miniature Painting",
  "19th-Century Botanical Lithograph",
  "Old Delhi Bazaar Street Scene",
  "Carved Sandstone Temple Guardian",
  "Bronze Dancing Nataraja Figure",
  "Italian Grand Tour Marble Bust",
  "Terracotta Horse from Rajasthan",
  "Art Nouveau Bronze Heron Sculpture",
  "Mahogany Longcase Clock with Brass Dial",
  "French Gilt-Bronze Mantel Clock",
  "Junghans Art Deco Desk Clock",
  "Carved Rosewood Cased Wall Clock",
  "Silver Pocket Watch with Enamel Dial",
  "Blue-and-White Delft Ginger Jar",
  "Meissen Floral Porcelain Bowl",
  "Studio Pottery Stoneware Vase",
  "Kashmiri Papier-Mache Bowl",
  "Wedgwood Jasperware Table Urn",
  "Victorian Silver Plated Tea Service",
  "Repoussé Brass Temple Tray",
  "Colonial Silver Cigar Box",
  "Pair of Arts and Crafts Candlesticks",
  "Engraved Persian Copper Ewer",
  "Hand-Knotted Heriz Wool Runner",
  "Kashan Floral Medallion Rug",
  "Vintage Benaras Brocade Panel",
  "Hand-Printed Rajasthan Dhurrie",
  "French Aubusson Tapestry Fragment",
  "Antique Atlas of the Indian Ocean",
  "First Edition Garden Essays",
  "Persian Calligraphy Folio Leaf",
  "Hand-Coloured Survey Map of Delhi",
  "Leather-Bound Botanical Reference",
  "Art Deco Onyx and Gold Brooch",
  "Victorian Garnet Cluster Pendant",
  "Kundan Polki Bridal Necklace",
  "Edwardian Seed-Pearl Earrings",
  "Carved Jade and Silver Snuff Box",
];

const periods = [
  "Late 18th century",
  "Early 19th century",
  "Mid-19th century",
  "Late 19th century",
  "Early 20th century",
  "1920s",
  "1930s",
  "1940s",
  "1950s",
  "c. 1880",
];
const materials = [
  "Mahogany and brass",
  "Rosewood with satinwood inlay",
  "Hand-carved walnut",
  "Gilt bronze and glass",
  "Solid teak",
  "Opaline glass and patinated brass",
  "Hand-painted porcelain",
  "Cast bronze",
  "Wool and natural dyes",
  "Sterling silver",
  "Terracotta",
  "Marble",
  "Copper with chased details",
  "Silk brocade",
  "Handmade paper and pigment",
];
const origins = [
  "England",
  "France",
  "Rajasthan, India",
  "Bengal, India",
  "Venice, Italy",
  "Jaipur, India",
  "Persia",
  "Germany",
  "Kashmir, India",
  "The Deccan, India",
];
const dimensions = [
  "W 92 × D 48 × H 104 cm",
  "W 76 × D 42 × H 71 cm",
  "H 38 cm; base 14 cm",
  "W 64 × H 88 cm",
  "W 124 × D 72 × H 76 cm",
  "H 52 cm; shade 28 cm",
  "W 35 × D 28 × H 18 cm",
  "W 118 × H 82 cm",
];
const imageUrls = [
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1598300056393-4aac492f4344?auto=format&fit=crop&w=1400&q=85",
];
const productPrices = [
  185000, 96500, 72500, 142000, 88000, 46500, 38500, 215000, 29500, 54000,
  98000, 112000, 138000, 24000, 86500, 79500, 62500, 168000, 31500, 146000,
  124000, 132000, 29500, 68500, 78000, 26000, 48500, 22000, 14500, 37500, 56000,
  18500, 89500, 42000, 26500, 74000, 96500, 34500, 18500, 128000, 43500, 26500,
  82500, 38500, 18500, 36500, 48000, 162000, 54000, 21500,
];

const blogCategoryDefinitions = [
  { name: "Collecting Notes", slug: "collecting-notes" },
  { name: "Care & Conservation", slug: "care-conservation" },
  { name: "Design History", slug: "design-history" },
  { name: "Behind the Find", slug: "behind-the-find" },
  { name: "Indian Craft", slug: "indian-craft" },
] as const;

const blogTitles = [
  "How to Read the Quiet Clues in an Antique Hallmark",
  "A Gentle Guide to Caring for Old Wood",
  "The Long Journey of the Campaign Chest",
  "Why Patina Matters: Beauty Beyond the Polish",
  "Collecting Indian Miniature Paintings with Confidence",
  "A Room Built Around One Remarkable Object",
  "The Story in a Hand-Knotted Rug",
  "From Workshop to Heirloom: The Making of Blue Pottery",
  "Five Questions to Ask Before Buying a Vintage Clock",
  "Inside the Aurelia Finds Room: A Jaipur Brass Ewer",
];

const couponDefinitions = [
  {
    code: "WELCOME10",
    description: "A welcome saving for a first Aurelia find.",
    type: CouponType.PERCENTAGE,
    value: 10,
    minOrderAmount: 20000,
    maxDiscount: 15000,
    usageLimit: 250,
    active: true,
    expiresIn: 180,
  },
  {
    code: "HEIRLOOM15",
    description: "A considered saving on selected heirloom pieces.",
    type: CouponType.PERCENTAGE,
    value: 15,
    minOrderAmount: 50000,
    maxDiscount: 25000,
    usageLimit: 100,
    active: true,
    expiresIn: 120,
  },
  {
    code: "STUDIO5000",
    description: "A fixed saving on a curated purchase.",
    type: CouponType.FIXED,
    value: 5000,
    minOrderAmount: 40000,
    maxDiscount: null,
    usageLimit: 80,
    active: true,
    expiresIn: 100,
  },
  {
    code: "COLLECTOR20",
    description: "A collector's private 20 percent offer.",
    type: CouponType.PERCENTAGE,
    value: 20,
    minOrderAmount: 90000,
    maxDiscount: 30000,
    usageLimit: 40,
    active: true,
    expiresIn: 90,
  },
  {
    code: "SMALLTREASURE",
    description: "A little something for a small treasure.",
    type: CouponType.FIXED,
    value: 1500,
    minOrderAmount: 10000,
    maxDiscount: null,
    usageLimit: 150,
    active: true,
    expiresIn: 75,
  },
  {
    code: "FESTIVE12",
    description: "Seasonal appreciation for our collectors.",
    type: CouponType.PERCENTAGE,
    value: 12,
    minOrderAmount: 30000,
    maxDiscount: 18000,
    usageLimit: 90,
    active: true,
    expiresIn: 60,
  },
  {
    code: "SPRINGARCHIVE",
    description: "An expired archive event coupon.",
    type: CouponType.PERCENTAGE,
    value: 8,
    minOrderAmount: 15000,
    maxDiscount: 8000,
    usageLimit: 75,
    active: false,
    expiresIn: -20,
  },
  {
    code: "OLDTOWN2500",
    description: "A retired fixed-value offer.",
    type: CouponType.FIXED,
    value: 2500,
    minOrderAmount: 20000,
    maxDiscount: null,
    usageLimit: 60,
    active: false,
    expiresIn: -12,
  },
  {
    code: "PATRINA5",
    description: "A past offer for objects with patina.",
    type: CouponType.PERCENTAGE,
    value: 5,
    minOrderAmount: 10000,
    maxDiscount: 5000,
    usageLimit: 200,
    active: false,
    expiresIn: -7,
  },
  {
    code: "DELHIFOUNDERS",
    description: "A one-time founding collectors' offer.",
    type: CouponType.FIXED,
    value: 10000,
    minOrderAmount: 80000,
    maxDiscount: null,
    usageLimit: 25,
    active: true,
    expiresIn: 45,
  },
  {
    code: "ARTDECO25",
    description: "A limited Art Deco collection offer.",
    type: CouponType.PERCENTAGE,
    value: 25,
    minOrderAmount: 100000,
    maxDiscount: 40000,
    usageLimit: 20,
    active: true,
    expiresIn: 35,
  },
  {
    code: "ARCHIVEGIFT",
    description: "A retired appreciation coupon.",
    type: CouponType.FIXED,
    value: 1000,
    minOrderAmount: 8000,
    maxDiscount: null,
    usageLimit: 100,
    active: false,
    expiresIn: -3,
  },
];

const reviewCopy = [
  [
    5,
    "A beautiful, honest piece",
    "The patina is even lovelier in person. It arrived carefully packed, with a thoughtful note about its history.",
  ],
  [
    4,
    "Exactly the right character",
    "A wonderfully made object with the small signs of age I was hoping for. The team answered all my questions.",
  ],
  [
    5,
    "A new family favourite",
    "It has found a place in our home immediately. The detailing and finish are exceptional.",
  ],
  [
    3,
    "Good, with a little wear",
    "The piece is charming and as described. I would have appreciated one more close-up of the back.",
  ],
  [
    5,
    "A thoughtful purchase",
    "Beautifully wrapped and delivered on time. The provenance card was a lovely touch.",
  ],
] as const;

async function main() {
  console.info("\nAurelia Antiques demo seed: starting (safe to re-run).\n");
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const roles = new Map<string, { id: string; name: string }>();
  const permissions = new Map<string, { id: string }>();

  for (const role of roleDefinitions) {
    const record = await prisma.role.upsert({
      where: { code: role.code },
      update: { name: role.name, description: role.description },
      create: role,
    });
    roles.set(role.code, record);
  }

  for (const [code, name] of permissionDefinitions) {
    const record = await prisma.permission.upsert({
      where: { code },
      update: { name },
      create: { code, name },
    });
    permissions.set(code, record);
  }

  for (const [roleCode, permissionCodes] of Object.entries(
    rolePermissionCodes,
  )) {
    const role = roles.get(roleCode)!;
    for (const permissionCode of permissionCodes) {
      const permission = permissions.get(permissionCode)!;
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: { roleId: role.id, permissionId: permission.id },
        },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }
  }

  const staff = new Map<string, { id: string; name: string; email: string }>();
  for (const definition of staffDefinitions) {
    const role = roles.get(definition.role)!;
    const user = await prisma.user.upsert({
      where: { email: definition.email },
      update: {
        name: definition.name,
        phone: definition.phone,
        passwordHash,
        status: UserStatus.ACTIVE,
        roleId: role.id,
      },
      create: {
        name: definition.name,
        email: definition.email,
        phone: definition.phone,
        passwordHash,
        status: UserStatus.ACTIVE,
        roleId: role.id,
      },
    });
    staff.set(definition.role, user);
  }

  const customers: Array<{
    id: string;
    name: string;
    email: string;
    phone: string;
    address: (typeof addressBook)[number];
  }> = [];
  const customerRole = roles.get("CUSTOMER")!;
  for (let i = 0; i < customerNames.length; i += 1) {
    const name = customerNames[i];
    const firstName = name.split(" ")[0];
    const lastName = name.split(" ").slice(1).join(" ");
    const email = `${slugify(name).replace(/-/g, ".")}${String(i + 1).padStart(2, "0")}@example.test`;
    const phone = `+91 98${String(76543000 + i).slice(-8)}`;
    const user = await prisma.user.upsert({
      where: { email },
      update: {
        name,
        phone,
        passwordHash,
        status: UserStatus.ACTIVE,
        roleId: customerRole.id,
      },
      create: {
        name,
        email,
        phone,
        passwordHash,
        status: UserStatus.ACTIVE,
        roleId: customerRole.id,
      },
    });
    const address = addressBook[i % addressBook.length];
    await prisma.address.upsert({
      where: { userId_label: { userId: user.id, label: "Home" } },
      update: {
        firstName,
        lastName,
        phone,
        ...address,
        country: "India",
        isDefault: true,
      },
      create: {
        userId: user.id,
        label: "Home",
        firstName,
        lastName,
        phone,
        ...address,
        country: "India",
        isDefault: true,
      },
    });
    customers.push({ id: user.id, name, email, phone, address });
  }

  const categories = new Map<string, { id: string; name: string }>();
  for (const definition of categoryDefinitions) {
    const category = await prisma.category.upsert({
      where: { slug: definition.slug },
      update: { name: definition.name, description: definition.description },
      create: definition,
    });
    categories.set(definition.slug, category);
  }

  const collections = new Map<string, { id: string; name: string }>();
  for (const definition of collectionDefinitions) {
    const collection = await prisma.collection.upsert({
      where: { slug: definition.slug },
      update: { name: definition.name, description: definition.description },
      create: definition,
    });
    collections.set(definition.slug, collection);
  }

  const productCategorySlugs = categoryDefinitions.map(
    (category) => category.slug,
  );
  const collectionSlugs = collectionDefinitions.map(
    (collection) => collection.slug,
  );
  const products: Array<{
    id: string;
    name: string;
    slug: string;
    sku: string;
    price: number;
    status: ProductStatus;
    stock: number;
  }> = [];
  for (let i = 0; i < productNames.length; i += 1) {
    const name = productNames[i];
    const slug = slugify(name);
    const sku = `AUR-${String(i + 1).padStart(4, "0")}`;
    const categorySlug = productCategorySlugs[i % productCategorySlugs.length];
    const category = categories.get(categorySlug)!;
    const era = periods[i % periods.length];
    const material = materials[(i * 3) % materials.length];
    const origin = origins[(i * 7) % origins.length];
    const price = productPrices[i];
    const status: ProductStatus =
      i % 17 === 0
        ? ProductStatus.ARCHIVED
        : i % 13 === 0
          ? ProductStatus.DRAFT
          : i % 11 === 0
            ? ProductStatus.OUT_OF_STOCK
            : ProductStatus.ACTIVE;
    const stock = status === ProductStatus.OUT_OF_STOCK ? 0 : ((i * 7) % 8) + 1;
    const selectedCollections = Array.from(
      new Set([
        collectionSlugs[i % collectionSlugs.length],
        collectionSlugs[(i * 3 + 4) % collectionSlugs.length],
      ]),
    );
    const shortDescription = `A singular ${era.toLowerCase()} find, selected for its craftsmanship and quietly distinctive character.`;
    const description = `${name} is an individually sourced antique from ${origin}. Dating to ${era.toLowerCase()}, this piece is made in ${material.toLowerCase()} and retains the honest surface character of a well-kept historic object. It has been inspected by our specialists, photographed in natural light and prepared for a new home. As with all genuine antiques, small variations and signs of age are part of its history.`;
    const specifications = {
      period: era,
      material,
      origin,
      dimensions: dimensions[(i * 5) % dimensions.length],
      condition: [
        "Very good antique condition",
        "Good vintage condition with age-related wear",
        "Professionally conserved; ready to display",
      ][i % 3],
      provenance: `Aurelia collection acquisition ${year}-${String(i + 1).padStart(3, "0")}`,
    };
    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        name,
        sku,
        shortDescription,
        description,
        price: money(price),
        compareAtPrice: i % 4 === 0 ? money(price * 1.15) : null,
        currency: "INR",
        status,
        condition: specifications.condition,
        era,
        origin,
        material,
        dimensions: specifications.dimensions,
        imageUrl: imageUrls[i % imageUrls.length],
        featured: i % 7 === 0,
        specifications,
        metadata: {
          handInspected: true,
          provenanceRef: `AR-${year}-${String(i + 1).padStart(4, "0")}`,
          care: "Keep away from direct sunlight and excess moisture.",
        },
        categoryId: category.id,
        collections: {
          set: selectedCollections.map((collectionSlug) => ({
            slug: collectionSlug,
          })),
        },
      },
      create: {
        name,
        slug,
        sku,
        shortDescription,
        description,
        price: money(price),
        compareAtPrice: i % 4 === 0 ? money(price * 1.15) : null,
        currency: "INR",
        status,
        condition: specifications.condition,
        era,
        origin,
        material,
        dimensions: specifications.dimensions,
        imageUrl: imageUrls[i % imageUrls.length],
        featured: i % 7 === 0,
        specifications,
        metadata: {
          handInspected: true,
          provenanceRef: `AR-${year}-${String(i + 1).padStart(4, "0")}`,
          care: "Keep away from direct sunlight and excess moisture.",
        },
        categoryId: category.id,
        collections: {
          connect: selectedCollections.map((collectionSlug) => ({
            slug: collectionSlug,
          })),
        },
      },
    });
    const inventory = await prisma.inventory.upsert({
      where: { productId: product.id },
      update: {
        quantity: stock,
        reserved: 0,
        reorderLevel: 2 + (i % 3),
        location: ["Delhi showroom", "Jaipur studio", "Mumbai vault"][i % 3],
      },
      create: {
        productId: product.id,
        quantity: stock,
        reserved: 0,
        reorderLevel: 2 + (i % 3),
        location: ["Delhi showroom", "Jaipur studio", "Mumbai vault"][i % 3],
      },
    });
    await prisma.inventoryMovement.upsert({
      where: { reference: `SEED-OPENING-${sku}` },
      update: {
        inventoryId: inventory.id,
        type: InventoryMovementType.OPENING,
        quantity: stock,
        note: "Demo opening stock balance",
        actorId: staff.get("INVENTORY_MANAGER")!.id,
      },
      create: {
        inventoryId: inventory.id,
        type: InventoryMovementType.OPENING,
        quantity: stock,
        note: "Demo opening stock balance",
        reference: `SEED-OPENING-${sku}`,
        actorId: staff.get("INVENTORY_MANAGER")!.id,
      },
    });
    products.push({ id: product.id, name, slug, sku, price, status, stock });
  }

  const couponRecords = new Map<
    string,
    {
      id: string;
      type: CouponType;
      value: number;
      minOrderAmount: number | null;
      maxDiscount: number | null;
      active: boolean;
    }
  >();
  for (const definition of couponDefinitions) {
    const startsAt = daysFromNow(definition.active ? -14 : -120);
    const expiresAt = daysFromNow(definition.expiresIn);
    const coupon = await prisma.coupon.upsert({
      where: { code: definition.code },
      update: {
        description: definition.description,
        type: definition.type,
        value: money(definition.value),
        minOrderAmount:
          definition.minOrderAmount === null
            ? null
            : money(definition.minOrderAmount),
        maxDiscount:
          definition.maxDiscount === null
            ? null
            : money(definition.maxDiscount),
        usageLimit: definition.usageLimit,
        startsAt,
        expiresAt,
        isActive: definition.active,
      },
      create: {
        code: definition.code,
        description: definition.description,
        type: definition.type,
        value: money(definition.value),
        minOrderAmount:
          definition.minOrderAmount === null
            ? null
            : money(definition.minOrderAmount),
        maxDiscount:
          definition.maxDiscount === null
            ? null
            : money(definition.maxDiscount),
        usageLimit: definition.usageLimit,
        startsAt,
        expiresAt,
        isActive: definition.active,
        usageCount: 0,
      },
    });
    couponRecords.set(definition.code, {
      id: coupon.id,
      type: definition.type,
      value: definition.value,
      minOrderAmount: definition.minOrderAmount,
      maxDiscount: definition.maxDiscount,
      active: definition.active,
    });
  }

  const orderStatuses: OrderStatus[] = [
    OrderStatus.DELIVERED,
    OrderStatus.DELIVERED,
    OrderStatus.SHIPPED,
    OrderStatus.PROCESSING,
    OrderStatus.CONFIRMED,
    OrderStatus.PENDING,
    OrderStatus.CANCELLED,
    OrderStatus.REFUNDED,
  ];
  const paymentMethods: PaymentMethod[] = [
    PaymentMethod.CARD,
    PaymentMethod.BANK_TRANSFER,
    PaymentMethod.CASH_ON_DELIVERY,
  ];
  const couponsUsed = new Map<string, number>();
  const orderIds: string[] = [];
  for (let i = 0; i < 40; i += 1) {
    const orderNumber = `AUR-${year}-${String(1001 + i).padStart(5, "0")}`;
    const customer = customers[i % customers.length];
    const address = customer.address;
    const chosenIndexes: number[] = [];
    for (const candidate of [
      i % products.length,
      (i * 7 + 11) % products.length,
      (i * 13 + 19) % products.length,
    ]) {
      if (!chosenIndexes.includes(candidate)) chosenIndexes.push(candidate);
    }
    const orderProductRows = chosenIndexes
      .slice(0, (i % 3) + 1)
      .map((productIndex, lineIndex) => ({
        product: products[productIndex],
        quantity: 1 + ((i + lineIndex) % 2),
      }));
    const subtotalNumber = orderProductRows.reduce(
      (sum, row) => sum + row.product.price * row.quantity,
      0,
    );
    const couponDefinition =
      i % 4 === 0 ? couponDefinitions[(i / 4) % 6] : null;
    const coupon = couponDefinition
      ? couponRecords.get(couponDefinition.code)!
      : null;
    let discountNumber = 0;
    if (
      coupon &&
      coupon.active &&
      (!coupon.minOrderAmount || subtotalNumber >= coupon.minOrderAmount)
    ) {
      discountNumber =
        coupon.type === CouponType.PERCENTAGE
          ? (subtotalNumber * coupon.value) / 100
          : coupon.value;
      if (coupon.maxDiscount !== null)
        discountNumber = Math.min(discountNumber, coupon.maxDiscount);
      discountNumber = Math.min(
        Math.round(discountNumber * 100) / 100,
        subtotalNumber,
      );
      couponsUsed.set(
        couponDefinition!.code,
        (couponsUsed.get(couponDefinition!.code) ?? 0) + 1,
      );
    }
    const taxable = subtotalNumber - discountNumber;
    const taxNumber = Math.round(taxable * 0.05 * 100) / 100;
    const shippingNumber = subtotalNumber >= 50000 ? 0 : 650;
    const totalNumber = taxable + taxNumber + shippingNumber;
    const status = orderStatuses[i % orderStatuses.length];
    const paymentStatus =
      status === OrderStatus.REFUNDED
        ? PaymentStatus.REFUNDED
        : status === OrderStatus.CANCELLED
          ? PaymentStatus.FAILED
          : status === OrderStatus.PENDING
            ? PaymentStatus.PENDING
            : PaymentStatus.PAID;
    const createdAt = daysFromNow(-(((i * 3) % 150) + 1));
    const order = await prisma.order.upsert({
      where: { orderNumber },
      update: {
        userId: customer.id,
        couponId: coupon?.id ?? null,
        status,
        currency: "INR",
        subtotal: money(subtotalNumber),
        discount: money(discountNumber),
        tax: money(taxNumber),
        shipping: money(shippingNumber),
        total: money(totalNumber),
        shippingName: customer.name,
        shippingPhone: customer.phone,
        shippingLine1: address.line1,
        shippingLine2: address.line2,
        shippingCity: address.city,
        shippingState: address.state,
        shippingPostalCode: address.postalCode,
        shippingCountry: "India",
        billingName: customer.name,
        billingPhone: customer.phone,
        billingLine1: address.line1,
        billingLine2: address.line2,
        billingCity: address.city,
        billingState: address.state,
        billingPostalCode: address.postalCode,
        billingCountry: "India",
        createdAt,
      },
      create: {
        orderNumber,
        userId: customer.id,
        couponId: coupon?.id ?? null,
        status,
        currency: "INR",
        subtotal: money(subtotalNumber),
        discount: money(discountNumber),
        tax: money(taxNumber),
        shipping: money(shippingNumber),
        total: money(totalNumber),
        shippingName: customer.name,
        shippingPhone: customer.phone,
        shippingLine1: address.line1,
        shippingLine2: address.line2,
        shippingCity: address.city,
        shippingState: address.state,
        shippingPostalCode: address.postalCode,
        shippingCountry: "India",
        billingName: customer.name,
        billingPhone: customer.phone,
        billingLine1: address.line1,
        billingLine2: address.line2,
        billingCity: address.city,
        billingState: address.state,
        billingPostalCode: address.postalCode,
        billingCountry: "India",
        createdAt,
      },
    });
    orderIds.push(order.id);
    for (const row of orderProductRows) {
      await prisma.orderItem.upsert({
        where: {
          orderId_productId: { orderId: order.id, productId: row.product.id },
        },
        update: {
          quantity: row.quantity,
          unitPrice: money(row.product.price),
          lineTotal: money(row.product.price * row.quantity),
        },
        create: {
          orderId: order.id,
          productId: row.product.id,
          quantity: row.quantity,
          unitPrice: money(row.product.price),
          lineTotal: money(row.product.price * row.quantity),
        },
      });
    }
    const transactionId =
      paymentStatus === PaymentStatus.PENDING ||
      paymentStatus === PaymentStatus.FAILED
        ? null
        : `DEMO-TXN-${orderNumber}`;
    await prisma.payment.upsert({
      where: { orderId: order.id },
      update: {
        method: paymentMethods[i % paymentMethods.length],
        status: paymentStatus,
        amount: money(totalNumber),
        transactionId,
        paidAt: paymentStatus === PaymentStatus.PAID ? createdAt : null,
      },
      create: {
        orderId: order.id,
        method: paymentMethods[i % paymentMethods.length],
        status: paymentStatus,
        amount: money(totalNumber),
        transactionId,
        paidAt: paymentStatus === PaymentStatus.PAID ? createdAt : null,
      },
    });
  }

  for (const definition of couponDefinitions) {
    const coupon = couponRecords.get(definition.code)!;
    await prisma.coupon.update({
      where: { id: coupon.id },
      data: { usageCount: couponsUsed.get(definition.code) ?? 0 },
    });
  }

  const enquiryStatuses: EnquiryStatus[] = [
    EnquiryStatus.NEW,
    EnquiryStatus.OPEN,
    EnquiryStatus.WAITING_FOR_CUSTOMER,
    EnquiryStatus.RESOLVED,
    EnquiryStatus.CLOSED,
  ];
  const enquirySubjects = [
    "Provenance details for the rosewood table",
    "Could you arrange a viewing in Delhi?",
    "Condition report for the blue-and-white jar",
    "Shipping estimate to Bengaluru",
    "Request for additional clock photographs",
    "Interested in a custom collection appointment",
    "Care advice for an antique textile",
    "Question about the silver tea service",
  ];
  for (let i = 0; i < 25; i += 1) {
    const customer = customers[(i * 5 + 3) % customers.length];
    const assignee = staff.get(
      i % 3 === 0 ? "CUSTOMER_SUPPORT_EXECUTIVE" : "CRM_EXECUTIVE",
    )!;
    const reference = `ENQ-${year}-${String(i + 1).padStart(4, "0")}`;
    const createdAt = daysFromNow(-(((i * 2) % 60) + 1));
    const enquiry = await prisma.enquiry.upsert({
      where: { reference },
      update: {
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        subject: enquirySubjects[i % enquirySubjects.length],
        message: `Hello Aurelia team, I am interested in learning more about this piece and its history. Could you please share any further details and advise on the best next step? Thank you, ${customer.name}.`,
        status: enquiryStatuses[i % enquiryStatuses.length],
        assignedToId: assignee.id,
        followUpAt: daysFromNow(i % 4 === 0 ? -2 : (i % 10) + 1),
        createdAt,
      },
      create: {
        reference,
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        subject: enquirySubjects[i % enquirySubjects.length],
        message: `Hello Aurelia team, I am interested in learning more about this piece and its history. Could you please share any further details and advise on the best next step? Thank you, ${customer.name}.`,
        status: enquiryStatuses[i % enquiryStatuses.length],
        assignedToId: assignee.id,
        followUpAt: daysFromNow(i % 4 === 0 ? -2 : (i % 10) + 1),
        createdAt,
      },
    });
    await prisma.enquiryNote.upsert({
      where: { noteKey: `${reference}-initial-note` },
      update: {
        enquiryId: enquiry.id,
        authorId: assignee.id,
        body: "Initial contact reviewed; verify the item details and follow up with a personal response.",
      },
      create: {
        noteKey: `${reference}-initial-note`,
        enquiryId: enquiry.id,
        authorId: assignee.id,
        body: "Initial contact reviewed; verify the item details and follow up with a personal response.",
        createdAt: daysFromNow(-((i * 2) % 55)),
      },
    });
  }

  const leadStatuses: LeadStatus[] = [
    LeadStatus.NEW,
    LeadStatus.CONTACTED,
    LeadStatus.QUALIFIED,
    LeadStatus.PROPOSAL,
    LeadStatus.WON,
    LeadStatus.LOST,
  ];
  const leadSources = [
    "Website enquiry",
    "Showroom visit",
    "Instagram",
    "Collector referral",
    "Design trade programme",
  ];
  const leadIds: string[] = [];
  for (let i = 0; i < 15; i += 1) {
    const customer = customers[(i * 2 + 1) % customers.length];
    const reference = `LEAD-${year}-${String(i + 1).padStart(4, "0")}`;
    const assignedTo = staff.get(
      i % 2 === 0 ? "CRM_EXECUTIVE" : "SALES_EXECUTIVE",
    )!;
    const lead = await prisma.lead.upsert({
      where: { reference },
      update: {
        customerId: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        company: [
          "Moss & Marrow Interiors",
          "Studio Nila",
          "House of Aster",
          "Independent collector",
          "Saffron & Slate Design",
        ][i % 5],
        source: leadSources[i % leadSources.length],
        status: leadStatuses[i % leadStatuses.length],
        value: money(45000 + i * 18750),
        notes:
          "Prefers a considered, provenance-led recommendation. Follow up with availability and delivery details.",
        assignedToId: assignedTo.id,
        followUpAt: daysFromNow((i % 8) - 2),
      },
      create: {
        reference,
        customerId: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        company: [
          "Moss & Marrow Interiors",
          "Studio Nila",
          "House of Aster",
          "Independent collector",
          "Saffron & Slate Design",
        ][i % 5],
        source: leadSources[i % leadSources.length],
        status: leadStatuses[i % leadStatuses.length],
        value: money(45000 + i * 18750),
        notes:
          "Prefers a considered, provenance-led recommendation. Follow up with availability and delivery details.",
        assignedToId: assignedTo.id,
        followUpAt: daysFromNow((i % 8) - 2),
        createdAt: daysFromNow(-(((i * 4) % 90) + 1)),
      },
    });
    leadIds.push(lead.id);
  }

  const quotationStatuses: QuotationStatus[] = [
    QuotationStatus.SENT,
    QuotationStatus.ACCEPTED,
    QuotationStatus.DRAFT,
    QuotationStatus.REJECTED,
    QuotationStatus.EXPIRED,
  ];
  for (let i = 0; i < 15; i += 1) {
    const customer = customers[(i * 2 + 1) % customers.length];
    const quoteNumber = `QT-${year}-${String(i + 1).padStart(4, "0")}`;
    const quoteStatus = quotationStatuses[i % quotationStatuses.length];
    const selected = [
      products[(i * 3) % products.length],
      products[(i * 3 + 9) % products.length],
    ];
    const subtotal = selected.reduce((sum, product) => sum + product.price, 0);
    const discount = i % 3 === 0 ? Math.round(subtotal * 0.04) : 0;
    const assignedTo = staff.get("SALES_EXECUTIVE")!;
    const expiresAt =
      quoteStatus === QuotationStatus.EXPIRED
        ? daysFromNow(-5)
        : daysFromNow(25 + (i % 15));
    const quotation = await prisma.quotation.upsert({
      where: { quoteNumber },
      update: {
        customerId: customer.id,
        leadId: leadIds[i],
        assignedToId: assignedTo.id,
        status: quoteStatus,
        currency: "INR",
        subtotal: money(subtotal),
        discount: money(discount),
        total: money(subtotal - discount),
        expiresAt,
        notes:
          "Includes insured delivery and a written condition report. Quote is subject to availability until expiry.",
      },
      create: {
        quoteNumber,
        customerId: customer.id,
        leadId: leadIds[i],
        assignedToId: assignedTo.id,
        status: quoteStatus,
        currency: "INR",
        subtotal: money(subtotal),
        discount: money(discount),
        total: money(subtotal - discount),
        expiresAt,
        notes:
          "Includes insured delivery and a written condition report. Quote is subject to availability until expiry.",
        createdAt: daysFromNow(-(i * 5 + 1)),
      },
    });
    for (const product of selected) {
      await prisma.quoteItem.upsert({
        where: {
          quotationId_productId: {
            quotationId: quotation.id,
            productId: product.id,
          },
        },
        update: {
          quantity: 1,
          unitPrice: money(product.price),
          lineTotal: money(product.price),
        },
        create: {
          quotationId: quotation.id,
          productId: product.id,
          quantity: 1,
          unitPrice: money(product.price),
          lineTotal: money(product.price),
        },
      });
    }
  }

  for (let i = 0; i < 20; i += 1) {
    const customer = customers[i];
    const product = products[(i * 2 + 4) % products.length];
    const [rating, title, body] = reviewCopy[i % reviewCopy.length];
    const status =
      i % 5 === 0
        ? ReviewStatus.PENDING
        : i % 9 === 0
          ? ReviewStatus.REJECTED
          : ReviewStatus.APPROVED;
    await prisma.review.upsert({
      where: {
        userId_productId: { userId: customer.id, productId: product.id },
      },
      update: { rating, title, body, status, verifiedPurchase: i % 3 !== 0 },
      create: {
        userId: customer.id,
        productId: product.id,
        rating,
        title,
        body,
        status,
        verifiedPurchase: i % 3 !== 0,
        createdAt: daysFromNow(-(i * 6 + 2)),
      },
    });
  }

  const blogCategories = new Map<string, { id: string }>();
  for (const definition of blogCategoryDefinitions) {
    const category = await prisma.blogCategory.upsert({
      where: { slug: definition.slug },
      update: { name: definition.name },
      create: definition,
    });
    blogCategories.set(definition.slug, category);
  }
  const contentManager = staff.get("CONTENT_MANAGER")!;
  const blogImage = imageUrls[3];
  for (let i = 0; i < blogTitles.length; i += 1) {
    const title = blogTitles[i];
    const slug = slugify(title);
    const status =
      i < 7
        ? BlogStatus.PUBLISHED
        : i === 7
          ? BlogStatus.DRAFT
          : BlogStatus.ARCHIVED;
    const categorySlug =
      blogCategoryDefinitions[i % blogCategoryDefinitions.length].slug;
    const content = `${title}\n\nAntiques reward a slower kind of looking. Begin with the materials, construction and signs of use; compare those details with the period and place attributed to the object. A good piece does not need to be pristine. Its honest wear, repairs and carefully recorded provenance are part of the story.\n\nAt Aurelia, every object is reviewed by a specialist and described with the details a collector needs to make an informed decision. Ask questions, request additional photographs and choose conservation that respects the original surface.\n\nThe best finds are the ones that continue to feel at home long after the first day.`;
    await prisma.blogPost.upsert({
      where: { slug },
      update: {
        title,
        excerpt: `${title}. A practical Aurelia guide to provenance, materials and collecting with confidence.`,
        content,
        featuredImage: blogImage,
        status,
        publishedAt:
          status === BlogStatus.PUBLISHED ? daysFromNow(-(i * 9 + 2)) : null,
        authorId: contentManager.id,
        categoryId: blogCategories.get(categorySlug)!.id,
      },
      create: {
        title,
        slug,
        excerpt: `${title}. A practical Aurelia guide to provenance, materials and collecting with confidence.`,
        content,
        featuredImage: blogImage,
        status,
        publishedAt:
          status === BlogStatus.PUBLISHED ? daysFromNow(-(i * 9 + 2)) : null,
        authorId: contentManager.id,
        categoryId: blogCategories.get(categorySlug)!.id,
        createdAt: daysFromNow(-(i * 9 + 3)),
      },
    });
  }

  const settings: Array<[string, Prisma.InputJsonValue]> = [
    ["store.name", "Aurelia Antiques"],
    ["store.currency", "INR"],
    ["store.supportEmail", "hello@aurelia.test"],
    ["store.shipping.freeThreshold", 50000],
    ["store.shipping.flatRate", 650],
    ["store.tax.defaultRate", 0.05],
    [
      "store.address",
      {
        line1: "12, Sunder Nagar Market",
        city: "New Delhi",
        state: "Delhi",
        postalCode: "110003",
        country: "India",
      },
    ],
  ];
  for (const [key, value] of settings) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  for (let i = 0; i < staffDefinitions.length; i += 1) {
    const member = staff.get(staffDefinitions[i].role)!;
    const dedupeKey = `seed-welcome-${member.id}`;
    await prisma.notification.upsert({
      where: { dedupeKey },
      update: {
        userId: member.id,
        title: "Welcome to Aurelia",
        body: "Your demo workspace is ready. Review your role permissions and follow-up queue.",
      },
      create: {
        userId: member.id,
        dedupeKey,
        title: "Welcome to Aurelia",
        body: "Your demo workspace is ready. Review your role permissions and follow-up queue.",
      },
    });
  }

  const activityDefinitions = [
    [
      "seed:catalog",
      "seeded",
      "Catalog",
      "50 antique product records and their stock balances are ready.",
    ],
    [
      "seed:orders",
      "seeded",
      "Order",
      "40 interconnected demo orders and payment records are ready.",
    ],
    [
      "seed:crm",
      "seeded",
      "CRM",
      "Demo enquiries, leads and quotations are ready for follow-up.",
    ],
    [
      "seed:content",
      "seeded",
      "BlogPost",
      "Editorial demo content has been prepared.",
    ],
  ] as const;
  for (const [eventKey, action, entityType, message] of activityDefinitions) {
    await prisma.activityLog.upsert({
      where: { eventKey },
      update: {
        actorId: staff.get("SUPER_ADMIN")!.id,
        action,
        entityType,
        details: { message },
      },
      create: {
        eventKey,
        actorId: staff.get("SUPER_ADMIN")!.id,
        action,
        entityType,
        details: { message },
      },
    });
  }

  const [
    staffCount,
    customerCount,
    productCount,
    categoryCount,
    collectionCount,
    orderCount,
    enquiryCount,
    leadCount,
    quotationCount,
    reviewCount,
    couponCount,
    blogCount,
  ] = await Promise.all([
    prisma.user.count({ where: { role: { code: { not: "CUSTOMER" } } } }),
    prisma.user.count({ where: { role: { code: "CUSTOMER" } } }),
    prisma.product.count(),
    prisma.category.count(),
    prisma.collection.count(),
    prisma.order.count(),
    prisma.enquiry.count(),
    prisma.lead.count(),
    prisma.quotation.count(),
    prisma.review.count(),
    prisma.coupon.count(),
    prisma.blogPost.count(),
  ]);

  console.info("Seed complete. Records present after this run:");
  console.info(`  Staff accounts: ${staffCount} (8 demo staff roles)`);
  console.info(`  Customers: ${customerCount}`);
  console.info(
    `  Products: ${productCount} | Categories: ${categoryCount} | Collections: ${collectionCount}`,
  );
  console.info(
    `  Orders: ${orderCount} | Enquiries: ${enquiryCount} | Leads: ${leadCount} | Quotations: ${quotationCount}`,
  );
  console.info(
    `  Reviews: ${reviewCount} | Coupons: ${couponCount} | Blog posts: ${blogCount}`,
  );
  console.info(
    "  Inventory, order items, payments, addresses, permissions, notes, notifications, activity logs and settings are also seeded.",
  );
  console.info(
    "  Demo password for all seeded staff and customer accounts: AureliaDemo!2026\n",
  );
}

main()
  .catch((error: unknown) => {
    console.error("Aurelia Antiques demo seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
