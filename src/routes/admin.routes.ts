import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { isDbConnected } from "../config/db";
import { Product, type IProduct } from "../models/Product";
import { SiteConfig, type ISiteConfig } from "../models/SiteConfig";
import { Submission, type ISubmission } from "../models/Submission";
import { Subscriber, type ISubscriber } from "../models/Subscriber";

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
  const [cfgDoc, productsDocs, submissionsDocs, subscribersDocs] =
    await Promise.all([
      SiteConfig.findOne({ key: "default" }).lean<ISiteConfig | null>(),
      Product.find().sort({ createdAt: -1 }).lean<IProduct[]>(),
      Submission.find().sort({ createdAt: -1 }).lean<ISubmission[]>(),
      Subscriber.find().sort({ createdAt: -1 }).lean<ISubscriber[]>(),
    ]);

  return {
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
    products: productsDocs.map((p) => ({
      id: String(p._id),
      name: p.name,
      krName: p.krName || undefined,
      category: p.category,
      subcategory: p.subcategory,
      brand: p.brand || undefined,
      sku: p.sku || undefined,
      moq: p.moq || undefined,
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
    const expectedPass = process.env.ADMIN_PASSWORD || "admin";

    if (username !== expectedUser || password !== expectedPass) {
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
          category: "skincare-beauty" | "food-beverages";
          subcategory: string;
          brand?: string;
          sku?: string;
          moq?: string;
          description: string;
          enabled: boolean;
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
        default:
          return reply.code(400).send({ error: "Unknown action" });
      }

      const payload = await getAdminPayload();
      return payload;
    }
  );
}
