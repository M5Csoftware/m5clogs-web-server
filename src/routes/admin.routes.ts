import crypto from "crypto";
import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { isDbConnected } from "../config/db";
import { Category, type ICategory } from "../models/Category";
import { Subcategory, type ISubcategory } from "../models/Subcategory";
import { Product, type IProduct } from "../models/Product";
import { SiteConfig, type ISiteConfig } from "../models/SiteConfig";
import { Submission, type ISubmission } from "../models/Submission";
import { Subscriber, type ISubscriber } from "../models/Subscriber";

const DEFAULT_SUBCATEGORIES = [
  {
    slug: "cleansers",
    name: "Face Cleansers",
    kr: "클렌저",
    category: "skincare-beauty",
    art: "cleanser",
    mockup: "/images/products/clean-it-zero-balm.png",
    desc: "Foam, gel and oil cleansers, including the double-cleanse step K-beauty is known for.",
    types: ["Foam cleansers", "Gel cleansers", "Cleansing oils", "Cleansing balms"],
    enabled: true,
  },
  {
    slug: "toners",
    name: "Toners",
    kr: "토너",
    category: "skincare-beauty",
    art: "toner",
    mockup: "/images/products/dive-in-toner.png",
    desc: "Hydrating and balancing toners that prep skin after cleansing.",
    types: ["Hydrating toners", "Exfoliating toners", "Toner pads"],
    enabled: true,
  },
  {
    slug: "serums",
    name: "Serums & Essences",
    kr: "세럼",
    category: "skincare-beauty",
    art: "serum",
    mockup: "/images/products/snail-96-essence.png",
    desc: "Lightweight, targeted treatments, often the step shoppers come to Korean skincare for.",
    types: ["Essences", "Serums", "Ampoules"],
    enabled: true,
  },
  {
    slug: "moisturisers",
    name: "Moisturisers",
    kr: "크림",
    category: "skincare-beauty",
    art: "cream",
    mockup: "/images/products/zero-pore-cream.jpg",
    desc: "Gel creams for humid weather and richer creams for dry seasons.",
    types: ["Gel creams", "Barrier creams", "Sleeping masks"],
    enabled: true,
  },
  {
    slug: "sunscreens",
    name: "Sunscreens",
    kr: "선크림",
    category: "skincare-beauty",
    art: "sunscreen",
    desc: "Lightweight sun creams, gels and sticks that sit comfortably in Indian weather.",
    types: ["Sun creams", "Sun gels", "Sun sticks"],
    enabled: true,
  },
  {
    slug: "sheet-masks",
    name: "Sheet Masks",
    kr: "마스크",
    category: "skincare-beauty",
    art: "mask",
    mockup: "/images/products/bio-collagen-mask.png",
    desc: "Single-use masks that work well for gifting, trial packs and impulse buys.",
    types: ["Sheet masks", "Wash-off masks", "Patches"],
    enabled: true,
  },
  {
    slug: "personal-care",
    name: "Beauty & Personal Care",
    kr: "쿠션",
    category: "skincare-beauty",
    art: "care",
    mockup: "/images/products/pdrn-facial-mist.jpg",
    desc: "Cushion compacts, facial mists, lip care, hair and body care.",
    types: ["Cushion compacts", "Facial mists", "Lip care", "Hair care", "Body care"],
    enabled: true,
  },
  {
    slug: "instant-noodles",
    name: "Korean Instant Noodles",
    kr: "라면",
    category: "food-beverages",
    art: "noodles",
    desc: "Ramyeon in packs and cups, from mild to famously spicy, including vegetarian options.",
    types: ["Packet ramyeon", "Cup noodles", "Stir-fry noodles"],
    enabled: true,
  },
  {
    slug: "snacks",
    name: "Korean Snacks",
    kr: "과자",
    category: "food-beverages",
    art: "snacks",
    desc: "Crisps, crackers, biscuits and sweets for modern retail and online stores.",
    types: ["Crisps", "Biscuits", "Confectionery"],
    enabled: true,
  },
  {
    slug: "sauces",
    name: "Sauces & Condiments",
    kr: "고추장",
    category: "food-beverages",
    art: "sauce",
    desc: "Gochujang, doenjang, soy-based and barbecue sauces for home cooks and restaurants.",
    types: ["Gochujang", "Doenjang", "Marinades", "Dressings"],
    enabled: true,
  },
  {
    slug: "seaweed",
    name: "Seaweed Products",
    kr: "김",
    category: "food-beverages",
    art: "seaweed",
    desc: "Roasted seaweed snacks and sheets for kimbap and sushi.",
    types: ["Seaweed snacks", "Kimbap sheets"],
    enabled: true,
  },
  {
    slug: "beverages",
    name: "Korean Beverages",
    kr: "음료",
    category: "food-beverages",
    art: "drinks",
    desc: "Flavoured milk, fruit drinks, teas and sparkling drinks.",
    types: ["Flavoured milk", "Fruit drinks", "Teas", "Sparkling drinks"],
    enabled: true,
  },
  {
    slug: "ready-to-eat",
    name: "Ready-to-Eat Products",
    kr: "즉석밥",
    category: "food-beverages",
    art: "rte",
    desc: "Microwave rice, tteokbokki kits and ready meals.",
    types: ["Instant rice", "Tteokbokki", "Ready meals"],
    enabled: true,
  },
  {
    slug: "specialty",
    name: "Korean Frozen & Specialty Food",
    kr: "김치",
    category: "food-beverages",
    art: "specialty",
    desc: "Frozen specialty foods, mandu dumplings, kimchi, rice cakes, teas and pantry staples for specialty stores.",
    types: [
      "Frozen specialty foods",
      "Mandu & dumplings",
      "Kimchi",
      "Rice cakes",
      "Teas",
      "Pantry staples",
    ],
    enabled: true,
  },
];

async function ensureSeedData() {
  const existingConfig = await SiteConfig.findOne({ key: "default" }).lean();
  if (!existingConfig) {
    await SiteConfig.create({
      key: "default",
      siteUrl: "https://www.m5clogs.in",
      whatsapp: "918796200588",
      email: "korea@m5clogs.com",
      phone: "+91 87962 00588",
      address: "",
      responseTime: "1 business day",
      directToConsumer: false,
    });
  }

  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    await Category.insertMany([
      {
        slug: "skincare-beauty",
        name: "Korean Skincare & Beauty",
        kr: "뷰티",
        lead: "Cleansers, toners, serums, moisturisers, sunscreens, sheet masks and personal care from South Korea.",
        intro:
          "Korean skincare is known for layered routines, gentle textures and lightweight sun protection.",
        enabled: true,
      },
      {
        slug: "food-beverages",
        name: "Korean Food & Beverages",
        kr: "식품",
        lead: "Ramyeon, snacks, sauces, seaweed, drinks and ready-to-eat meals from South Korea.",
        intro:
          "K-dramas, K-pop and food content have made Korean flavours familiar to Indian shoppers.",
        enabled: true,
      },
    ]);
  }

  const subcategoryCount = await Subcategory.countDocuments();
  if (subcategoryCount === 0) {
    await Subcategory.insertMany(DEFAULT_SUBCATEGORIES);
  } else {
    // Backfill art/mockup on previously seeded docs without overwriting edits
    for (const def of DEFAULT_SUBCATEGORIES) {
      await Subcategory.updateOne(
        {
          category: def.category,
          slug: def.slug,
          $or: [{ art: { $exists: false } }, { art: "" }],
        },
        {
          $set: {
            art: def.art,
            ...(def.mockup ? { mockup: def.mockup } : {}),
          },
        }
      );
    }
  }

  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany([
      {
        name: "Hydrating Gel Cleanser",
        krName: "하이드레이팅 젤 클렌저",
        category: "skincare-beauty",
        subcategory: "cleansers",
        brand: "To confirm",
        sku: "KBEAUTY-CLN-01",
        moq: "24 units",
        description:
          "Gentle pH-balanced gel cleanser suited for daily double-cleansing routines.",
        enabled: true,
      },
      {
        name: "Daily Lightweight Sunscreen SPF50+",
        krName: "데일리 선크림",
        category: "skincare-beauty",
        subcategory: "sunscreens",
        brand: "To confirm",
        sku: "KBEAUTY-SUN-02",
        moq: "24 units",
        description:
          "No white-cast, breathable sun cream formulated for humid Indian weather.",
        enabled: true,
      },
      {
        name: "Korean Stir-Fry Ramyeon (Pack)",
        krName: "볶음 라면",
        category: "food-beverages",
        subcategory: "instant-noodles",
        brand: "To confirm",
        sku: "KFOOD-RAM-01",
        moq: "10 cartons",
        description:
          "Popular Korean instant noodles in retail multipacks and single cups.",
        enabled: true,
      },
    ]);
  }
}

async function getAdminPayload() {
  await ensureSeedData();
  const [
    cfgDoc,
    categoriesDocs,
    subcategoriesDocs,
    productsDocs,
    submissionsDocs,
    subscribersDocs,
  ] = await Promise.all([
    SiteConfig.findOne({ key: "default" }).lean<ISiteConfig | null>(),
    Category.find().sort({ createdAt: 1 }).lean<ICategory[]>(),
    Subcategory.find().sort({ createdAt: 1 }).lean<ISubcategory[]>(),
    Product.find().sort({ createdAt: -1 }).lean<IProduct[]>(),
    Submission.find().sort({ createdAt: -1 }).lean<ISubmission[]>(),
    Subscriber.find().sort({ createdAt: -1 }).lean<ISubscriber[]>(),
  ]);

  const cloudinaryConfigured = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );

  return {
    cloudinaryConfigured,
    config: {
      siteUrl: cfgDoc?.siteUrl || "https://www.m5clogs.in",
      whatsapp: cfgDoc?.whatsapp || "918796200588",
      email: cfgDoc?.email || "korea@m5clogs.com",
      phone: cfgDoc?.phone || "+91 87962 00588",
      address: cfgDoc?.address || "",
      responseTime: cfgDoc?.responseTime || "1 business day",
      directToConsumer: Boolean(cfgDoc?.directToConsumer),
    },
    brands: [],
    posts: [],
    categories: categoriesDocs.map((c) => ({
      id: String(c._id),
      slug: c.slug,
      name: c.name,
      kr: c.kr || undefined,
      lead: c.lead || "",
      intro: c.intro || "",
      image: c.image || undefined,
      enabled: Boolean(c.enabled),
      createdAt: new Date(c.createdAt).toISOString(),
      updatedAt: new Date(c.updatedAt).toISOString(),
    })),
    subcategories: subcategoriesDocs.map((s) => ({
      id: String(s._id),
      slug: s.slug,
      name: s.name,
      kr: s.kr || undefined,
      category: s.category,
      art: s.art || "jar",
      mockup: s.mockup || undefined,
      desc: s.desc || "",
      types: Array.isArray(s.types) ? s.types : [],
      enabled: Boolean(s.enabled),
      createdAt: new Date(s.createdAt).toISOString(),
      updatedAt: new Date(s.updatedAt).toISOString(),
    })),
    products: productsDocs.map((p) => ({
      id: String(p._id),
      name: p.name,
      krName: p.krName || undefined,
      category: p.category,
      subcategory: p.subcategory,
      brand: p.brand || undefined,
      sku: p.sku || undefined,
      moq: p.moq || undefined,
      image: p.image || undefined,
      description: p.description || "",
      enabled: Boolean(p.enabled),
      createdAt: new Date(p.createdAt).toISOString(),
      updatedAt: new Date(p.updatedAt).toISOString(),
    })),
    submissions: submissionsDocs.map((s) => ({
      id: String(s._id),
      kind: s.kind,
      status: s.status,
      createdAt: new Date(s.createdAt).toISOString(),
      name: s.name,
      company: s.company || undefined,
      email: s.email,
      phone: s.phone || undefined,
      enquiryType: s.enquiryType || undefined,
      businessType: s.businessType || undefined,
      city: s.city || undefined,
      categories: s.categories || [],
      topic: s.topic || undefined,
      product: s.product || undefined,
      message: s.message || undefined,
      notes: s.notes || "",
    })),
    subscribers: subscribersDocs.map((sub) => ({
      id: String(sub._id),
      email: sub.email,
      createdAt: new Date(sub.createdAt).toISOString(),
    })),
  };
}

function hashAdminPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyAdminPassword(password: string, storedHash?: string | null): boolean {
  if (storedHash && storedHash.includes(":")) {
    const [salt, keyHex] = storedHash.split(":");
    if (!salt || !keyHex) return false;
    const derived = crypto.scryptSync(password, salt, 64);
    const keyBuf = Buffer.from(keyHex, "hex");
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  }
  const expectedPass = process.env.ADMIN_PASSWORD || "admin";
  return password === expectedPass;
}

export async function adminRoutes(fastify: FastifyInstance) {
  const authenticate = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      await request.jwtVerify();
    } catch {
      return reply.code(401).send({ error: "Unauthorized" });
    }
  };

  fastify.post("/api/admin/login", async (request, reply) => {
    const body = (request.body || {}) as {
      username?: string;
      password?: string;
    };
    const username = (body.username || "").trim();
    const password = body.password || "";
    const expectedUser = process.env.ADMIN_USER || "admin";

    const cfgDoc = isDbConnected()
      ? await SiteConfig.findOne({ key: "default" }).lean<ISiteConfig | null>()
      : null;

    if (
      username !== expectedUser ||
      !verifyAdminPassword(password, cfgDoc?.adminPasswordHash)
    ) {
      return reply
        .code(401)
        .send({ error: "Invalid username or password." });
    }

    const token = fastify.jwt.sign(
      { username, role: "admin" },
      { expiresIn: "7d" }
    );
    return { ok: true, username, token };
  });

  fastify.post(
    "/api/admin/change-password",
    { preHandler: [authenticate] },
    async (request, reply) => {
      if (!isDbConnected()) {
        return reply
          .code(503)
          .send({ error: "Database is not connected." });
      }
      const body = (request.body || {}) as {
        currentPassword?: string;
        newPassword?: string;
      };
      const currentPassword = body.currentPassword || "";
      const newPassword = body.newPassword || "";

      if (!currentPassword) {
        return reply
          .code(400)
          .send({ error: "Current password is required." });
      }
      if (newPassword.length < 6) {
        return reply
          .code(400)
          .send({ error: "New password must be at least 6 characters." });
      }

      const cfgDoc = await SiteConfig.findOne({ key: "default" }).lean<ISiteConfig | null>();
      if (!verifyAdminPassword(currentPassword, cfgDoc?.adminPasswordHash)) {
        return reply
          .code(400)
          .send({ error: "Current password is incorrect." });
      }

      const nextHash = hashAdminPassword(newPassword);
      await SiteConfig.findOneAndUpdate(
        { key: "default" },
        { $set: { adminPasswordHash: nextHash } },
        { upsert: true }
      );
      return { ok: true };
    }
  );

  fastify.post(
    "/api/admin/upload",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
      const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
      const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
      const folder =
        process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || "m5clogs-products";

      if (!cloudName || !apiKey || !apiSecret) {
        return reply.code(503).send({
          configured: false,
          error:
            "Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in m5clogs-web-server/.env.",
        });
      }

      const body = (request.body || {}) as {
        dataUri?: string;
        folder?: string;
      };
      if (!body.dataUri || !body.dataUri.startsWith("data:image/")) {
        return reply
          .code(400)
          .send({ error: "Valid image dataUri is required." });
      }

      const targetFolder = body.folder?.trim() || folder;
      const timestamp = Math.floor(Date.now() / 1000);
      const signatureBase = `folder=${targetFolder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto
        .createHash("sha1")
        .update(signatureBase)
        .digest("hex");

      const form = new FormData();
      form.append("file", body.dataUri);
      form.append("api_key", apiKey);
      form.append("timestamp", String(timestamp));
      form.append("folder", targetFolder);
      form.append("signature", signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: form }
      );
      const uploadJson = (await uploadRes.json()) as {
        secure_url?: string;
        public_id?: string;
        error?: { message?: string };
      };

      if (!uploadRes.ok || !uploadJson.secure_url) {
        return reply.code(uploadRes.status || 500).send({
          error:
            uploadJson.error?.message || "Cloudinary image upload failed.",
        });
      }

      return {
        ok: true,
        url: uploadJson.secure_url,
        publicId: uploadJson.public_id,
      };
    }
  );

  fastify.get("/api/catalog", async (_request, reply) => {
    if (!isDbConnected()) {
      return reply.code(503).send({ error: "Database is not connected." });
    }
    await ensureSeedData();
    const [categories, subcategories, products] = await Promise.all([
      Category.find({ enabled: true }).sort({ createdAt: 1 }).lean<ICategory[]>(),
      Subcategory.find({ enabled: true }).sort({ createdAt: 1 }).lean<ISubcategory[]>(),
      Product.find({ enabled: true }).sort({ createdAt: -1 }).lean<IProduct[]>(),
    ]);
    return {
      categories: categories.map((c) => ({
        id: String(c._id),
        slug: c.slug,
        name: c.name,
        kr: c.kr || undefined,
        lead: c.lead || "",
        intro: c.intro || "",
        image: c.image || undefined,
      })),
      subcategories: subcategories.map((s) => ({
        id: String(s._id),
        slug: s.slug,
        name: s.name,
        kr: s.kr || undefined,
        category: s.category,
        art: s.art || "jar",
        mockup: s.mockup || undefined,
        desc: s.desc || "",
        types: Array.isArray(s.types) ? s.types : [],
      })),
      products: products.map((p) => ({
        id: String(p._id),
        name: p.name,
        krName: p.krName || undefined,
        category: p.category,
        subcategory: p.subcategory,
        brand: p.brand || undefined,
        sku: p.sku || undefined,
        moq: p.moq || undefined,
        image: p.image || undefined,
        description: p.description || "",
      })),
    };
  });

  fastify.get(
    "/api/admin/data",
    { preHandler: [authenticate] },
    async (_request, reply) => {
      if (!isDbConnected()) {
        return reply
          .code(503)
          .send({ error: "Database is not connected." });
      }
      const payload = await getAdminPayload();
      return payload;
    }
  );

  fastify.patch(
    "/api/admin/data",
    { preHandler: [authenticate] },
    async (request, reply) => {
      if (!isDbConnected()) {
        return reply
          .code(503)
          .send({ error: "Database is not connected." });
      }

      const body = (request.body || {}) as {
        action?: string;
        id?: string;
        status?: "new" | "in_review" | "replied" | "archived";
        notes?: string;
        config?: {
          siteUrl: string;
          whatsapp: string;
          email: string;
          phone: string;
          address: string;
          responseTime: string;
          directToConsumer: boolean;
        };
        product?: {
          id?: string;
          name: string;
          krName?: string;
          category: string;
          subcategory: string;
          brand?: string;
          sku?: string;
          moq?: string;
          image?: string;
          description: string;
          enabled: boolean;
        };
        category?: {
          id?: string;
          slug?: string;
          name: string;
          kr?: string;
          lead?: string;
          intro?: string;
          image?: string;
          enabled?: boolean;
        };
        subcategory?: {
          id?: string;
          slug?: string;
          name: string;
          kr?: string;
          category: string;
          art?: string;
          mockup?: string;
          desc?: string;
          types?: string[];
          enabled?: boolean;
        };
      };

      switch (body.action) {
        case "update_submission": {
          if (!body.id) return reply.code(400).send({ error: "Missing id" });
          const update: Record<string, unknown> = {};
          if (body.status) update.status = body.status;
          if (body.notes !== undefined) update.notes = body.notes;
          await Submission.findByIdAndUpdate(body.id, update);
          break;
        }
        case "delete_submission": {
          if (!body.id) return reply.code(400).send({ error: "Missing id" });
          await Submission.findByIdAndDelete(body.id);
          break;
        }
        case "delete_subscriber": {
          if (!body.id) return reply.code(400).send({ error: "Missing id" });
          await Subscriber.findByIdAndDelete(body.id);
          break;
        }
        case "update_config": {
          if (!body.config)
            return reply.code(400).send({ error: "Missing config" });
          await SiteConfig.findOneAndUpdate(
            { key: "default" },
            { $set: body.config },
            { upsert: true }
          );
          break;
        }
        case "save_product": {
          if (!body.product || !body.product.name) {
            return reply.code(400).send({ error: "Invalid product" });
          }
          const { id, ...fields } = body.product;
          if (id && /^[a-f\d]{24}$/i.test(id)) {
            await Product.findByIdAndUpdate(id, { $set: fields });
          } else {
            await Product.create(fields);
          }
          break;
        }
        case "toggle_product": {
          if (!body.id) return reply.code(400).send({ error: "Missing id" });
          const existing = await Product.findById(body.id);
          if (existing) {
            existing.enabled = !existing.enabled;
            await existing.save();
          }
          break;
        }
        case "delete_product": {
          if (!body.id) return reply.code(400).send({ error: "Missing id" });
          await Product.findByIdAndDelete(body.id);
          break;
        }
        case "save_category": {
          if (!body.category || !body.category.name) {
            return reply.code(400).send({ error: "Invalid category" });
          }
          const { id, ...fields } = body.category;
          const slug = (fields.slug || fields.name)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
          const payload = { ...fields, slug: slug || `cat-${Date.now()}` };
          if (id && /^[a-f\d]{24}$/i.test(id)) {
            await Category.findByIdAndUpdate(id, { $set: payload });
          } else {
            await Category.create(payload);
          }
          break;
        }
        case "toggle_category": {
          if (!body.id) return reply.code(400).send({ error: "Missing id" });
          const existing = await Category.findById(body.id);
          if (existing) {
            existing.enabled = !existing.enabled;
            await existing.save();
          }
          break;
        }
        case "delete_category": {
          if (!body.id) return reply.code(400).send({ error: "Missing id" });
          await Category.findByIdAndDelete(body.id);
          break;
        }
        case "save_subcategory": {
          if (
            !body.subcategory ||
            !body.subcategory.name ||
            !body.subcategory.category
          ) {
            return reply.code(400).send({ error: "Invalid subcategory" });
          }
          const { id, ...fields } = body.subcategory;
          const slug = (fields.slug || fields.name)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
          const payload = {
            ...fields,
            category: fields.category.trim().toLowerCase(),
            slug: slug || `sub-${Date.now()}`,
            types: Array.isArray(fields.types) ? fields.types : [],
          };
          if (id && /^[a-f\d]{24}$/i.test(id)) {
            await Subcategory.findByIdAndUpdate(id, { $set: payload });
          } else {
            await Subcategory.create(payload);
          }
          break;
        }
        case "toggle_subcategory": {
          if (!body.id) return reply.code(400).send({ error: "Missing id" });
          const existing = await Subcategory.findById(body.id);
          if (existing) {
            existing.enabled = !existing.enabled;
            await existing.save();
          }
          break;
        }
        case "delete_subcategory": {
          if (!body.id) return reply.code(400).send({ error: "Missing id" });
          await Subcategory.findByIdAndDelete(body.id);
          break;
        }
        default:
          return reply.code(400).send({ error: "Unknown action" });
      }

      const payload = await getAdminPayload();
      return payload;
    }
  );
}
