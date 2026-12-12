import fs from "fs";
import path from "path";

export interface Product {
  id: number;
  sku?: string;
  slug: string;
  name: string;
  category: string;
  subcategory?: string;
  price: number;
  unit: string;
  description: string;
  caption?: string;
  image_filename?: string;
  seller?: string;
  stock: number;
}

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  id: number;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  items: OrderItem[];
  total: number;
  status: "جديد" | "قيد التجهيز" | "تم الشحن" | "مكتمل";
  createdAt: string;
}

export interface UserAccount {
  id: number;
  name: string;
  phone: string;
  password: string;
  governorate: string;
  role: string;
  avatar?: string;
  cover?: string;
  bio?: string;
  followers?: string[];
  following?: string[];
  createdAt: string;
}

export interface CommunityPost {
  id: number;
  author: string;
  authorAvatar?: string;
  role: string;
  crop: string;
  title: string;
  content: string;
  image?: string;
  images?: string[];
  likes?: number;
  reactions?: { like: number; helpful: number; love: number };
  taggedProduct?: {
    id: number;
    slug: string;
    name: string;
    price: number;
    sku?: string;
    image_filename?: string;
  };
  reported?: boolean;
  sharedFrom?: {
    author: string;
    authorAvatar?: string;
    content: string;
    createdAt: string;
    images?: string[];
  };
  replies: {
    id: number;
    author: string;
    authorAvatar?: string;
    text: string;
    createdAt: string;
  }[];
  createdAt: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  governorate: string;
  address: string;
  crop: string;
  farmArea: string;
  stage: "عميل محتمل" | "تم التواصل" | "مهتم بعرض" | "عميل فعلي" | "عميل VIP";
  notes: string;
  nextFollowUp: string;
  createdAt: string;
}

export interface PageViewEvent {
  path: string;
  visitorId: string;
  timestamp: number;
}

export interface DirectMessage {
  id: number;
  from: string;
  to: string;
  text: string;
  read?: boolean;
  createdAt: string;
}

export interface Story {
  id: number;
  author: string;
  authorAvatar?: string;
  image: string;
  caption?: string;
  createdAt: string;
  expiresAt: number;
}

export interface Reel {
  id: number;
  author: string;
  authorAvatar?: string;
  crop: string;
  caption: string;
  videoUrl: string;
  likes: number;
  comments?: { id: number; author: string; text: string; createdAt: string }[];
  createdAt: string;
}

export interface Review {
  id: number;
  productId: number;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ReportItem {
  id: number;
  targetType: "post" | "user" | "reel" | "product";
  targetId: string;
  targetTitle: string;
  reporter: string;
  reason: string;
  status: "pending" | "resolved" | "dismissed";
  createdAt: string;
}

interface Database {
  products: Product[];
  orders: Order[];
  posts: CommunityPost[];
  customers?: Customer[];
  analytics?: PageViewEvent[];
  users?: UserAccount[];
  messages?: DirectMessage[];
  stories?: Story[];
  reels?: Reel[];
  reviews?: Review[];
  reports?: ReportItem[];
}

const DB_PATH = path.join(process.cwd(), "data", "db.json");
const CATALOG_PATH = path.join(process.cwd(), "maasara-catalog", "products.json");

function loadCatalogProducts(): Product[] {
  try {
    if (fs.existsSync(CATALOG_PATH)) {
      const raw = JSON.parse(fs.readFileSync(CATALOG_PATH, "utf-8"));
      const items = Array.isArray(raw.products) ? raw.products : [];
      return items.map((p: Record<string, unknown>) => ({
        id: Number(p.id),
        sku: String(p.sku || ""),
        slug: String(p.slug || `product-${p.id}`),
        name: String(p.name || ""),
        category: String(p.category || "عام"),
        subcategory: String(p.subcategory || ""),
        price: Number(p.suggested_price || p.price || 0),
        unit: String(p.unit || "قطعة"),
        description: String(p.description || ""),
        caption: String(p.caption || ""),
        image_filename: String(p.image_filename || ""),
        stock: 50,
      }));
    }
  } catch {
    // fallback below
  }
  return [];
}

const INITIAL_DB: Database = {
  products: loadCatalogProducts(),
  orders: [],
  posts: [
    {
      id: 1,
      author: "الحاج محمود عبد الله",
      role: "مزارع - الشرقية",
      crop: "القمح",
      title: "موعد رية المحاياة للقمح في الأراضي الطينية؟",
      content:
        "زرعت قمح سخا 95 من 18 يوم، هل أروي رية المحاياة على 21 يوم ولا أستنى لـ 25 يوم بسبب برودة الجو؟",
      replies: [
        {
          id: 101,
          author: "م. طارق السعيد",
          text: "في الأراضي الطينية والجو البارد، الأفضل تكون ما بين 21 إلى 24 يوم مع إضافة الدفعة الأولى من اليوريا قبل الري مباشرة.",
          createdAt: "منذ ساعتين",
        },
      ],
      createdAt: "منذ 4 ساعات",
    },
    {
      id: 2,
      author: "م. سارة حسن",
      role: "مهندسة زراعية - الدقهلية",
      crop: "الطماطم",
      title: "نصيحة مهمة للوقاية من الندوة المتأخرة",
      content:
        "مع ارتفاع الرطوبة الليلية هذه الأيام، يُنصح بالرش الوقائي بأحد المركبات النحاسية أو المانكوزيب كل 10 أيام.",
      replies: [],
      createdAt: "منذ يوم",
    },
  ],
};

const globalForDb = globalThis as unknown as {
  __maasaraDbCache?: Database;
};

export function readDb(): Database {
  if (globalForDb.__maasaraDbCache) {
    return globalForDb.__maasaraDbCache;
  }
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DB), "utf-8");
      globalForDb.__maasaraDbCache = INITIAL_DB;
      return INITIAL_DB;
    }
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as Database;
    globalForDb.__maasaraDbCache = parsed;
    return parsed;
  } catch {
    return INITIAL_DB;
  }
}

export function writeDb(db: Database) {
  globalForDb.__maasaraDbCache = db;
  try {
    const targetPath = process.env.VERCEL
      ? path.join("/tmp", "miyar-db.json")
      : DB_PATH;
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const tmpPath = `${targetPath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db), "utf-8");
    fs.renameSync(tmpPath, targetPath);
  } catch {
    // In serverless read-only environments, keep in-memory cache without crashing
  }
}
