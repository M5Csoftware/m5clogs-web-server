import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { isDbConnected } from "../config/db";
import { Blog, type IBlog } from "../models/Blog";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function serializeBlog(b: IBlog) {
  return {
    id: String(b._id),
    _id: String(b._id),
    slug: b.slug,
    category: b.category,
    icon: b.icon || "🇰🇷",
    tag: b.tag,
    title: b.title,
    description: b.description || "",
    metaTitle: b.metaTitle || "",
    metaDescription: b.metaDescription || "",
    readTime: b.readTime || "5 min",
    thumbClass: b.thumbClass || "thumb-featured",
    featured: Boolean(b.featured),
    publishedDate: b.publishedDate || "",
    bannerImage: b.bannerImage || "",
    bannerImageAlt: b.bannerImageAlt || "",
    mobileBannerImage: b.mobileBannerImage || "",
    mobileBannerImageAlt: b.mobileBannerImageAlt || "",
    previewImage: b.previewImage || "",
    previewImageAlt: b.previewImageAlt || "",
    author: {
      name: b.author?.name || "M5C Logistics Team",
      avatarInitials: b.author?.avatarInitials || "M5C",
    },
    content: Array.isArray(b.content) ? b.content : [],
    createdAt: b.createdAt ? new Date(b.createdAt).toISOString() : undefined,
    updatedAt: b.updatedAt ? new Date(b.updatedAt).toISOString() : undefined,
  };
}

export async function blogsRoutes(server: FastifyInstance) {
  const requireAdmin = async (
    request: FastifyRequest,
    reply: FastifyReply
  ) => {
    try {
      await request.jwtVerify();
    } catch {
      return reply.code(401).send({ success: false, error: "Unauthorized" });
    }
  };

  // Public blog listing
  server.get("/api/blogs", async (_request, reply) => {
    if (!isDbConnected()) {
      return { success: true, data: [] };
    }
    try {
      const blogs = await Blog.find().sort({ featured: -1, createdAt: -1 }).lean<IBlog[]>();
      return { success: true, data: blogs.map(serializeBlog) };
    } catch (err) {
      server.log.error(err);
      return reply.code(500).send({ success: false, message: "Failed to fetch blogs" });
    }
  });

  // Public single blog by slug
  server.get<{ Params: { slug: string } }>(
    "/api/blogs/:slug",
    async (request, reply) => {
      if (!isDbConnected()) {
        return reply.code(404).send({ success: false, message: "Blog not found" });
      }
      try {
        const blog = await Blog.findOne({ slug: request.params.slug }).lean<IBlog | null>();
        if (!blog) {
          return reply.code(404).send({ success: false, message: "Blog not found" });
        }
        return { success: true, data: serializeBlog(blog) };
      } catch (err) {
        server.log.error(err);
        return reply.code(500).send({ success: false, message: "Failed to fetch blog" });
      }
    }
  );

  // Admin: list blogs
  server.get(
    "/api/admin/blogs",
    { preHandler: requireAdmin },
    async (_request, reply) => {
      if (!isDbConnected()) {
        return reply.code(503).send({ success: false, message: "Database not connected" });
      }
      try {
        const blogs = await Blog.find().sort({ createdAt: -1 }).lean<IBlog[]>();
        return { success: true, data: blogs.map(serializeBlog) };
      } catch (err) {
        server.log.error(err);
        return reply.code(500).send({ success: false, message: "Failed to fetch blogs" });
      }
    }
  );

  // Admin: create blog
  server.post(
    "/api/admin/blogs",
    { preHandler: requireAdmin },
    async (request, reply) => {
      if (!isDbConnected()) {
        return reply.code(503).send({ success: false, message: "Database not connected" });
      }
      try {
        const body = request.body as Partial<IBlog>;
        if (!body?.title?.trim()) {
          return reply.code(400).send({ success: false, message: "Title is required" });
        }
        const slug = slugify(body.slug || body.title) || `blog-${Date.now()}`;
        const existing = await Blog.findOne({ slug }).lean();
        const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

        const created = await Blog.create({
          slug: finalSlug,
          category: body.category || "guides",
          icon: body.icon || "🇰🇷",
          tag: body.tag || "Guides",
          title: body.title.trim(),
          description: body.description || "",
          metaTitle: body.metaTitle || "",
          metaDescription: body.metaDescription || "",
          readTime: body.readTime || "5 min",
          thumbClass: body.thumbClass || "thumb-featured",
          featured: Boolean(body.featured),
          publishedDate:
            body.publishedDate ||
            new Date().toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            }),
          bannerImage: body.bannerImage || "",
          bannerImageAlt: body.bannerImageAlt || "",
          mobileBannerImage: body.mobileBannerImage || "",
          mobileBannerImageAlt: body.mobileBannerImageAlt || "",
          previewImage: body.previewImage || "",
          previewImageAlt: body.previewImageAlt || "",
          author: {
            name: body.author?.name || "M5C Logistics Team",
            avatarInitials: body.author?.avatarInitials || "M5C",
          },
          content: Array.isArray(body.content) ? body.content : [],
        });

        return reply.code(201).send({ success: true, data: serializeBlog(created) });
      } catch (err) {
        server.log.error(err);
        return reply.code(500).send({ success: false, message: "Failed to create blog" });
      }
    }
  );

  // Admin: update blog
  server.put<{ Params: { id: string } }>(
    "/api/admin/blogs/:id",
    { preHandler: requireAdmin },
    async (request, reply) => {
      if (!isDbConnected()) {
        return reply.code(503).send({ success: false, message: "Database not connected" });
      }
      try {
        const { id } = request.params;
        const body = request.body as Partial<IBlog>;
        if (!body?.title?.trim()) {
          return reply.code(400).send({ success: false, message: "Title is required" });
        }
        const slug = slugify(body.slug || body.title) || `blog-${Date.now()}`;
        const updated = await Blog.findByIdAndUpdate(
          id,
          {
            $set: {
              slug,
              category: body.category || "guides",
              icon: body.icon || "🇰🇷",
              tag: body.tag || "Guides",
              title: body.title.trim(),
              description: body.description || "",
              metaTitle: body.metaTitle || "",
              metaDescription: body.metaDescription || "",
              readTime: body.readTime || "5 min",
              thumbClass: body.thumbClass || "thumb-featured",
              featured: Boolean(body.featured),
              publishedDate: body.publishedDate || "",
              bannerImage: body.bannerImage || "",
              bannerImageAlt: body.bannerImageAlt || "",
              mobileBannerImage: body.mobileBannerImage || "",
              mobileBannerImageAlt: body.mobileBannerImageAlt || "",
              previewImage: body.previewImage || "",
              previewImageAlt: body.previewImageAlt || "",
              author: {
                name: body.author?.name || "M5C Logistics Team",
                avatarInitials: body.author?.avatarInitials || "M5C",
              },
              content: Array.isArray(body.content) ? body.content : [],
            },
          },
          { new: true }
        ).lean<IBlog | null>();

        if (!updated) {
          return reply.code(404).send({ success: false, message: "Blog not found" });
        }

        return { success: true, data: serializeBlog(updated) };
      } catch (err) {
        server.log.error(err);
        return reply.code(500).send({ success: false, message: "Failed to update blog" });
      }
    }
  );

  // Admin: delete blog
  server.delete<{ Params: { id: string } }>(
    "/api/admin/blogs/:id",
    { preHandler: requireAdmin },
    async (request, reply) => {
      if (!isDbConnected()) {
        return reply.code(503).send({ success: false, message: "Database not connected" });
      }
      try {
        const deleted = await Blog.findByIdAndDelete(request.params.id);
        if (!deleted) {
          return reply.code(404).send({ success: false, message: "Blog not found" });
        }
        return { success: true, message: "Blog deleted successfully" };
      } catch (err) {
        server.log.error(err);
        return reply.code(500).send({ success: false, message: "Failed to delete blog" });
      }
    }
  );
}
