import { FastifyInstance } from "fastify";
import { isDbConnected } from "../config/db";
import { Submission } from "../models/Submission";
import { Subscriber } from "../models/Subscriber";

export async function submissionsRoutes(fastify: FastifyInstance) {
  fastify.post("/api/submissions", async (request, reply) => {
    if (!isDbConnected()) {
      return reply
        .code(503)
        .send({ error: "Database is not connected." });
    }

    const body = (request.body || {}) as {
      type?: "enquiry" | "contact" | "availability" | "newsletter";
      name?: string;
      company?: string;
      email?: string;
      phone?: string;
      enquiryType?: string;
      businessType?: string;
      city?: string;
      categories?: string[];
      topic?: string;
      product?: string;
      message?: string;
    };

    const email = (body.email || "").trim().toLowerCase();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return reply.code(400).send({ error: "Valid email is required." });
    }

    if (body.type === "newsletter") {
      await Subscriber.findOneAndUpdate(
        { email },
        { $setOnInsert: { email } },
        { upsert: true, new: true }
      );
      return reply.code(201).send({ ok: true });
    }

    if (
      body.type !== "enquiry" &&
      body.type !== "contact" &&
      body.type !== "availability"
    ) {
      return reply.code(400).send({ error: "Invalid submission type." });
    }

    const name = (body.name || "").trim();
    if (!name) {
      return reply.code(400).send({ error: "Name is required." });
    }

    const doc = await Submission.create({
      kind: body.type,
      status: "new",
      name,
      company: body.company?.trim() || undefined,
      email,
      phone: body.phone?.trim() || undefined,
      enquiryType: body.enquiryType || undefined,
      businessType: body.businessType || undefined,
      city: body.city?.trim() || undefined,
      categories: Array.isArray(body.categories) ? body.categories : [],
      topic: body.topic || undefined,
      product: body.product?.trim() || undefined,
      message: body.message?.trim() || undefined,
      notes: "",
    });

    return reply.code(201).send({ ok: true, id: String(doc._id) });
  });
}
